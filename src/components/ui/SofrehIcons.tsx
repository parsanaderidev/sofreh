import React from "react";
import type { MealSlot } from "@/lib/types";

export interface SofrehIconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.65,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: `shrink-0 ${className}`,
  "aria-hidden": true as const,
});

/**
 * Custom Persian-inspired SVG Icon Pack for Sofreh.
 * Designed with unified 1.65px strokes, subtle chamfered/octagonal geometry,
 * and miniature shamseh/diamond accents instead of generic SaaS icons.
 */

export function SofrehCalendarIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 6.5L7 4.5H17L19 6.5V18.5L17 20.5H7L5 18.5V6.5Z" />
      <path d="M5 9.5H19" />
      <path d="M9 3V5.5M15 3V5.5" />
      <path d="M12 13L14 15L12 17L10 15L12 13Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SofrehBookIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H10.5C11.3 4.5 12 5.2 12 6V19.5C12 18.7 11.3 18 10.5 18H5.5C4.7 18 4 17.3 4 16.5V6.5Z" />
      <path d="M20 6.5C20 5.4 19.1 4.5 18 4.5H13.5C12.7 4.5 12 5.2 12 6V19.5C12 18.7 12.7 18 13.5 18H18.5C19.3 18 20 17.3 20 16.5V6.5Z" />
      <path d="M15.5 9.5H17.5M15.5 12.5H17.5" />
    </svg>
  );
}

export function SofrehBasketIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4.5 10.5H19.5L18 18.5C17.8 19.4 17 20 16.1 20H7.9C7 20 6.2 19.4 6 18.5L4.5 10.5Z" />
      <path d="M8.5 10.5L11 5M15.5 10.5L13 5" />
      <path d="M3.5 10.5H20.5" />
      <path d="M10 14.5V16.5M14 14.5V16.5" />
    </svg>
  );
}

export function SofrehSlidersIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4 8H13M17 8H20" />
      <path d="M4 16H7M11 16H20" />
      <path d="M15 6L17 8L15 10L13 8L15 6Z" />
      <path d="M9 14L11 16L9 18L7 16L9 14Z" />
    </svg>
  );
}

export function SofrehShamsehIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 3L14.6 9.4L21 12L14.6 14.6L12 21L9.4 14.6L3 12L9.4 9.4L12 3Z" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SofrehClockIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 3.5L18 6L20.5 12L18 18L12 20.5L6 18L3.5 12L6 6L12 3.5Z" />
      <path d="M12 8V12L14.8 13.8" />
    </svg>
  );
}

export function SofrehSearchIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="11" cy="11" r="6.2" />
      <path d="M15.6 15.6L19.8 19.8" />
    </svg>
  );
}

export function SofrehSwapIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M7 7H17.5L14.8 4.3" />
      <path d="M17 17H6.5L9.2 19.7" />
      <path d="M6.5 17V14M17.5 7V10" />
    </svg>
  );
}

export function SofrehTrashIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 7H19" />
      <path d="M9.5 7V4.5H14.5V7" />
      <path d="M7 7L8 19.5H16L17 7" />
      <path d="M10.5 11V16M13.5 11V16" />
    </svg>
  );
}

export function SofrehCopyIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M8.5 8.5H18.5V18.5H8.5V8.5Z" />
      <path d="M5.5 15.5V5.5H15.5" />
    </svg>
  );
}

export function SofrehEditIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4.5 19.5H8.5L18.5 9.5L14.5 5.5L4.5 15.5V19.5Z" />
      <path d="M12.5 7.5L16.5 11.5" />
    </svg>
  );
}

export function SofrehEyeOffIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3.5 12C5.6 8.3 8.6 6.5 12 6.5C15.4 6.5 18.4 8.3 20.5 12C18.4 15.7 15.4 17.5 12 17.5C8.6 17.5 5.6 15.7 3.5 12Z" />
      <path d="M4.5 4.5L19.5 19.5" />
    </svg>
  );
}

export function SofrehPlusIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 5V19M5 12H19" />
    </svg>
  );
}

export function SofrehMinusIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5.5 12H18.5" />
    </svg>
  );
}

export function SofrehCheckIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 12.5L9.5 17L19 7.5" />
    </svg>
  );
}

export function SofrehCloseIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6 6L18 18M18 6L6 18" />
    </svg>
  );
}

export function SofrehUsersIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="9.5" cy="8.5" r="3" />
      <path d="M4 18.5C4.5 15.6 6.7 14 9.5 14C12.3 14 14.5 15.6 15 18.5" />
      <circle cx="16.5" cy="9.5" r="2.2" />
      <path d="M16.5 14.2C18.4 14.5 19.7 15.8 20 18" />
    </svg>
  );
}

export function SofrehAlertIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 3.5L20.5 12L12 20.5L3.5 12L12 3.5Z" />
      <path d="M12 8.5V12.5" />
      <circle cx="12" cy="15.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SofrehRotateIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 10A7 7 0 1 1 6.5 16.5" />
      <path d="M5 5.5V10H9.5" />
    </svg>
  );
}

export function SofrehArrowRightIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 12H19M13 6L19 12L13 18" />
    </svg>
  );
}

export function SofrehCalendarPlusIcon({ size = 18, className = "" }: SofrehIconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 6.5L7 4.5H17L19 6.5V12.5" />
      <path d="M5 9.5H19" />
      <path d="M5 12.5V18.5L7 20.5H12.5" />
      <path d="M17.5 14.5V20.5M14.5 17.5H20.5" />
    </svg>
  );
}

export function MealSlotIcon({
  slot,
  size = 18,
  className = "",
}: SofrehIconProps & { slot: MealSlot }) {
  if (slot === "breakfast") {
    return (
      <svg {...baseProps(size, className)}>
        <path d="M4 17h16" />
        <path d="M7 17a5 5 0 0 1 10 0" />
        <path d="M12 6v2.5M6.5 9.5l1.8 1.8M17.5 9.5l-1.8 1.8" />
      </svg>
    );
  }
  if (slot === "lunch") {
    return (
      <svg {...baseProps(size, className)}>
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
      </svg>
    );
  }
  if (slot === "dinner") {
    return (
      <svg {...baseProps(size, className)}>
        <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
      </svg>
    );
  }
  // snack: Minimal Persian tea glass (استکان چای)
  return (
    <svg {...baseProps(size, className)}>
      <path d="M7.5 8.5h9l-1 8.5a2 2 0 0 1-2 1.8h-3a2 2 0 0 1-2-1.8l-1-8.5Z" />
      <path d="M6 20h12" />
      <path d="M10.5 5.5c0-.9.6-1.3.6-2.2M13.5 5.5c0-.9.6-1.3.6-2.2" />
    </svg>
  );
}
