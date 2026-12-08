"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { Clock3, Plus, Trash2 } from "lucide-react";
import { BAZE_RESTAURANTS, type MenuItem } from "@/data/bazeCampusData";
import { naira, stamp, type EatsOrder, type EatsStatus } from "@/lib/campus";
import { parseSpokenMenuItem } from "@/hooks/useVoiceDictation";
import { VoiceCapture } from "@/components/ui/VoiceCapture";
import { btnGhost, btnGold, card, field, figure } from "@/components/ui/chrome";

export function VendorPortal({
  menuItems = [],
  orders = [],
  onAdd,
  onToggle,
  onRemove,
  onStatus,
}: {
  menuItems?: MenuItem[];
  orders?: EatsOrder[];
  onAdd: (item: Omit<MenuItem, "id">) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onStatus: (id: string, status: EatsStatus) => void;
}) {
  const [restaurantId, setRestaurantId] = useState(BAZE_RESTAURANTS[0].id);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [prepTime, setPrepTime] = useState("10 mins");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState<{ raw: string; name: string; price: string } | null>(null);

  const restaurant = BAZE_RESTAURANTS.find((item) => item.id === restaurantId) ?? BAZE_RESTAURANTS[0];
  const menu = (menuItems ?? []).filter((item) => item.restaurantId === restaurant.id);
  const incoming = useMemo(
    () =>
      (orders ?? []).filter(
        (order) => order.restaurantId === restaurant.id || (!order.restaurantId && order.vendor === restaurant.name),
      ),
    [orders, restaurant.id, restaurant.name],
  );

  const onFinal = useCallback((transcript: string) => {
    const parsed = parseSpokenMenuItem(transcript);
    setPreview({
      raw: transcript.trim(),
      name: parsed.name,
      price: parsed.price == null ? "" : String(parsed.price),
    });
    setFormError("");
  }, []);

  function savePreview() {
    if (!preview) return;
    const amount = Number(preview.price);
    if (preview.name.trim().length < 2) {
      setFormError("The dictated item needs a name.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("The dictated price needs to be a naira amount.");
      return;
    }
    onAdd({
      restaurantId: restaurant.id,
      name: preview.name.trim(),
      price: Math.round(amount),
      prepTime: "10 mins",
      available: true,
    });
    setNotice(`${preview.name.trim()} is live at ${restaurant.name} for ${naira(amount)}.`);
    setPreview(null);
    setFormError("");
  }

  function addManual(event: FormEvent) {
    event.preventDefault();
    const amount = Number(price);
    if (name.trim().length < 2) {
      setFormError("Add the item name.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Add a price in naira.");
      return;
    }
    onAdd({
      restaurantId: restaurant.id,
      name: name.trim(),
      price: Math.round(amount),
      prepTime: prepTime.trim() || "10 mins",
      available: true,
    });
    setNotice(`${name.trim()} added to ${restaurant.name}.`);
    setName("");
    setPrice("");
    setFormError("");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-lime-300">VENDOR PORTAL</p>
        <h2 className="mt-1 text-2xl font-extrabold text-white">Menu and live orders</h2>
        <p className="mt-1 text-sm text-white/60">
          Choose the kitchen you manage. New items and status changes show up on the student Baze Eats view.
        </p>
      </div>

      <div className="no-scrollbar flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1">
        {BAZE_RESTAURANTS.map((place) => {
          const active = place.id === restaurant.id;
          const count = (menuItems ?? []).filter((item) => item.restaurantId === place.id).length;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => setRestaurantId(place.id)}
              className={`min-w-[10rem] shrink-0 rounded-2xl border px-3 py-3 text-left ${
                active
                  ? "border-transparent bg-lime-400 text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]"
                  : "border-white/10 bg-white/5 text-white"
              }`}
            >
              <span className="block text-sm font-extrabold">{place.name}</span>
              <span className={`mt-1 block text-[11px] ${active ? "text-slate-800" : "text-white/55"}`}>
                {place.location}
              </span>
              <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.14em]">{count} items</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <p className="rounded-xl bg-emerald-500/15 px-3 py-2 text-sm font-medium text-lime-200">{notice}</p>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <section className={`${card} p-4 sm:p-5`}>
          <h3 className="text-sm font-extrabold text-slate-950">Dictate Menu Item & Price</h3>
          <p className="mt-1 text-sm text-slate-500">Say the dish and the naira price, for example “Peppered snail 4000”.</p>
          <div className="mt-4">
            <VoiceCapture
              label="Dictate Menu Item & Price"
              hint="Peppered snail 4000"
              commitLabel="Preview dictated item"
              onFinal={onFinal}
            />
          </div>
          {preview && (
            <div className="mt-4 space-y-3 rounded-2xl border border-lime-400/50 bg-lime-400/10 p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Transcribed preview</p>
              <p className="text-sm text-slate-600">Heard: {preview.raw}</p>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Item name</span>
                <input
                  className={field}
                  value={preview.name}
                  onChange={(event) => setPreview({ ...preview, name: event.target.value })}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Price (₦)</span>
                <input
                  className={field}
                  inputMode="numeric"
                  value={preview.price}
                  onChange={(event) =>
                    setPreview({ ...preview, price: event.target.value.replace(/[^\d]/g, "") })
                  }
                  placeholder="4000"
                />
              </label>
              <p className={`text-sm font-extrabold text-slate-950 ${figure}`}>
                {preview.name.trim() || "Unnamed item"} · {preview.price ? naira(Number(preview.price)) : "₦—"}
              </p>
              <button type="button" className={btnGold} onClick={savePreview}>
                Save to {restaurant.name}
              </button>
            </div>
          )}
        </section>

        <section className={`${card} p-4 sm:p-5`}>
          <h3 className="text-sm font-extrabold text-slate-950">Add an item manually</h3>
          <form onSubmit={addManual} className="mt-4 space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Item name</span>
              <input className={field} value={name} onChange={(event) => setName(event.target.value)} placeholder="Peppered snail" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Price (₦)</span>
                <input
                  className={field}
                  inputMode="numeric"
                  value={price}
                  onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ""))}
                  placeholder="4000"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Prep time</span>
                <input className={field} value={prepTime} onChange={(event) => setPrepTime(event.target.value)} />
              </label>
            </div>
            <button type="submit" className={`${btnGold} w-full`}>
              <Plus size={16} />
              Add to {restaurant.name}
            </button>
          </form>
        </section>
      </div>

      {formError && <p className="text-sm font-medium text-rose-300">{formError}</p>}

      <section className="space-y-3">
        <h3 className="text-sm font-extrabold text-white">{restaurant.name} live menu</h3>
        {menu.length === 0 && <p className={`${card} p-4 text-sm text-slate-500`}>No items yet for this kitchen.</p>}
        <div className="grid gap-3 md:grid-cols-2">
          {menu.map((item) => (
            <article key={item.id} className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-950">{item.name}</h4>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock3 size={12} /> {item.prepTime}
                  </p>
                </div>
                <p className={`text-sm font-extrabold text-slate-950 ${figure}`}>{naira(item.price)}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={item.available ? btnGold : btnGhost} onClick={() => onToggle(item.id)}>
                  {item.available ? "On the live menu" : "Hidden from students"}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => onRemove(item.id)}
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-extrabold text-white">Incoming student orders · {restaurant.name}</h3>
        {incoming.length === 0 && (
          <p className={`${card} p-4 text-sm text-slate-500`}>No student orders for this kitchen yet.</p>
        )}
        <div className="grid gap-3 lg:grid-cols-2">
          {incoming.map((order) => (
            <article key={order.id} className={`${card} p-4`}>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">{order.vendor}</p>
              <p className="mt-1 text-sm font-bold text-slate-950">
                {order.qty} × {order.item}
              </p>
              <p className={`mt-1 text-xs text-slate-500 ${figure}`}>
                {naira(order.unitPrice * order.qty)} · {stamp(order.createdAt)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={order.status === "preparing" ? btnGold : btnGhost}
                  onClick={() => onStatus(order.id, "preparing")}
                >
                  Preparing
                </button>
                <button
                  type="button"
                  className={order.status === "ready" ? btnGold : btnGhost}
                  onClick={() => onStatus(order.id, "ready")}
                >
                  Ready for Pickup
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
