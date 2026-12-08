"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Bus, Clock3, MapPin, QrCode, Search, Trash2, Users } from "lucide-react";
import { ABUJA_SHUTTLES, CAMPUS_LANDMARKS } from "@/data/bazeCampusData";
import {
  formatDay,
  gatePassCode,
  passPayload,
  stamp,
  todayInputValue,
  type Booking,
  type GatePass,
  type Session,
} from "@/lib/campus";
import { btnGold, btnGhost, card, eyebrow, field, figure, pageTitle } from "@/components/ui/chrome";

const BazeCampusMap = dynamic(
  () => import("@/components/modules/BazeCampusMap").then((mod) => mod.BazeCampusMap),
  {
    ssr: false,
    loading: () => (
      <div className={`${card} grid h-[480px] place-items-center p-6 text-sm font-medium text-slate-500`}>
        Loading the campus map…
      </div>
    ),
  },
);

const PURPOSES = [
  "Parent / guardian visit",
  "Guest lecture",
  "Official delivery",
  "Conference guest",
];

export function CampusMove({
  session,
  bookings = [],
  passes = [],
  focusPass,
  onBook,
  onCancel,
  onIssue,
  onRemovePass,
}: {
  session: Session;
  bookings?: Booking[];
  passes?: GatePass[];
  focusPass: number;
  onBook: (booking: Omit<Booking, "id" | "createdAt">) => void;
  onCancel: (id: string) => void;
  onIssue: (pass: Omit<GatePass, "id" | "createdAt">) => GatePass;
  onRemovePass: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [validOn, setValidOn] = useState(todayInputValue);
  const [formError, setFormError] = useState("");
  const [freshId, setFreshId] = useState<string | null>(null);

  useEffect(() => {
    if (focusPass < 1) return;
    document.getElementById("gate-pass")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("visitor-name")?.focus();
  }, [focusPass]);

  const shuttleHolds = (bookings ?? []).filter((item) => item.kind === "shuttle");
  const needle = query.trim().toLowerCase();
  const landmarks = CAMPUS_LANDMARKS.filter(
    (place) =>
      !needle ||
      place.name.toLowerCase().includes(needle) ||
      place.detail.toLowerCase().includes(needle),
  );

  function issue(event: FormEvent) {
    event.preventDefault();
    if (visitorName.trim().length < 2) {
      setFormError("Enter the visitor's full name.");
      return;
    }
    if (!validOn) {
      setFormError("Choose the day this pass is valid.");
      return;
    }
    setFormError("");
    const pass = onIssue({
      visitorName: visitorName.trim(),
      purpose,
      hostName: session.name,
      hostEmail: session.email,
      faculty: session.faculty,
      validOn,
    });
    setFreshId(pass.id);
    setVisitorName("");
  }

  return (
    <div className="space-y-6">
      <header>
        <p className={eyebrow}>CAMPUS MOVE</p>
        <h1 className={pageTitle}>Abuja to Baze</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live shuttle board, Main Gate passes, and the class wayfinder.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-3">
      <section className="space-y-3 lg:col-span-2">
        <h2 className="text-sm font-extrabold text-slate-950">Abuja shuttles</h2>
        <div className="grid gap-3 sm:grid-cols-2">
        {ABUJA_SHUTTLES.map((shuttle) => {
          const hold = shuttleHolds.find((item) => item.refId === shuttle.id);
          const seats = Math.max(0, shuttle.seatsLeft - (hold ? 1 : 0));
          return (
            <article key={shuttle.id} className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-950">{shuttle.route}</p>
                  <p className="mt-1 text-xs text-slate-500">{shuttle.corridor}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.4)] ${figure}`}>
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-slate-950" />
                  {shuttle.eta}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Bus size={13} /> {shuttle.plate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users size={13} /> {seats} seats left
                </span>
                <span className={`inline-flex items-center gap-1 ${figure}`}>
                  <Clock3 size={13} /> ETA {shuttle.eta}
                </span>
              </div>
              {hold ? (
                <button
                  type="button"
                  onClick={() => onCancel(hold.id)}
                  className={`${btnGhost} mt-3 w-full`}
                >
                  Seat held · Release
                </button>
              ) : (
                <button
                  type="button"
                  disabled={seats === 0}
                  onClick={() =>
                    onBook({
                      kind: "shuttle",
                      refId: shuttle.id,
                      title: shuttle.route,
                      detail: `${shuttle.plate} · ${shuttle.eta}`,
                    })
                  }
                  className={`${btnGold} mt-3 w-full`}
                >
                  Hold a seat
                </button>
              )}
            </article>
          );
        })}
        </div>
      </section>

      <section id="gate-pass" className="scroll-mt-24 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-950">Visitor Gate Pass</h2>
        <form onSubmit={issue} className={`${card} space-y-3 p-4`}>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Visitor name
            </span>
            <input
              id="visitor-name"
              className={field}
              value={visitorName}
              onChange={(event) => setVisitorName(event.target.value)}
              placeholder="Full name on the pass"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Purpose
            </span>
            <select
              className={field}
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
            >
              {PURPOSES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Valid on
            </span>
            <input
              className={field}
              type="date"
              value={validOn}
              onChange={(event) => setValidOn(event.target.value)}
            />
          </label>
          <p className="text-xs text-slate-500">
            Host {session.name} · {session.faculty}
          </p>
          {formError && <p className="text-sm text-rose-700">{formError}</p>}
          <button type="submit" className={`${btnGold} w-full`}>
            <QrCode size={16} />
            Generate scannable pass
          </button>
        </form>

        {passes.map((pass) => (
          <article
            key={pass.id}
            className={`overflow-hidden rounded-[28px] shadow-[0_18px_40px_rgba(6,44,34,0.28)] ${
              freshId === pass.id ? "pass-in" : ""
            }`}
          >
            <div className="relative bg-gradient-to-br from-[#062C22] via-[#0A3D2E] to-[#0F172A] px-5 pb-5 pt-5 text-white">
              <div className="absolute right-0 top-0 h-24 w-24 bg-[radial-gradient(circle_at_top_right,rgba(163,230,53,0.45),transparent_68%)]" />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] text-lime-300">
                    BAZED IN ABUJA
                  </p>
                  <p className="text-sm font-bold">Visitor Gate Pass</p>
                </div>
                <p className="rounded-full border border-lime-400/50 bg-lime-400/10 px-2 py-1 text-[10px] font-bold tracking-wide text-lime-300">
                  MAIN GATE
                </p>
              </div>
              <p className="relative mt-4 font-mono text-lg font-bold tracking-[0.22em] text-lime-300">
                {gatePassCode(pass)}
              </p>
              <h3 className="relative mt-2 text-2xl font-semibold tracking-tight">
                {pass.visitorName}
              </h3>
              <p className="relative text-sm text-white/70">{pass.purpose}</p>
              <dl className="relative mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-white/45">Host</dt>
                  <dd className="mt-0.5 font-medium">{pass.hostName}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Faculty</dt>
                  <dd className="mt-0.5 font-medium">{pass.faculty}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Valid</dt>
                  <dd className="mt-0.5 font-medium">{formatDay(pass.validOn)}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Pass</dt>
                  <dd className="mt-0.5 font-mono text-[11px]">{gatePassCode(pass)}</dd>
                </div>
              </dl>
            </div>
            <div className="relative bg-white px-5 py-5">
              <span className="absolute -top-3 left-0 h-6 w-6 -translate-x-1/2 rounded-full bg-[#F4F7F5]" />
              <span className="absolute -top-3 right-0 h-6 w-6 translate-x-1/2 rounded-full bg-[#F4F7F5]" />
              <div className="mx-auto w-fit rounded-2xl border border-slate-200 bg-white p-3">
                <QRCodeSVG
                  value={passPayload(pass)}
                  size={176}
                  level="H"
                  includeMargin
                  bgColor="#ffffff"
                  fgColor="#062C22"
                />
              </div>
              <p className="mt-3 text-center text-[11px] tracking-wide text-slate-500">
                Scan at the Main Gate reader · quote {gatePassCode(pass)}
              </p>
              {pass.checkedInAt && (
                <p className="mt-2 text-center text-xs font-bold text-emerald-700">
                  Checked in · {stamp(pass.checkedInAt)}
                </p>
              )}
              <button
                type="button"
                onClick={() => onRemovePass(pass.id)}
                className="mx-auto mt-3 flex items-center gap-1 text-xs font-semibold text-slate-500"
              >
                <Trash2 size={12} />
                Remove pass
              </button>
            </div>
          </article>
        ))}
      </section>
      </div>

      <BazeCampusMap />

      <section className="space-y-3">
        <h2 className="text-sm font-extrabold text-slate-950">Campus block and room finder</h2>
        <label className="relative block">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className={`${field} pl-9`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search blocks, labs, library"
          />
        </label>
        {landmarks.length === 0 && (
          <p className={`${card} p-4 text-sm text-slate-500`}>No block matches that search.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {landmarks.map((place) => (
          <article key={place.name} className={`${card} flex gap-3 p-4`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700">
              <MapPin size={16} />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-950">{place.name}</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">{place.detail}</p>
            </div>
          </article>
        ))}
        </div>
      </section>
    </div>
  );
}
