import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "Bazed in Abuja",
  description:
    "Baze University campus super-app for gate passes, shuttles, dining, the student market, and exam attendance.",
  applicationName: "Bazed",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Bazed",
  },
  icons: {
    apple: "/icon.svg",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#071318",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${plusJakarta.className} h-full overflow-x-hidden antialiased`}>
      <body className="min-h-full overflow-x-hidden bg-[#F4F7F5] text-slate-950">{children}</body>
    </html>
  );
}
