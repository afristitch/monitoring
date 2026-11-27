"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Trash2,
  AlertCircle,
  Calendar,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  Loader2,
  Edit3,
  Crown,
  Gift,
} from "lucide-react";
import { Organization } from "@/lib/types";
import { api } from "@/lib/api-client";

interface ManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: Organization | null;
  onUpdate: () => void;
  mode?: "edit" | "subscription" | "delete";
}

export function ManagementModal({
  isOpen,
  onClose,
  organization,
  onUpdate,
  mode: initialMode = "edit",
}: ManagementModalProps) {
  const [activeTab, setActiveTab] = useState<"edit" | "subscription" | "delete">(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    logoUrl: "",
    subscriptionPlan: "free" as "free" | "premium",
    subscriptionStatus: "active" as "active" | "expired" | "cancelled",
    subscriptionEndsAt: "",
  });

  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name || "",
        email: organization.email || "",
        phone: organization.phone || "",
        logoUrl: organization.logoUrl || "",
        subscriptionPlan: organization.subscriptionPlan === "premium" ? "premium" : "free",
        subscriptionStatus:
          organization.subscriptionStatus === "expired" ||
          organization.subscriptionStatus === "cancelled"
            ? organization.subscriptionStatus
            : "active",
        subscriptionEndsAt: organization.subscriptionEndsAt
          ? new Date(organization.subscriptionEndsAt).toISOString().split("T")[0]
          : "",
      });
      setActiveTab(initialMode);
    }
  }, [organization, initialMode]);

  const extendMonths = (months: number) => {
    const base =
      formData.subscriptionEndsAt && new Date(formData.subscriptionEndsAt) > new Date()
        ? new Date(formData.subscriptionEndsAt)
        : new Date();
    base.setMonth(base.getMonth() + months);
    setFormData((prev) => ({
      ...prev,
      subscriptionPlan: "premium",
      subscriptionStatus: "active",
      subscriptionEndsAt: base.toISOString().split("T")[0],
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const data = new FormData();
    data.append("image", file);

    try {
      const result = await api.postFormData("/upload", data);
      if (result.success) {
        setFormData({ ...formData, logoUrl: result.data.url });
      } else {
        throw new Error(result.message || "Upload failed");
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload logo");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdate = async () => {
    if (!organization?._id) return;
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        subscriptionEndsAt: formData.subscriptionEndsAt || null,
      };
      const res = await api.put(`/organization/${organization._id}`, payload);
      if (res.success) {
        onUpdate();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to update organization");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!organization?._id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.delete(`/organization/${organization._id}`);
      if (res.success) {
        onUpdate();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete organization");
    } finally {
      setLoading(false);
    }
  };

  if (!organization) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E2419]/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-xl bg-white border border-[#E5E7EB] rounded-3xl shadow-2xl overflow-hidden flex flex-col text-[#122E22]"
          >
            <header className="p-6 border-b border-[#E5E7EB] flex items-center justify-between bg-[#0E2419] text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#163324] border border-[#C89D66] flex items-center justify-center font-bold overflow-hidden">
                  {organization.logoUrl ? (
                    <img
                      src={organization.logoUrl}
                      alt={organization.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    organization.name.charAt(0)
                  )}
                </div>
                <div>
                  <h3 className="font-headlines text-lg font-bold">{organization.name}</h3>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C89D66]">
                    Manage Business &amp; Plan
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full text-white/75 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="flex p-1 bg-[#F9FAFB] mx-6 mt-5 rounded-full border border-[#E5E7EB]">
              {[
                { id: "edit", label: "Details", icon: Building2 },
                { id: "subscription", label: "Plan & Expiry", icon: ShieldCheck },
                { id: "delete", label: "Delete", icon: Trash2 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#163324] text-white shadow-sm"
                      : "text-[#6B7280] hover:text-[#122E22]"
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 max-h-[65vh] overflow-y-auto">
              {error && (
                <div className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex items-center gap-2.5 text-[#DC2626] text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              {activeTab === "edit" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                    <div
                      className="relative group cursor-pointer"
                      onClick={() => document.getElementById("logo-upload")?.click()}
                    >
                      <div className="w-16 h-16 rounded-2xl bg-[#EBF3EE] border border-[#163324]/15 flex items-center justify-center overflow-hidden">
                        {uploading ? (
                          <Loader2 className="w-5 h-5 animate-spin text-[#163324]" />
                        ) : formData.logoUrl ? (
                          <img
                            src={formData.logoUrl}
                            alt="Logo"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Building2 className="w-6 h-6 text-[#163324]" />
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all rounded-2xl">
                          <Edit3 className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <input
                        type="file"
                        id="logo-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#122E22]">
                        Business Logo
                      </h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Click to upload a square logo image.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                      Business Name
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#163324]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#163324]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                        Phone
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#163324]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "subscription" && (
                <div className="space-y-5">
                  <div>
                    <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
                      Plan
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "free", label: "Free Plan", icon: Gift },
                        { id: "premium", label: "Pro Plan", icon: Crown },
                      ].map((p) => {
                        const active = formData.subscriptionPlan === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                subscriptionPlan: p.id as "free" | "premium",
                              })
                            }
                            className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              active
                                ? "bg-[#163324] text-white border-[#163324]"
                                : "bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]"
                            }`}
                          >
                            <p.icon className="w-4 h-4" />
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
                      Status
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(["active", "expired", "cancelled"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, subscriptionStatus: status })
                          }
                          className={`py-2.5 px-3 rounded-xl border text-xs font-bold capitalize transition-all cursor-pointer ${
                            formData.subscriptionStatus === status
                              ? "bg-[#163324] text-white border-[#163324]"
                              : "bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
                        Pro Expiration Date
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[1, 3, 12].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => extendMonths(m)}
                            className="px-2.5 py-1 rounded-full bg-[#FAF4ED] text-[#9A6B2F] border border-[#C89D66]/40 text-[11px] font-bold hover:bg-[#F3E6D3] cursor-pointer"
                          >
                            +{m === 12 ? "1y" : `${m}m`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                      <input
                        type="date"
                        value={formData.subscriptionEndsAt}
                        onChange={(e) =>
                          setFormData({ ...formData, subscriptionEndsAt: e.target.value })
                        }
                        className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm text-[#122E22] focus:outline-none focus:border-[#163324]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "delete" && (
                <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-2xl flex items-start gap-3.5">
                  <Trash2 className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-[#DC2626]">
                      Delete {organization.name}?
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                      This permanently removes the business and all associated clients, orders,
                      measurements, and inventory.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <footer className="p-5 border-t border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-bold text-[#6B7280] hover:text-[#122E22] cursor-pointer"
              >
                Cancel
              </button>

              {activeTab === "delete" ? (
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="px-5 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete Business
                </button>
              ) : (
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="px-6 py-2.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              )}
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
