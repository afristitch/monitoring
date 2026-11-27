"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api-client";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { SearchableSelect } from "@/components/SearchableSelect";

const LOGO_URL =
  "https://res.cloudinary.com/dewxjdmd2/image/upload/v1795690192/sewdigital/brand/stitch-logo-bottle-green.png";
const HERO_PATTERN_URL =
  "https://res.cloudinary.com/dewxjdmd2/image/upload/v1795691877/sewdigital/brand/hero-pattern.jpg";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { activeEnvId, setActiveEnvId, environments } = useSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.success) {
        const superAdminMembership = response.data.memberships?.find(
          (m: any) => m.role === "SUPER_ADMIN"
        );
        if (!superAdminMembership) {
          setError("Access Denied: SuperAdmin privileges required.");
          return;
        }

        if (superAdminMembership.organization) {
          response.data.organization = superAdminMembership.organization;
        }

        response.data.user.role = "SUPER_ADMIN";
        login(response.data);
      } else {
        setError(response.message || "Invalid credentials");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden bg-[#0E2419]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url('${HERO_PATTERN_URL}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E2419]/75 via-[#0E2419]/90 to-[#0E2419]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-full border-2 border-[#C89D66] bg-[#163324] items-center justify-center mb-5 overflow-hidden shadow-xl">
            <img
              src={LOGO_URL}
              alt="SewDigital"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="font-headlines text-3xl font-bold text-white tracking-tight mb-1">
            SewDigital
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89D66]">
            Admin Console
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 shadow-2xl relative text-[#122E22]">
          <div className="absolute top-4 right-4 z-10 scale-90 origin-top-right">
            <SearchableSelect
              options={environments.map((e) => ({ _id: e.id, name: e.name }))}
              value={activeEnvId}
              onChange={(id) => setActiveEnvId(id)}
              showAllOption={false}
              searchable={false}
              className="!bg-[#F9FAFB] !border-[#E5E7EB] !text-[#122E22]"
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-3 text-sm text-[#122E22] focus:outline-none focus:border-[#163324] transition-all"
                placeholder="admin@sewdigital.app"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-3 text-sm text-[#122E22] focus:outline-none focus:border-[#163324] transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full bg-[#163324] hover:bg-[#0E2419] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
