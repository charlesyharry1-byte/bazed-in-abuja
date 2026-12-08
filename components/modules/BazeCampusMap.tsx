"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap, Marker } from "leaflet";
import { LocateFixed, Map as MapIcon, Satellite, Search } from "lucide-react";
import { btnGhost, btnGold, field, pillOn } from "@/components/ui/chrome";

const CAMPUS: [number, number] = [9.0067, 7.4055];
const WALK_METRES_PER_MINUTE = 80;

type PlaceCategory = "classes" | "labs" | "food" | "hostels";
type FilterId = "all" | PlaceCategory;
type LatLng = [number, number];

type CampusPlace = {
  id: string;
  name: string;
  building: string;
  detail: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  keywords: string[];
};

type LeafletLib = typeof import("leaflet");

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "classes", label: "Classes & Blocks" },
  { id: "labs", label: "Labs & Library" },
  { id: "food", label: "Food & Dining" },
  { id: "hostels", label: "Hostels & Admin" },
];

function campusPoint(northM: number, eastM: number): LatLng {
  const lat = CAMPUS[0] + northM / 111320;
  const lng = CAMPUS[1] + eastM / (111320 * Math.cos((CAMPUS[0] * Math.PI) / 180));
  return [Number(lat.toFixed(6)), Number(lng.toFixed(6))];
}

function place(
  id: string,
  name: string,
  building: string,
  detail: string,
  category: PlaceCategory,
  northM: number,
  eastM: number,
  keywords: string[],
): CampusPlace {
  const [lat, lng] = campusPoint(northM, eastM);
  return { id, name, building, detail, category, lat, lng, keywords };
}

const PLACES: CampusPlace[] = [
  place(
    "a23",
    "Room A23 (IT Support)",
    "Block A · Admin & BITS Help Desk",
    "Password resets, portal access, and lab accounts.",
    "hostels",
    -34,
    -22,
    ["room a23", "a23", "it support", "bits", "help desk"],
  ),
  place(
    "a24",
    "Room A24 (BazeSpot Wi-Fi)",
    "Block A · Admin & BITS Help Desk",
    "BazeSpot Wi-Fi setup and device registration.",
    "hostels",
    -26,
    -8,
    ["room a24", "a24", "bazespot", "wi-fi", "wifi"],
  ),
  place(
    "admissions",
    "Admissions",
    "Block A · Admin & BITS Help Desk",
    "Admissions desk at the admin block.",
    "hostels",
    -42,
    6,
    ["admissions", "block a", "admin"],
  ),
  place(
    "cisco",
    "CISCO Networking Lab",
    "Block B · Engineering & Labs",
    "Routing, switching, and hardware benches.",
    "labs",
    86,
    -78,
    ["cisco", "networking", "networking lab"],
  ),
  place(
    "cad",
    "Engineering CAD Studios",
    "Block B · Engineering & Labs",
    "CAD workstations for engineering studios.",
    "labs",
    102,
    -48,
    ["cad", "engineering cad", "studios"],
  ),
  place(
    "b-lectures",
    "Lecture Rooms B1–B12",
    "Block B · Engineering & Labs",
    "Engineering lecture rooms B1 through B12.",
    "classes",
    68,
    -36,
    ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "b10", "b11", "b12", "lecture rooms"],
  ),
  place(
    "software-labs",
    "Software Labs",
    "Block C · Computing & IT",
    "Programming labs for Computing & IT.",
    "labs",
    118,
    18,
    ["software labs", "computing lab", "block c"],
  ),
  place(
    "computing-halls",
    "Computing Lecture Halls",
    "Block C · Computing & IT",
    "Lecture halls for the faculty of Computing & IT.",
    "classes",
    96,
    42,
    ["computing lecture", "lecture halls", "block c"],
  ),
  place(
    "dean-computing",
    "Dean's Office",
    "Block C · Computing & IT",
    "Office of the Dean, Computing & IT.",
    "hostels",
    128,
    36,
    ["dean", "dean's office", "computing dean"],
  ),
  place(
    "block-d",
    "Main Lecture Theatres & Seminar Rooms",
    "Block D · Management & Social Sciences",
    "Large theatres and seminar rooms.",
    "classes",
    18,
    118,
    ["block d", "lecture theatres", "seminar", "management"],
  ),
  place(
    "moot",
    "Moot Court Chamber",
    "Law Complex",
    "Practice chamber for moots and advocacy.",
    "classes",
    -78,
    96,
    ["moot", "moot court", "law complex"],
  ),
  place(
    "law-library",
    "Law Library",
    "Law Complex",
    "Law reports, journals, and quiet reading.",
    "labs",
    -98,
    118,
    ["law library", "law complex"],
  ),
  place(
    "sim-labs",
    "Clinical Simulation Labs",
    "College of Medicine & Allied Health",
    "Clinical skills and simulation suites.",
    "labs",
    -124,
    16,
    ["clinical", "simulation", "medicine", "allied health"],
  ),
  place(
    "anatomy",
    "Anatomy Block",
    "College of Medicine & Allied Health",
    "Anatomy teaching block.",
    "labs",
    -138,
    -28,
    ["anatomy", "anatomy block", "medicine"],
  ),
  place(
    "library-1",
    "1st Floor Quiet Study Pods",
    "Main Library",
    "Quiet study pods on the first floor.",
    "labs",
    8,
    -6,
    ["library", "main library", "1st floor", "study pods", "quiet study"],
  ),
  place(
    "library-2",
    "2nd Floor Quiet Study Pods",
    "Main Library",
    "Quiet study pods on the second floor.",
    "labs",
    22,
    8,
    ["library", "main library", "2nd floor", "study pods", "quiet study"],
  ),
  place(
    "brim",
    "Brim",
    "Main Cafeteria & Dining Hub",
    "Jollof, grills, and the main cafeteria counter.",
    "food",
    -18,
    -96,
    ["brim", "cafeteria", "dining hub"],
  ),
  place(
    "terminal",
    "Terminal",
    "Main Cafeteria & Dining Hub",
    "Shawarma and grills in the dining hub.",
    "food",
    -8,
    -78,
    ["terminal", "cafeteria", "shawarma", "dining hub"],
  ),
  place(
    "w-sauce",
    "W Sauce",
    "Main Cafeteria & Dining Hub",
    "Pasta, stir-fry, and wings.",
    "food",
    -32,
    -74,
    ["w sauce", "wsauce", "cafeteria", "dining hub"],
  ),
  place(
    "bring-papa",
    "Bring Papa",
    "Main Cafeteria & Dining Hub",
    "Swallow, soups, and rice bowls.",
    "food",
    -22,
    -118,
    ["bring papa", "cafeteria", "dining hub"],
  ),
  place(
    "hostel-male",
    "Male 500-Bed Hostel",
    "Student Hostels & Sports Complex",
    "Male residence, 500 beds.",
    "hostels",
    46,
    -168,
    ["male hostel", "hostel", "500-bed", "residence"],
  ),
  place(
    "hostel-female",
    "Female 500-Bed Hostel",
    "Student Hostels & Sports Complex",
    "Female residence, 500 beds.",
    "hostels",
    12,
    -186,
    ["female hostel", "hostel", "500-bed", "residence"],
  ),
  place(
    "pavilion",
    "Pavilion",
    "Student Hostels & Sports Complex",
    "Sports complex pavilion.",
    "hostels",
    -46,
    -154,
    ["pavilion", "sports", "sports complex"],
  ),
];

function rankPlace(placeItem: CampusPlace, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = placeItem.name.toLowerCase();
  const building = placeItem.building.toLowerCase();
  const detail = placeItem.detail.toLowerCase();
  if (name === q || placeItem.keywords.some((keyword) => keyword.toLowerCase() === q)) return 100;
  if (name.includes(q)) return 86;
  if (placeItem.keywords.some((keyword) => keyword.toLowerCase().includes(q))) return 76;
  if (building.includes(q)) return 64;
  if (detail.includes(q)) return 52;
  return 0;
}

function walkEstimate(from: LatLng, to: LatLng) {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(to[0] - from[0]);
  const dLng = toRad(to[1] - from[1]);
  const lat1 = toRad(from[0]);
  const lat2 = toRad(to[0]);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const metres = 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
  const minutes = Math.max(1, Math.round(metres / WALK_METRES_PER_MINUTE));
  const distance = metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;
  return { metres, minutes, distance };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char] ?? char;
  });
}

async function loadLeaflet(): Promise<LeafletLib> {
  const mod = (await import("leaflet")) as LeafletLib & { default?: LeafletLib };
  if (mod.default && typeof mod.default.map === "function") return mod.default;
  return mod;
}

function tileLayer(L: LeafletLib, mode: "dark" | "satellite") {
  if (mode === "satellite") {
    return L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
        maxZoom: 19,
      },
    );
  }
  // CARTO Dark Matter raster tiles have required an API key since September 2026
  // and otherwise return a watermark. Esri's dark gray canvas is the keyless dark street map.
  const attribution =
    "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, increment P Corp., GEBCO, USGS";
  return L.layerGroup([
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      { attribution, maxZoom: 19, maxNativeZoom: 16 },
    ),
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, maxNativeZoom: 16 },
    ),
  ]);
}

export function BazeCampusMap() {
  const frameRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletLib | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const markerById = useRef<Map<string, Marker>>(new Map());
  const routeRef = useRef<LayerGroup | null>(null);
  const youRef = useRef<Marker | null>(null);
  const watchRef = useRef<number | null>(null);
  const fittedFor = useRef<string | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [basemap, setBasemap] = useState<"dark" | "satellite">("dark");
  const [category, setCategory] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusToken, setFocusToken] = useState(0);
  const [user, setUser] = useState<LatLng | null>(null);
  const [tracking, setTracking] = useState(false);
  const [geoNote, setGeoNote] = useState("");

  const selected = PLACES.find((item) => item.id === selectedId) ?? null;

  const matches = useMemo(() => {
    const q = query.trim();
    const ranked = PLACES.map((item) => ({ item, score: q ? rankPlace(item, q) : 1 }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    if (!q) {
      return ranked.filter(
        (entry) => category === "all" || entry.item.category === category,
      );
    }
    return ranked;
  }, [category, query]);

const hasLiveFix = user !== null;
  const shown = useMemo(() => {
    const items = matches.map((entry) => entry.item);
    if (hasLiveFix && selected && !items.some((item) => item.id === selected.id)) {
      return [selected, ...items];
    }
    return items;
  }, [hasLiveFix, matches, selected]);

  const walk = user && selected ? walkEstimate(user, [selected.lat, selected.lng]) : null;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let disposed = false;

    (async () => {
      const [L] = await Promise.all([loadLeaflet(), import("leaflet/dist/leaflet.css")]);
      if (disposed || !frameRef.current) return;
      const host = frameRef.current;
      if (host.dataset.bazeMap === "1") return;

      const map = L.map(host, {
        center: CAMPUS,
        zoom: 16,
        minZoom: 14,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: true,
      });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      host.dataset.bazeMap = "1";
      mapRef.current = map;
      leafletRef.current = L;
      setMapReady(true);
      requestAnimationFrame(() => map.invalidateSize());
    })().catch(() => {
      if (!disposed) setGeoNote("The campus map could not start in this browser.");
    });

    return () => {
      disposed = true;
      if (watchRef.current != null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
      routeRef.current?.remove();
      youRef.current?.remove();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
      leafletRef.current = null;
      if (frame.dataset.bazeMap) delete frame.dataset.bazeMap;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;
    const tiles = tileLayer(L, basemap).addTo(map);
    return () => {
      tiles.remove();
    };
  }, [basemap, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    markerById.current.clear();

    shown.forEach((item) => {
      const active = item.id === selectedId;
      const icon = L.divIcon({
        className: "baze-pin",
        html: `<span class="baze-pin-dot${active ? " is-selected" : ""}"></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -12],
      });
      const marker = L.marker([item.lat, item.lng], { icon, keyboard: true, title: item.name })
        .addTo(map)
        .bindPopup(
          `<p style="margin:0;font-size:10px;font-weight:700;letter-spacing:.14em;color:#a3e635">${escapeHtml(item.building.toUpperCase())}</p>
           <p style="margin:4px 0 0;font-size:14px;font-weight:800">${escapeHtml(item.name)}</p>
           <p style="margin:4px 0 0;font-size:12px;color:#9fb3aa">${escapeHtml(item.detail)}</p>`,
          { className: "baze-popup", maxWidth: 240 },
        );
      marker.on("click", () => {
        setSelectedId(item.id);
        setFocusToken((token) => token + 1);
      });
      markersRef.current.push(marker);
      markerById.current.set(item.id, marker);
    });
  }, [mapReady, selectedId, shown]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || focusToken === 0 || !selected) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 18), {
      duration: reduce ? 0 : 0.75,
    });
    markerById.current.get(selected.id)?.openPopup();
  }, [focusToken, mapReady, selected]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const best = [...PLACES]
      .map((item) => ({ item, score: rankPlace(item, q) }))
      .filter((entry) => entry.score >= 64)
      .sort((a, b) => b.score - a.score)[0];
    if (!best) return;
    const timer = window.setTimeout(() => {
      setSelectedId(best.item.id);
      setFocusToken((token) => token + 1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;
    routeRef.current?.remove();
    youRef.current?.remove();
    routeRef.current = null;
    youRef.current = null;
    if (!user || !selected) return;

    const from = L.latLng(user[0], user[1]);
    const to = L.latLng(selected.lat, selected.lng);
    youRef.current = L.marker(from, {
      keyboard: false,
      title: "Your live location",
      zIndexOffset: 900,
      icon: L.divIcon({
        className: "baze-pin",
        html: `<span class="baze-you-dot"></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    })
      .addTo(map)
      .bindPopup("You are here", { className: "baze-popup" });

    routeRef.current = L.layerGroup([
      L.polyline([from, to], { color: "#062C22", weight: 8, opacity: 0.85 }),
      L.polyline([from, to], {
        color: "#a3e635",
        weight: 4,
        opacity: 1,
        dashArray: "8 12",
        lineCap: "round",
      }),
    ]).addTo(map);

    if (fittedFor.current !== selected.id) {
      map.fitBounds(L.latLngBounds([from, to]), { padding: [56, 56], maxZoom: 18 });
      fittedFor.current = selected.id;
    }
  }, [mapReady, selected, user]);

  function choose(item: CampusPlace) {
    setSelectedId(item.id);
    setQuery(item.name);
    setFocusToken((token) => token + 1);
  }

  function startGuide() {
    if (!selected) {
      setGeoNote("Choose a class or eatery first — try Room A23, Moot Court, CISCO, or Brim.");
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNote("This browser cannot share a live location.");
      return;
    }
    if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    setGeoNote("Reading your GPS…");
    setTracking(true);
    fittedFor.current = null;
    watchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setUser([position.coords.latitude, position.coords.longitude]);
        setGeoNote("");
      },
      (error) => {
        setTracking(false);
        setGeoNote(
          error.code === error.PERMISSION_DENIED
            ? "Location is blocked. Allow it in the browser to draw the walk."
            : "GPS didn't respond. Step outside or try again near a window.",
        );
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 15000 },
    );
  }

  function stopGuide() {
    if (watchRef.current != null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
    setTracking(false);
    setUser(null);
    setGeoNote("");
    fittedFor.current = null;
    mapRef.current?.flyTo(CAMPUS, 16, { duration: 0.6 });
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const best = matches[0];
    if (best && query.trim()) choose(best.item);
  }

  return (
    <section className="space-y-3" aria-labelledby="campus-wayfinder-title">
      <div>
        <h2 id="campus-wayfinder-title" className="text-sm font-extrabold text-slate-950">
          Campus map and class wayfinder
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Baze University, Plot 686, Jabi Airport Road Bypass, Abuja.
        </p>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-emerald-100 bg-[#071318] shadow-[0_18px_40px_rgba(6,44,34,0.18)]">
        <div className="space-y-3 border-b border-emerald-100 bg-white/85 p-4 backdrop-blur-md">
          <form onSubmit={onSearch} className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block flex-1">
              <span className="sr-only">Search campus places</span>
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className={`${field} pl-9`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Room A23, Moot Court, CISCO, Brim"
                autoComplete="off"
              />
            </label>
            {tracking ? (
              <button type="button" onClick={stopGuide} className={btnGhost}>
                <LocateFixed size={16} />
                Stop live location
              </button>
            ) : (
              <button type="button" onClick={startGuide} className={btnGold}>
                <LocateFixed size={16} />
                My Live Location &amp; Walk Time
              </button>
            )}
          </form>

          <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Place categories">
            {FILTERS.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(item.id);
                    setQuery("");
                  }}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${
                    active
                      ? pillOn
                      : "border border-emerald-200 bg-white/70 font-semibold text-slate-600"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {query.trim().length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {matches.slice(0, 4).map(({ item }) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => choose(item)}
                    className={`w-full rounded-xl border px-3 py-2 text-left ${
                      item.id === selectedId
                        ? "border-lime-400 bg-lime-400/20"
                        : "border-emerald-100 bg-white/70"
                    }`}
                  >
                    <span className="block text-sm font-bold text-slate-950">{item.name}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">{item.building}</span>
                  </button>
                </li>
              ))}
              {matches.length === 0 && (
                <li className="text-sm text-slate-500">No campus pin matches that search.</li>
              )}
            </ul>
          )}

          {geoNote && (
            <p className="text-sm font-medium text-emerald-800" role="status">
              {geoNote}
            </p>
          )}
          {walk && selected && (
            <p className="rounded-xl bg-[#071318] px-3 py-2 text-sm font-bold text-lime-300" role="status">
              {walk.minutes} min · {walk.distance} straight-line walk to {selected.name}
              {walk.metres > 1500 ? " · you are outside the campus gates" : ""}
            </p>
          )}
        </div>

        <div className="relative h-[28rem] sm:h-[34rem]">
          <div className="isolate h-full w-full">
            <div
              ref={frameRef}
              className="baze-map h-full w-full"
              role="application"
              aria-label="Baze University campus map"
            />
          </div>
          <div className="absolute left-3 top-3 z-10 flex gap-2">
            <button
              type="button"
              onClick={() => setBasemap("dark")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                basemap === "dark"
                  ? "bg-lime-400 text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.45)]"
                  : "bg-[#071318]/80 text-lime-300"
              }`}
            >
              <MapIcon size={13} />
              Dark Street
            </button>
            <button
              type="button"
              onClick={() => setBasemap("satellite")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                basemap === "satellite"
                  ? "bg-lime-400 text-slate-950 shadow-[0_0_16px_rgba(163,230,53,0.45)]"
                  : "bg-[#071318]/80 text-lime-300"
              }`}
            >
              <Satellite size={13} />
              Satellite
            </button>
          </div>
          {!mapReady && (
            <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-medium text-lime-200">
              Opening the campus map…
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
