"use client";

import { Sidebar } from "./Sidebar";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/SettingsProvider";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { environmentsHealth, environments, activeEnvId, monitorLocal } = useSettings();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#0E2419] flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.06, 1], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="font-headlines text-[#C89D66] text-2xl font-bold tracking-wide"
        >
          SewDigital
        </motion.div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] text-[#122E22] overflow-hidden font-body relative">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Environment Status Pill */}
      <div className="fixed top-5 right-8 z-[100] flex items-center gap-2">
        <div className="p-1.5 flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#E5E7EB] shadow-sm rounded-2xl">
          {environments.map((env) => {
            const health = environmentsHealth[env.id] || { up: true, latency: 0 };
            const isActive = env.id === activeEnvId;
            const shortCode = env.name.charAt(0);
            const isDisabled = env.id === "local" && !monitorLocal;

            return (
              <div
                key={env.id}
                title={
                  isDisabled
                    ? `${env.name}: Monitoring disabled`
                    : `${env.name}: ${health.up ? "Up" : "Down"} (${health.latency || 0}ms)`
                }
                className={cn(
                  "relative flex items-center justify-center w-8 h-8 rounded-xl border transition-all duration-200",
                  isDisabled
                    ? "bg-[#F9FAFB] border-[#E5E7EB] opacity-40"
                    : isActive
                    ? "bg-[#163324] border-[#163324] text-white shadow-sm"
                    : "bg-[#F9FAFB] border-[#E5E7EB] text-[#122E22]"
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-bold",
                    isDisabled
                      ? "text-[#9CA3AF]"
                      : !health.up
                      ? "text-red-500 animate-pulse"
                      : isActive
                      ? "text-white"
                      : "text-[#122E22]"
                  )}
                >
                  {shortCode}
                </span>

                <div
                  className={cn(
                    "absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white",
                    isDisabled
                      ? "bg-[#D1D5DB]"
                      : health.up
                      ? "bg-[#16A34A]"
                      : "bg-[#DC2626]"
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>

      <main
        className={cn(
          "flex-1 transition-all duration-250 min-h-screen overflow-y-auto",
          isCollapsed ? "pl-20" : "pl-64"
        )}
      >
        <div className="max-w-7xl mx-auto p-8 lg:p-10">{children}</div>
      </main>
    </div>
  );
}
