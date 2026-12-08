"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ClipboardCheck, LogOut, Moon, Shield, Sun } from "lucide-react";
import type { Session } from "@/lib/campus";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { BottomNav, type CampusTab } from "@/components/nav/BottomNav";
import { ModeSwitch } from "@/components/nav/ModeSwitch";
import { SideNav } from "@/components/nav/SideNav";

export function AppShell({
  session,
  tab,
  onChange,
  dark,
  exam,
  onToggleDark,
  onToggleExam,
  onSignOut,
  children,
}: {
  session: Session;
  tab: CampusTab;
  onChange: (tab: CampusTab) => void;
  dark: boolean;
  exam: boolean;
  onToggleDark: () => void;
  onToggleExam: () => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  return (
    <div className={`campus-canvas min-h-screen w-full overflow-x-hidden ${dark ? "dark" : ""} ${exam ? "exam" : ""}`}>
      <SideNav
        session={session}
        tab={tab}
        onChange={onChange}
        dark={dark}
        exam={exam}
        onToggleDark={onToggleDark}
        onToggleExam={onToggleExam}
        onSignOut={onSignOut}
      />

      <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden lg:pl-64">
        <header className="glass sticky top-0 z-30 border-b border-emerald-100 pt-[env(safe-area-inset-top)] lg:hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
            <div className="min-w-0">
              <BazedLogo size={44} tone="on-light" />
              <p className="mt-1 truncate text-[11px] font-bold text-emerald-700">{session.faculty}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ModeSwitch
                compact
                label="Dark Mode"
                pressed={dark}
                onClick={onToggleDark}
                icon={dark ? Sun : Moon}
              />
              <ModeSwitch
                compact
                label="Exam Mode"
                pressed={exam}
                onClick={onToggleExam}
                icon={ClipboardCheck}
              />
              <Link
                href="/admin"
                aria-label="Switch to Admin/Vendor Portal"
                className="grid h-9 w-9 place-items-center rounded-full border border-lime-400 bg-lime-400 text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.45)]"
              >
                <Shield size={16} />
              </Link>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="grid h-9 w-9 place-items-center rounded-full border border-emerald-200 bg-white/80 text-slate-950"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {exam && (
          <div className="border-b border-lime-400/50 bg-lime-400/20">
            <p className="mx-auto flex w-full max-w-7xl items-center gap-2 px-6 py-2.5 text-sm font-bold text-[#062C22] lg:px-8">
              <ClipboardCheck size={16} className="shrink-0" />
              Exam mode is on. Attendance, clearance, and office hours stay in front.
            </p>
          </div>
        )}

        <div className="mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-hidden p-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:p-8">{children}</div>
      </div>

      <BottomNav tab={tab} onChange={onChange} />
    </div>
  );
}
