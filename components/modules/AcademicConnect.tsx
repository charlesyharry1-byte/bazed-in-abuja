"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleAlert, Trash2 } from "lucide-react";
import { LECTURER_SLOTS } from "@/data/bazeCampusData";
import {
  attendancePercent,
  rulesForFaculty,
  stamp,
  type AttendanceLog,
  type Booking,
} from "@/lib/campus";
import { btnGold, btnGhost, card, eyebrow, figure, pageTitle } from "@/components/ui/chrome";

export function AcademicConnect({
  faculty,
  bookings,
  logs,
  clearance,
  onBook,
  onCancel,
  onLog,
  onRemoveLog,
  onToggle,
}: {
  faculty: string;
  bookings: Booking[];
  logs: AttendanceLog[];
  clearance: Record<string, boolean>;
  onBook: (booking: Omit<Booking, "id" | "createdAt">) => void;
  onCancel: (id: string) => void;
  onLog: (entry: Omit<AttendanceLog, "id" | "createdAt">) => void;
  onRemoveLog: (id: string) => void;
  onToggle: (key: string) => void;
}) {
  const [total, setTotal] = useState(20);
  const [missed, setMissed] = useState(5);
  const target = attendancePercent(total, Math.min(missed, total));
  const eligible = target >= 75;
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const rules = rulesForFaculty(faculty);
  const checked = rules.filter((rule) => clearance[`${faculty}:${rule}`]).length;
  const attended = total - Math.min(missed, total);
  const maxMisses = Math.floor(total * 0.25);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      const eased = 1 - (1 - progress) ** 3;
      const next = from + (target - from) * eased;
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(shown, 100)) / 100);
  const color = eligible ? "#10B981" : "#e11d48";
  const label = Number.isInteger(Math.round(shown * 10) / 10)
    ? String(Math.round(shown))
    : (Math.round(shown * 10) / 10).toFixed(1);

  return (
    <div className="space-y-6">
      <header>
        <p className={eyebrow}>ACADEMICS</p>
        <h1 className={pageTitle}>Clearance desk</h1>
        <p className="mt-1 text-sm text-slate-500">
          Baze exam sittings require at least 75% attendance.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-3">
      <section className={`${card} p-5 lg:col-span-2`}>
        <h2 className="text-sm font-extrabold text-slate-950">75% attendance calculator</h2>
        <div className="mt-4 flex items-center gap-4">
          <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="#d1fae5" strokeWidth="10" />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 70 70)"
            />
            <text
              x="70"
              y="66"
              textAnchor="middle"
              className={`fill-slate-950 ${figure}`}
              fontSize="28"
              fontWeight="700"
              fontFamily="inherit"
            >
              {label}%
            </text>
            <text
              x="70"
              y="86"
              textAnchor="middle"
              className="fill-slate-500"
              fontSize="10"
              fontFamily="inherit"
            >
              of classes
            </text>
          </svg>
          <div className="min-w-0 flex-1">
            <p
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                eligible ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {eligible ? <Check size={13} /> : <CircleAlert size={13} />}
              {eligible ? "Eligible for exams" : "Below the 75% line"}
            </p>
            <p className={`mt-2 text-sm font-semibold text-slate-950 ${figure}`} aria-live="polite">
              {attended} attended of {total} held.
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {eligible
                ? `You can miss up to ${maxMisses} of these ${total} classes and still sit.`
                : `Missing ${Math.min(missed, total)} already passes the limit of ${maxMisses}.`}
            </p>
          </div>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="flex justify-between text-xs font-semibold text-slate-500">
            Total classes <span className={`text-slate-950 ${figure}`}>{total}</span>
          </span>
          <input
            type="range"
            min={1}
            max={40}
            value={total}
            onChange={(event) => {
              const next = Number(event.target.value);
              setTotal(next);
              setMissed((current) => Math.min(current, next));
            }}
            className="w-full accent-lime-400"
          />
        </label>
        <label className="mt-3 block space-y-1.5">
          <span className="flex justify-between text-xs font-semibold text-slate-500">
            Classes missed <span className={`text-slate-950 ${figure}`}>{Math.min(missed, total)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={total}
            value={Math.min(missed, total)}
            onChange={(event) => setMissed(Number(event.target.value))}
            className="w-full accent-emerald-600"
          />
        </label>
        <button
          type="button"
          className={`${btnGold} mt-4 w-full`}
          onClick={() =>
            onLog({
              total,
              missed: Math.min(missed, total),
              percent: Math.round(target * 10) / 10,
              eligible,
            })
          }
        >
          Save attendance log
        </button>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="text-sm font-extrabold text-slate-950">
          Faculty dress code & exam clearance
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {faculty} · {checked}/{rules.length} checked
        </p>
        <ul className="mt-3 space-y-2">
          {rules.map((rule) => {
            const key = `${faculty}:${rule}`;
            const on = Boolean(clearance[key]);
            return (
              <li key={rule}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-100 bg-white/50 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => onToggle(key)}
                    className="mt-0.5 accent-emerald-600"
                  />
                  <span className={`text-sm ${on ? "text-slate-400 line-through" : "text-slate-950"}`}>
                    {rule}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        {checked === rules.length && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
            Dress clearance complete for {faculty}.
          </p>
        )}
      </section>
      </div>

      {logs.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-950">Saved logs</h2>
          <div className="grid gap-2 md:grid-cols-2">
          {logs.map((log) => (
            <article key={log.id} className={`${card} flex items-center justify-between gap-3 p-3`}>
              <div>
                <p className={`text-sm font-semibold ${log.eligible ? "text-emerald-700" : "text-rose-700"}`}>
                  {`${log.percent}% · ${log.eligible ? "Eligible" : "Not eligible"}`}
                </p>
                <p className="text-xs text-slate-500">
                  {`${log.total - log.missed}/${log.total} attended · ${stamp(log.createdAt)}`}
                </p>
              </div>
              <button type="button" aria-label="Remove log" onClick={() => onRemoveLog(log.id)}>
                <Trash2 size={15} className="text-slate-400" />
              </button>
            </article>
          ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-extrabold text-slate-950">Lecturer office hours</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LECTURER_SLOTS.map((slot) => {
          const hold = bookings.find(
            (item) => item.kind === "lecturer" && item.refId === slot.id,
          );
          return (
            <article key={slot.id} className={`${card} p-4`}>
              <p className="text-sm font-bold text-slate-950">{slot.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {slot.faculty} · {slot.office}
              </p>
              <p className={`mt-1 text-xs font-bold text-slate-950 ${figure}`}>{slot.time}</p>
              {hold ? (
                <button type="button" className={`${btnGhost} mt-3 w-full`} onClick={() => onCancel(hold.id)}>
                  Booked · Cancel
                </button>
              ) : (
                <button
                  type="button"
                  className={`${btnGold} mt-3 w-full`}
                  onClick={() =>
                    onBook({
                      kind: "lecturer",
                      refId: slot.id,
                      title: slot.name,
                      detail: `${slot.office} · ${slot.time}`,
                    })
                  }
                >
                  Book office hour
                </button>
              )}
            </article>
          );
        })}
        </div>
      </section>
    </div>
  );
}
