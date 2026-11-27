"use client";

import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Option {
  _id: string;
  name: string;
}

interface SearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allLabel?: string;
  noResultsLabel?: string;
  showAllOption?: boolean;
  className?: string;
  searchable?: boolean;
  disabled?: boolean;
}


export function SearchableSelect({
  options,
  value,
  onChange,
  allLabel = "All",
  noResultsLabel = "No results found",
  showAllOption = true,
  className = "",
  searchable = true,
  disabled = false,
}: SearchableSelectProps) {

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt._id === value);
  const filteredOptions = options.filter((opt) =>
    opt.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-[#F9FAFB] border border-[#E5E7EB] hover:border-[#C89D66] rounded-xl px-4 py-2.5 text-sm text-[#122E22] focus:outline-none focus:border-[#163324] transition-all font-semibold flex items-center justify-between gap-2 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className={`truncate ${!selectedOption ? "text-[#9CA3AF]" : "text-[#122E22]"}`}>
          {selectedOption ? selectedOption.name : allLabel}
        </span>
        <ChevronDown className={`w-4 h-4 text-[#6B7280] transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-xl shadow-xl z-[70] overflow-hidden min-w-[180px]"
          >
            {searchable && (
              <div className="p-3 border-b border-[#E5E7EB] bg-[#F9FAFB]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-[#E5E7EB] rounded-lg pl-10 pr-4 py-2 text-xs text-[#122E22] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#163324] transition-all"
                    autoFocus
                  />
                </div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto py-1">
              {showAllOption && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-all text-left cursor-pointer ${
                        value === "" ? "text-[#163324] bg-[#EBF3EE] font-bold" : "text-[#6B7280] hover:text-[#122E22] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    {allLabel}
                    {value === "" && <Check className="w-3.5 h-3.5 text-[#163324]" />}
                  </button>
                  <div className="h-px bg-[#E5E7EB] mx-2 my-1" />
                </>
              )}


              {filteredOptions.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-xs text-[#9CA3AF] font-medium italic">{noResultsLabel}</p>
                </div>

              ) : (
                filteredOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt._id}
                    onClick={() => {
                      onChange(opt._id);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-all text-left cursor-pointer ${
                      value === opt._id ? "text-[#163324] bg-[#EBF3EE] font-bold" : "text-[#6B7280] hover:text-[#122E22] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <span className="truncate pr-4">{opt.name}</span>
                    {value === opt._id && <Check className="w-3.5 h-3.5 text-[#163324]" />}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
