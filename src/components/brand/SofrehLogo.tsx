import React from "react";

interface SofrehLogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

/**
 * Unfolded Sofreh Diamond («سفرهٔ گشوده»):
 * Minimal geometric silhouette of a traditional Iranian sofreh cloth seen from above,
 * framing a calm gathering center. Designed for crisp legibility from 16px to 128px.
 */
export function SofrehMark({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer unfolded sofreh cloth */}
      <path
        d="M16 3.5L28.5 16L16 28.5L3.5 16L16 3.5Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Corner fold ticks */}
      <path
        d="M7.5 7.5H10.5M7.5 7.5V10.5M24.5 7.5H21.5M24.5 7.5V10.5M7.5 24.5H10.5M7.5 24.5V21.5M24.5 24.5H21.5M24.5 24.5V21.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      {/* Inner gathering centerpiece */}
      <path
        d="M16 11L21 16L16 21L11 16L16 11Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SofrehLogo({
  size = 30,
  showWordmark = true,
  showTagline = false,
  className = "",
}: SofrehLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="inline-flex items-center justify-center text-[#146C70]">
        <SofrehMark size={size} />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[19px] font-bold tracking-tight text-[#1C201E]">
            سفره
          </span>
          {showTagline && (
            <span className="mt-0.5 text-[11px] font-medium text-[#545B56]">
              برنامه‌ریزی غذا و خرید
            </span>
          )}
        </span>
      )}
    </div>
  );
}
