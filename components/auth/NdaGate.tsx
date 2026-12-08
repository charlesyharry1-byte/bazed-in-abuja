"use client";

import { FormEvent, useEffect, useId, useState, type ReactNode } from "react";
import { FileLock, Shield } from "lucide-react";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { supabase } from "@/lib/supabase";

export const NDA_STORAGE_KEY = "bazed_nda_accepted_v1";
export const NDA_TESTER_NAME_KEY = "bazed_nda_tester_name_v1";
export const NDA_SIGNED_EVENT = "bazed-nda-signed";

const CLAUSES = [
  "This private beta is shared only so you can evaluate Bazed in Abuja. Access is personal, limited, and does not grant any license beyond viewing the preview on this device.",
  "All UI designs, workflows, features (including voice ordering, campus logistics, and vendor tools), and proprietary concepts shown here are confidential intellectual property of the creator.",
  "You may not copy, screenshot, share publicly, or distribute any screen, workflow, feature, or concept from this preview without written permission from the creator.",
  "You may not recreate, publish, or hand these materials to another person, company, or campus group. Discussing the product in a public post, group chat, or demo counts as distribution.",
  "These duties continue after you leave the preview. If you are unsure whether something may be shared, treat it as confidential and ask for written permission first.",
];

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function NdaGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    setAccepted(window.localStorage.getItem(NDA_STORAGE_KEY) === "1");
  }, []);

  if (accepted === null) {
    return <div className="min-h-screen w-full bg-[#071318]" aria-hidden="true" />;
  }

  if (!accepted) {
    return <NdaScreen onAccepted={() => setAccepted(true)} />;
  }

  return children;
}

function NdaScreen({ onAccepted }: { onAccepted: () => void }) {
  const checkboxId = useId();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const nameReady = fullName.trim().length > 0;
  const canAccept = nameReady && agreed && !saving;

  async function accept(event: FormEvent) {
    event.preventDefault();
    const testerName = fullName.trim();
    const testerEmail = email.trim().toLowerCase();
    if (!testerName || !agreed) return;
    if (testerEmail && !isEmail(testerEmail)) {
      setError("Enter a valid email, or leave the field blank.");
      return;
    }

    setSaving(true);
    setError("");

    if (supabase) {
      const { error: insertError } = await supabase.from("nda_acceptances").insert({
        tester_name: testerName,
        tester_email: testerEmail || null,
      });
      if (insertError) {
        setSaving(false);
        const missingTable =
          insertError.code === "PGRST205" || /nda_acceptances/i.test(insertError.message);
        setError(
          missingTable
            ? "The acceptance log is not set up yet. Create the nda_acceptances table, then try again."
            : "Could not record this acceptance. Check your connection and try again.",
        );
        return;
      }
    }

    window.localStorage.setItem(NDA_STORAGE_KEY, "1");
    window.localStorage.setItem(NDA_TESTER_NAME_KEY, testerName);
    window.dispatchEvent(new Event(NDA_SIGNED_EVENT));
    setSaving(false);
    onAccepted();
  }

  return (
    <div className="relative grid min-h-screen w-full place-items-center overflow-x-hidden bg-[#071318] px-4 py-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-lime-400/15 blur-3xl" />

      <form
        onSubmit={accept}
        className="relative z-10 flex max-h-[calc(100dvh-4rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/8 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-6"
        noValidate
      >
        <div className="flex items-center justify-between gap-3">
          <BazedLogo size={48} tone="on-dark" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-400/30 bg-lime-400/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] text-lime-300">
            <Shield size={12} />
            PRIVATE BETA
          </span>
        </div>

        <div className="mt-5 flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-400 text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]">
            <FileLock size={20} />
          </span>
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-emerald-300">CONFIDENTIAL</p>
            <h1 className="mt-1 text-lg font-extrabold leading-snug tracking-tight">
              Confidentiality & Non-Disclosure
            </h1>
          </div>
        </div>

        <div className="mt-4 min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full max-h-52 flex-col rounded-2xl border border-white/10 bg-[#071318]/80 sm:max-h-56">
            <p className="border-b border-white/10 px-4 py-3 text-sm font-extrabold leading-5 text-white">
              Bazed in Abuja — Private Beta & Non-Disclosure Agreement
            </p>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm leading-6 text-white/70">
              {CLAUSES.map((clause) => (
                <p key={clause}>{clause}</p>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
            Full name
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-[#071318] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-lime-400/50 focus:ring-2 focus:ring-lime-400/30"
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
        </label>

        <label className="mt-3 block space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
            Email <span className="font-medium normal-case tracking-normal text-white/40">(optional)</span>
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-[#071318] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-lime-400/50 focus:ring-2 focus:ring-lime-400/30"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="name@bazeuniversity.edu.ng or personal email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label htmlFor={checkboxId} className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
          <input
            id={checkboxId}
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-lime-400"
          />
          <span className="text-sm leading-5 text-white/85">
            I have read and agree to the Non-Disclosure & Confidentiality Terms.
          </span>
        </label>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canAccept}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 px-4 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.35)] transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-lime-400"
        >
          <Shield size={16} />
          {saving ? "Recording acceptance…" : "Accept & Enter Preview"}
        </button>
      </form>
    </div>
  );
}
