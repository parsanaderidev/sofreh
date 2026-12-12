"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface SelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  size?: "sm" | "md";
  ariaLabel?: string;
}

export function Select<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید...",
  searchable = false,
  searchPlaceholder = "جستجو...",
  className = "",
  size = "md",
  ariaLabel,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  const filteredOptions = searchable
    ? options.filter((opt) =>
        opt.label.toLowerCase().includes(query.trim().toLowerCase())
      )
    : options;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const heightClass = size === "sm" ? "h-8 text-xs px-2.5" : "h-9 text-[13px] px-3";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 bg-[#FFFDF9] border rounded-[10px] transition-colors cursor-pointer text-start ${heightClass} ${
          open
            ? "border-[#146C70] ring-2 ring-[#146C70]/15"
            : "border-[#E5DDD0] hover:border-[#D4C9B6]"
        }`}
      >
        <span
          className={`truncate ${
            selected ? "text-[#1C201E] font-medium" : "text-[#8A8E88]"
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          strokeWidth={1.65}
          className={`w-4 h-4 text-[#8A8E88] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#146C70]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-40 mt-1.5 w-full min-w-[180px] bg-[#FFFDF9] border border-[#E5DDD0] rounded-[12px] shadow-[0_14px_34px_-12px_rgba(28,32,30,0.16)] py-1 overflow-hidden"
        >
          {searchable && (
            <div className="px-2 pb-1.5 pt-1 border-b border-[#E5DDD0]/80">
              <div className="relative flex items-center">
                <Search
                  strokeWidth={1.65}
                  className="w-3.5 h-3.5 text-[#8A8E88] absolute start-2.5 pointer-events-none"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className="w-full h-8 ps-8 pe-2.5 text-xs bg-[#F9F6F0] border border-[#E5DDD0] rounded-[8px] text-[#1C201E] placeholder:text-[#8A8E88] focus:outline-none focus:border-[#146C70]"
                />
              </div>
            </div>
          )}

          <div className="max-h-56 overflow-y-auto py-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-[#8A8E88] text-center">
                موردی یافت نشد
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-start transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#E7F2F2] text-[#0F5558] font-medium"
                        : "text-[#1C201E] hover:bg-[#F2ECE1]/70"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span className="block text-[11px] text-[#545B56] truncate">
                          {opt.hint}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        strokeWidth={1.85}
                        className="w-3.5 h-3.5 text-[#146C70] shrink-0"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
