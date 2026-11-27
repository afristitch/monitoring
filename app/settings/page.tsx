"use client";

import { AppLayout } from "@/components/AppLayout";
import {
  Settings,
  Globe,
  ShieldCheck,
  Activity,
  RefreshCw,
  Clock,
  Save,
  Lock,
  Loader2,
  ShieldAlert,
  Info,
  Smartphone,
  Bell,
  Download,
} from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { useAuth } from "@/context/AuthContext";
import { ServiceHealth } from "@/context/types";
import { useState, useEffect } from "react";
import { SearchableSelect } from "@/components/SearchableSelect";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user } = useAuth();
  const {
    environments,
    environmentsHealth,
    activeEnvId,
    activeEnvironment,
    setActiveEnvId,
    monitoringEnabled,
    setMonitoringEnabled,
    setCheckInterval,
    checkInterval,
    healthStatus,
    lastChecked,
    refreshHealth,
    pingEnvironment,
    monitorLocal,
    maintenanceMode,
    maintenanceMessage: providerMaintenanceMessage,
    setMaintenanceMode,
    latestIosVersion: providerIosVersion,
    latestAndroidVersion: providerAndroidVersion,
    iosUpdateUrl: providerIosUrl,
    androidUpdateUrl: providerAndroidUrl,
    forceUpdate: providerForceUpdate,
    updateAppVersions,
  } = useSettings();

  const [pinging, setPinging] = useState<Record<string, boolean>>({});
  const [localMaintenanceMessage, setLocalMaintenanceMessage] = useState(
    providerMaintenanceMessage
  );
  const [savingMaintenance, setSavingMaintenance] = useState(false);

  const [localIosVersion, setLocalIosVersion] = useState(providerIosVersion);
  const [localAndroidVersion, setLocalAndroidVersion] = useState(providerAndroidVersion);
  const [localIosUrl, setLocalIosUrl] = useState(providerIosUrl);
  const [localAndroidUrl, setLocalAndroidUrl] = useState(providerAndroidUrl);
  const [localForceUpdate, setLocalForceUpdate] = useState(providerForceUpdate);
  const [notifyUsers, setNotifyUsers] = useState(false);
  const [releasing, setReleasing] = useState(false);

  useEffect(() => {
    setLocalIosVersion(providerIosVersion);
    setLocalAndroidVersion(providerAndroidVersion);
    setLocalIosUrl(providerIosUrl);
    setLocalAndroidUrl(providerAndroidUrl);
    setLocalForceUpdate(providerForceUpdate);
  }, [
    providerIosVersion,
    providerAndroidVersion,
    providerIosUrl,
    providerAndroidUrl,
    providerForceUpdate,
  ]);

  useEffect(() => {
    setLocalMaintenanceMessage(providerMaintenanceMessage);
  }, [providerMaintenanceMessage]);

  const handlePing = async (id: string) => {
    setPinging((prev) => ({ ...prev, [id]: true }));
    try {
      await pingEnvironment(id);
    } finally {
      setPinging((prev) => ({ ...prev, [id]: false }));
    }
  };

  const isGlobalUp = Object.values(environmentsHealth).every((h) => h.up);
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  return (
    <AppLayout>
      <div className="space-y-8 pb-20 text-[#122E22]">
        <header className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[#9A6B2F] text-xs font-bold uppercase tracking-widest">
            <Settings className="w-4 h-4" />
            Control Panel
          </div>
          <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
            Platform Settings
          </h2>
          <p className="text-sm text-[#6B7280]">
            Manage API environments, health monitoring, maintenance mode, and mobile releases.
          </p>
        </header>

        {/* Environments Grid */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#EBF3EE] rounded-lg text-[#163324]">
              <Globe className="w-4 h-4" />
            </div>
            <h3 className="font-headlines text-base font-bold text-[#122E22]">
              API Environments
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {environments.map((env) => {
              const health = environmentsHealth[env.id] || { up: true, latency: 0 };
              const isActive = env.id === activeEnvId;
              const isDisabled = env.id === "local" && !monitorLocal;

              return (
                <div
                  key={env.id}
                  onClick={() => !isDisabled && setActiveEnvId(env.id)}
                  className={cn(
                    "p-5 rounded-2xl border transition-all duration-200 cursor-pointer",
                    isDisabled
                      ? "bg-[#F9FAFB] border-[#E5E7EB] opacity-50 cursor-not-allowed"
                      : isActive
                      ? "bg-white border-[#163324] ring-2 ring-[#163324]/15 shadow-sm"
                      : "bg-white border-[#E5E7EB] hover:border-[#C89D66]"
                  )}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "p-2 rounded-lg",
                          isActive
                            ? "bg-[#163324] text-white"
                            : "bg-[#EBF3EE] text-[#163324]"
                        )}
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#122E22]">{env.name}</h4>
                        {isActive && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A6B2F]">
                            Active Environment
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-2.5 h-2.5 rounded-full",
                          health.up ? "bg-[#16A34A]" : "bg-[#DC2626] animate-pulse"
                        )}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePing(env.id);
                        }}
                        disabled={pinging[env.id] || isDisabled}
                        className="p-1.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] hover:border-[#163324] text-[#6B7280] hover:text-[#163324] transition-all disabled:opacity-40 cursor-pointer"
                        title="Ping Environment"
                      >
                        {pinging[env.id] ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] font-semibold">Status</span>
                      <span
                        className={cn(
                          "font-bold uppercase",
                          isDisabled
                            ? "text-[#9CA3AF]"
                            : health.up
                            ? "text-[#16A34A]"
                            : "text-[#DC2626]"
                        )}
                      >
                        {isDisabled ? "Disabled" : health.up ? "Online" : "Offline"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] font-semibold">Latency</span>
                      <span className="font-mono text-[#122E22] font-semibold">
                        {isDisabled ? "—" : `${health.latency}ms`}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#6B7280] break-all bg-[#F9FAFB] px-3 py-2 rounded-xl border border-[#E5E7EB]">
                      {env.baseUrl}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Health Stream */}
        <section className="premium-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#EBF3EE] rounded-xl text-[#163324]">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headlines text-base font-bold text-[#122E22]">
                  Health Stream
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {lastChecked
                    ? `Last checked: ${lastChecked.toLocaleTimeString()}`
                    : "Checking services..."}
                </p>
              </div>
            </div>

            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold",
                isGlobalUp
                  ? "bg-[#EAF9EE] text-[#16A34A]"
                  : "bg-[#FEF2F2] text-[#DC2626]"
              )}
            >
              {isGlobalUp ? "All Systems Operational" : "Outage Detected"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {healthStatus.map((service: ServiceHealth) => (
              <div
                key={service.name}
                className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    {service.name}
                  </p>
                  <p
                    className={cn(
                      "text-sm font-bold mt-0.5",
                      service.up ? "text-[#122E22]" : "text-[#DC2626]"
                    )}
                  >
                    {service.status}
                  </p>
                </div>
                <div
                  className={cn(
                    "w-3 h-3 rounded-full",
                    service.up ? "bg-[#16A34A]" : "bg-[#DC2626] animate-pulse"
                  )}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Active Workspace + Monitoring Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="premium-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-[#EBF3EE] rounded-xl text-[#163324]">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="font-headlines text-base font-bold text-[#122E22]">
                Active Workspace
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
                  Selected Environment
                </label>
                <SearchableSelect
                  options={environments.map((e) => ({ _id: e.id, name: e.name }))}
                  value={activeEnvId}
                  onChange={(id) => setActiveEnvId(id)}
                  searchable={false}
                  showAllOption={false}
                  className="!bg-[#F9FAFB] !border-[#E5E7EB] !text-[#122E22]"
                />
              </div>

              {activeEnvironment && (
                <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                  <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">
                    Base API URL
                  </p>
                  <p className="text-xs font-mono text-[#122E22] break-all">
                    {activeEnvironment.baseUrl}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="premium-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#EBF3EE] rounded-xl text-[#163324]">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-headlines text-base font-bold text-[#122E22]">
                  Monitoring
                </h3>
              </div>

              <span
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold",
                  isGlobalUp
                    ? "bg-[#EAF9EE] text-[#16A34A]"
                    : "bg-[#FEF2F2] text-[#DC2626]"
                )}
              >
                {isGlobalUp ? "UP" : "DOWN"}
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-[#122E22]">Global Pulse Checks</p>
                    {!isSuperAdmin && <Lock className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-[#6B7280]">Pulse Rate:</span>
                    <div className="w-28">
                      <SearchableSelect
                        options={[
                          { _id: "30", name: "30s" },
                          { _id: "60", name: "60s" },
                          { _id: "300", name: "5m" },
                          { _id: "600", name: "10m" },
                          { _id: "1800", name: "30m" },
                        ]}
                        value={checkInterval.toString()}
                        onChange={(val) => setCheckInterval(parseInt(val))}
                        searchable={false}
                        showAllOption={false}
                        disabled={!isSuperAdmin}
                        className="!bg-[#F9FAFB] !border-[#E5E7EB] !text-[#122E22]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  disabled={!isSuperAdmin}
                  onClick={() => setMonitoringEnabled(!monitoringEnabled)}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer",
                    monitoringEnabled ? "bg-[#163324]" : "bg-[#D1D5DB]",
                    !isSuperAdmin && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                      monitoringEnabled ? "left-7" : "left-1"
                    )}
                  />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF4ED] border border-[#C89D66]/35">
                <p className="text-[11px] font-bold text-[#9A6B2F] uppercase tracking-wider">
                  Pulse Frequency
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Checking health every {checkInterval}s across active environments.
                </p>
              </div>

              <button
                onClick={() => refreshHealth()}
                className="w-full py-3 bg-[#EBF3EE] hover:bg-[#DDECE3] text-[#163324] rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Force Sync Now
              </button>
            </div>
          </section>

          {/* Maintenance Mode */}
          <section className="premium-card p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#FEF2F2] rounded-xl text-[#DC2626]">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headlines text-base font-bold text-[#122E22]">
                    System Guard
                  </h3>
                  <p className="text-xs text-[#6B7280]">Public Traffic Control</p>
                </div>
              </div>

              <span
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold",
                  maintenanceMode
                    ? "bg-[#FEF2F2] text-[#DC2626]"
                    : "bg-[#EAF9EE] text-[#16A34A]"
                )}
              >
                {maintenanceMode ? "Maintenance Active" : "System Live"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                  <div>
                    <p className="text-sm font-bold text-[#122E22]">Global Maintenance Mode</p>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Redirects app users to a maintenance screen.
                    </p>
                  </div>
                  <button
                    disabled={!isSuperAdmin || savingMaintenance}
                    onClick={() =>
                      setMaintenanceMode(!maintenanceMode, localMaintenanceMessage)
                    }
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative shrink-0 cursor-pointer",
                      maintenanceMode ? "bg-[#DC2626]" : "bg-[#D1D5DB]",
                      (!isSuperAdmin || savingMaintenance) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                        maintenanceMode ? "left-7" : "left-1"
                      )}
                    />
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF4ED] border border-[#C89D66]/35 space-y-1.5">
                  <div className="flex items-center gap-2 text-[#9A6B2F]">
                    <Info className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      SuperAdmin Notice
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] leading-relaxed">
                    While maintenance is active, only SuperAdmins can bypass the block. Update the
                    display message before enabling.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                  Public Display Message
                </label>
                <textarea
                  value={localMaintenanceMessage}
                  onChange={(e) => setLocalMaintenanceMessage(e.target.value)}
                  disabled={!isSuperAdmin || savingMaintenance}
                  placeholder="We are currently performing scheduled maintenance..."
                  className="w-full h-28 bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 text-sm text-[#122E22] focus:border-[#163324] outline-none resize-none"
                />

                <button
                  disabled={
                    !isSuperAdmin ||
                    savingMaintenance ||
                    localMaintenanceMessage === providerMaintenanceMessage
                  }
                  onClick={async () => {
                    setSavingMaintenance(true);
                    try {
                      await setMaintenanceMode(maintenanceMode, localMaintenanceMessage);
                    } finally {
                      setSavingMaintenance(false);
                    }
                  }}
                  className="w-full py-3.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  {savingMaintenance ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Guard Message
                </button>
              </div>
            </div>
          </section>

          {/* App Distribution & Releases */}
          <section className="premium-card p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#FAF4ED] rounded-xl text-[#9A6B2F]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headlines text-base font-bold text-[#122E22]">
                    App Distribution
                  </h3>
                  <p className="text-xs text-[#6B7280]">Mobile Release Control</p>
                </div>
              </div>

              <span className="text-xs font-bold text-[#163324] bg-[#EBF3EE] px-3 py-1 rounded-full">
                Current: iOS {providerIosVersion || "—"} / Android{" "}
                {providerAndroidVersion || "—"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                      Latest iOS
                    </label>
                    <input
                      type="text"
                      value={localIosVersion}
                      onChange={(e) => setLocalIosVersion(e.target.value)}
                      disabled={!isSuperAdmin || releasing}
                      placeholder="0.7.0"
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-2.5 text-sm text-[#122E22] focus:border-[#163324] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">
                      Latest Android
                    </label>
                    <input
                      type="text"
                      value={localAndroidVersion}
                      onChange={(e) => setLocalAndroidVersion(e.target.value)}
                      disabled={!isSuperAdmin || releasing}
                      placeholder="0.7.0"
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-2.5 text-sm text-[#122E22] focus:border-[#163324] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                    <Download className="w-3.5 h-3.5" />
                    iOS Update URL
                  </label>
                  <input
                    type="text"
                    value={localIosUrl}
                    onChange={(e) => setLocalIosUrl(e.target.value)}
                    disabled={!isSuperAdmin || releasing}
                    placeholder="https://apps.apple.com/..."
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-2.5 text-xs font-mono text-[#122E22] focus:border-[#163324] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                    <Download className="w-3.5 h-3.5" />
                    Android Update URL
                  </label>
                  <input
                    type="text"
                    value={localAndroidUrl}
                    onChange={(e) => setLocalAndroidUrl(e.target.value)}
                    disabled={!isSuperAdmin || releasing}
                    placeholder="https://play.google.com/..."
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-2.5 text-xs font-mono text-[#122E22] focus:border-[#163324] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#122E22]">
                        Critical Update (Forced)
                      </p>
                      <p className="text-xs text-[#6B7280]">Blocks old app versions</p>
                    </div>
                    <button
                      disabled={!isSuperAdmin || releasing}
                      onClick={() => setLocalForceUpdate(!localForceUpdate)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative shrink-0 cursor-pointer",
                        localForceUpdate ? "bg-[#163324]" : "bg-[#D1D5DB]",
                        (!isSuperAdmin || releasing) && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div
                        className={cn(
                          "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                          localForceUpdate ? "left-7" : "left-1"
                        )}
                      />
                    </button>
                  </div>

                  <hr className="border-[#E5E7EB]" />

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Bell
                          className={cn(
                            "w-3.5 h-3.5",
                            notifyUsers ? "text-[#9A6B2F]" : "text-[#9CA3AF]"
                          )}
                        />
                        <p className="text-sm font-bold text-[#122E22]">
                          Broadcast Update Alert
                        </p>
                      </div>
                      <p className="text-xs text-[#6B7280]">Send push notifications</p>
                    </div>
                    <button
                      disabled={!isSuperAdmin || releasing}
                      onClick={() => setNotifyUsers(!notifyUsers)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative shrink-0 cursor-pointer",
                        notifyUsers ? "bg-[#C89D66]" : "bg-[#D1D5DB]",
                        (!isSuperAdmin || releasing) && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div
                        className={cn(
                          "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                          notifyUsers ? "left-7" : "left-1"
                        )}
                      />
                    </button>
                  </div>
                </div>

                <button
                  disabled={
                    !isSuperAdmin ||
                    releasing ||
                    (localIosVersion === providerIosVersion &&
                      localAndroidVersion === providerAndroidVersion &&
                      localIosUrl === providerIosUrl &&
                      localAndroidUrl === providerAndroidUrl &&
                      localForceUpdate === providerForceUpdate &&
                      !notifyUsers)
                  }
                  onClick={async () => {
                    setReleasing(true);
                    try {
                      await updateAppVersions({
                        latestIosVersion: localIosVersion,
                        latestAndroidVersion: localAndroidVersion,
                        iosUpdateUrl: localIosUrl,
                        androidUpdateUrl: localAndroidUrl,
                        forceUpdate: localForceUpdate,
                        notifyUsers,
                      });
                      setNotifyUsers(false);
                    } finally {
                      setReleasing(false);
                    }
                  }}
                  className="w-full py-3.5 bg-[#163324] hover:bg-[#0E2419] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  {releasing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Smartphone className="w-4 h-4" />
                  )}
                  {notifyUsers ? "Release & Notify All Users" : "Sync App Versions"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
