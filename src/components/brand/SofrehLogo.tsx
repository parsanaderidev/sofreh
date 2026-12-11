import React from "react";

interface SofrehLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Concept B — Gathering Sofreh:
 * Four symmetric rounded-petal corners forming a woven square around a calm open center.
 */
export function SofrehMark({
  size = 24,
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
      <path
        d="M5 9.5C5 7.01472 7.01472 5 9.5 5H13.5V10.5C13.5 12.1569 12.1569 13.5 10.5 13.5H5V9.5Z"
        fill="currentColor"
      />
      <path
        d="M27 9.5C27 7.01472 24.9853 5 22.5 5H18.5V10.5C18.5 12.1569 19.8431 13.5 21.5 13.5H27V9.5Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M5 22.5C5 24.9853 7.01472 27 9.5 27H13.5V21.5C13.5 19.8431 12.1569 18.5 10.5 18.5H5V22.5Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M27 22.5C27 24.9853 24.9853 27 22.5 27H18.5V21.5C18.5 19.8431 19.8431 18.5 21.5 18.5H27V22.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SofrehLogo({
  size = 32,
  showWordmark = true,
  className = "",
}: SofrehLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="inline-flex items-center justify-center rounded-xl bg-[#6da338] text-white p-1.5">
        <SofrehMark size={size - 12} />
      </span>
      {showWordmark && (
        <span className="text-lg font-bold tracking-tight text-[#1c1d1b]">
          سفره
        </span>
      )}
    </div>
  );
}
