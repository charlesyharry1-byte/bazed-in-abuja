import type { Metadata } from "next";
import { AdminCommandCenter } from "@/components/admin/AdminCommandCenter";
import { ScreenShield } from "@/components/security/ScreenShield";
import type { MenuItem } from "@/data/bazeCampusData";
import type { Booking, EatsOrder, GatePass, MarketListing } from "@/lib/campus";

export const metadata: Metadata = {
  title: "Command Center · Bazed in Abuja",
  description: "Vendor menus, Main Gate check-in, and SRC campus metrics for Baze University.",
};

export default function AdminPage() {
  const menuItems: MenuItem[] = [];
  const marketItems: MarketListing[] = [];
  const marketHidden: string[] = [];
  const orders: EatsOrder[] = [];
  const gatePasses: GatePass[] = [];
  const bookings: Booking[] = [];

  return (
    <ScreenShield>
      <AdminCommandCenter
        fallbacks={{ menuItems, marketItems, marketHidden, orders, gatePasses, bookings }}
      />
    </ScreenShield>
  );
}
