"use client";

import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { api } from "@/lib/api-client";
import {
  ScrollText,
  FileText,
  Download,
  Search,
  RefreshCcw,
  Loader2,
  ChevronRight,
  Database,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDate } from "@/lib/utils";

interface LogFile {
  name: string;
  size: number;
  createdAt: string;
  updatedAt: string;
}

export default function LogsPage() {
  const [logFiles, setLogFiles] = useState<LogFile[]>([]);
  const [selectedLog, setSelectedLog] = useState<string | null>(null);
  const [logContent, setLogContent] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(false);

  useEffect(() => {
    fetchLogFiles();
  }, []);

  async function fetchLogFiles() {
    setLoading(true);
    try {
      const response = await api.get("/system/logs");
      if (response.success) {
        setLogFiles(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch log files", err);
    } finally {
      setLoading(false);
    }
  }

  async function viewLog(filename: string) {
    setSelectedLog(filename);
    setContentLoading(true);
    setLogContent("");
    try {
      const text = await api.getText(`/system/logs/${filename}`);
      setLogContent(text);
    } catch (err) {
      console.error("Failed to fetch log content", err);
      setLogContent("Error: Could not retrieve log content.");
    } finally {
      setContentLoading(false);
    }
  }

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logFiles;
    return logFiles.filter((file) => file.name.toLowerCase().includes(q));
  }, [logFiles, search]);

  function formatSize(bytes: number) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  return (
    <AppLayout>
      <div className="space-y-8 pb-20 text-[#122E22]">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-[#9A6B2F] text-xs font-bold uppercase tracking-widest">
              <ScrollText className="w-4 h-4" />
              Runtime Diagnostics
            </div>
            <h2 className="font-headlines text-3xl font-bold text-[#122E22]">
              System Logs
            </h2>
            <p className="text-sm text-[#6B7280]">
              Monitor platform health and trace background operations.
            </p>
          </div>

          <button
            onClick={fetchLogFiles}
            className="flex items-center gap-2 bg-white border border-[#E5E7EB] hover:border-[#163324] rounded-full px-5 py-2.5 text-[#122E22] transition-all font-semibold text-xs cursor-pointer self-start md:self-auto"
          >
            <RefreshCcw className={`w-4 h-4 text-[#163324] ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[70vh]">
          {/* Log Files List */}
          <div className="premium-card flex flex-col h-full lg:col-span-1 overflow-hidden">
            <div className="p-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter logs..."
                  className="w-full bg-white border border-[#E5E7EB] rounded-full pl-10 pr-4 py-2 text-xs text-[#122E22] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#163324] transition-all"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {loading ? (
                <div className="flex items-center justify-center h-40">
                  <Loader2 className="w-6 h-6 animate-spin text-[#163324]" />
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="p-6 text-center text-[#6B7280] text-sm">
                  {logFiles.length === 0 ? "No log files generated." : "No matching log files."}
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredLogs.map((file) => {
                    const isSelected = selectedLog === file.name;
                    return (
                      <button
                        key={file.name}
                        onClick={() => viewLog(file.name)}
                        className={`w-full text-left p-3.5 rounded-xl transition-all group flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? "bg-[#EBF3EE] border border-[#163324]/20 text-[#163324]"
                            : "hover:bg-[#F9FAFB] border border-transparent text-[#6B7280] hover:text-[#122E22]"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            isSelected ? "bg-[#163324] text-white" : "bg-[#F3F4F6] text-[#6B7280]"
                          }`}
                        >
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="overflow-hidden flex-1">
                          <p
                            className={`text-xs font-bold truncate ${
                              isSelected ? "text-[#163324]" : "text-[#122E22]"
                            }`}
                          >
                            {file.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-semibold text-[#6B7280]">
                              {formatSize(file.size)}
                            </span>
                            <span className="text-[10px] text-[#9CA3AF]">&bull;</span>
                            <span className="text-[10px] text-[#6B7280]">
                              {formatDate(file.updatedAt)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight
                          className={`ml-auto w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                            isSelected ? "opacity-100 text-[#163324]" : "opacity-0"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-3.5 border-t border-[#E5E7EB] bg-[#F9FAFB] flex items-center gap-2 text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">
              <Database className="w-3.5 h-3.5 text-[#163324]" />
              Node: Production-01
            </div>
          </div>

          {/* Log Viewer Content */}
          <div className="premium-card flex flex-col h-full lg:col-span-2 overflow-hidden">
            {selectedLog ? (
              <>
                <div className="px-6 py-4 border-b border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-[#16A34A]" />
                    <h3 className="text-sm font-bold text-[#122E22]">{selectedLog}</h3>
                  </div>
                  <button
                    onClick={() => {
                      const blob = new Blob([logContent], { type: "text/plain" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = selectedLog;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    disabled={!logContent}
                    className="p-2 hover:bg-[#EBF3EE] rounded-lg text-[#6B7280] hover:text-[#163324] transition-all cursor-pointer disabled:opacity-40"
                    title="Download log"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-auto p-6 bg-white font-mono text-xs leading-relaxed">
                  {contentLoading ? (
                    <div className="h-full flex flex-col items-center justify-center gap-3 text-[#6B7280]">
                      <Loader2 className="w-8 h-8 animate-spin text-[#163324]" />
                      <p className="text-xs font-semibold uppercase tracking-wider">
                        Streaming logs...
                      </p>
                    </div>
                  ) : (
                    <AnimatePresence mode="wait">
                      <motion.pre
                        key={logContent}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[#122E22] break-words whitespace-pre-wrap"
                      >
                        {logContent}
                      </motion.pre>
                    </AnimatePresence>
                  )}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[#9CA3AF] space-y-3">
                <ScrollText className="w-12 h-12 opacity-30" />
                <p className="text-xs font-semibold uppercase tracking-widest">
                  Select a session log to analyze
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
