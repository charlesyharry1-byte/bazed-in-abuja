"use client";

import {
  Bus,
  GraduationCap,
  House,
  Library,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

export type CampusTab = "home" | "move" | "eats" | "academics" | "spaces";

export const CAMPUS_NAV: {
  id: CampusTab;
  label: string;
  short: string;
  icon: LucideIcon;
}[] = [
  { id: "home", label: "Dashboard", short: "Home", icon: House },
  { id: "move", label: "Campus Move", short: "Move", icon: Bus },
  { id: "eats", label: "Baze Eats & Market", short: "Eats", icon: UtensilsCrossed },
  { id: "academics", label: "Academics & Clearance", short: "Study", icon: GraduationCap },
  { id: "spaces", label: "Spaces & Lost/Found", short: "Spaces", icon: Library },
];

export function BottomNav({
  tab,
  onChange,
}: {
  tab: CampusTab;
  onChange: (tab: CampusTab) => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label="Mobile campus modules"
        className="pointer-events-auto flex w-full items-stretch gap-1 rounded-full border border-lime-400/20 bg-[#071318]/85 p-1.5 shadow-[0_16px_40px_rgba(6,13,16,0.5)] backdrop-blur-xl"
      >
        {CAMPUS_NAV.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(item.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-[10px] tracking-wide transition ${
                active
                  ? "bg-lime-400 font-bold text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]"
                  : "font-semibold text-white/65 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.4 : 2} />
              {item.short}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
