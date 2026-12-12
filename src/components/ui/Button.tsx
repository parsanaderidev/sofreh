import React from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "terracotta";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#146C70] text-[#FFFDF9] hover:bg-[#0F5558] border border-transparent",
  secondary:
    "bg-[#FFFDF9] text-[#1C201E] border border-[#E5DDD0] hover:bg-[#F2ECE1] hover:border-[#D4C9B6]",
  ghost:
    "bg-transparent text-[#545B56] border border-transparent hover:bg-[#F2ECE1] hover:text-[#1C201E]",
  danger:
    "bg-[#F7ECE7] text-[#9E3B33] border border-[#EBC7BA] hover:bg-[#F2DFD7]",
  terracotta:
    "bg-[#B85A3A] text-[#FFFDF9] hover:bg-[#9E492C] border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-[8px] gap-1.5",
  md: "h-9 px-4 text-[13px] rounded-[10px] gap-2",
  lg: "h-11 px-5 text-sm rounded-[10px] gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146C70] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F6F0] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
