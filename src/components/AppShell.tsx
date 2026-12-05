"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BookOpenCheck,
  Boxes,
  Download,
  FolderArchive,
  Home,
  Laptop,
  Moon,
  PackageOpen,
  PlayCircle,
  Printer,
  Settings,
  Sparkles,
  Sun,
  Type,
} from "lucide-react";
import { PRINTERS } from "@/data/printers";
import { usePreferences } from "./PreferencesProvider";
import { usePrinter } from "./PrinterProvider";
import { InstallPWAButton, OnlineIndicator } from "./PWA";

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/printer", label: "My Printer", icon: Printer, exact: false },
  { href: "/learn", label: "Beginner Course", icon: BookOpenCheck, exact: false },
  { href: "/first-print", label: "My First Print", icon: PlayCircle, exact: false },
  { href: "/first-project", label: "My First Project", icon: Sparkles, exact: false },
  { href: "/projects", label: "My Projects", icon: Boxes, exact: false },
  { href: "/downloads", label: "Downloads", icon: Download, exact: false },
  { href: "/files", label: "Files & Backups", icon: FolderArchive, exact: false },
  { href: "/launcher", label: "Windows Helper", icon: Laptop, exact: false },
  { href: "/settings", label: "Settings", icon: Settings, exact: false },
] as const;

// Mobile bottom tabs: Home, Learn, Projects, First Print (/first-print), Software.
const MOBILE_TAB_HREFS = ["/", "/learn", "/projects", "/first-print", "/downloads"] as const;
const MOBILE_TABS = MOBILE_TAB_HREFS.map((href) => {
  const item = NAV_ITEMS.find((nav) => nav.href === href);
  if (!item) throw new Error(`Missing NAV_ITEMS entry for mobile tab ${href}`);
  return item;
});

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="44" height="44" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
      <path d="M24 11L35 17.5V30.5L24 37L13 30.5V17.5L24 11Z" stroke="var(--accent)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M13 17.5L24 24L35 17.5M24 24V37" stroke="var(--accent)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16 29.5H32M17.5 32.5H30.5" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { preferences, updatePreferences } = usePreferences();
  const { printer, printerId, hasExpectedPrinter, expectedPrinterId } = usePrinter();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const cycleTextSize = () => {
    const next =
      preferences.textSize === "normal"
        ? "large"
        : preferences.textSize === "large"
          ? "xlarge"
          : "normal";
    updatePreferences({ textSize: next });
  };

  const textSizeLabel =
    preferences.textSize === "normal" ? "Normal" : preferences.textSize === "large" ? "Large" : "Extra large";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn btn-primary"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[17.5rem] xl:w-[18.5rem] shrink-0 border-r border-border bg-surface sticky top-0 h-screen">
        <Link href="/" className="flex items-center gap-3 px-5 py-6 border-b border-border group">
          <BrandMark size={44} />
          <span>
            <span className="block text-xl font-extrabold tracking-tight text-text group-hover:text-accent">
              My 3D Prints
            </span>
            <span className="block text-xs font-semibold text-muted">Your patient 3D printing guide</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3.5 min-h-[3.1rem] px-4 py-2.5 rounded-xl font-bold text-[1.02rem] transition-colors ${
                  active
                    ? "bg-accent-soft text-accent border border-accent/35"
                    : "text-muted hover:text-text hover:bg-elevated border border-transparent"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <Link
            href="/printer"
            className="block rounded-xl border border-border bg-elevated p-3.5 hover:border-accent transition-colors"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Your printer</span>
            <span className="mt-1 flex items-center gap-2 font-bold text-text">
              {hasExpectedPrinter && expectedPrinterId ? (
                <PackageOpen className="h-5 w-5 text-amber shrink-0" aria-hidden="true" />
              ) : (
                <Printer className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                {printerId
                  ? printerId === "other-polaroid"
                    ? "Other Polaroid (unverified)"
                    : printer.shortName
                  : hasExpectedPrinter && expectedPrinterId
                    ? `Expected: ${PRINTERS[expectedPrinterId].shortName}`
                    : "Not identified yet"}
              </span>
            </span>
            {hasExpectedPrinter && expectedPrinterId ? (
              <span className="mt-1 block text-xs font-bold text-amber">Not confirmed — lessons locked</span>
            ) : !printerId ? (
              <span className="mt-1 block text-sm font-semibold text-accent">Identify or mark not arrived →</span>
            ) : null}
          </Link>
          <InstallPWAButton compact />
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/85">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16 lg:h-[4.25rem]">
            <Link href="/" className="flex lg:hidden items-center gap-2 font-extrabold text-base sm:text-lg whitespace-nowrap">
              <BrandMark size={32} />
              My 3D Prints
            </Link>

            <div className="hidden lg:flex items-center gap-3 min-w-0">
              <OnlineIndicator />
              <span className="text-sm text-muted font-medium truncate">
                {printerId
                  ? `Showing guidance for: ${printer.name}`
                  : hasExpectedPrinter && expectedPrinterId
                    ? `Expecting ${PRINTERS[expectedPrinterId].name} (not confirmed — machine lessons locked)`
                    : "Identify your printer (or mark not arrived yet) to unlock exact Polaroid steps"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
              <div className="lg:hidden">
                <OnlineIndicator />
              </div>
              <button
                type="button"
                onClick={cycleTextSize}
                className="btn btn-ghost !min-h-10 !py-1.5 !px-3 !text-sm"
                title={`Text size: ${textSizeLabel}. Click to change.`}
                aria-label={`Text size is ${textSizeLabel}. Click to change text size.`}
              >
                <Type className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Text: {textSizeLabel}</span>
                <span className="sm:hidden font-extrabold">
                  {preferences.textSize === "normal" ? "A" : preferences.textSize === "large" ? "A+" : "A++"}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePreferences({ theme: preferences.theme === "graphite" ? "light" : "graphite" })
                }
                className="btn btn-ghost !min-h-10 !py-1.5 !px-3 !text-sm"
                aria-label={
                  preferences.theme === "graphite" ? "Switch to light mode" : "Switch to dark graphite mode"
                }
              >
                {preferences.theme === "graphite" ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {preferences.theme === "graphite" ? "Light mode" : "Dark mode"}
                </span>
              </button>
              <Link
                href="/settings"
                className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl border border-border text-muted hover:text-text"
                aria-label="Settings"
              >
                <Settings className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[88rem] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10 pb-28 lg:pb-12"
        >
          {children}
        </main>

        <footer className="hidden lg:block border-t border-border px-10 py-5 text-sm text-muted">
          <div className="max-w-[88rem] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>My 3D Prints · Free &amp; open source · Stored in THIS browser on THIS computer only — no cloud sync. Export backups from Files &amp; Backups.</span>
            <span>Links &amp; manuals last checked 4 Dec 2026 · Not affiliated with Polaroid or Denner.</span>
          </div>
        </footer>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface/97 backdrop-blur border-t border-border-strong pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {MOBILE_TABS.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            const shortLabel =
              item.label === "Beginner Course"
                ? "Learn"
                : item.label === "My First Print"
                  ? "First Print"
                  : item.label === "My Projects"
                    ? "Projects"
                    : item.label === "Downloads"
                      ? "Software"
                      : item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[4.25rem] px-1 py-2 text-[0.74rem] font-bold ${
                  active ? "text-accent bg-accent-soft" : "text-muted"
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
                <span className="truncate max-w-full">{shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
