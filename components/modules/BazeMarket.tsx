"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { Clock3, Minus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import { BAZE_RESTAURANTS, INITIAL_MARKET_ITEMS, type MenuItem } from "@/data/bazeCampusData";
import { naira, stamp, type EatsOrder, type MarketListing, type Session } from "@/lib/campus";
import { matchSpokenOrder } from "@/hooks/useVoiceDictation";
import { VoiceCapture } from "@/components/ui/VoiceCapture";
import { btnGold, btnNavy, card, eyebrow, field, figure, pageTitle, pillOn, Modal } from "@/components/ui/chrome";

const CATEGORIES = ["All", "Books", "Gear", "Tutoring", "Tickets", "Other"];

export function BazeMarket({
  session,
  orders = [],
  marketItems = [],
  menuItems = [],
  marketHidden = [],
  onOrder,
  onCancelOrder,
  onPost,
  onRemovePost,
}: {
  session: Session;
  orders?: EatsOrder[];
  marketItems?: MarketListing[];
  menuItems?: MenuItem[];
  marketHidden?: string[];
  onOrder: (order: Omit<EatsOrder, "id" | "createdAt" | "status">) => void;
  onCancelOrder: (id: string) => void;
  onPost: (listing: Omit<MarketListing, "id">) => void;
  onRemovePost: (id: string) => void;
}) {
  const [pane, setPane] = useState<"dining" | "market">("dining");
  const [restaurantId, setRestaurantId] = useState(BAZE_RESTAURANTS[0].id);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");
  const [heard, setHeard] = useState<string | null>(null);
  const [captureKey, setCaptureKey] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [postCategory, setPostCategory] = useState("Books");
  const [price, setPrice] = useState("");
  const [pickup, setPickup] = useState("");
  const [formError, setFormError] = useState("");

  const hidden = useMemo(() => new Set(marketHidden ?? []), [marketHidden]);
  const restaurant = BAZE_RESTAURANTS.find((item) => item.id === restaurantId) ?? BAZE_RESTAURANTS[0];
  const liveMenu = (menuItems ?? []).filter((item) => item.restaurantId === restaurant.id && item.available);
  const voiceMatch = useMemo(
    () => (heard ? matchSpokenOrder(heard, menuItems ?? []) : null),
    [heard, menuItems],
  );

  const acceptVoice = useCallback((transcript: string) => {
    setHeard(transcript.trim());
  }, []);

  const listings = useMemo(() => {
    const mine = new Set((marketItems ?? []).map((item) => item.id));
    const merged = [
      ...(marketItems ?? []),
      ...INITIAL_MARKET_ITEMS.filter((item) => !mine.has(item.id)),
    ].filter((item) => !hidden.has(item.id));
    const needle = query.trim().toLowerCase();
    return merged.filter((item) => {
      const categoryOk = category === "All" || item.category === category;
      const text = `${item.title} ${item.seller} ${item.pickup}`.toLowerCase();
      return categoryOk && (!needle || text.includes(needle));
    });
  }, [marketItems, query, category, hidden]);

  function submitListing(event: FormEvent) {
    event.preventDefault();
    const amount = Number(price);
    if (title.trim().length < 3) {
      setFormError("Add a short title for the listing.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter a price in naira.");
      return;
    }
    if (pickup.trim().length < 2) {
      setFormError("Add a pickup point on campus.");
      return;
    }
    setFormError("");
    onPost({
      title: title.trim(),
      category: postCategory,
      price: Math.round(amount),
      seller: `${session.name} · ${session.faculty}`,
      pickup: pickup.trim(),
    });
    setTitle("");
    setPrice("");
    setPickup("");
    setOpen(false);
    setNotice("Listing saved on this device.");
  }

  return (
    <div className="space-y-6">
      <header>
        <p className={eyebrow}>EATS & MARKET</p>
        <h1 className={pageTitle}>Baze Eats</h1>
        <p className="mt-1 text-sm text-slate-500">
          Order from all seven campus kitchens, or browse the student market in naira.
        </p>
      </header>

      <div className="grid w-full grid-cols-2 rounded-full border border-emerald-100 bg-white/80 p-1 shadow-[0_8px_24px_rgba(6,44,34,0.06)] backdrop-blur-md sm:max-w-sm">
        {(
          [
            ["dining", "Dining"],
            ["market", "Marketplace"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setPane(id)}
            className={`rounded-full py-2 text-sm ${
              pane === id ? pillOn : "font-semibold text-slate-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          {notice}
        </p>
      )}

      {pane === "dining" ? (
        <div className="space-y-6">
          <section className={`${card} relative overflow-hidden p-4 sm:p-5`}>
            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-lime-400/40 blur-3xl" />
            <p className={eyebrow}>VOICE ORDER</p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-950">Speak your kitchen order</h2>
            <p className="mt-1 text-sm text-slate-500">
              Try “Order Jollof rice and grilled chicken from Brim”.
            </p>
            <div className="relative mt-4">
              <VoiceCapture
                key={captureKey}
                label="Order with Voice"
                hint="Order Jollof rice and grilled chicken from Brim"
                commitLabel="Match this order"
                onFinal={acceptVoice}
              />
            </div>
            {voiceMatch && (
              <div className="relative mt-4 rounded-2xl bg-[#071318] p-4 text-white shadow-[0_0_28px_rgba(163,230,53,0.28)]">
                <p className="text-base font-extrabold text-white">Confirm this order?</p>
                <p className="mt-2 text-sm text-white/70">We heard: {voiceMatch.heard}</p>
                {voiceMatch.lines.length === 0 ? (
                  <p className="mt-3 text-sm font-semibold text-white">
                    No live menu item is close enough. Try the dish name and the kitchen again.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {voiceMatch.lines.map((line) => (
                      <li key={line.item.id} className="flex items-start justify-between gap-3 text-sm">
                        <span>
                          <span className="block font-bold">{line.item.name}</span>
                          <span className="text-xs text-lime-300">{line.restaurant.name}</span>
                        </span>
                        <span className={`font-extrabold ${figure}`}>{naira(line.item.price)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {voiceMatch.lines.length > 0 && (
                  <p className={`mt-3 text-base font-extrabold text-lime-300 ${figure}`}>
                    Total {naira(voiceMatch.total)}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={btnGold}
                    disabled={voiceMatch.lines.length === 0}
                    onClick={() => {
                      for (const line of voiceMatch.lines) {
                        onOrder({
                          vendor: line.restaurant.name,
                          restaurantId: line.restaurant.id,
                          item: line.item.name,
                          unitPrice: line.item.price,
                          qty: 1,
                          prepTime: line.item.prepTime,
                        });
                      }
                      setNotice(
                        `Order placed · ${voiceMatch.lines.length} item${voiceMatch.lines.length === 1 ? "" : "s"} · ${naira(voiceMatch.total)}`,
                      );
                      setHeard(null);
                      setCaptureKey((value) => value + 1);
                    }}
                  >
                    Yes, Place Order
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-xl border border-white/20 px-3.5 py-2.5 text-sm font-bold text-white"
                    onClick={() => {
                      setHeard(null);
                      setCaptureKey((value) => value + 1);
                    }}
                  >
                    No, Try Again
                  </button>
                </div>
              </div>
            )}
          </section>

          <div className="no-scrollbar flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1">
            {BAZE_RESTAURANTS.map((place) => {
              const count = (menuItems ?? []).filter((item) => item.restaurantId === place.id && item.available).length;
              const active = place.id === restaurant.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setRestaurantId(place.id)}
                  className={`min-w-[10.5rem] shrink-0 rounded-2xl border px-3 py-3 text-left ${
                    active
                      ? "border-transparent bg-lime-400 text-slate-950 shadow-[0_0_20px_rgba(163,230,53,0.35)]"
                      : "border-emerald-100 bg-white/80 text-slate-950"
                  }`}
                >
                  <span className="block text-sm font-extrabold">{place.name}</span>
                  <span className={`mt-0.5 block text-[11px] ${active ? "text-slate-800" : "text-slate-500"}`}>
                    {place.location}
                  </span>
                  <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.14em]">
                    {count} live · {place.tag}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {liveMenu.map((meal) => {
            const count = qty[meal.id] ?? 1;
            return (
              <article key={meal.id} className={`${card} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
                      {restaurant.name}
                    </p>
                    <h2 className="mt-1 text-sm font-bold text-slate-950">{meal.name}</h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock3 size={12} /> Prep {meal.prepTime}
                    </p>
                  </div>
                  <p className={`text-sm font-extrabold text-slate-950 ${figure}`}>{naira(meal.price)}</p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="inline-flex items-center rounded-xl border border-emerald-200 bg-white/70">
                    <button
                      type="button"
                      aria-label={`Decrease ${meal.name}`}
                      className="grid h-9 w-9 place-items-center"
                      onClick={() =>
                        setQty((current) => ({
                          ...current,
                          [meal.id]: Math.max(1, count - 1),
                        }))
                      }
                    >
                      <Minus size={14} />
                    </button>
                    <span className={`w-6 text-center text-sm font-bold ${figure}`}>{count}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${meal.name}`}
                      className="grid h-9 w-9 place-items-center"
                      onClick={() =>
                        setQty((current) => ({
                          ...current,
                          [meal.id]: Math.min(5, count + 1),
                        }))
                      }
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`${btnGold} flex-1`}
                    onClick={() => {
                      onOrder({
                        vendor: restaurant.name,
                        restaurantId: restaurant.id,
                        item: meal.name,
                        unitPrice: meal.price,
                        qty: count,
                        prepTime: meal.prepTime,
                      });
                      setNotice(
                        `${restaurant.name} queued · ${count} × ${naira(meal.price)}`,
                      );
                    }}
                  >
                    Pre-order {naira(meal.price * count)}
                  </button>
                </div>
              </article>
            );
          })}
          </div>
          {liveMenu.length === 0 && (
            <p className={`${card} p-4 text-sm text-slate-500`}>
              {restaurant.name} has no live items right now.
            </p>
          )}

          <section className="space-y-2">
            <h2 className="text-sm font-extrabold text-slate-950">Your pre-orders</h2>
            {orders.length === 0 && (
              <p className={`${card} p-4 text-sm text-slate-500`}>
                Nothing queued yet. Pick a kitchen or order with your voice.
              </p>
            )}
            <div className="grid gap-3 md:grid-cols-2">
            {orders.map((order) => (
              <article key={order.id} className={`${card} flex items-start justify-between gap-3 p-4`}>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
                    {order.vendor}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-950">
                    {order.qty} × {order.item}
                  </p>
                  <p className={`mt-1 text-xs text-slate-500 ${figure}`}>
                    {naira(order.unitPrice * order.qty)} · {order.prepTime} · {stamp(order.createdAt)}
                  </p>
                  <p
                    className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      order.status === "ready"
                        ? "bg-lime-400 text-slate-950"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {order.status === "ready" ? "Ready for Pickup" : "Preparing"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Cancel order"
                  onClick={() => onCancelOrder(order.id)}
                  className="text-slate-400"
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="relative block">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className={`${field} pl-9`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search listings, sellers, pickup"
            />
          </label>
          <div className="no-scrollbar flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${
                  category === item
                    ? `border-transparent ${pillOn}`
                    : "border-emerald-100 bg-white/80 font-semibold text-slate-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <button type="button" className={`${btnNavy} w-full sm:w-auto`} onClick={() => setOpen(true)}>
            <ShoppingBag size={16} />
            Post a listing
          </button>
          {listings.length === 0 && (
            <p className={`${card} p-4 text-sm text-slate-500`}>No listings match that filter.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => {
            const owned = (marketItems ?? []).some((post) => post.id === item.id);
            return (
              <article key={item.id} className={`${card} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex rounded-full bg-teal-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      {item.category}
                    </p>
                    <h2 className="mt-2 text-sm font-bold text-slate-950">{item.title}</h2>
                  </div>
                  <p className={`text-sm font-extrabold text-slate-950 ${figure}`}>{naira(item.price)}</p>
                </div>
                <p className="mt-2 text-xs text-slate-500">{item.seller}</p>
                <p className="mt-1 text-xs text-slate-500">Pickup · {item.pickup}</p>
                {owned && (
                  <button
                    type="button"
                    onClick={() => onRemovePost(item.id)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500"
                  >
                    <Trash2 size={12} />
                    Remove listing
                  </button>
                )}
              </article>
            );
          })}
          </div>
        </div>
      )}

      <Modal open={open} title="New market listing" onClose={() => setOpen(false)}>
        <form onSubmit={submitListing} className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Title
            </span>
            <input
              className={field}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What are you offering?"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Category
            </span>
            <select
              className={field}
              value={postCategory}
              onChange={(event) => setPostCategory(event.target.value)}
            >
              {CATEGORIES.filter((item) => item !== "All").map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Price (₦)
            </span>
            <input
              className={field}
              inputMode="numeric"
              value={price}
              onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ""))}
              placeholder="4500"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pickup
            </span>
            <input
              className={field}
              value={pickup}
              onChange={(event) => setPickup(event.target.value)}
              placeholder="Block C lobby"
            />
          </label>
          <p className="text-xs text-slate-500">
            Seller · {session.name} · {session.faculty}
          </p>
          {formError && <p className="text-sm text-rose-700">{formError}</p>}
          <button type="submit" className={`${btnGold} w-full`}>
            Publish for {price ? naira(Number(price)) : "₦0"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
