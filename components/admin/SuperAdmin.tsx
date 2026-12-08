"use client";

import { useEffect, useState } from "react";
import { Bus, Eye, EyeOff, FileLock, Ticket, Trash2, UtensilsCrossed } from "lucide-react";
import { ABUJA_SHUTTLES, INITIAL_MARKET_ITEMS } from "@/data/bazeCampusData";
import { naira, todayInputValue, type Booking, type EatsOrder, type GatePass, type MarketListing } from "@/lib/campus";
import { supabase } from "@/lib/supabase";
import { btnGhost, card, figure } from "@/components/ui/chrome";

type NdaAcceptance = {
  tester_name: string;
  tester_email: string | null;
  created_at: string;
};

function SignedNdas() {
  const [rows, setRows] = useState<NdaAcceptance[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline" | "error">("loading");

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setStatus("offline");
      return;
    }

    let active = true;
    client
      .from("nda_acceptances")
      .select("tester_name, tester_email, created_at")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setStatus("error");
          return;
        }
        setRows((data ?? []) as NdaAcceptance[]);
        setStatus("ready");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-2xl border border-white/10 bg-[#071318]/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileLock size={16} className="text-lime-300" />
          <h3 className="text-sm font-extrabold text-white">Signed NDAs</h3>
        </div>
        <p className="text-[11px] font-bold tracking-wide text-white/45">
          {status === "ready" ? `${rows.length} accepted` : "Audit log"}
        </p>
      </div>

      {status === "loading" && <p className="mt-3 text-xs text-white/55">Loading signed NDAs…</p>}
      {status === "offline" && (
        <p className="mt-3 text-xs text-white/55">Supabase is not configured, so signed NDAs cannot be listed.</p>
      )}
      {status === "error" && (
        <p className="mt-3 text-xs text-rose-200">Could not load signed NDAs. Confirm the nda_acceptances table exists.</p>
      )}
      {status === "ready" && rows.length === 0 && (
        <p className="mt-3 text-xs text-white/55">No one has accepted the NDA yet.</p>
      )}
      {status === "ready" && rows.length > 0 && (
        <ul className="mt-3 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
          {rows.map((row) => (
            <li key={`${row.tester_name}-${row.created_at}`} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{row.tester_name}</p>
                <p className="truncate text-xs text-white/50">{row.tester_email || "No email"}</p>
              </div>
              <time dateTime={row.created_at} className="shrink-0 text-[11px] font-semibold text-lime-200">
                {new Date(row.created_at).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function busiestCorridor(bookings: Booking[]) {
  const holds = new Map<string, number>();
  for (const booking of bookings) {
    if (booking.kind !== "shuttle") continue;
    const shuttle = ABUJA_SHUTTLES.find((item) => item.id === booking.refId);
    if (!shuttle) continue;
    holds.set(shuttle.corridor, (holds.get(shuttle.corridor) ?? 0) + 1);
  }

  const ranked = [...ABUJA_SHUTTLES].sort((left, right) => {
    const byHolds = (holds.get(right.corridor) ?? 0) - (holds.get(left.corridor) ?? 0);
    if (byHolds !== 0) return byHolds;
    return left.seatsLeft - right.seatsLeft;
  });
  const top = ranked[0];
  return {
    corridor: top.corridor,
    route: top.route,
    holds: holds.get(top.corridor) ?? 0,
    seatsLeft: top.seatsLeft,
  };
}

export function SuperAdmin({
  passes = [],
  orders = [],
  bookings = [],
  posts = [],
  marketHidden = [],
  onToggleHidden,
  onRemovePost,
}: {
  passes?: GatePass[];
  orders?: EatsOrder[];
  bookings?: Booking[];
  posts?: MarketListing[];
  marketHidden?: string[];
  onToggleHidden: (id: string) => void;
  onRemovePost: (id: string) => void;
}) {
  const today = todayInputValue();
  const activePasses = (passes ?? []).filter((pass) => pass.validOn === today && !pass.checkedInAt).length;
  const orderTotal = orders.reduce((sum, order) => sum + order.unitPrice * order.qty, 0);
  const corridor = busiestCorridor(bookings);
  const hidden = new Set(marketHidden);
  const postedIds = new Set(posts.map((item) => item.id));
  const listings = [...posts, ...INITIAL_MARKET_ITEMS.filter((item) => !postedIds.has(item.id))];

  const metrics = [
    {
      label: "Active gate passes",
      value: String(activePasses),
      detail: "Valid today and not checked in",
      icon: Ticket,
    },
    {
      label: "Food orders",
      value: naira(orderTotal),
      detail: `${orders.length} student order${orders.length === 1 ? "" : "s"}`,
      icon: UtensilsCrossed,
    },
    {
      label: "Busiest shuttle corridor",
      value: corridor.corridor,
      detail:
        corridor.holds > 0
          ? `${corridor.holds} student hold${corridor.holds === 1 ? "" : "s"} · ${corridor.route}`
          : `${corridor.seatsLeft} seats left on the live board · ${corridor.route}`,
      icon: Bus,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-lime-300">SUPER ADMIN · SRC / MANAGEMENT</p>
        <h2 className="mt-1 text-2xl font-extrabold text-white">Campus command metrics</h2>
        <p className="mt-1 text-sm text-white/60">
          Live counts from student gate passes, Baze Eats orders, shuttle holds, and marketplace posts on this browser.
        </p>
      </div>

      <SignedNdas />

      <div className="grid gap-3 md:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className={`${card} p-4`}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-400 text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.35)]">
                <Icon size={18} />
              </span>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">{metric.label}</p>
              <p className={`mt-1 text-2xl font-extrabold tracking-tight text-slate-950 ${figure}`}>{metric.value}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{metric.detail}</p>
            </article>
          );
        })}
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-sm font-extrabold text-white">Student marketplace moderation</h3>
          <p className="text-xs text-white/55">{hidden.size} hidden from the student market</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {listings.map((item) => {
            const isHidden = hidden.has(item.id);
            const owned = postedIds.has(item.id);
            return (
              <article key={item.id} className={`${card} p-4 ${isHidden ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">{item.category}</p>
                    <h4 className="mt-1 text-sm font-bold text-slate-950">{item.title}</h4>
                    <p className="mt-1 text-xs text-slate-500">{item.seller}</p>
                    <p className="mt-1 text-xs text-slate-500">Pickup · {item.pickup}</p>
                  </div>
                  <p className={`text-sm font-extrabold text-slate-950 ${figure}`}>{naira(item.price)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} onClick={() => onToggleHidden(item.id)}>
                    {isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                    {isHidden ? "Restore listing" : "Hide listing"}
                  </button>
                  {owned && (
                    <button type="button" className={btnGhost} onClick={() => onRemovePost(item.id)}>
                      <Trash2 size={14} />
                      Remove
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
