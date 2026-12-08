"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, Lock, Shield, Store } from "lucide-react";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { AdminPinLock, type StaffGrant } from "@/components/admin/AdminPinLock";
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

const GRANT_KEY = "bazed_admin_role";

function readGrant(): StaffGrant | null {
  try {
    const saved = sessionStorage.getItem(GRANT_KEY);
    if (saved === "vendor" || saved === "security" || saved === "admin") return saved;
  } catch {
    return null;
  }
  return null;
}

function tabForGrant(grant: StaffGrant, preferred: AdminRole): AdminRole {
  if (grant === "vendor") return "vendor";
  if (grant === "security") return "security";
  return preferred;
}

export function AdminCommandCenter({ fallbacks }: { fallbacks?: Partial<AdminFallbacks> }) {
  const store = useCampusStore();
  const menuItems = store.menuItems ?? fallbacks?.menuItems ?? [];
  const marketItems = store.marketPosts ?? fallbacks?.marketItems ?? [];
  const marketHidden = store.marketHidden ?? fallbacks?.marketHidden ?? [];
  const orders = store.orders ?? fallbacks?.orders ?? [];
  const gatePasses = store.passes ?? fallbacks?.gatePasses ?? [];
  const bookings = store.bookings ?? fallbacks?.bookings ?? [];
  const [role, setRole] = useState<AdminRole>("vendor");
  const [grant, setGrant] = useState<StaffGrant | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const nextGrant = readGrant();
    const saved = localStorage.getItem("baze.admin.role");
    const preferred = saved === "vendor" || saved === "security" || saved === "src" ? saved : "vendor";
    setGrant(nextGrant);
    if (nextGrant) setRole(tabForGrant(nextGrant, preferred));
    setChecked(true);
  }, []);

  function choose(next: AdminRole) {
    setRole(next);
    localStorage.setItem("baze.admin.role", next);
  }

  function unlock(next: StaffGrant) {
    const tab: AdminRole = next === "admin" ? "src" : next;
    try {
      sessionStorage.setItem(GRANT_KEY, next);
    } catch {
      /* session storage can be unavailable in private modes */
    }
    setGrant(next);
    setRole(tab);
    localStorage.setItem("baze.admin.role", tab);
  }

  function lockPortal() {
    try {
      sessionStorage.removeItem(GRANT_KEY);
    } catch {
      /* ignore */
    }
    setGrant(null);
  }

  const visibleRoles = ROLES.filter((item) => {
    if (grant === "admin") return true;
    if (grant === "security") return item.id === "security";
    return item.id === "vendor";
  });

  if (!checked || (grant && !store.ready)) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#071318] text-white">
        <BazedLogo size={72} prominent tone="on-dark" />
      </div>
    );
  }

  if (!grant) {
    return <AdminPinLock onUnlock={unlock} />;
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#071318] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_40%_at_100%_-10%,rgba(163,230,53,0.18),transparent_55%),radial-gradient(ellipse_40%_30%_at_0%_20%,rgba(16,185,129,0.16),transparent_50%)]" />
      <div className="relative w-full">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#071318]/85 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 backdrop-blur-xl lg:px-8 lg:pt-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BazedLogo size={44} tone="on-dark" className="max-w-full" />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={lockPortal}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-white transition hover:border-lime-400 hover:text-lime-300"
              >
                <Lock size={16} />
                Lock Portal
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-white transition hover:border-lime-400 hover:text-lime-300"
              >
                <ArrowLeft size={16} />
                Back to Student App
              </Link>
            </div>
          </div>
          <p className="mt-4 text-[11px] font-bold tracking-[0.22em] text-lime-300">ADMIN COMMAND CENTER</p>
          <div className="no-scrollbar mt-3 flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1" role="tablist" aria-label="Command center role">
            {visibleRoles.map((item) => {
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
          {role === "vendor" && (grant === "vendor" || grant === "admin") && (
            <VendorPortal
              menuItems={menuItems}
              orders={orders}
              onAdd={store.addMenuItem}
              onToggle={store.toggleMenuItem}
              onRemove={store.removeMenuItem}
              onStatus={store.setOrderStatus}
            />
          )}
          {role === "security" && (grant === "security" || grant === "admin") && (
            <SecurityGate passes={gatePasses} onCheckIn={store.checkInPass} />
          )}
          {role === "src" && grant === "admin" && (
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
