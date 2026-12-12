import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  surface?: "elevated" | "sand" | "transparent";
}

const padClasses = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

const surfaceClasses = {
  elevated: "bg-[#FFFDF9] border border-[#E5DDD0]",
  sand: "bg-[#F2ECE1]/70 border border-[#E5DDD0]/80",
  transparent: "bg-transparent border-b border-[#E5DDD0]",
};

export function Card({
  children,
  className = "",
  padding = "md",
  surface = "elevated",
}: CardProps) {
  return (
    <div
      className={`${surface === "transparent" ? "" : "rounded-[12px]"} ${surfaceClasses[surface]} ${padClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
