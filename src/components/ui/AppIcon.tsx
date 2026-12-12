import React from "react";
import type { LucideIcon } from "lucide-react";

interface AppIconProps {
  icon: LucideIcon;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  xs: "w-3.5 h-3.5",
  sm: "w-4 h-4",
  md: "w-[18px] h-[18px]",
  lg: "w-5 h-5",
};

/**
 * Coherent Lucide wrapper enforcing Sofreh's unified 1.65px stroke weight,
 * rounded optical geometry, and consistent sizing across every screen.
 */
export function AppIcon({
  icon: Icon,
  size = "sm",
  className = "",
}: AppIconProps) {
  return (
    <Icon
      strokeWidth={1.65}
      className={`shrink-0 ${sizeMap[size]} ${className}`}
      aria-hidden="true"
    />
  );
}
