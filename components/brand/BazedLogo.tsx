import { useId } from "react";

type BazedLogoProps = {
  size?: number;
  showWordmark?: boolean;
  tone?: "on-dark" | "on-light";
  prominent?: boolean;
  className?: string;
};

export function BazedLogo({
  size = 40,
  showWordmark = true,
  tone = "on-dark",
  prominent = false,
  className = "",
}: BazedLogoProps) {
  const gradientId = `bazed-mark-${useId().replace(/:/g, "")}`;
  const onDark = tone === "on-dark";
  const compactLockup = showWordmark && !prominent;
  const markSize = compactLockup ? 44 : size;

  return (
    <div
      role="img"
      aria-label="Bazed in Abuja"
      className={`inline-flex max-w-full items-center ${prominent ? "gap-3.5" : "gap-2"} ${className}`}
    >
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 64 64"
        aria-hidden="true"
        className={`shrink-0 drop-shadow-[0_10px_18px_rgba(16,185,129,0.45)] ${
          compactLockup ? "h-11 w-11" : ""
        }`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="4"
            y1="60"
            x2="60"
            y2="4"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="46%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="62" height="62" rx="18" fill={`url(#${gradientId})`} />
        <path fill="#F7FEE7" d="M32 12.2 48 27.4h-7.4L32 19.2 23.4 27.4H16L32 12.2Z" />
        <path fill="#FFFFFF" d="M32 29.4 48 44.6h-7.4L32 36.4 23.4 44.6H16L32 29.4Z" />
        <circle cx="51.5" cy="12.5" r="5.4" fill="#A3E635" />
        <circle cx="51.5" cy="12.5" r="2.15" fill="#071318" />
      </svg>
      {showWordmark && (
        <span className="min-w-0 text-left">
          <span
            className={`flex items-end gap-1 font-extrabold tracking-[-0.05em] ${
              prominent ? "text-4xl leading-none lg:text-5xl" : "text-[17px] leading-none"
            } ${onDark ? "text-white" : "text-slate-950"}`}
          >
            Bazed
            <span
              className={`mb-[0.22em] shrink-0 rounded-full bg-lime-400 ${
                prominent ? "h-2.5 w-2.5" : "h-1.5 w-1.5"
              }`}
              aria-hidden="true"
            />
          </span>
          <span
            className={`inline-flex rounded-full bg-lime-400 font-bold text-slate-950 ${
              prominent
                ? "mt-1.5 px-2.5 py-1 text-[11px] tracking-[0.16em]"
                : "mt-1 px-1.5 py-0.5 text-[9px] leading-none tracking-[0.06em]"
            }`}
          >
            IN ABUJA
          </span>
        </span>
      )}
    </div>
  );
}
