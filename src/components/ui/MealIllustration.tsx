"use client";

import React, { useState } from "react";
import { IngredientIcon } from "@/components/ui/IngredientIcon";

interface MealIllustrationProps {
  src: string;
  fallbackKey?: string;
  alt: string;
  size?: "sm" | "md" | "lg" | "card" | "hero";
  className?: string;
}

const containerSizes = {
  sm: "w-9 h-9 rounded-lg p-0.5",
  md: "w-12 h-12 rounded-xl p-1",
  lg: "w-16 h-16 rounded-2xl p-1",
  card: "w-full aspect-[4/3] p-4",
  hero: "w-full h-44 sm:h-48 rounded-2xl p-3",
};

/**
 * Cohesive soft-3D meal illustration component.
 * Replaces food photographs with unified studio-rendered meal illustrations
 * and gracefully falls back to the ingredient illustration if needed.
 */
export function MealIllustration({
  src,
  fallbackKey = "soup",
  alt,
  size = "md",
  className = "",
}: MealIllustrationProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#f7f7f5] overflow-hidden ${containerSizes[size]} ${className}`}
      >
        <IngredientIcon
          illustrationKey={fallbackKey}
          alt={alt}
          size={size === "sm" ? "sm" : "lg"}
          className="bg-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center bg-[#f3ede3]/70 overflow-hidden shrink-0 select-none ${containerSizes[size]} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="eager"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
