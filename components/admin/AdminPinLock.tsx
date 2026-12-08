"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, Lock, Shield, Store } from "lucide-react";
import { BazedLogo } from "@/components/brand/BazedLogo";

export type StaffGrant = "vendor" | "security" | "admin";

const ROLES: { id: StaffGrant; label: string; icon: typeof Store }[] = [
  { id: "vendor", label: "Vendor Portal", icon: Store },
  { id: "security", label: "Security Gate", icon: Shield },
  { id: "admin", label: "Super Admin", icon: LayoutDashboard },
];

const PINS: Record<StaffGrant, string | undefined> = {
  vendor: process.env.NEXT_PUBLIC_VENDOR_PIN,
  security: process.env.NEXT_PUBLIC_SECURITY_PIN,
  admin: process.env.NEXT_PUBLIC_ADMIN_PIN,
};

function configuredPin(role: StaffGrant) {
  const value = PINS[role]?.trim() ?? "";
  return value.length > 0 ? value : null;
}

export function AdminPinLock({ onUnlock }: { onUnlock: (grant: StaffGrant) => void }) {
  const [role, setRole] = useState<StaffGrant>("vendor");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const roles: StaffGrant[] = ["admin", "vendor", "security"];
    const matches = roles.filter((candidate) => {
      const expected = configuredPin(candidate);
      return expected !== null && pin === expected;
    });
    if (matches.length === 0) {
      const anyConfigured = roles.some((candidate) => configuredPin(candidate));
      setError(anyConfigured ? "Incorrect PIN." : "Staff PINs are not configured.");
      if (anyConfigured) setPin("");
      return;
    }
    const grant = matches.includes(role) ? role : matches[0];
    setError("");
    onUnlock(grant);
  }

  return (
    <div className="relative grid min-h-screen w-full place-items-center overflow-x-hidden bg-[#071318] px-4 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_100%_-10%,rgba(163,230,53,0.18),transparent_55%),radial-gradient(ellipse_40%_30%_at_0%_20%,rgba(16,185,129,0.16),transparent_50%)]" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <BazedLogo size={72} prominent tone="on-dark" />
        </div>
        <form
          onSubmit={submit}
          className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime-400 text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.35)]">
              <Lock size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-lime-300">
                <Shield size={12} aria-hidden="true" />
                STAFF ACCESS
              </p>
              <h1 className="text-xl font-extrabold tracking-tight">Command Center</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-white/65">
            Choose your portal and enter the staff PIN to continue.
          </p>

          <div className="mt-5 space-y-2" role="radiogroup" aria-label="Staff role">
            {ROLES.map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setRole(item.id);
                    setError("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-lime-400 bg-lime-400/15 text-white shadow-[0_0_20px_rgba(163,230,53,0.18)]"
                      : "border-white/10 text-white/75 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${
                      active ? "bg-lime-400 text-slate-950" : "bg-white/5 text-lime-300"
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>

          <label className="mt-5 block space-y-2">
            <span className="text-[11px] font-bold tracking-[0.18em] text-emerald-300">PIN</span>
            <input
              value={pin}
              onChange={(event) => {
                setPin(event.target.value.replace(/\D/g, "").slice(0, 8));
                setError("");
              }}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              pattern="[0-9]*"
              maxLength={8}
              aria-label="Staff PIN"
              aria-invalid={error.length > 0}
              className={`w-full rounded-2xl border bg-[#071318] px-4 py-4 text-center text-2xl tracking-[0.55em] text-lime-300 outline-none transition placeholder:tracking-normal placeholder:text-white/25 focus:ring-2 focus:ring-lime-400/40 ${
                error ? "border-rose-400/80" : "border-white/15 focus:border-lime-400"
              }`}
              placeholder="••••"
              type="password"
            />
          </label>

          {error && (
            <p className="mt-3 rounded-xl bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-200" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pin.length === 0}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 px-4 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.35)] transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Lock size={16} aria-hidden="true" />
            Unlock portal
          </button>
        </form>
        <Link
          href="/"
          className="mt-5 flex items-center justify-center gap-2 text-sm font-bold text-white/80 transition hover:text-lime-300"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Student App
        </Link>
      </div>
    </div>
  );
}
