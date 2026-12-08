"use client";

import { QRCodeSVG } from "qrcode.react";
import {
  Bus,
  ExternalLink,
  GraduationCap,
  Library,
  QrCode,
  Shield,
  ShoppingBag,
  Stethoscope,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { BAZE_PORTALS } from "@/data/bazeCampusData";
import { passPayload, type GatePass, type Session } from "@/lib/campus";
import type { CampusTab } from "@/components/nav/BottomNav";
import { card, eyebrow, figure } from "@/components/ui/chrome";

const CATEGORIES: {
  id: Exclude<CampusTab, "home">;
  label: string;
  hint: string;
  icon: LucideIcon;
  badge: string;
}[] = [
  {
    id: "move",
    label: "Campus Move",
    hint: "Shuttles and rooms",
    icon: Bus,
    badge: "bg-lime-400 text-slate-950",
  },
  {
    id: "eats",
    label: "Baze Eats",
    hint: "Pre-order kitchens",
    icon: UtensilsCrossed,
    badge: "bg-emerald-500 text-white",
  },
  {
    id: "eats",
    label: "Market",
    hint: "Student listings in naira",
    icon: ShoppingBag,
    badge: "bg-teal-500 text-white",
  },
  {
    id: "academics",
    label: "75% Attendance",
    hint: "Exam eligibility",
    icon: GraduationCap,
    badge: "bg-[#84CC16] text-slate-950",
  },
  {
    id: "spaces",
    label: "Spaces",
    hint: "Study rooms and lost items",
    icon: Library,
    badge: "bg-teal-600 text-white",
  },
];

const SOS = [
  {
    name: "Campus Security",
    detail: "Main Gate desk · 24/7",
    href: "https://bazeuniversity.edu.ng",
    icon: Shield,
  },
  {
    name: "University Clinic",
    detail: "On-campus clinic",
    href: "https://bazeuniversity.edu.ng",
    icon: Stethoscope,
  },
];

export function HomeDashboard({
  session,
  latestPass,
  holds,
  exam,
  onOpen,
  onOpenPass,
}: {
  session: Session;
  latestPass: GatePass | null;
  holds: number;
  exam: boolean;
  onOpen: (tab: CampusTab) => void;
  onOpenPass: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
      <header className="col-span-2 lg:col-span-12">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 lg:text-3xl">
          Hello, {session.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500">{session.faculty}</p>
      </header>

      <button
        type="button"
        onClick={onOpenPass}
        className="relative col-span-2 overflow-hidden rounded-3xl bg-gradient-to-br from-[#062C22] via-[#0A3D2E] to-[#0F172A] p-5 text-left text-white shadow-[0_20px_50px_rgba(6,44,34,0.35)] transition duration-200 motion-safe:hover:-translate-y-0.5 lg:col-span-7 lg:row-span-2 lg:p-8"
      >
        <span className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-lime-400/30 blur-3xl" />
        <span className="pointer-events-none absolute bottom-0 right-8 h-40 w-40 rounded-full bg-emerald-400/25 blur-3xl" />
        <span className="pointer-events-none absolute left-1/3 top-0 h-28 w-28 rounded-full bg-teal-300/20 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-lime-200 backdrop-blur-md">
              <span className="live-dot h-2 w-2 rounded-full bg-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.95)]" />
              LIVE ON CAMPUS
            </span>
            <p className="mt-4 text-[11px] font-bold tracking-[0.18em] text-lime-300">
              QUICK PASS
            </p>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight lg:text-3xl">
              Visitor Gate Pass
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-5 text-white/75">
              Issue a scannable Main Gate pass for a guest. It stays on this device.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-lime-400 px-3.5 py-2 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.45)]">
              <QrCode size={16} />
              Create pass
            </span>
          </div>
          {latestPass && (
            <span className="rounded-2xl border border-white/30 bg-white/90 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-md">
              <QRCodeSVG
                value={passPayload(latestPass)}
                size={72}
                level="M"
                bgColor="#ffffff"
                fgColor="#062C22"
              />
            </span>
          )}
        </div>
        {holds > 0 && (
          <p className={`relative mt-5 text-xs font-semibold text-lime-100 ${figure}`}>
            {`${holds} active ${holds === 1 ? "hold" : "holds"} saved on this device`}
          </p>
        )}
      </button>

      <article className={`${card} p-5 lg:col-span-5`}>
        <p className={eyebrow}>TODAY</p>
        <p className={`mt-2 text-4xl font-extrabold tracking-tight text-slate-950 ${figure}`}>{holds}</p>
        <p className="mt-1 text-sm text-slate-500">
          Active {holds === 1 ? "hold" : "holds"} on this device
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
          <span className="live-dot h-2 w-2 rounded-full bg-emerald-500" />
          Device ledger is live
        </p>
      </article>

      <article className={`${card} p-5 lg:col-span-5`}>
        <p className={eyebrow}>GATE</p>
        <p className="mt-2 text-sm font-extrabold text-slate-950">
          {latestPass ? latestPass.visitorName : "No visitor pass yet"}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {latestPass ? latestPass.purpose : "Create one from the quick pass card."}
        </p>
      </article>

      {CATEGORIES.map((service) => {
        const Icon = service.icon;
        const featured = exam && service.id === "academics";
        return (
          <button
            key={service.label}
            type="button"
            onClick={() => onOpen(service.id)}
            className={`${card} p-4 text-left ${
              service.label === "Spaces" ? "col-span-2 lg:col-span-4" : "lg:col-span-2"
            } ${featured ? "ring-2 ring-lime-400" : ""}`}
          >
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${service.badge}`}
            >
              {service.label}
            </span>
            <span className="mt-3 grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-lime-400 via-emerald-500 to-teal-600 text-slate-950 shadow-[0_8px_18px_rgba(16,185,129,0.35)]">
              <Icon size={18} />
            </span>
            <p className="mt-3 text-xs font-medium text-slate-500">{service.hint}</p>
          </button>
        );
      })}

      <div className={`${card} col-span-2 p-5 lg:col-span-8`}>
        <h2 className="text-sm font-extrabold text-slate-950">Official portals</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {BAZE_PORTALS.map((portal) => (
            <li key={portal.name}>
              <a
                href={portal.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-white/50 px-3 py-2.5 text-sm font-semibold text-slate-950 backdrop-blur-sm transition hover:border-lime-400"
              >
                {portal.name}
                <ExternalLink size={14} className="shrink-0 text-emerald-600" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className={`${card} col-span-2 p-5 lg:col-span-4`}>
        <h2 className="text-sm font-extrabold text-slate-950">Campus SOS</h2>
        <ul className="mt-3 space-y-2">
          {SOS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-lime-400/40 bg-lime-400/15 px-3 py-2.5"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-lime-400 via-emerald-500 to-teal-600 text-slate-950">
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-950">
                      {item.name}
                    </span>
                    <span className="block text-xs text-slate-600">{item.detail}</span>
                  </span>
                  <ExternalLink size={14} className="shrink-0 text-emerald-700" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
