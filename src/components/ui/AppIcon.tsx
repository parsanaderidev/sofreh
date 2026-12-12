import React from "react";
import type { LucideIcon } from "lucide-react";

interface AppIconProps {
  icon: LucideIcon;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  xs: "w-3 h-3",
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

/**
 * Standardized Sofreh UI icon wrapper enforcing uniform strokeWidth (1.75),
 * proportions, and optical alignment.
 */
export function AppIcon({
  icon: IconComponent,
  size = "md",
  className = "",
}: AppIconProps) {
  return (
    <IconComponent
      strokeWidth={1.75}
      className={`shrink-0 ${sizeClasses[size]} ${className}`}
      aria-hidden="true"
    />
  );
}
