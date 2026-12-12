import React from "react";

/**
 * ShamsehDivider («شمسه»):
 * A restrained contemporary Iranian editorial divider: two fine hairlines
 * framing a miniature 8-point geometric shamseh/diamond motif.
 */
export function ShamsehDivider({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`flex items-center gap-3 select-none ${className}`}
      aria-hidden={label ? undefined : true}
    >
      <span className="h-px flex-1 bg-[#E5DDD0]" />
      <span className="inline-flex items-center gap-2 text-[#146C70]">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
          <path
            d="M8 5L11 8L8 11L5 8L8 5Z"
            fill="#B85A3A"
            fillOpacity="0.75"
          />
        </svg>
        {label && (
          <span className="text-[11px] font-semibold text-[#545B56] tracking-normal">
            {label}
          </span>
        )}
      </span>
      <span className="h-px flex-1 bg-[#E5DDD0]" />
    </div>
  );
}

/**
 * CornerOrnaments («لچک»):
 * Minimal architectural corner brackets inspired by Persian manuscript frames.
 * Intended for key focal sheets (e.g., Active Day Sofreh Ledger, Onboarding Card).
 */
export function CornerOrnaments({
  colorClass = "text-[#146C70]/35",
}: {
  colorClass?: string;
}) {
  return (
    <>
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        className={`pointer-events-none absolute top-2.5 start-2.5 ${colorClass}`}
        aria-hidden="true"
      >
        <path
          d="M1 12V3C1 1.89543 1.89543 1 3 1H12"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="4.5" cy="4.5" r="1.1" fill="#B85A3A" fillOpacity="0.55" />
      </svg>
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        className={`pointer-events-none absolute top-2.5 end-2.5 -scale-x-100 ${colorClass}`}
        aria-hidden="true"
      >
        <path
          d="M1 12V3C1 1.89543 1.89543 1 3 1H12"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="4.5" cy="4.5" r="1.1" fill="#B85A3A" fillOpacity="0.55" />
      </svg>
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        className={`pointer-events-none absolute bottom-2.5 start-2.5 -scale-y-100 ${colorClass}`}
        aria-hidden="true"
      >
        <path
          d="M1 12V3C1 1.89543 1.89543 1 3 1H12"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="4.5" cy="4.5" r="1.1" fill="#B85A3A" fillOpacity="0.55" />
      </svg>
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        className={`pointer-events-none absolute bottom-2.5 end-2.5 scale-[-1] ${colorClass}`}
        aria-hidden="true"
      >
        <path
          d="M1 12V3C1 1.89543 1.89543 1 3 1H12"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="4.5" cy="4.5" r="1.1" fill="#B85A3A" fillOpacity="0.55" />
      </svg>
    </>
  );
}

/**
 * Subtle Girih / Kashi geometric lattice background for selected editorial bands.
 * Very low contrast (4% opacity) so it adds tactile warmth without visual noise.
 */
export function GirihBackdrop({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        className="w-full h-full opacity-[0.045] text-[#146C70]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="sofreh-girih"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M24 0L48 24L24 48L0 24Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M24 10L38 24L24 38L10 24Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <circle cx="24" cy="24" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sofreh-girih)" />
      </svg>
    </div>
  );
}
