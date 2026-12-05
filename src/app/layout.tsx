import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { PwaRegister } from "@/components/PwaRegister";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getServerLanguage, getServerSession } from "@/lib/server-auth";
import { getThemeInitScript } from "@/lib/theme-storage";

export const metadata: Metadata = {
  title: "KarmaJeevi — Hyperlocal Workforce Platform for MSMEs & Skilled Workers",
  description:
    "Location-based job matching, skill verification, real-time availability, bilingual digital work agreements, and portable Skill Passports across Eastern India MSME clusters.",
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "KarmaJeevi — Hyperlocal Workforce Platform",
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
  const [initialSession, initialLang] = await Promise.all([
    getServerSession(),
    getServerLanguage(),
  ]);

  return (
    <html lang={initialLang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FFF9F2] text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <PwaRegister />
        <ThemeProvider>
          <AuthProvider initialSession={initialSession}>
            <LanguageProvider initialLang={initialLang}>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
