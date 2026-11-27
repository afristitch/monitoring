"use client";

import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { SearchableSelect } from "@/components/SearchableSelect";
import { api } from "@/lib/api-client";
import { User } from "@/lib/types";
import { isProOrg } from "@/lib/utils";
import {
  Bell,
  Mail,
  Send,
  Users,
  Crown,
  Gift,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Smartphone,
} from "lucide-react";

type Audience = "all_admins" | "pro_admins" | "free_admins" | "single";

interface DispatchLog {
  id: string;
  title: string;
  audience: Audience;
  targetLabel: string;
  channels: Array<"push" | "email">;
  targetCount: number;
  pushSent: number;
  emailSent: number;
  sentAt: string;
}

export default function NotificationsPage() {
  const [admins, setAdmins] = useState<User[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);

  const [audience, setAudience] = useState<Audience>("all_admins");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [sendPush, setSendPush] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBanner, setResultBanner] = useState<string | null>(null);
  const [history, setHistory] = useState<DispatchLog[]>([]);

  useEffect(() => {
    async function loadAdmins() {
      setLoadingAdmins(true);
      try {
        const [usersRes, orgsRes] = await Promise.all([
          api.get("/users?limit=500&status=ORG_ADMIN"),
          api.get("/organization/all?limit=500").catch(() => null),
        ]);

        const orgMap = new Map<string, any>();
        if (orgsRes?.success && Array.isArray(orgsRes.data?.data)) {
          for (const o of orgsRes.data.data) {
            orgMap.set(String(o._id), o);
          }
        }

        if (usersRes.success) {
          const raw: User[] = usersRes.data.data || [];
          const seen = new Set<string>();
          const uniqueAdmins: User[] = [];
          for (const u of raw) {
            if (seen.has(String(u._id))) continue;
            seen.add(String(u._id));
            const orgFromMap = u.organizationId
              ? orgMap.get(String(u.organizationId)) || null
              : null;
            const mergedOrg =
              orgFromMap || u.organization
                ? { ...orgFromMap, ...u.organization }
                : null;
            uniqueAdmins.push({ ...u, organization: mergedOrg });
          }
          setAdmins(uniqueAdmins);
        }
      } catch (err) {
        console.error("Failed to load business admins", err);
      } finally {
        setLoadingAdmins(false);
      }
    }

    loadAdmins();
  }, []);

  const counts = useMemo(() => {
    let pro = 0;
    let free = 0;
    for (const u of admins) {
      if (isProOrg(u.organization)) pro += 1;
      else free += 1;
    }
    return { all: admins.length, pro, free };
  }, [admins]);

  const adminOptions = useMemo(
    () =>
      admins.map((u) => ({
        _id: String(u._id),
        name: `${u.name}${u.organization?.name ? ` — ${u.organization.name}` : ""} (${u.email})`,
      })),
    [admins]
  );

  const selectedAdmin = useMemo(
    () => admins.find((u) => String(u._id) === selectedUserId) || null,
    [admins, selectedUserId]
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResultBanner(null);

    const channels: Array<"push" | "email"> = [];
    if (sendPush) channels.push("push");
    if (sendEmail) channels.push("email");

    if (channels.length === 0) {
      setError("Select at least one delivery channel (Push Notification or Email).");
      return;
    }
    if (audience === "single" && !selectedUserId) {
      setError("Please select a business admin to message.");
      return;
    }
    if (!title.trim() || !message.trim()) {
      setError("Please enter both a title and a message.");
      return;
    }

    setSending(true);
    try {
      const res = await api.post("/notifications/admin/send", {
        audience,
        userId: audience === "single" ? selectedUserId : undefined,
        channels,
        title: title.trim(),
        message: message.trim(),
      });

      if (res.success) {
        const { targetCount = 0, pushSent = 0, emailSent = 0 } = res.data || {};
        setResultBanner(
          `Sent to ${targetCount} recipient(s) — ${pushSent} push notification(s), ${emailSent} email(s).`
        );

        const targetLabel =
          audience === "single"
            ? selectedAdmin?.name || "Single Admin"
            : audience === "pro_admins"
            ? "Pro Admins"
            : audience === "free_admins"
            ? "Free Admins"
            : "All Business Admins";

        setHistory((prev) => [
          {
            id: `${Date.now()}`,
            title: title.trim(),
            audience,
            targetLabel,
            channels,
            targetCount,
            pushSent,
            emailSent,
            sentAt: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);

        setTitle("");
        setMessage("");
      } else {
        setError(res.message || "Failed to send notification.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to send notification.");
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 pb-20 text-[#122E22]">
        <header className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[#9A6B2F] text-xs font-bold uppercase tracking-widest">
            <Bell className="w-4 h-4" />
            Communications
          </div>
          <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
            Push &amp; Email Broadcasts
          </h2>
          <p className="text-sm text-[#6B7280]">
            Send mobile push notifications and emails to all business admins, a plan tier, or a single admin.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Composer */}
          <form onSubmit={handleSend} className="premium-card p-6 lg:col-span-2 space-y-6">
            {error && (
              <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex items-center gap-2.5 text-[#DC2626] text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {resultBanner && (
              <div className="p-3.5 bg-[#EAF9EE] border border-[#BBF7D0] rounded-xl flex items-center gap-2.5 text-[#16A34A] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {resultBanner}
              </div>
            )}

            {/* Audience */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                Audience
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    id: "all_admins" as const,
                    label: "All Admins",
                    count: counts.all,
                    icon: Users,
                  },
                  {
                    id: "pro_admins" as const,
                    label: "Pro Admins",
                    count: counts.pro,
                    icon: Crown,
                  },
                  {
                    id: "free_admins" as const,
                    label: "Free Admins",
                    count: counts.free,
                    icon: Gift,
                  },
                  {
                    id: "single" as const,
                    label: "Single Admin",
                    count: null,
                    icon: UserIcon,
                  },
                ].map((item) => {
                  const active = audience === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAudience(item.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#EBF3EE] border-[#163324] text-[#163324]"
                          : "bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280] hover:border-[#C89D66]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <item.icon className="w-4 h-4" />
                        {item.count !== null && (
                          <span className="text-[11px] font-bold">
                            {loadingAdmins ? "…" : item.count}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#122E22]">{item.label}</p>
                    </button>
                  );
                })}
              </div>

              {audience === "single" && (
                <div className="pt-2">
                  <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                    Select Business Admin
                  </label>
                  <SearchableSelect
                    options={adminOptions}
                    value={selectedUserId}
                    onChange={setSelectedUserId}
                    allLabel={loadingAdmins ? "Loading admins..." : "Choose an admin..."}
                    showAllOption={false}
                    searchable={true}
                  />
                </div>
              )}
            </div>

            {/* Channels */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                Delivery Channels
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSendPush(!sendPush)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                    sendPush
                      ? "bg-[#EBF3EE] border-[#163324]"
                      : "bg-[#F9FAFB] border-[#E5E7EB] hover:border-[#C89D66]"
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl ${
                      sendPush ? "bg-[#163324] text-white" : "bg-white text-[#6B7280]"
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#122E22]">Push Notification</p>
                    <p className="text-[11px] text-[#6B7280]">iOS, Android &amp; in-app bell</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSendEmail(!sendEmail)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                    sendEmail
                      ? "bg-[#FAF4ED] border-[#C89D66]"
                      : "bg-[#F9FAFB] border-[#E5E7EB] hover:border-[#C89D66]"
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl ${
                      sendEmail ? "bg-[#9A6B2F] text-white" : "bg-white text-[#6B7280]"
                    }`}
                  >
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#122E22]">Email</p>
                    <p className="text-[11px] text-[#6B7280]">Branded email via Resend</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                  Title / Email Subject
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. New Measurement Templates Available"
                  maxLength={120}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl px-4 py-2.5 text-sm text-[#122E22] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#163324]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your announcement or update for tailors..."
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 text-sm text-[#122E22] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#163324] resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[#6B7280]">
                {audience === "single"
                  ? selectedAdmin
                    ? `Target: ${selectedAdmin.name}`
                    : "Select a recipient"
                  : audience === "pro_admins"
                  ? `Target: ${counts.pro} Pro admin(s)`
                  : audience === "free_admins"
                  ? `Target: ${counts.free} Free admin(s)`
                  : `Target: ${counts.all} business admin(s)`}
              </p>

              <button
                type="submit"
                disabled={sending}
                className="px-6 py-2.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {sending ? "Sending..." : "Send Broadcast"}
              </button>
            </div>
          </form>

          {/* Session History */}
          {history.length > 0 && (
            <div className="space-y-6">
              <div className="premium-card p-6 space-y-3">
                <h3 className="font-headlines text-sm font-bold text-[#122E22]">
                  Sent This Session
                </h3>
                <div className="space-y-2.5">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#122E22] truncate pr-2">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-[#6B7280] shrink-0">
                          {item.sentAt}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280]">
                        {item.targetLabel} · {item.pushSent} push · {item.emailSent} email
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
