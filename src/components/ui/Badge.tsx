import React from "react";

type BadgeVariant = "neutral" | "accent" | "warning" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-[#f3ede2] text-[#635b52] border-transparent",
  accent: "bg-[#e6f2f2] text-[#0f5558] border-transparent",
  warning: "bg-[#f8eae4] text-[#b85a3a] border-[#ebd0c5]",
  outline: "bg-white text-[#635b52] border-[#e5ddd0]",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
