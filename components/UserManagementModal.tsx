"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Trash2,
  AlertCircle,
  User as UserIcon,
  Mail,
  Shield,
  Loader2,
  Camera,
} from "lucide-react";
import { User } from "@/lib/types";
import { api } from "@/lib/api-client";

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpdate: () => void;
  mode?: "edit" | "security" | "delete";
}

export function UserManagementModal({
  isOpen,
  onClose,
  user,
  onUpdate,
  mode: initialMode = "edit",
}: UserManagementModalProps) {
  const [activeTab, setActiveTab] = useState<"edit" | "security" | "delete">(initialMode);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    photoUrl: "",
    isEmailVerified: false,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "STAFF",
        photoUrl: (user as any).photoUrl || "",
        isEmailVerified: user.isEmailVerified || false,
      });
      setActiveTab(initialMode);
      setConfirmEmail("");
      setError(null);
    }
  }, [user, initialMode, isOpen]);

  const handleUpdate = async () => {
    if (!user?._id) return;
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        organizationId: user.organizationId,
      };
      const res = await api.put(`/users/${user._id}/admin`, payload);
      if (res.success) {
        onUpdate();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!user?._id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.delete(`/users/${user._id}/admin`);
      if (res.success) {
        onUpdate();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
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
        setFormData({ ...formData, photoUrl: result.data.url });
      } else {
        throw new Error(result.message || "Upload failed");
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  if (!user) return null;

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
                  {formData.photoUrl || (user as any).photoUrl ? (
                    <img
                      src={formData.photoUrl || (user as any).photoUrl}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user.name.charAt(0)
                  )}
                </div>
                <div>
                  <h3 className="font-headlines text-lg font-bold">{user.name}</h3>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C89D66]">
                    Manage User &amp; Access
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
                { id: "edit", label: "Details", icon: UserIcon },
                { id: "security", label: "Role", icon: Shield },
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
                      onClick={() => document.getElementById("user-avatar-upload")?.click()}
                    >
                      <div className="w-16 h-16 rounded-full bg-[#EBF3EE] border border-[#163324]/15 flex items-center justify-center overflow-hidden">
                        {uploading ? (
                          <Loader2 className="w-5 h-5 animate-spin text-[#163324]" />
                        ) : formData.photoUrl || (user as any).photoUrl ? (
                          <img
                            src={formData.photoUrl || (user as any).photoUrl}
                            alt="Avatar Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon className="w-6 h-6 text-[#163324]" />
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all rounded-full">
                          <Camera className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <input
                        type="file"
                        id="user-avatar-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#122E22]">
                        Profile Photo
                      </h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Click to upload a profile photo for this user.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm text-[#122E22] focus:outline-none focus:border-[#163324]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2.5 text-sm text-[#122E22] focus:outline-none focus:border-[#163324]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#122E22]">
                        Email Verification
                      </h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Manually mark this user&apos;s email as verified.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, isEmailVerified: !formData.isEmailVerified })
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        formData.isEmailVerified ? "bg-[#163324]" : "bg-[#D1D5DB]"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          formData.isEmailVerified ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block">
                    System Role
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: "ORG_ADMIN", label: "Org Admin", desc: "Business owner access" },
                      { id: "STAFF", label: "Staff", desc: "Standard business staff" },
                    ].map((role) => {
                      const selected = formData.role === role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, role: role.id })}
                          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                            selected
                              ? "bg-[#EBF3EE] border-[#163324] text-[#163324]"
                              : "bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280] hover:border-[#C89D66]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <UserIcon
                              className={`w-4 h-4 ${selected ? "text-[#163324]" : "text-[#9CA3AF]"}`}
                            />
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-[#122E22]">
                                {role.label}
                              </p>
                              <p className="text-xs text-[#6B7280] mt-0.5">{role.desc}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "delete" && (
                <div className="space-y-4">
                  <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-2xl flex items-start gap-3.5">
                    <Trash2 className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-[#DC2626]">
                        Delete {user.name}?
                      </h4>
                      <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                        This permanently removes the user account. If this user is an Org Admin,
                        access to their business workspace may be affected.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                    <p className="text-xs text-[#6B7280]">
                      Type{" "}
                      <span className="text-[#122E22] font-mono font-bold select-all">
                        {user.email}
                      </span>{" "}
                      to confirm.
                    </p>
                    <input
                      type="text"
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      placeholder={user.email}
                      className="mt-2.5 w-full bg-white border border-[#E5E7EB] rounded-full px-4 py-2.5 text-sm font-mono text-[#122E22] focus:outline-none focus:border-[#DC2626]"
                    />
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
                  disabled={loading || confirmEmail.trim() !== user.email}
                  className="px-5 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete Account
                </button>
              ) : (
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="px-6 py-2.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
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
