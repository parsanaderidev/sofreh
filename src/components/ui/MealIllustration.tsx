"use client";

import React, { useState } from "react";
import { IngredientIcon } from "@/components/ui/IngredientIcon";

interface MealIllustrationProps {
  src?: string;
  fallbackKey?: string;
  alt: string;
  size?: "sm" | "md" | "lg" | "card" | "hero";
  className?: string;
}

const sizeMap = {
  sm: "w-11 h-11",
  md: "w-14 h-14",
  lg: "w-20 h-20",
  card: "w-32 h-32",
  hero: "w-40 h-40 sm:w-48 sm:h-48",
};

/**
 * Renders Sofreh's 3D meal illustrations floating seamlessly on any warm surface.
 * Zero inner rectangular boxes or mismatched background fills.
 */
export function MealIllustration({
  src,
  fallbackKey = "soup",
  alt,
  size = "md",
  className = "",
}: MealIllustrationProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex items-center justify-center shrink-0 select-none ${sizeMap[size]} ${className}`}
      >
        <IngredientIcon
          illustrationKey={fallbackKey}
          alt={alt}
          size={size === "sm" ? "md" : "lg"}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none ${sizeMap[size]} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(28,32,30,0.08)] transition-transform duration-200"
        loading="lazy"
      />
    </div>
  );
}
