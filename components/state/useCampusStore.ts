"use client";

import { useCallback, useEffect, useState } from "react";
import { INITIAL_MENU_ITEMS, type MenuItem } from "@/data/bazeCampusData";
import {
  applyRemoteChange,
  deleteById,
  loadCampusRemote,
  saveBooking,
  saveListing,
  saveMenuItem,
  saveOrder,
  savePass,
  savePassUpdate,
  subscribeCampus,
  updateMenuAvailability,
  updateOrderStatus,
  type CampusChange,
} from "@/lib/campusRemote";
import {
  EMPTY_CAMPUS,
  STORAGE_KEY,
  createPassCode,
  type AttendanceLog,
  type Booking,
  type CampusData,
  type EatsOrder,
  type EatsStatus,
  type GatePass,
  type LostFoundItem,
  type MarketListing,
  type Session,
  uid,
} from "@/lib/campus";

function seedMenu(): MenuItem[] {
  return INITIAL_MENU_ITEMS.map((item) => ({ ...item, id: crypto.randomUUID() }));
}

function readStore(): CampusData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CAMPUS;
    const parsed = JSON.parse(raw) as Partial<CampusData>;
    if (!parsed || typeof parsed !== "object") return EMPTY_CAMPUS;
    return {
      ...EMPTY_CAMPUS,
      session: parsed.session ?? null,
      marketHidden: Array.isArray(parsed.marketHidden)
        ? parsed.marketHidden.filter((id): id is string => typeof id === "string")
        : [],
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
      lostFound: Array.isArray(parsed.lostFound) ? parsed.lostFound : [],
      clearance: parsed.clearance && typeof parsed.clearance === "object" ? parsed.clearance : {},
    };
  } catch {
    return EMPTY_CAMPUS;
  }
}

function report(error: unknown) {
  console.error(error);
}

export function useCampusStore() {
  const [data, setData] = useState<CampusData>(EMPTY_CAMPUS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(readStore());
    let stop = false;
    const pending: CampusChange[] = [];
    let live = false;

    const unsubscribe = subscribeCampus((change) => {
      if (stop) return;
      if (!live) {
        pending.push(change);
        return;
      }
      setData((current) => applyRemoteChange(current, change));
    });

    loadCampusRemote()
      .then((slice) => {
        if (stop) return;
        setData((current) => ({ ...current, ...slice }));
        live = true;
        if (pending.length > 0) {
          setData((current) => pending.reduce(applyRemoteChange, current));
        }
      })
      .catch((error) => {
        report(error);
        if (stop) return;
        setData((current) => ({
          ...current,
          menuItems: current.menuItems.length > 0 ? current.menuItems : seedMenu(),
        }));
      })
      .finally(() => {
        if (!stop) setReady(true);
      });

    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      const local = readStore();
      setData((current) => ({
        ...current,
        session: local.session,
        marketHidden: local.marketHidden,
        attendance: local.attendance,
        lostFound: local.lostFound,
        clearance: local.clearance,
      }));
    }

    window.addEventListener("storage", onStorage);
    return () => {
      stop = true;
      unsubscribe();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const snapshot = {
      session: data.session,
      marketHidden: data.marketHidden,
      attendance: data.attendance,
      lostFound: data.lostFound,
      clearance: data.clearance,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [data, ready]);

  const patch = useCallback((updater: (current: CampusData) => CampusData) => {
    setData((current) => updater(current));
  }, []);

  const signIn = useCallback(
    (session: Session) => {
      patch((current) => ({ ...current, session }));
    },
    [patch],
  );

  const signOut = useCallback(() => {
    patch((current) => ({ ...current, session: null }));
  }, [patch]);

  const addBooking = useCallback(
    (booking: Omit<Booking, "id" | "createdAt">) => {
      const next: Booking = { ...booking, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      let saved = false;
      patch((current) => {
        if (current.bookings.some((item) => item.kind === booking.kind && item.refId === booking.refId)) {
          return current;
        }
        saved = true;
        return { ...current, bookings: [next, ...current.bookings] };
      });
      if (!saved) return;
      void saveBooking(next).catch((error) => {
        report(error);
        patch((current) => ({ ...current, bookings: current.bookings.filter((item) => item.id !== next.id) }));
      });
    },
    [patch],
  );

  const cancelBooking = useCallback(
    (id: string) => {
      let removed: Booking | undefined;
      patch((current) => {
        removed = current.bookings.find((item) => item.id === id);
        return { ...current, bookings: current.bookings.filter((item) => item.id !== id) };
      });
      void deleteById("bookings", id).catch((error) => {
        report(error);
        if (!removed) return;
        const restored = removed;
        patch((current) => ({ ...current, bookings: [restored, ...current.bookings] }));
      });
    },
    [patch],
  );

  const issuePass = useCallback(
    (pass: Omit<GatePass, "id" | "createdAt">) => {
      const next: GatePass = {
        ...pass,
        id: crypto.randomUUID(),
        code: pass.code ?? createPassCode(),
        checkedInAt: null,
        createdAt: new Date().toISOString(),
      };
      patch((current) => ({ ...current, passes: [next, ...current.passes] }));
      void savePass(next).catch((error) => {
        report(error);
        patch((current) => ({ ...current, passes: current.passes.filter((item) => item.id !== next.id) }));
      });
      return next;
    },
    [patch],
  );

  const removePass = useCallback(
    (id: string) => {
      let removed: GatePass | undefined;
      patch((current) => {
        removed = current.passes.find((item) => item.id === id);
        return { ...current, passes: current.passes.filter((item) => item.id !== id) };
      });
      void deleteById("gate_passes", id).catch((error) => {
        report(error);
        if (!removed) return;
        const restored = removed;
        patch((current) => ({ ...current, passes: [restored, ...current.passes] }));
      });
    },
    [patch],
  );

  const placeOrder = useCallback(
    (order: Omit<EatsOrder, "id" | "createdAt" | "status"> & { status?: EatsStatus }) => {
      const next: EatsOrder = {
        ...order,
        status: order.status ?? "preparing",
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      patch((current) => ({ ...current, orders: [next, ...current.orders] }));
      void saveOrder(next).catch((error) => {
        report(error);
        patch((current) => ({ ...current, orders: current.orders.filter((item) => item.id !== next.id) }));
      });
    },
    [patch],
  );

  const setOrderStatus = useCallback(
    (id: string, status: EatsStatus) => {
      let previous: EatsOrder | undefined;
      let next: EatsOrder | undefined;
      patch((current) => ({
        ...current,
        orders: current.orders.map((order) => {
          if (order.id !== id) return order;
          previous = order;
          next = { ...order, status };
          return next;
        }),
      }));
      if (!next) return;
      const saved = next;
      const prior = previous;
      void updateOrderStatus(saved).catch((error) => {
        report(error);
        if (!prior) return;
        patch((current) => ({
          ...current,
          orders: current.orders.map((order) => (order.id === id ? prior : order)),
        }));
      });
    },
    [patch],
  );

  const checkInPass = useCallback(
    (id: string) => {
      let next: GatePass | undefined;
      let previous: GatePass | undefined;
      const checkedInAt = new Date().toISOString();
      patch((current) => ({
        ...current,
        passes: current.passes.map((item) => {
          if (item.id !== id || item.checkedInAt) return item;
          previous = item;
          next = { ...item, checkedInAt };
          return next;
        }),
      }));
      if (!next) return;
      const saved = next;
      const prior = previous;
      void savePassUpdate(saved).catch((error) => {
        report(error);
        if (!prior) return;
        patch((current) => ({
          ...current,
          passes: current.passes.map((item) => (item.id === id ? prior : item)),
        }));
      });
    },
    [patch],
  );

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, "id">) => {
      const next: MenuItem = { ...item, id: crypto.randomUUID(), available: item.available !== false };
      patch((current) => ({ ...current, menuItems: [next, ...current.menuItems] }));
      void saveMenuItem(next).catch((error) => {
        report(error);
        patch((current) => ({ ...current, menuItems: current.menuItems.filter((row) => row.id !== next.id) }));
      });
      return next;
    },
    [patch],
  );

  const toggleMenuItem = useCallback(
    (id: string) => {
      let nextItem: MenuItem | undefined;
      let previousItem: MenuItem | undefined;
      patch((current) => ({
        ...current,
        menuItems: current.menuItems.map((item) => {
          if (item.id !== id) return item;
          previousItem = item;
          nextItem = { ...item, available: !item.available };
          return nextItem;
        }),
      }));
      if (!nextItem) return;
      const saved = nextItem;
      const prior = previousItem;
      void updateMenuAvailability(saved).catch((error) => {
        report(error);
        if (!prior) return;
        patch((current) => ({
          ...current,
          menuItems: current.menuItems.map((item) => (item.id === id ? prior : item)),
        }));
      });
    },
    [patch],
  );

  const removeMenuItem = useCallback(
    (id: string) => {
      let removed: MenuItem | undefined;
      patch((current) => {
        removed = current.menuItems.find((item) => item.id === id);
        return { ...current, menuItems: current.menuItems.filter((item) => item.id !== id) };
      });
      void deleteById("menu_items", id).catch((error) => {
        report(error);
        if (!removed) return;
        const restored = removed;
        patch((current) => ({ ...current, menuItems: [restored, ...current.menuItems] }));
      });
    },
    [patch],
  );

  const toggleMarketHidden = useCallback(
    (id: string) => {
      patch((current) => {
        const hidden = current.marketHidden.includes(id);
        return {
          ...current,
          marketHidden: hidden ? current.marketHidden.filter((item) => item !== id) : [id, ...current.marketHidden],
        };
      });
    },
    [patch],
  );

  const cancelOrder = useCallback(
    (id: string) => {
      let removed: EatsOrder | undefined;
      patch((current) => {
        removed = current.orders.find((item) => item.id === id);
        return { ...current, orders: current.orders.filter((item) => item.id !== id) };
      });
      void deleteById("food_orders", id).catch((error) => {
        report(error);
        if (!removed) return;
        const restored = removed;
        patch((current) => ({ ...current, orders: [restored, ...current.orders] }));
      });
    },
    [patch],
  );

  const addListing = useCallback(
    (listing: Omit<MarketListing, "id">) => {
      const next: MarketListing = { ...listing, id: crypto.randomUUID() };
      patch((current) => ({ ...current, marketPosts: [next, ...current.marketPosts] }));
      void saveListing(next).catch((error) => {
        report(error);
        patch((current) => ({
          ...current,
          marketPosts: current.marketPosts.filter((item) => item.id !== next.id),
        }));
      });
    },
    [patch],
  );

  const removeListing = useCallback(
    (id: string) => {
      let removed: MarketListing | undefined;
      patch((current) => {
        removed = current.marketPosts.find((item) => item.id === id);
        return { ...current, marketPosts: current.marketPosts.filter((item) => item.id !== id) };
      });
      void deleteById("market_items", id).catch((error) => {
        report(error);
        if (!removed) return;
        const restored = removed;
        patch((current) => ({ ...current, marketPosts: [restored, ...current.marketPosts] }));
      });
    },
    [patch],
  );

  const logAttendance = useCallback(
    (entry: Omit<AttendanceLog, "id" | "createdAt">) => {
      patch((current) => ({
        ...current,
        attendance: [{ ...entry, id: uid("att"), createdAt: new Date().toISOString() }, ...current.attendance],
      }));
    },
    [patch],
  );

  const removeAttendance = useCallback(
    (id: string) => {
      patch((current) => ({
        ...current,
        attendance: current.attendance.filter((item) => item.id !== id),
      }));
    },
    [patch],
  );

  const reportItem = useCallback(
    (item: Omit<LostFoundItem, "id" | "createdAt">) => {
      patch((current) => ({
        ...current,
        lostFound: [{ ...item, id: uid("lf"), createdAt: new Date().toISOString() }, ...current.lostFound],
      }));
    },
    [patch],
  );

  const removeItem = useCallback(
    (id: string) => {
      patch((current) => ({
        ...current,
        lostFound: current.lostFound.filter((item) => item.id !== id),
      }));
    },
    [patch],
  );

  const toggleClearance = useCallback(
    (key: string) => {
      patch((current) => ({
        ...current,
        clearance: { ...current.clearance, [key]: !current.clearance[key] },
      }));
    },
    [patch],
  );

  return {
    ready,
    ...data,
    signIn,
    signOut,
    addBooking,
    cancelBooking,
    issuePass,
    removePass,
    placeOrder,
    setOrderStatus,
    checkInPass,
    addMenuItem,
    toggleMenuItem,
    removeMenuItem,
    toggleMarketHidden,
    cancelOrder,
    addListing,
    removeListing,
    logAttendance,
    removeAttendance,
    reportItem,
    removeItem,
    toggleClearance,
  };
}
