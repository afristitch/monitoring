"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  ScrollText,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { useState } from "react";

const LOGO_URL =
  "https://res.cloudinary.com/dewxjdmd2/image/upload/v1795690192/sewdigital/brand/stitch-logo-bottle-green.png";

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Users, label: "Main Admins", href: "/users" },
  { icon: Building2, label: "Businesses", href: "/organizations" },
  { icon: Bell, label: "Notifications", href: "/notifications" },
  { icon: ScrollText, label: "System Logs", href: "/logs" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    if (showLogoutConfirm) {
      logout();
    } else {
      setShowLogoutConfirm(true);
      setTimeout(() => setShowLogoutConfirm(false), 3000);
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="h-screen bg-[#0E2419] border-r border-[#C89D66]/20 flex flex-col fixed left-0 top-0 z-40 text-white"
    >
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-full border-2 border-[#C89D66] bg-[#163324] flex items-center justify-center overflow-hidden shrink-0">
            <img
              src={LOGO_URL}
              alt="SewDigital"
              className="w-full h-full object-cover"
            />
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="overflow-hidden"
            >
              <h1 className="font-headlines text-lg font-bold tracking-tight text-white whitespace-nowrap">
                SewDigital
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#C89D66]">
                Admin Console
              </p>
            </motion.div>
          )}
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#163324] hover:bg-[#0E2419] rounded-full border border-[#C89D66]/60 flex items-center justify-center text-white shadow-md hover:scale-110 transition-all z-50 cursor-pointer"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 group relative",
                  isActive
                    ? "bg-[#163324] text-white border border-[#C89D66]/40"
                    : "text-white/65 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 shrink-0 transition-transform duration-200",
                    isActive ? "text-[#C89D66]" : "group-hover:scale-105"
                  )}
                />
                {!isCollapsed && (
                  <span className="font-semibold text-sm whitespace-nowrap">
                    {item.label}
                  </span>
                )}
                {isActive && !isCollapsed && (
                  <div className="ml-auto w-1.5 h-4 bg-[#C89D66] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-white/10">
        {!isCollapsed && (
          <div className="flex items-center gap-3 mb-5 px-2">
            <div className="w-8 h-8 rounded-full bg-[#C89D66]/20 border border-[#C89D66]/50 text-[#C89D66] flex items-center justify-center text-xs font-bold shrink-0">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || "Super Admin"}
              </p>
              <p className="text-[10px] text-[#C89D66] truncate uppercase tracking-widest font-bold">
                Platform Admin
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200",
            showLogoutConfirm
              ? "bg-red-500/20 text-red-300 border border-red-400/30"
              : "text-white/65 hover:text-red-300 hover:bg-red-500/10"
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && (
            <span className="font-semibold text-sm whitespace-nowrap">
              {showLogoutConfirm ? "Confirm Logout?" : "Logout"}
            </span>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
