"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export const card =
  "rounded-2xl border border-emerald-100 bg-white/80 shadow-[0_12px_32px_rgba(6,44,34,0.07)] backdrop-blur-md transition duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_18px_40px_rgba(16,185,129,0.16)]";

export const field =
  "w-full rounded-xl border border-emerald-200 bg-white/90 px-3 py-2.5 text-sm text-slate-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-lime-400/50";

export const btnNavy =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#062C22] px-3.5 py-2.5 text-sm font-bold text-lime-300 tabular-nums shadow-[0_8px_24px_rgba(6,44,34,0.28)] transition duration-200 hover:bg-[#0A3D2E] motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0";

export const btnGold =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-3.5 py-2.5 text-sm font-bold text-slate-950 tabular-nums shadow-[0_0_20px_rgba(163,230,53,0.35)] transition duration-200 hover:bg-lime-300 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white/70 px-3 py-2 text-sm font-semibold text-slate-950 backdrop-blur-md transition duration-200 hover:border-lime-400 motion-safe:hover:-translate-y-0.5";

export const pillOn =
  "bg-lime-400 font-bold text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]";

export const figure = "tabular-nums tracking-tight";

export const eyebrow =
  "text-[11px] font-bold tracking-[0.2em] text-emerald-600";

export const pageTitle =
  "mt-1 text-2xl font-extrabold tracking-tight text-slate-950";

export function AppCanvas({ children }: { children: ReactNode }) {
  return <div className="campus-canvas min-h-screen w-full overflow-x-hidden">{children}</div>;
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#071318]/60 p-0 backdrop-blur-md sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="glass relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 shadow-[0_24px_60px_rgba(6,44,34,0.35)] sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold tracking-tight text-slate-950">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-emerald-200 bg-white/80 text-slate-950"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
