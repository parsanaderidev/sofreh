import React from "react";

type BadgeVariant = "neutral" | "accent" | "warning" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-[#f3f3ef] text-[#62645c] border-transparent",
  accent: "bg-[#f1f7eb] text-[#456b20] border-transparent",
  warning: "bg-[#fef6e7] text-[#b45309] border-[#fde68a]",
  outline: "bg-white text-[#62645c] border-[#ecebe6]",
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
