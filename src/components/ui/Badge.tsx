import React from "react";

type BadgeVariant = "neutral" | "accent" | "warning" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-[#f3ede3] text-[#5c534a] border-transparent",
  accent: "bg-[#e8f0e8] text-[#315039] border-transparent",
  warning: "bg-[#f7ece2] text-[#b86b35] border-[#ebd2bd]",
  outline: "bg-[#fffdf9] text-[#5c534a] border-[#e4ddd0]",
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
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
