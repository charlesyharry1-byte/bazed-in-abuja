import { FACULTY_DRESS_RULES, type MenuItem } from "@/data/bazeCampusData";

export const STORAGE_KEY = "baze.campus.v1";

export type Session = {
  email: string;
  faculty: string;
  name: string;
};

export type Booking = {
  id: string;
  kind: "shuttle" | "lecturer" | "space";
  refId: string;
  title: string;
  detail: string;
  createdAt: string;
};

export type GatePass = {
  id: string;
  code?: string;
  visitorName: string;
  purpose: string;
  hostName: string;
  hostEmail: string;
  faculty: string;
  validOn: string;
  createdAt: string;
  checkedInAt?: string | null;
};

export type EatsStatus = "preparing" | "ready";

export type EatsOrder = {
  id: string;
  vendor: string;
  restaurantId?: string;
  item: string;
  unitPrice: number;
  qty: number;
  prepTime: string;
  status: EatsStatus;
  createdAt: string;
};

export type MarketListing = {
  id: string;
  title: string;
  category: string;
  price: number;
  seller: string;
  pickup: string;
};

export type AttendanceLog = {
  id: string;
  total: number;
  missed: number;
  percent: number;
  eligible: boolean;
  createdAt: string;
};

export type LostFoundItem = {
  id: string;
  kind: "Lost" | "Found";
  title: string;
  place: string;
  contact: string;
  createdAt: string;
};

export type CampusData = {
  session: Session | null;
  bookings: Booking[];
  passes: GatePass[];
  orders: EatsOrder[];
  marketPosts: MarketListing[];
  marketHidden: string[];
  menuItems: MenuItem[];
  attendance: AttendanceLog[];
  lostFound: LostFoundItem[];
  clearance: Record<string, boolean>;
};

export const EMPTY_CAMPUS: CampusData = {
  session: null,
  bookings: [],
  passes: [],
  orders: [],
  marketPosts: [],
  marketHidden: [],
  menuItems: [],
  attendance: [],
  lostFound: [],
  clearance: {},
};

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

const PASS_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createPassCode() {
  let body = "";
  for (let index = 0; index < 6; index += 1) {
    body += PASS_ALPHABET[Math.floor(Math.random() * PASS_ALPHABET.length)];
  }
  return `BAZE-${body}`;
}

export function gatePassCode(pass: Pick<GatePass, "id"> & { code?: string }) {
  const explicit = pass.code?.trim().toUpperCase() ?? "";
  if (/^BAZE-[A-Z0-9]{6}$/.test(explicit)) return explicit;
  const raw = pass.id.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return `BAZE-${raw.slice(-6).padStart(6, "0")}`;
}

export function normalizePassCode(input: string) {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = compact.startsWith("BAZE") ? compact.slice(4) : compact;
  return `BAZE-${body}`;
}

export function naira(value: number) {
  return `₦${Math.round(value).toLocaleString("en-NG")}`;
}

export function stamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDay(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "Student";
  const name = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
  return name || "Student";
}

export function isBazeEmail(email: string) {
  return /^[^\s@]+@bazeuniversity\.edu\.ng$/i.test(email.trim());
}

export function rulesForFaculty(faculty: string) {
  return FACULTY_DRESS_RULES[faculty] ?? FACULTY_DRESS_RULES.Default;
}

export function passPayload(pass: GatePass) {
  return [
    "BAZE-GATE",
    pass.id,
    pass.visitorName,
    pass.hostEmail,
    pass.faculty,
    pass.validOn,
    pass.purpose,
  ].join("|");
}

export function attendancePercent(total: number, missed: number) {
  if (total <= 0) return 0;
  return ((total - missed) / total) * 100;
}

export function todayInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
