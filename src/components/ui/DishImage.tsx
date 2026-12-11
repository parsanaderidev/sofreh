"use client";

import React, { useState } from "react";
import { Utensils } from "lucide-react";

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

/**
 * Consistent food photography frame with a deliberate neutral fallback
 * if an image fails to load. Never uses emoji.
 */
export function DishImage({
  src,
  alt,
  className = "",
  eager = false,
}: DishImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#f4f2ed] text-[#71717a] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-5 h-5 opacity-60" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={`object-cover w-full h-full ${className}`}
    />
  );
}
