import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { PwaRegister } from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "KarmaReturns — Hyperlocal Workforce Platform for MSMEs & Skilled Workers",
  description:
    "Location-based job matching, skill verification, real-time availability, bilingual digital work agreements, and portable Skill Passports across Eastern India MSME clusters.",
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "KarmaReturns — Hyperlocal Workforce Platform",
    description:
      "Connecting MSMEs in Howrah (WB), Bhagalpur (Bihar), and Adityapur (Jharkhand) with verified skilled workers via 2–15 km matching, bilingual work orders, and QR Skill Passports.",
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#c2410c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FFF9F2] text-stone-900">
        <PwaRegister />
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-orange-200 bg-[#FFFDF9] py-5 text-xs text-stone-600">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="font-semibold text-orange-900">
              KarmaReturns • Hyperlocal Workforce Platform (Howrah • Bhagalpur • Adityapur)
            </p>
            <p>
              Seva First Innovation Challenge 2026 • OpenStreetMap + Portable Skill Passport + Bilingual Digital Agreements
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
