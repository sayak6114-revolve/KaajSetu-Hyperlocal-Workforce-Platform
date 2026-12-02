"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Menu,
  Smartphone,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Briefcase },
  { href: "/msme", label: "MSME Portal", icon: Building2 },
  { href: "/worker", label: "Worker PWA", icon: Smartphone },
  { href: "/passport/KS-WB-2026-0101", label: "Skill Passport", icon: Award },
  { href: "/dic", label: "DIC Analytics", icon: BarChart3 },
  { href: "/onboard", label: "Onboarding", icon: UserPlus },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-orange-200 bg-[#FFFDF9]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-600 text-white shadow-sm">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
              <path
                d="M5 20C5 13.9249 9.92487 9 16 9C22.0751 9 27 13.9249 27 20"
                stroke="#FDE68A"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path d="M4 23H28" stroke="#FFFBF5" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="10" cy="17" r="2" fill="#FFFBF5" />
              <circle cx="22" cy="17" r="2" fill="#FFFBF5" />
            </svg>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-stone-900">KaajSetu</span>
              <span className="hidden rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-200 sm:inline-block">
                Eastern India MVP
              </span>
            </div>
            <p className="hidden text-[11px] text-stone-500 sm:block">
              Hyperlocal MSME Workforce Bridge
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-orange-600 text-white shadow-sm"
                    : "text-stone-700 hover:bg-orange-50 hover:text-orange-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-orange-200 p-2 text-stone-700 lg:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-orange-200 bg-[#FFFDF9] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-orange-600 text-white"
                      : "bg-orange-50/70 text-stone-700 hover:bg-orange-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
