import { INITIAL_MENU_ITEMS, type MenuItem } from "@/data/bazeCampusData";
import {
  gatePassCode,
  type Booking,
  type CampusData,
  type EatsOrder,
  type EatsStatus,
  type GatePass,
  type MarketListing,
} from "@/lib/campus";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

export type RemoteSlice = {
  menuItems: MenuItem[];
  orders: EatsOrder[];
  passes: GatePass[];
  marketPosts: MarketListing[];
  bookings: Booking[];
};

export type CampusTable = "menu_items" | "food_orders" | "gate_passes" | "market_items" | "bookings";

export type CampusChange = {
  table: CampusTable;
  eventType: "INSERT" | "UPDATE" | "DELETE";
  row: Record<string, unknown>;
  previousId: string;
};

const TABLES: CampusTable[] = ["menu_items", "food_orders", "gate_passes", "market_items", "bookings"];
const GATE_MARKER = "\n\n<!--baze:";
const PROBE_MENU_ID = "d41a2ac0-e436-43fe-91a3-c6517d65ddb3";
const PROBE_MARKET_ID = "2c44c4aa-1ee1-43a3-84d8-7ff8907bbf03";

type GateExtra = {
  faculty?: string;
  validOn?: string;
  hostEmail?: string;
  checkedInAt?: string | null;
};

type OrderExtra = {
  qty?: number;
  unitPrice?: number;
  prepTime?: string;
  restaurantId?: string;
  appStatus?: EatsStatus;
};

const PREPARING_STATUS = "Pending";
const READY_STATUS = "Ready";

type BookingExtra = {
  refId?: string;
  detail?: string;
};

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function money(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
}

function emptySlice(): RemoteSlice {
  return { menuItems: [], orders: [], passes: [], marketPosts: [], bookings: [] };
}

export function fromMenuRow(row: Record<string, unknown>): MenuItem | null {
  const id = text(row.id);
  const name = text(row.name).trim();
  if (!id || !name) return null;
  return {
    id,
    restaurantId: text(row.restaurant_id),
    name,
    price: money(row.price),
    prepTime: text(row.prep_time) || "10 mins",
    available: row.available !== false,
  };
}

export function toMenuRow(item: MenuItem) {
  return {
    id: item.id,
    restaurant_id: item.restaurantId,
    name: item.name,
    price: Math.round(item.price),
    prep_time: item.prepTime || "10 mins",
    available: item.available !== false,
  };
}

function readJson<T>(value: unknown): T | null {
  if (typeof value !== "string" || !value.trim().startsWith("{")) return null;
  try {
    const parsed = JSON.parse(value) as T;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function fromOrderRow(row: Record<string, unknown>): EatsOrder | null {
  const id = text(row.id);
  const item = text(row.item_name).trim();
  if (!id || !item) return null;
  const extra = readJson<OrderExtra>(row.student_name);
  const total = money(row.total_price);
  const qty = extra?.qty && extra.qty > 0 ? extra.qty : 1;
  const unitPrice = extra?.unitPrice && extra.unitPrice > 0 ? Math.round(extra.unitPrice) : total;
  const stored = text(row.status).toLowerCase();
  const status: EatsStatus =
    extra?.appStatus === "ready" || extra?.appStatus === "preparing"
      ? extra.appStatus
      : stored === "ready"
        ? "ready"
        : "preparing";
  return {
    id,
    vendor: text(row.restaurant_name),
    restaurantId: extra?.restaurantId || text(row.restaurant_id),
    item,
    unitPrice,
    qty,
    prepTime: extra?.prepTime || "",
    status,
    createdAt: text(row.created_at) || new Date().toISOString(),
  };
}

export function toOrderRow(order: EatsOrder, restaurantId = order.restaurantId ?? "") {
  const extra: OrderExtra = {
    qty: order.qty,
    unitPrice: order.unitPrice,
    prepTime: order.prepTime,
    restaurantId: order.restaurantId,
    appStatus: order.status,
  };
  return {
    id: order.id,
    restaurant_id: restaurantId,
    restaurant_name: order.vendor,
    item_name: order.item,
    total_price: Math.round(order.unitPrice * order.qty),
    status: order.status === "ready" ? READY_STATUS : PREPARING_STATUS,
    student_name: JSON.stringify(extra),
    created_at: order.createdAt,
  };
}

function splitPurpose(raw: string) {
  const index = raw.indexOf(GATE_MARKER);
  if (index === -1) return { purpose: raw, extra: {} as GateExtra };
  const packed = raw.slice(index + GATE_MARKER.length).replace(/-->$/, "");
  return { purpose: raw.slice(0, index), extra: readJson<GateExtra>(packed) ?? {} };
}

export function fromPassRow(row: Record<string, unknown>): GatePass | null {
  const id = text(row.id);
  const visitorName = text(row.visitor_name).trim();
  if (!id || !visitorName) return null;
  const { purpose, extra } = splitPurpose(text(row.purpose));
  const createdAt = text(row.created_at) || new Date().toISOString();
  const checkedInAt =
    typeof extra.checkedInAt === "string"
      ? extra.checkedInAt
      : row.status === "checked_in"
        ? createdAt
        : null;
  return {
    id,
    code: text(row.pass_code),
    visitorName,
    purpose: purpose || "Campus visit",
    hostName: text(row.host_name),
    hostEmail: extra.hostEmail ?? "",
    faculty: extra.faculty ?? "",
    validOn: extra.validOn || createdAt.slice(0, 10),
    createdAt,
    checkedInAt,
  };
}

export function toPassRow(pass: GatePass) {
  const extra: GateExtra = {
    faculty: pass.faculty,
    validOn: pass.validOn,
    hostEmail: pass.hostEmail,
    checkedInAt: pass.checkedInAt ?? null,
  };
  return {
    id: pass.id,
    pass_code: gatePassCode(pass),
    visitor_name: pass.visitorName,
    purpose: `${pass.purpose}${GATE_MARKER}${JSON.stringify(extra)}-->`,
    host_name: pass.hostName,
    status: pass.checkedInAt ? "checked_in" : "active",
    created_at: pass.createdAt,
  };
}

export function fromMarketRow(row: Record<string, unknown>): MarketListing | null {
  const id = text(row.id);
  const title = text(row.title).trim();
  if (!id || !title) return null;
  return {
    id,
    title,
    category: text(row.category) || "Other",
    price: money(row.price),
    seller: text(row.seller),
    pickup: text(row.pickup),
  };
}

export function toMarketRow(listing: MarketListing) {
  return {
    id: listing.id,
    title: listing.title,
    category: listing.category,
    price: Math.round(listing.price),
    seller: listing.seller,
    pickup: listing.pickup,
  };
}

export function fromBookingRow(row: Record<string, unknown>): Booking | null {
  const id = text(row.id);
  if (!id) return null;
  const extra = readJson<BookingExtra>(row.student_name);
  const kind = row.booking_type;
  return {
    id,
    kind: kind === "lecturer" || kind === "space" || kind === "shuttle" ? kind : "shuttle",
    refId: extra?.refId || text(row.item_id),
    title: text(row.item_name),
    detail: extra?.detail ?? text(row.student_name),
    createdAt: text(row.created_at) || new Date().toISOString(),
  };
}

export function toBookingRow(booking: Booking, itemId: string | null = booking.refId) {
  return {
    id: booking.id,
    booking_type: booking.kind,
    ...(itemId ? { item_id: itemId } : {}),
    item_name: booking.title,
    student_name:
      itemId === booking.refId
        ? booking.detail
        : JSON.stringify({ refId: booking.refId, detail: booking.detail } satisfies BookingExtra),
    created_at: booking.createdAt,
  };
}

function mapRows<T>(rows: unknown, map: (row: Record<string, unknown>) => T | null) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => map(asRecord(row))).filter((row): row is T => row !== null);
}

function upsertById<T extends { id: string }>(list: T[], row: T) {
  const index = list.findIndex((item) => item.id === row.id);
  if (index === -1) return [row, ...list];
  const next = list.slice();
  next[index] = row;
  return next;
}

function withoutId<T extends { id: string }>(list: T[], id: string) {
  return id ? list.filter((item) => item.id !== id) : list;
}

export function applyRemoteChange(current: CampusData, change: CampusChange): CampusData {
  if (change.eventType === "DELETE") {
    const id = change.previousId;
    if (change.table === "menu_items") return { ...current, menuItems: withoutId(current.menuItems, id) };
    if (change.table === "food_orders") return { ...current, orders: withoutId(current.orders, id) };
    if (change.table === "gate_passes") return { ...current, passes: withoutId(current.passes, id) };
    if (change.table === "market_items") return { ...current, marketPosts: withoutId(current.marketPosts, id) };
    return { ...current, bookings: withoutId(current.bookings, id) };
  }

  if (change.table === "menu_items") {
    const item = fromMenuRow(change.row);
    return item ? { ...current, menuItems: upsertById(current.menuItems, item) } : current;
  }
  if (change.table === "food_orders") {
    const order = fromOrderRow(change.row);
    return order ? { ...current, orders: upsertById(current.orders, order) } : current;
  }
  if (change.table === "gate_passes") {
    const pass = fromPassRow(change.row);
    return pass ? { ...current, passes: upsertById(current.passes, pass) } : current;
  }
  if (change.table === "market_items") {
    const listing = fromMarketRow(change.row);
    return listing ? { ...current, marketPosts: upsertById(current.marketPosts, listing) } : current;
  }
  const booking = fromBookingRow(change.row);
  return booking ? { ...current, bookings: upsertById(current.bookings, booking) } : current;
}

let remoteLoad: Promise<RemoteSlice> | null = null;

async function seedMenu(client: NonNullable<typeof supabase>) {
  const seed = INITIAL_MENU_ITEMS.map((item) =>
    toMenuRow({
      ...item,
      id: crypto.randomUUID(),
    }),
  );
  const inserted = await client.from("menu_items").insert(seed).select("*");
  if (!inserted.error) return inserted.data ?? [];
  const again = await client.from("menu_items").select("*").order("created_at", { ascending: false });
  if (!again.error && again.data && again.data.length > 0) return again.data;
  throw inserted.error;
}

async function fetchRemote(): Promise<RemoteSlice> {
  const client = supabase;
  if (!client) return emptySlice();

  await client.from("menu_items").delete().eq("id", PROBE_MENU_ID);
  await client.from("market_items").delete().eq("id", PROBE_MARKET_ID);

  const [menu, orders, passes, market, bookings] = await Promise.all([
    client.from("menu_items").select("*").order("created_at", { ascending: false }),
    client.from("food_orders").select("*").order("created_at", { ascending: false }),
    client.from("gate_passes").select("*").order("created_at", { ascending: false }),
    client.from("market_items").select("*").order("created_at", { ascending: false }),
    client.from("bookings").select("*").order("created_at", { ascending: false }),
  ]);

  const menuRows = menu.error ? [] : menu.data ?? [];
  const seeded = menuRows.length === 0 && !menu.error ? await seedMenu(client) : menuRows;

  return {
    menuItems: mapRows(seeded, fromMenuRow),
    orders: orders.error ? [] : mapRows(orders.data, fromOrderRow),
    passes: passes.error ? [] : mapRows(passes.data, fromPassRow),
    marketPosts: market.error ? [] : mapRows(market.data, fromMarketRow),
    bookings: bookings.error ? [] : mapRows(bookings.data, fromBookingRow),
  };
}

export function loadCampusRemote() {
  if (!supabase) return Promise.resolve(emptySlice());
  if (!remoteLoad) {
    remoteLoad = fetchRemote().catch((error) => {
      remoteLoad = null;
      throw error;
    });
  }
  return remoteLoad;
}

const listeners = new Set<(change: CampusChange) => void>();
let campusChannel: RealtimeChannel | null = null;
let campusReady: Promise<void> = Promise.resolve();

function emitChange(change: CampusChange) {
  listeners.forEach((listener) => listener(change));
}

function ensureCampusChannel() {
  const client = supabase;
  if (!client || campusChannel) return;
  const channel = client.channel("baze-campus", {
    config: { broadcast: { self: false } },
  });
  campusChannel = channel;
  if (channel.state === "joined" || channel.state === "joining") {
    campusReady = Promise.resolve();
    return;
  }

  for (const table of TABLES) {
    channel.on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
      const eventType = payload.eventType;
      if (eventType !== "INSERT" && eventType !== "UPDATE" && eventType !== "DELETE") return;
      const row = asRecord(payload.new);
      const oldRow = asRecord(payload.old);
      emitChange({
        table,
        eventType,
        row,
        previousId: text(oldRow.id) || text(row.id),
      });
    });
  }

  channel.on("broadcast", { event: "change" }, ({ payload }) => {
    const change = payload as CampusChange;
    if (!change || !TABLES.includes(change.table)) return;
    emitChange({
      table: change.table,
      eventType: change.eventType,
      row: asRecord(change.row),
      previousId: text(change.previousId),
    });
  });

  campusReady = new Promise((resolve) => {
    const timer = setTimeout(resolve, 5000);
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        clearTimeout(timer);
        resolve();
      }
    });
  });
}

async function publishChange(change: CampusChange) {
  try {
    ensureCampusChannel();
    if (!campusChannel) return;
    await campusReady;
    const result = await campusChannel.send({ type: "broadcast", event: "change", payload: change });
    if (result !== "ok") console.error("Baze realtime broadcast failed", result);
  } catch (error) {
    console.error(error);
  }
}

export function subscribeCampus(handler: (change: CampusChange) => void) {
  if (!supabase) return () => {};
  ensureCampusChannel();
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
}

function isUuidSyntaxError(message: string) {
  return /invalid input syntax for type uuid/i.test(message);
}

async function insertOrderRow(base: ReturnType<typeof toOrderRow>) {
  const client = supabase;
  if (!client) return base;
  let row = base;
  let result = await client.from("food_orders").insert(row);
  if (result.error && isUuidSyntaxError(result.error.message)) {
    row = { ...row, restaurant_id: crypto.randomUUID() };
    result = await client.from("food_orders").insert(row);
  }
  if (result.error) throw result.error;
  return row;
}

export async function saveMenuItem(item: MenuItem) {
  if (!supabase) return;
  const row = toMenuRow(item);
  const { error } = await supabase.from("menu_items").insert(row);
  if (error) throw error;
  await publishChange({ table: "menu_items", eventType: "INSERT", row, previousId: item.id });
}

export async function updateMenuAvailability(item: MenuItem) {
  if (!supabase) return;
  const { error } = await supabase.from("menu_items").update({ available: item.available }).eq("id", item.id);
  if (error) throw error;
  await publishChange({ table: "menu_items", eventType: "UPDATE", row: toMenuRow(item), previousId: item.id });
}

export async function deleteById(table: CampusTable, id: string) {
  if (!supabase) return;
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
  await publishChange({ table, eventType: "DELETE", row: { id }, previousId: id });
}

export async function saveOrder(order: EatsOrder) {
  if (!supabase) return;
  let row = await insertOrderRow(toOrderRow(order));
  await publishChange({ table: "food_orders", eventType: "INSERT", row, previousId: order.id });
}

export async function updateOrderStatus(order: EatsOrder) {
  if (!supabase) return;
  const client = supabase;
  const saved = toOrderRow(order);
  const { error } = await client.from("food_orders").update({ status: saved.status, student_name: saved.student_name }).eq("id", order.id);
  if (error) throw error;
  await publishChange({ table: "food_orders", eventType: "UPDATE", row: saved, previousId: order.id });
}

const GATE_OPEN_STATUSES = ["Pending", "Active", "Issued", "Valid", "Approved", "Open"];
const GATE_IN_STATUSES = ["Checked In", "Checked_In", "Used", "Entered", "Completed", "Closed"];
let gateOpenStatus: string | null = null;
let gateInStatus = GATE_IN_STATUSES[0];

function statusRejected(message: string) {
  return /status_check/i.test(message);
}

export async function savePass(pass: GatePass) {
  if (!supabase) return;
  const row = toPassRow(pass);
  const { status: _status, ...withoutStatus } = row;
  let saved = { ...withoutStatus, status: gateOpenStatus ?? "Pending" };

  if (gateOpenStatus) {
    const known = await supabase.from("gate_passes").insert(saved);
    if (known.error && !statusRejected(known.error.message)) throw known.error;
    if (!known.error) {
      await publishChange({ table: "gate_passes", eventType: "INSERT", row: saved, previousId: pass.id });
      return;
    }
  }

  const omitted = await supabase.from("gate_passes").insert(withoutStatus).select("status");
  if (!omitted.error) {
    gateOpenStatus = text(omitted.data?.[0]?.status) || "Pending";
    saved = { ...withoutStatus, status: gateOpenStatus };
    await publishChange({ table: "gate_passes", eventType: "INSERT", row: saved, previousId: pass.id });
    return;
  }
  if (!statusRejected(omitted.error.message) && omitted.error.code !== "23502") throw omitted.error;

  let lastError = omitted.error;
  for (const status of GATE_OPEN_STATUSES) {
    const attempt = { ...withoutStatus, status };
    const result = await supabase.from("gate_passes").insert(attempt);
    if (!result.error) {
      gateOpenStatus = status;
      await publishChange({ table: "gate_passes", eventType: "INSERT", row: attempt, previousId: pass.id });
      return;
    }
    lastError = result.error;
    if (!statusRejected(result.error.message)) throw result.error;
  }
  throw lastError;
}

export async function savePassUpdate(pass: GatePass) {
  if (!supabase) return;
  const row = toPassRow(pass);
  const statuses = pass.checkedInAt ? [gateInStatus, ...GATE_IN_STATUSES] : [gateOpenStatus ?? "Pending", ...GATE_OPEN_STATUSES];
  let lastError: { message: string } | null = null;
  for (const status of statuses) {
    const result = await supabase
      .from("gate_passes")
      .update({ purpose: row.purpose, status, pass_code: row.pass_code })
      .eq("id", pass.id);
    if (!result.error) {
      if (pass.checkedInAt) gateInStatus = status;
      else gateOpenStatus = status;
      await publishChange({
        table: "gate_passes",
        eventType: "UPDATE",
        row: { ...row, status },
        previousId: pass.id,
      });
      return;
    }
    lastError = result.error;
    if (!statusRejected(result.error.message)) throw result.error;
  }
  if (lastError) throw lastError;
}

export async function saveListing(listing: MarketListing) {
  if (!supabase) return;
  const row = toMarketRow(listing);
  const { error } = await supabase.from("market_items").insert(row);
  if (error) throw error;
  await publishChange({ table: "market_items", eventType: "INSERT", row, previousId: listing.id });
}

export async function saveBooking(booking: Booking) {
  if (!supabase) return;
  let row = toBookingRow(booking);
  const first = await supabase.from("bookings").insert(row);
  if (first.error) {
    if (!isUuidSyntaxError(first.error.message)) throw first.error;
    row = toBookingRow(booking, crypto.randomUUID());
    const { error } = await supabase.from("bookings").insert(row);
    if (error) throw error;
  }
  await publishChange({ table: "bookings", eventType: "INSERT", row, previousId: booking.id });
}
