"use client";

import { FormEvent, useState } from "react";
import { MapPinned, Plus } from "lucide-react";
import { STUDY_SPACES } from "@/data/bazeCampusData";
import { stamp, type Booking, type LostFoundItem } from "@/lib/campus";
import { btnGold, btnGhost, btnNavy, card, eyebrow, field, pageTitle, pillOn, Modal } from "@/components/ui/chrome";

const SEED: LostFoundItem[] = [
  {
    id: "seed-1",
    kind: "Found",
    title: "Black Baze ID card holder",
    place: "Block A lobby",
    contact: "Security desk",
    createdAt: "",
  },
  {
    id: "seed-2",
    kind: "Lost",
    title: "Silver scientific calculator",
    place: "Block C software lab",
    contact: "Leave a note with BITS, Room A23",
    createdAt: "",
  },
];

const WINDOWS = ["This morning", "This afternoon", "This evening"];

export function SpacesAndHelp({
  bookings,
  items,
  onBook,
  onCancel,
  onReport,
  onRemove,
}: {
  bookings: Booking[];
  items: LostFoundItem[];
  onBook: (booking: Omit<Booking, "id" | "createdAt">) => void;
  onCancel: (id: string) => void;
  onReport: (item: Omit<LostFoundItem, "id" | "createdAt">) => void;
  onRemove: (id: string) => void;
}) {
  const [windowLabel, setWindowLabel] = useState(WINDOWS[1]);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"Lost" | "Found">("Lost");
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");

  const board = [...items, ...SEED];

  function submit(event: FormEvent) {
    event.preventDefault();
    if (title.trim().length < 3 || place.trim().length < 2) {
      setError("Add the item and where it was last seen.");
      return;
    }
    setError("");
    onReport({
      kind,
      title: title.trim(),
      place: place.trim(),
      contact: contact.trim() || "See the poster on campus",
    });
    setTitle("");
    setPlace("");
    setContact("");
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <header>
        <p className={eyebrow}>SPACES & HELP</p>
        <h1 className={pageTitle}>Rooms and lost items</h1>
        <p className="mt-1 text-sm text-slate-500">
          Reserve a study space, then check the campus lost and found board.
        </p>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold text-slate-950">Study spaces</h2>
          <label className="text-xs font-semibold text-slate-500">
            Window
            <select
              className="ml-2 rounded-lg border border-emerald-200 bg-white/90 px-2 py-1 text-xs font-bold text-slate-950"
              value={windowLabel}
              onChange={(event) => setWindowLabel(event.target.value)}
            >
              {WINDOWS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STUDY_SPACES.map((space) => {
          const hold = bookings.find((item) => item.kind === "space" && item.refId === space.id);
          return (
            <article key={space.id} className={`${card} p-4`}>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-lime-400 via-emerald-500 to-teal-600 text-slate-950 shadow-[0_8px_18px_rgba(16,185,129,0.35)]">
                  <MapPinned size={16} />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">{space.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{space.capacity}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {hold ? "Reserved by you" : space.status}
                  </p>
                </div>
              </div>
              {hold ? (
                <button type="button" className={`${btnGhost} mt-3 w-full`} onClick={() => onCancel(hold.id)}>
                  {hold.detail} · Release
                </button>
              ) : (
                <button
                  type="button"
                  className={`${btnGold} mt-3 w-full`}
                  onClick={() =>
                    onBook({
                      kind: "space",
                      refId: space.id,
                      title: space.name,
                      detail: windowLabel,
                    })
                  }
                >
                  Reserve · {windowLabel}
                </button>
              )}
            </article>
          );
        })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-950">Lost and found</h2>
          <button type="button" className={btnNavy} onClick={() => setOpen(true)}>
            <Plus size={14} />
            Post
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {board.map((item) => (
          <article key={item.id} className={`${card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  item.kind === "Found"
                    ? "bg-emerald-500 text-white"
                    : "bg-amber-400 text-slate-950"
                }`}
              >
                {item.kind}
              </span>
              {item.createdAt && (
                <span className="text-[11px] text-slate-400">{stamp(item.createdAt)}</span>
              )}
            </div>
            <p className="mt-2 text-sm font-bold text-slate-950">{item.title}</p>
            <p className="mt-1 text-xs text-slate-500">{item.place}</p>
            <p className="mt-1 text-xs text-slate-500">{item.contact}</p>
            {item.createdAt && (
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="mt-3 text-xs font-semibold text-slate-500"
              >
                Remove post
              </button>
            )}
          </article>
        ))}
        </div>
      </section>

      <Modal open={open} title="Post to lost and found" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(["Lost", "Found"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setKind(option)}
                className={`rounded-xl border py-2 text-sm font-bold ${
                  kind === option
                    ? `border-transparent ${pillOn}`
                    : "border-emerald-100 text-slate-600"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <input
            className={field}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Item"
          />
          <input
            className={field}
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            placeholder="Where on campus"
          />
          <input
            className={field}
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="How to reach you"
          />
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <button type="submit" className={`${btnGold} w-full`}>
            Publish on this device
          </button>
        </form>
      </Modal>
    </div>
  );
}
