"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
}

export function Select<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  size = "md",
  className = "",
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(
          Math.max(
            0,
            options.findIndex((o) => o.value === value)
          )
        );
      } else {
        setActiveIndex((i) => (i + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (open) {
        setActiveIndex((i) => (i - 1 + options.length) % options.length);
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(
          Math.max(
            0,
            options.findIndex((o) => o.value === value)
          )
        );
      } else if (activeIndex >= 0 && options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      }
    }
  };

  const heightClass = size === "sm" ? "h-8 text-xs px-2.5" : "h-9 text-xs sm:text-sm px-3";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className={`w-full ${heightClass} rounded-lg border bg-white text-[#1d1b19] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146c70] ${
          open
            ? "border-[#146c70] ring-1 ring-[#146c70]"
            : "border-[#e5ddd0] hover:border-[#d4c9b6]"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <ChevronDown
          strokeWidth={1.75}
          className={`w-3.5 h-3.5 text-[#91877c] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#146c70]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute z-40 mt-1.5 min-w-full w-max max-w-xs max-h-60 overflow-y-auto rounded-xl border border-[#e5ddd0] bg-white shadow-[0_12px_30px_-10px_rgba(29,27,25,0.14)] p-1"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-xs sm:text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-[#e6f2f2] text-[#0f5558] font-semibold"
                    : isHighlighted
                      ? "bg-[#f3ede2] text-[#1d1b19]"
                      : "text-[#635b52] hover:bg-[#fbf8f3]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    strokeWidth={1.75}
                    className="w-3.5 h-3.5 text-[#146c70] shrink-0"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
