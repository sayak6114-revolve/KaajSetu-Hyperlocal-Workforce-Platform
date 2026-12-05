import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { PwaRegister } from "@/components/PwaRegister";
import { getServerSession } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "KaajSetu — Hyperlocal Workforce Platform for MSMEs & Skilled Workers",
  description:
    "Location-based job matching, skill verification, real-time availability, bilingual digital work agreements, and portable Skill Passports across Eastern India MSME clusters.",
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "KaajSetu — Hyperlocal Workforce Platform",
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialSession = await getServerSession();
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FFF9F2] text-stone-900">
        <PwaRegister />
        <AuthProvider initialSession={initialSession}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="no-print border-t border-orange-200 bg-[#FFFDF9] py-5 text-xs text-stone-600">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="font-semibold text-orange-900">
                KaajSetu • Hyperlocal Workforce Platform (Howrah • Bhagalpur • Adityapur)
              </p>
              <p>
                Seva First Innovation Challenge 2026 • OpenStreetMap + Portable Skill Passport + Bilingual Digital Agreements
              </p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
