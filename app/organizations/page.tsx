"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { api } from "@/lib/api-client";
import { Organization } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  Building2,
  Search,
  MoreVertical,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Trash2,
  Edit3,
  Crown,
  Gift,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Pagination } from "@/components/Pagination";
import { ManagementModal } from "@/components/ManagementModal";

function getExpiryDisplay(org: Organization) {
  if (org.subscriptionPlan !== "premium") {
    return { text: "—", urgent: false };
  }
  if (!org.subscriptionEndsAt) {
    return { text: "No expiry set", urgent: false };
  }
  const end = new Date(org.subscriptionEndsAt);
  const diffDays = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const dateStr = formatDate(org.subscriptionEndsAt);
  if (diffDays < 0) return { text: `${dateStr} (Expired)`, urgent: true };
  if (diffDays <= 14) return { text: `${dateStr} (${diffDays}d left)`, urgent: true };
  return { text: `${dateStr} (${diffDays}d left)`, urgent: false };
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "premium" | "free">("all");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const ITEMS_PER_PAGE = 15;

  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "subscription" | "delete">("edit");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const fetchOrganizations = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/organization/all?search=${encodeURIComponent(search)}&limit=500&status=${statusFilter}`
      );
      if (response.success) {
        setOrganizations(response.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch organizations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchOrganizations, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const filteredOrgs = useMemo(() => {
    if (planFilter === "all") return organizations;
    return organizations.filter((o) =>
      planFilter === "premium"
        ? o.subscriptionPlan === "premium"
        : o.subscriptionPlan !== "premium"
    );
  }, [organizations, planFilter]);

  useEffect(() => {
    setTotalPages(Math.max(1, Math.ceil(filteredOrgs.length / ITEMS_PER_PAGE)));
  }, [filteredOrgs.length]);

  const paginatedOrgs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrgs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrgs, currentPage]);

  const openModal = (org: Organization, mode: "edit" | "subscription" | "delete") => {
    setSelectedOrg(org);
    setModalMode(mode);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  return (
    <AppLayout>
      <div className="space-y-8 pb-20">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-[#9A6B2F] text-xs font-bold uppercase tracking-widest">
              <Building2 className="w-4 h-4" />
              Businesses
            </div>
            <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
              Organizations &amp; Subscriptions
            </h2>
            <p className="text-sm text-[#6B7280]">
              Manage Free and Pro plans, expiration dates, and business details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Plan Filter */}
            <div className="inline-flex bg-white border border-[#E5E7EB] rounded-full p-1">
              {(
                [
                  { key: "all", label: "All" },
                  { key: "premium", label: "Pro" },
                  { key: "free", label: "Free" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setPlanFilter(tab.key);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    planFilter === tab.key
                      ? "bg-[#163324] text-white"
                      : "text-[#6B7280] hover:text-[#122E22]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white border border-[#E5E7EB] rounded-full px-4 py-2 text-xs font-semibold text-[#122E22] focus:outline-none focus:border-[#163324]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search business..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white border border-[#E5E7EB] rounded-full pl-11 pr-4 py-2.5 text-sm text-[#122E22] focus:outline-none focus:border-[#163324] transition-all"
              />
            </div>
          </div>
        </header>

        <div className="premium-card overflow-visible">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Business
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Contact
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Plan
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Expires
                  </th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <Loader2 className="w-7 h-7 animate-spin text-[#163324] mx-auto" />
                    </td>
                  </tr>
                ) : paginatedOrgs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-sm text-[#6B7280]">
                      No businesses found.
                    </td>
                  </tr>
                ) : (
                  paginatedOrgs.map((org, index) => {
                    const isPro = org.subscriptionPlan === "premium";
                    const displayStatus = org.subscriptionStatus || "active";
                    const expiry = getExpiryDisplay(org);

                    return (
                      <motion.tr
                        key={org._id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="hover:bg-[#F9FAFB] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#EBF3EE] border border-[#163324]/15 flex items-center justify-center font-bold text-[#163324] overflow-hidden shrink-0">
                              {org.logoUrl ? (
                                <img
                                  src={org.logoUrl}
                                  alt={org.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                org.name.charAt(0)
                              )}
                            </div>
                            <p className="text-sm font-bold text-[#122E22]">{org.name}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-[#122E22]">{org.email || "—"}</p>
                          <p className="text-xs text-[#6B7280]">{org.phone || "—"}</p>
                        </td>
                        <td className="px-6 py-4">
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
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                              displayStatus === "active"
                                ? "bg-[#EAF9EE] text-[#16A34A]"
                                : displayStatus === "expired"
                                ? "bg-[#FEF2F2] text-[#DC2626]"
                                : "bg-[#F3F4F6] text-[#6B7280]"
                            }`}
                          >
                            {displayStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-xs font-semibold ${
                              expiry.urgent ? "text-[#DC2626]" : "text-[#6B7280]"
                            }`}
                          >
                            {expiry.text}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/organizations/${org._id}`}
                              className="p-2 rounded-lg text-[#6B7280] hover:bg-[#EBF3EE] hover:text-[#163324] transition-all"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>

                            <div className={`relative ${openMenuId === org._id ? "z-[60]" : "z-0"}`}>
                              <button
                                onClick={() =>
                                  setOpenMenuId(
                                    openMenuId === org._id ? null : (org._id as string)
                                  )
                                }
                                className="p-2 rounded-lg text-[#6B7280] hover:bg-[#EBF3EE] hover:text-[#163324] transition-all cursor-pointer"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              <AnimatePresence>
                                {openMenuId === org._id && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-40"
                                      onClick={() => setOpenMenuId(null)}
                                    />
                                    {(() => {
                                      const openUpwards = index >= paginatedOrgs.length - 2;
                                      return (
                                        <motion.div
                                          initial={{ opacity: 0, scale: 0.95 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          exit={{ opacity: 0, scale: 0.95 }}
                                          className={`absolute right-0 w-48 bg-white border border-[#E5E7EB] rounded-xl shadow-xl z-50 py-1 overflow-hidden ${
                                            openUpwards ? "bottom-full mb-2" : "top-full mt-2"
                                          }`}
                                        >
                                          <button
                                            onClick={() => openModal(org, "edit")}
                                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#122E22] hover:bg-[#F9FAFB] text-left cursor-pointer"
                                          >
                                            <Edit3 className="w-3.5 h-3.5 text-[#163324]" />
                                            Edit Details
                                          </button>
                                          <button
                                            onClick={() => openModal(org, "subscription")}
                                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#122E22] hover:bg-[#F9FAFB] text-left cursor-pointer"
                                          >
                                            <ShieldCheck className="w-3.5 h-3.5 text-[#163324]" />
                                            Manage Plan
                                          </button>
                                          <div className="h-px bg-[#F3F4F6] my-1" />
                                          <button
                                            onClick={() => openModal(org, "delete")}
                                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] text-left cursor-pointer"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Delete
                                          </button>
                                        </motion.div>
                                      );
                                    })()}
                                  </>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      <ManagementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        organization={selectedOrg}
        mode={modalMode}
        onUpdate={fetchOrganizations}
      />
    </AppLayout>
  );
}
