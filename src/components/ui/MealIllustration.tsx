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
  sm: "w-9 h-9",
  md: "w-12 h-12",
  lg: "w-16 h-16",
  card: "w-full aspect-[4/3] bg-[#f3ede3]/55 p-4",
  hero: "w-full h-44 sm:h-48 rounded-xl bg-[#f3ede3]/55 p-3",
};

/**
 * Cohesive soft-3D meal illustration component using transparent RGBA WebPs.
 * Blends seamlessly onto any surface without boxed backgrounds.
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
        className={`flex items-center justify-center overflow-hidden ${containerSizes[size]} ${className}`}
      >
        <IngredientIcon
          illustrationKey={fallbackKey}
          alt={alt}
          size={size === "sm" ? "sm" : "lg"}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center overflow-hidden shrink-0 select-none ${containerSizes[size]} ${className}`}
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
