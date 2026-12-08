"use client";

import type { LucideIcon } from "lucide-react";

export function ModeSwitch({
  label,
  pressed,
  onClick,
  icon: Icon,
  compact = false,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  icon: LucideIcon;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <button
        type="button"
        aria-pressed={pressed}
        aria-label={label}
        onClick={onClick}
        className={`grid h-9 w-9 place-items-center rounded-full border transition ${
          pressed
            ? "border-lime-400 bg-lime-400 text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.45)]"
            : "border-emerald-200 bg-white/80 text-slate-950"
        }`}
      >
        <Icon size={16} />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/85 transition hover:bg-white/5"
    >
      <span className="inline-flex items-center gap-2">
        <Icon size={16} className={pressed ? "text-lime-300" : "text-white/70"} />
        {label}
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          pressed ? "bg-lime-400 shadow-[0_0_14px_rgba(163,230,53,0.45)]" : "bg-white/20"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#F7FEE7] shadow transition ${
            pressed ? "left-4" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
