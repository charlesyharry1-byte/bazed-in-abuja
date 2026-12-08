"use client";

import { useEffect, useState } from "react";
import { BazeLoginGate } from "@/components/auth/BazeLoginGate";
import { AcademicConnect } from "@/components/modules/AcademicConnect";
import { BazeMarket } from "@/components/modules/BazeMarket";
import { CampusMove } from "@/components/modules/CampusMove";
import { HomeDashboard } from "@/components/modules/HomeDashboard";
import { SpacesAndHelp } from "@/components/modules/SpacesAndHelp";
import { AppShell } from "@/components/nav/AppShell";
import type { CampusTab } from "@/components/nav/BottomNav";
import { useCampusStore } from "@/components/state/useCampusStore";
import { BazedLogo } from "@/components/brand/BazedLogo";
import { AppCanvas } from "@/components/ui/chrome";

function useStoredFlag(key: string) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(localStorage.getItem(key) === "1");
  }, [key]);

  function toggle() {
    setOn((current) => {
      const next = !current;
      localStorage.setItem(key, next ? "1" : "0");
      return next;
    });
  }

  return [on, toggle] as const;
}

export function BazeApp() {
  const store = useCampusStore();
  const [tab, setTab] = useState<CampusTab>("home");
  const [focusPass, setFocusPass] = useState(0);
  const [dark, toggleDark] = useStoredFlag("baze.theme.dark");
  const [exam, toggleExam] = useStoredFlag("baze.theme.exam");

  if (!store.ready) {
    return (
      <AppCanvas>
        <div className="grid min-h-screen w-full place-items-center bg-gradient-to-br from-[#062C22] via-[#0A3D2E] to-[#0F172A] text-white">
          <BazedLogo size={72} prominent />
        </div>
      </AppCanvas>
    );
  }

  if (!store.session) {
    return (
      <AppCanvas>
        <BazeLoginGate onLaunch={store.signIn} />
      </AppCanvas>
    );
  }

  const session = store.session;
  const menuItems = store.menuItems ?? [];
  const marketItems = store.marketPosts ?? [];
  const marketHidden = store.marketHidden ?? [];
  const orders = store.orders ?? [];
  const gatePasses = store.passes ?? [];
  const bookings = store.bookings ?? [];

  function openPass() {
    setTab("move");
    setFocusPass((count) => count + 1);
  }

  return (
    <AppShell
      session={session}
      tab={tab}
      onChange={setTab}
      dark={dark}
      exam={exam}
      onToggleDark={toggleDark}
      onToggleExam={toggleExam}
      onSignOut={store.signOut}
    >
      <main>
        {tab === "home" && (
          <HomeDashboard
            session={session}
            latestPass={gatePasses[0] ?? null}
            holds={bookings.length + orders.length}
            exam={exam}
            onOpen={setTab}
            onOpenPass={openPass}
          />
        )}
        {tab === "move" && (
          <CampusMove
            session={session}
            bookings={bookings}
            passes={gatePasses}
            focusPass={focusPass}
            onBook={store.addBooking}
            onCancel={store.cancelBooking}
            onIssue={store.issuePass}
            onRemovePass={store.removePass}
          />
        )}
        {tab === "eats" && (
          <BazeMarket
            session={session}
            orders={orders}
            marketItems={marketItems}
            menuItems={menuItems}
            marketHidden={marketHidden}
            onOrder={store.placeOrder}
            onCancelOrder={store.cancelOrder}
            onPost={store.addListing}
            onRemovePost={store.removeListing}
          />
        )}
        {tab === "academics" && (
          <AcademicConnect
            faculty={session.faculty}
            bookings={bookings}
            logs={store.attendance}
            clearance={store.clearance}
            onBook={store.addBooking}
            onCancel={store.cancelBooking}
            onLog={store.logAttendance}
            onRemoveLog={store.removeAttendance}
            onToggle={store.toggleClearance}
          />
        )}
        {tab === "spaces" && (
          <SpacesAndHelp
            bookings={bookings}
            items={store.lostFound}
            onBook={store.addBooking}
            onCancel={store.cancelBooking}
            onReport={store.reportItem}
            onRemove={store.removeItem}
          />
        )}
      </main>
    </AppShell>
  );
}
