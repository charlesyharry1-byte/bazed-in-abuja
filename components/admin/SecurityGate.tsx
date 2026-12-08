"use client";

import { FormEvent, useState } from "react";
import { QrCode, ShieldCheck } from "lucide-react";
import {
  formatDay,
  gatePassCode,
  normalizePassCode,
  stamp,
  todayInputValue,
  type GatePass,
} from "@/lib/campus";
import { btnGold, card, field, figure } from "@/components/ui/chrome";

export function SecurityGate({
  passes = [],
  onCheckIn,
}: {
  passes?: GatePass[];
  onCheckIn: (id: string) => void;
}) {
  const today = todayInputValue();
  const [code, setCode] = useState("");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const todays = (passes ?? []).filter((pass) => pass.validOn === today);
  const focused = passes.find((pass) => pass.id === focusId) ?? null;

  function describe(pass: GatePass, justCheckedIn: boolean) {
    if (pass.validOn !== today) {
      return `This pass is valid on ${formatDay(pass.validOn)}, so it cannot be checked in today.`;
    }
    if (pass.checkedInAt && !justCheckedIn) {
      return `Already checked in · ${stamp(pass.checkedInAt)}`;
    }
    return "Visitor is cleared. Checked in at the Main Gate.";
  }

  function verify(pass: GatePass | null, entered: string) {
    if (!pass) {
      setFocusId(null);
      setNote(`No visitor pass matches ${normalizePassCode(entered) || "that code"}.`);
      return;
    }
    const canEnter = pass.validOn === today && !pass.checkedInAt;
    if (canEnter) onCheckIn(pass.id);
    setFocusId(pass.id);
    setNote(describe(pass, canEnter));
    setCode(gatePassCode(pass));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const wanted = normalizePassCode(code);
    const pass =
      passes.find((item) => gatePassCode(item) === wanted || item.id.toUpperCase() === code.trim().toUpperCase()) ??
      null;
    verify(pass, code);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-lime-300">SECURITY GATE</p>
        <h2 className="mt-1 text-2xl font-extrabold text-white">Main Gate check-in</h2>
        <p className="mt-1 text-sm text-white/60">
          Match a student-issued visitor pass by its BAZE code, then check the visitor in.
        </p>
      </div>

      <form onSubmit={onSubmit} className={`${card} space-y-3 p-4 sm:p-5`}>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pass code</span>
          <input
            className={`${field} font-mono tracking-[0.16em]`}
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="BAZE-XXXXXX"
            autoCapitalize="characters"
          />
        </label>
        <button type="submit" className={btnGold}>
          <QrCode size={16} />
          Verify & Check In
        </button>
      </form>

      {(note || focused) && (
        <article className="rounded-3xl bg-gradient-to-br from-[#062C22] via-[#0A3D2E] to-[#0F172A] p-5 text-white shadow-[0_0_28px_rgba(163,230,53,0.2)]">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-lime-300">
            <ShieldCheck size={14} />
            GATE RESULT
          </p>
          {focused ? (
            <>
              <p className={`mt-3 font-mono text-2xl font-bold tracking-[0.18em] text-lime-300 ${figure}`}>
                {gatePassCode(focused)}
              </p>
              <h3 className="mt-2 text-xl font-extrabold">{focused.visitorName}</h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-white/45">Purpose</dt>
                  <dd>{focused.purpose}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Host</dt>
                  <dd>
                    {focused.hostName} · {focused.faculty}
                  </dd>
                </div>
                <div>
                  <dt className="text-white/45">Valid</dt>
                  <dd>{formatDay(focused.validOn)}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Check-in</dt>
                  <dd>{focused.checkedInAt ? stamp(focused.checkedInAt) : "Pending"}</dd>
                </div>
              </dl>
            </>
          ) : null}
          <p className="mt-3 text-sm font-semibold text-lime-200">{note}</p>
        </article>
      )}

      <section className="space-y-3">
        <h3 className="text-sm font-extrabold text-white">Today&apos;s active visitor passes</h3>
        {todays.length === 0 && (
          <p className={`${card} p-4 text-sm text-slate-500`}>No visitor passes are valid today.</p>
        )}
        <div className="grid gap-3 lg:grid-cols-2">
          {todays.map((pass) => (
            <article key={pass.id} className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`font-mono text-sm font-bold tracking-[0.14em] text-emerald-700 ${figure}`}>
                    {gatePassCode(pass)}
                  </p>
                  <h4 className="mt-1 text-sm font-bold text-slate-950">{pass.visitorName}</h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {pass.purpose} · Host {pass.hostName}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    pass.checkedInAt ? "bg-lime-400 text-slate-950" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {pass.checkedInAt ? "Checked in" : "Active"}
                </span>
              </div>
              <button type="button" className={`${btnGold} mt-3`} onClick={() => verify(pass, gatePassCode(pass))}>
                Verify & Check In
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
