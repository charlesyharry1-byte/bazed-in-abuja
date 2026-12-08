"use client";

import Link from "next/link";
import { ClipboardCheck, LogOut, Moon, Shield, Sun } from "lucide-react";
import type { Session } from "@/lib/campus";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { CAMPUS_NAV, type CampusTab } from "@/components/nav/BottomNav";
import { ModeSwitch } from "@/components/nav/ModeSwitch";

export function SideNav({
  session,
  tab,
  onChange,
  dark,
  exam,
  onToggleDark,
  onToggleExam,
  onSignOut,
}: {
  session: Session;
  tab: CampusTab;
  onChange: (tab: CampusTab) => void;
  dark: boolean;
  exam: boolean;
  onToggleDark: () => void;
  onToggleExam: () => void;
  onSignOut: () => void;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-lime-400/10 bg-[#071318] text-white shadow-[8px_0_40px_rgba(6,13,16,0.35)] lg:flex">
      <div className="border-b border-white/10 px-4 py-5">
        <BazedLogo size={44} tone="on-dark" className="w-full max-w-full" />
        <p className="mt-4 inline-flex max-w-full rounded-full bg-lime-400/15 px-2.5 py-1 text-xs font-bold leading-5 text-lime-300">
          {session.faculty}
        </p>
      </div>

      <div className="space-y-1 border-b border-white/10 px-3 py-3">
        <ModeSwitch
          label="Dark Mode"
          pressed={dark}
          onClick={onToggleDark}
          icon={dark ? Sun : Moon}
        />
        <ModeSwitch
          label="Exam Mode"
          pressed={exam}
          onClick={onToggleExam}
          icon={ClipboardCheck}
        />
      </div>

      <nav aria-label="Campus modules" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {CAMPUS_NAV.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                active
                  ? "bg-lime-400 font-bold text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]"
                  : "font-semibold text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.6 : 2} />
              <span className="leading-5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/admin"
          className="flex w-full items-center gap-2 rounded-xl border border-lime-400/40 bg-lime-400/10 px-3 py-2.5 text-sm font-bold text-lime-300 shadow-[0_0_18px_rgba(163,230,53,0.18)] transition hover:bg-lime-400 hover:text-slate-950"
        >
          <Shield size={16} />
          Switch to Admin/Vendor Portal
        </Link>
      </div>
      <div className="border-t border-white/10 p-3">
        <p className="truncate px-3 text-xs font-medium text-white/55">{session.name}</p>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/5 hover:text-lime-300"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
