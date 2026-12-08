"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, Shield, Store } from "lucide-react";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { useCampusStore } from "@/components/state/useCampusStore";
import { SecurityGate } from "@/components/admin/SecurityGate";
import { SuperAdmin } from "@/components/admin/SuperAdmin";
import { VendorPortal } from "@/components/admin/VendorPortal";
import type { MenuItem } from "@/data/bazeCampusData";
import type { Booking, EatsOrder, GatePass, MarketListing } from "@/lib/campus";

type AdminFallbacks = {
  menuItems: MenuItem[];
  marketItems: MarketListing[];
  marketHidden: string[];
  orders: EatsOrder[];
  gatePasses: GatePass[];
  bookings: Booking[];
};

const ROLES = [
  { id: "vendor", label: "Vendor Portal", icon: Store },
  { id: "security", label: "Security Gate", icon: Shield },
  { id: "src", label: "Super Admin (SRC/Management)", icon: LayoutDashboard },
] as const;

type AdminRole = (typeof ROLES)[number]["id"];

export function AdminCommandCenter({ fallbacks }: { fallbacks?: Partial<AdminFallbacks> }) {
  const store = useCampusStore();
  const menuItems = store.menuItems ?? fallbacks?.menuItems ?? [];
  const marketItems = store.marketPosts ?? fallbacks?.marketItems ?? [];
  const marketHidden = store.marketHidden ?? fallbacks?.marketHidden ?? [];
  const orders = store.orders ?? fallbacks?.orders ?? [];
  const gatePasses = store.passes ?? fallbacks?.gatePasses ?? [];
  const bookings = store.bookings ?? fallbacks?.bookings ?? [];
  const [role, setRole] = useState<AdminRole>("vendor");

  useEffect(() => {
    const saved = localStorage.getItem("baze.admin.role");
    if (saved === "vendor" || saved === "security" || saved === "src") setRole(saved);
  }, []);

  function choose(next: AdminRole) {
    setRole(next);
    localStorage.setItem("baze.admin.role", next);
  }

  if (!store.ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#071318] text-white">
        <BazedLogo size={72} prominent tone="on-dark" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#071318] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_40%_at_100%_-10%,rgba(163,230,53,0.18),transparent_55%),radial-gradient(ellipse_40%_30%_at_0%_20%,rgba(16,185,129,0.16),transparent_50%)]" />
      <div className="relative w-full">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#071318]/85 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 backdrop-blur-xl lg:px-8 lg:pt-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BazedLogo size={44} tone="on-dark" className="max-w-full" />
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-white transition hover:border-lime-400 hover:text-lime-300"
            >
              <ArrowLeft size={16} />
              Student app
            </Link>
          </div>
          <p className="mt-4 text-[11px] font-bold tracking-[0.22em] text-lime-300">ADMIN COMMAND CENTER</p>
          <div className="no-scrollbar mt-3 flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1" role="tablist" aria-label="Command center role">
            {ROLES.map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => choose(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm ${
                    active
                      ? "bg-lime-400 font-bold text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]"
                      : "border border-white/15 font-semibold text-white/75 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </header>

        <main className="w-full min-w-0 overflow-x-hidden px-4 py-6 lg:px-8 lg:py-8">
          {role === "vendor" && (
            <VendorPortal
              menuItems={menuItems}
              orders={orders}
              onAdd={store.addMenuItem}
              onToggle={store.toggleMenuItem}
              onRemove={store.removeMenuItem}
              onStatus={store.setOrderStatus}
            />
          )}
          {role === "security" && <SecurityGate passes={gatePasses} onCheckIn={store.checkInPass} />}
          {role === "src" && (
            <SuperAdmin
              passes={gatePasses}
              orders={orders}
              bookings={bookings}
              posts={marketItems}
              marketHidden={marketHidden}
              onToggleHidden={store.toggleMarketHidden}
              onRemovePost={store.removeListing}
            />
          )}
        </main>
      </div>
    </div>
  );
}
