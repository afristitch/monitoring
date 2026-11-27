"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { api } from "@/lib/api-client";
import { Organization, User } from "@/lib/types";
import { formatDate, isProOrg } from "@/lib/utils";
import {
  Users,
  Crown,
  Gift,
  Clock,
  Activity,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSettings } from "@/context/SettingsProvider";
import { ServiceHealth } from "@/context/types";

function getExpiryMeta(org?: User["organization"] | Organization | null) {
  if (!isProOrg(org) || !org) {
    return { label: "—", urgent: false };
  }
  if (!org.subscriptionEndsAt) {
    return { label: "No expiry set", urgent: false };
  }
  const end = new Date(org.subscriptionEndsAt);
  const diffDays = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const formatted = formatDate(org.subscriptionEndsAt);
  if (diffDays < 0) {
    return { label: `${formatted} (Expired)`, urgent: true };
  }
  if (diffDays <= 14) {
    return { label: `${formatted} (${diffDays}d left)`, urgent: true };
  }
  return { label: `${formatted} (${diffDays}d left)`, urgent: false };
}

export default function DashboardPage() {
  const { healthStatus, monitoringEnabled } = useSettings();
  const [admins, setAdmins] = useState<User[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverview() {
      try {
        const [adminsRes, orgsRes] = await Promise.all([
          api.get("/users?status=ORG_ADMIN&limit=500"),
          api.get("/organization/all?limit=500"),
        ]);

        const orgList: Organization[] = orgsRes.success ? orgsRes.data.data || [] : [];
        setOrgs(orgList);
        if (adminsRes.success) {
          const orgMap = new Map(orgList.map((o) => [String(o._id), o]));
          const rawAdmins: User[] = adminsRes.data.data || [];
          setAdmins(
            rawAdmins.map((u) => ({
              ...u,
              organization:
                u.organization ||
                (u.organizationId ? orgMap.get(String(u.organizationId)) || null : null),
            }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch monitoring overview", err);
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  const summary = useMemo(() => {
    const proActive = orgs.filter(
      (o) => isProOrg(o) && o.subscriptionStatus === "active"
    );
    const freeCount = orgs.filter((o) => !isProOrg(o)).length;
    const expiringOrExpired = orgs.filter((o) => {
      if (!isProOrg(o)) return false;
      if (o.subscriptionStatus === "expired") return true;
      if (!o.subscriptionEndsAt) return false;
      const days = Math.ceil(
        (new Date(o.subscriptionEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return days <= 14;
    }).length;

    return {
      totalAdmins: admins.length,
      proActiveCount: proActive.length,
      freeCount,
      expiringOrExpired,
    };
  }, [admins, orgs]);

  const kpis = [
    {
      label: "Main Admins",
      value: summary.totalAdmins.toString(),
      icon: Users,
      iconBg: "bg-[#EBF3EE] text-[#163324]",
      sub: "Business owners",
    },
    {
      label: "Pro (Active)",
      value: summary.proActiveCount.toString(),
      icon: Crown,
      iconBg: "bg-[#FAF4ED] text-[#9A6B2F]",
      sub: "Active premium plans",
    },
    {
      label: "Free Plan",
      value: summary.freeCount.toString(),
      icon: Gift,
      iconBg: "bg-[#F3F4F6] text-[#4B5563]",
      sub: "Standard workspaces",
    },
    {
      label: "Expiring / Expired Pro",
      value: summary.expiringOrExpired.toString(),
      icon: Clock,
      iconBg: "bg-[#FEF2F2] text-[#DC2626]",
      sub: "Within 14 days or expired",
    },
  ];

  // Prioritize Pro users first so expirations are immediately visible
  const highlightedAdmins = useMemo(() => {
    return [...admins]
      .sort((a, b) => {
        const aPro = isProOrg(a.organization) ? 1 : 0;
        const bPro = isProOrg(b.organization) ? 1 : 0;
        return bPro - aPro;
      })
      .slice(0, 8);
  }, [admins]);

  return (
    <AppLayout>
      <div className="space-y-8 pb-16">
        <header className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[#9A6B2F] text-xs font-bold uppercase tracking-widest">
            <Activity className="w-4 h-4" />
            Platform Overview
          </div>
          <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
            Users &amp; Subscriptions
          </h2>
          <p className="text-sm text-[#6B7280]">
            Track main business admins, their Free or Pro plan, and upcoming Pro expirations.
          </p>
        </header>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {kpis.map((kpi, index) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="premium-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${kpi.iconBg}`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                {kpi.label}
              </p>
              <p className="text-3xl font-bold text-[#122E22] mt-1">
                {loading ? "..." : kpi.value}
              </p>
              <p className="text-xs text-[#9CA3AF] mt-1">{kpi.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Main Admins Table + System Health */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 premium-card overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-center justify-between">
              <div>
                <h3 className="font-headlines text-lg font-bold text-[#122E22]">
                  Main Admins &amp; Plans
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Pro accounts sorted first with expiration dates
                </p>
              </div>
              <Link
                href="/users"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#163324] bg-[#EBF3EE] hover:bg-[#DDECE3] px-3.5 py-2 rounded-full transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Admin
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Business
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Phone
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Plan
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Expires
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center">
                        <Loader2 className="w-6 h-6 animate-spin text-[#163324] mx-auto" />
                      </td>
                    </tr>
                  ) : highlightedAdmins.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-sm text-[#6B7280]">
                        No main admins found.
                      </td>
                    </tr>
                  ) : (
                    highlightedAdmins.map((admin, idx) => {
                      const org = admin.organization;
                      const isPro = isProOrg(org);
                      const expiry = getExpiryMeta(org);
                      return (
                        <tr
                          key={`${admin._id}-${org?._id || idx}`}
                          className="hover:bg-[#F9FAFB] transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <p className="text-sm font-bold text-[#122E22]">{admin.name}</p>
                            <p className="text-xs text-[#6B7280]">{admin.email}</p>
                          </td>
                          <td className="px-5 py-3.5 text-sm font-medium text-[#122E22]">
                            {org?.name || "—"}
                          </td>
                          <td className="px-5 py-3.5 text-xs font-medium text-[#6B7280] whitespace-nowrap">
                            {admin.phone || org?.phone || "—"}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                isPro
                                  ? "bg-[#FAF4ED] text-[#9A6B2F] border border-[#C89D66]/40"
                                  : "bg-[#EBF3EE] text-[#163324]"
                              }`}
                            >
                              {isPro ? "Pro" : "Free"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`text-xs font-semibold ${
                                expiry.urgent ? "text-[#DC2626]" : "text-[#6B7280]"
                              }`}
                            >
                              {expiry.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="premium-card p-6 h-fit">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-headlines text-lg font-bold text-[#122E22]">
                System Health
              </h3>
              {monitoringEnabled && (
                <div className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse" />
              )}
            </div>
            <div className="space-y-3">
              {healthStatus.map((service: ServiceHealth) => (
                <div
                  key={service.name}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#122E22]">
                      {service.name}
                    </p>
                    <p
                      className={`text-xs font-bold ${
                        service.up ? "text-[#16A34A]" : "text-[#D97706]"
                      }`}
                    >
                      {service.status}
                    </p>
                  </div>
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      service.up ? "bg-[#16A34A]" : "bg-[#DC2626]"
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
