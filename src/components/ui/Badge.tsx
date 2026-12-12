import React from "react";

type BadgeVariant = "neutral" | "accent" | "warning" | "herb" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-[#F2ECE1] text-[#545B56] border-transparent",
  accent: "bg-[#E7F2F2] text-[#0F5558] border-transparent",
  warning: "bg-[#F7ECE7] text-[#B85A3A] border-[#E8C8BC]",
  herb: "bg-[#EAF0EB] text-[#3F6146] border-transparent",
  outline: "bg-[#FFFDF9] text-[#545B56] border-[#E5DDD0]",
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
