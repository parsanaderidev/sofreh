import React from "react";
import type { MealSlot } from "@/lib/types";

interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Coherent custom SVG icons for Sofreh's Iranian meal & kitchen concepts.
 * Unified 1.65px stroke, rounded caps/joins, 24x24 optical grid.
 */
export function MealSlotIcon({
  slot,
  size = 18,
  className = "",
}: IconProps & { slot: MealSlot }) {
  if (slot === "breakfast") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M4 17h16" />
        <path d="M7 17a5 5 0 0 1 10 0" />
        <path d="M12 6v2.5" />
        <path d="M6.5 9.5l1.8 1.8" />
        <path d="M17.5 9.5l-1.8 1.8" />
      </svg>
    );
  }
  if (slot === "lunch") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
      </svg>
    );
  }
  if (slot === "dinner") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
      </svg>
    );
  }
  // snack: Minimal Persian tea glass (استکان چای)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7.5 8.5h9l-1 8.5a2 2 0 0 1-2 1.8h-3a2 2 0 0 1-2-1.8l-1-8.5Z" />
      <path d="M6 20h12" />
      <path d="M10.5 5.5c0-.9.6-1.3.6-2.2M13.5 5.5c0-.9.6-1.3.6-2.2" />
    </svg>
  );
}
