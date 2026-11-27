"use client";

import { useEffect, useState, use } from "react";
import { AppLayout } from "@/components/AppLayout";
import { api } from "@/lib/api-client";
import { Organization } from "@/lib/types";
import { formatDate, isProOrg } from "@/lib/utils";
import {
  Building2,
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Crown,
  Gift,
  Clock,
  ShieldCheck,
  Loader2,
  Settings2,
} from "lucide-react";
import Link from "next/link";
import { ManagementModal } from "@/components/ManagementModal";

function formatSubscriptionExpiry(org: Organization) {
  if (!isProOrg(org)) {
    return { label: "No expiry (Free plan)", urgent: false };
  }
  if (!org.subscriptionEndsAt) {
    return { label: "No expiry date set", urgent: false };
  }
  const end = new Date(org.subscriptionEndsAt);
  const diffDays = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const dateStr = formatDate(org.subscriptionEndsAt);
  if (diffDays < 0) return { label: `${dateStr} (Expired)`, urgent: true };
  if (diffDays <= 14) return { label: `${dateStr} (${diffDays}d left)`, urgent: true };
  return { label: `${dateStr} (${diffDays}d left)`, urgent: false };
}

export default function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  // Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "subscription" | "delete">("edit");

  const fetchData = async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    try {
      const orgRes = await api.get(`/organization/${id}`);
      if (orgRes.success) {
        setOrganization(orgRes.data);
      }
    } catch (err) {
      console.error("Failed to fetch organization details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#163324]" />
        </div>
      </AppLayout>
    );
  }

  if (!organization) {
    return (
      <AppLayout>
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-sm text-[#6B7280]">Organization not found.</p>
          <Link
            href="/organizations"
            className="text-sm font-semibold text-[#163324] hover:underline flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Directory
          </Link>
        </div>
      </AppLayout>
    );
  }

  const isPro = isProOrg(organization);
  const subStatus = organization.subscriptionStatus || "active";
  const expiry = formatSubscriptionExpiry(organization);

  return (
    <AppLayout>
      <div className="space-y-8 pb-20 text-[#122E22]">
        <Link
          href="/organizations"
          className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#163324] transition-colors text-xs font-bold uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </Link>

        {/* Profile Header */}
        <header className="premium-card p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-[#EBF3EE] border border-[#163324]/15 flex items-center justify-center overflow-hidden shrink-0">
              {organization.logoUrl ? (
                <img
                  src={organization.logoUrl}
                  alt={organization.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-9 h-9 text-[#163324]" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
                  {organization.name}
                </h2>
                {isPro ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FAF4ED] text-[#9A6B2F] border border-[#C89D66]/45">
                    <Crown className="w-3.5 h-3.5" />
                    Pro
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#EBF3EE] text-[#163324]">
                    <Gift className="w-3.5 h-3.5" />
                    Free
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[#6B7280] text-sm">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[#9CA3AF]" />
                  {organization.email || "No email"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-[#9CA3AF]" />
                  {organization.phone || "No phone"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#9CA3AF]" />
                  Joined {formatDate(organization.createdAt || "")}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setModalMode("subscription");
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 self-start md:self-center"
          >
            <Settings2 className="w-4 h-4" />
            Manage Subscription
          </button>
        </header>

        {/* Subscription Overview */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="premium-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-xl bg-[#FAF4ED] text-[#9A6B2F]">
                {isPro ? <Crown className="w-5 h-5" /> : <Gift className="w-5 h-5" />}
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Subscription Plan
            </p>
            <p className="text-2xl font-bold text-[#122E22] mt-1">
              {isPro ? "Pro" : "Free"}
            </p>
          </div>

          <div className="premium-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-xl bg-[#EBF3EE] text-[#163324]">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Subscription Status
            </p>
            <p className="text-2xl font-bold text-[#122E22] capitalize mt-1">
              {subStatus}
            </p>
          </div>

          <div className="premium-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-xl bg-[#EBF3EE] text-[#163324]">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Subscription Ends
            </p>
            <p
              className={`text-xl font-bold mt-1 ${
                expiry.urgent ? "text-[#DC2626]" : "text-[#122E22]"
              }`}
            >
              {expiry.label}
            </p>
          </div>
        </section>
      </div>

      <ManagementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        organization={organization}
        mode={modalMode}
        onUpdate={fetchData}
      />
    </AppLayout>
  );
}
