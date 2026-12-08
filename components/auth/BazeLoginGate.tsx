"use client";

import { FormEvent, useState } from "react";
import { BAZE_FACULTIES } from "@/data/bazeCampusData";
import { isBazeEmail, nameFromEmail, type Session } from "@/lib/campus";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { btnGold, card, field } from "@/components/ui/chrome";
import { ShieldCheck } from "lucide-react";

export function BazeLoginGate({
  onLaunch,
}: {
  onLaunch: (session: Session) => void;
}) {
  const [email, setEmail] = useState("");
  const [faculty, setFaculty] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!isBazeEmail(trimmed)) {
      setError("Use a Baze address ending in @bazeuniversity.edu.ng.");
      return;
    }
    if (!faculty) {
      setError("Select your faculty to open the campus demo.");
      return;
    }
    setError("");
    onLaunch({
      email: trimmed,
      faculty,
      name: nameFromEmail(trimmed),
    });
  }

  const emailReady = isBazeEmail(email);

  return (
    <div className="grid min-h-screen w-full overflow-x-hidden lg:grid-cols-2">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#062C22] via-[#0A3D2E] to-[#0F172A] px-6 pb-16 pt-[calc(3.5rem+env(safe-area-inset-top))] text-white lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-20">
        <div className="pointer-events-none absolute -right-16 top-0 h-64 w-64 rounded-full bg-lime-400/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-1/2 h-40 w-40 rounded-full bg-teal-400/20 blur-2xl" />
        <div className="relative">
          <BazedLogo size={72} prominent tone="on-dark" />
          <p className="mt-6 max-w-lg text-sm leading-6 text-white/75 lg:text-base">
            Shuttles, gate passes, dining, the student market, and exam
            attendance — one campus app.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Campus Move", "Baze Eats", "Market", "75% Attendance", "Spaces"].map((label) => (
              <span
                key={label}
                className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-lime-200 backdrop-blur-md"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center px-4 py-8 lg:px-12">
      <form
        onSubmit={submit}
        className={`${card} glass -mt-8 w-full space-y-4 p-5 lg:mx-auto lg:mt-0 lg:max-w-lg lg:p-8`}
        noValidate
      >
        <div className="flex items-center gap-3">
          <BazedLogo size={42} showWordmark={false} />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-950">Student access</p>
            <p className="text-xs text-slate-500">Faculty ID, stored on this device</p>
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">
            Baze email
          </span>
          <input
            className={field}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="name@bazeuniversity.edu.ng"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={email.length > 0 && !emailReady}
          />
          {email.length > 0 && (
            <span
              className={`flex items-center gap-1.5 text-xs font-medium ${
                emailReady ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              <ShieldCheck size={13} />
              {emailReady
                ? "Baze domain recognized"
                : "Needs @bazeuniversity.edu.ng"}
            </span>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">
            Faculty
          </span>
          <select
            className={field}
            value={faculty}
            onChange={(event) => setFaculty(event.target.value)}
          >
            <option value="">Select faculty</option>
            {BAZE_FACULTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button type="submit" className={`${btnGold} w-full py-3`}>
          Launch Instant Campus Demo
        </button>
        <p className="text-center text-xs leading-5 text-slate-500">
          Bookings, passes, orders, and logs stay in local storage on this browser.
        </p>
      </form>
      </div>
    </div>
  );
}
