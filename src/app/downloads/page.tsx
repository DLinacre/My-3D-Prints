"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Laptop, ShieldAlert } from "lucide-react";
import { SOFTWARE_CATALOGUE, type SoftwareCategory } from "@/data/software";
import { PRINTERS } from "@/data/printers";
import { usePrinter } from "@/components/PrinterProvider";
import { SoftwareCard } from "@/components/SoftwareCard";

type Filter = "all" | SoftwareCategory;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "polaroid-slicer", label: "Polaroid slicers" },
  { id: "slicer", label: "Free slicers" },
  { id: "modelling", label: "3D design tools" },
  { id: "driver", label: "Drivers & SD files" },
];

export default function DownloadsPage() {
  const { printerId, hasVerifiedPrinter, hasExpectedPrinter, expectedPrinterId, printer } = usePrinter();
  const filterPrinterId = hasVerifiedPrinter ? printerId : hasExpectedPrinter ? expectedPrinterId : null;
  const [filter, setFilter] = useState<Filter>("all");
  const [onlyRelevant, setOnlyRelevant] = useState(true);

  const visible = SOFTWARE_CATALOGUE.filter((item) => {
    if (filter !== "all" && item.category !== filter) return false;
    if (onlyRelevant && filterPrinterId) {
      if (item.relevantPrinters !== "all" && !item.relevantPrinters.includes(filterPrinterId)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-7">
      <div>
        <p className="text-accent font-extrabold uppercase tracking-wider text-sm">Software download centre</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">Safe, verified downloads — £0 forever</h1>
        <p className="mt-2 text-lg text-muted max-w-3xl">
          Every link goes to the official publisher or their official GitHub release. If Polaroid’s own download is
          gone, we say so clearly instead of sending you to a risky mirror.
        </p>
      </div>

      <div className="card p-4 sm:p-5 border-sky/40 bg-sky-soft flex flex-col sm:flex-row items-start gap-4">
        <ShieldAlert className="h-7 w-7 text-sky shrink-0" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="font-extrabold text-text text-lg">A website cannot install Windows software for you</h2>
          <p className="text-muted mt-1">
            Browsers are not allowed to silently run installers. Clicking Download saves the official file into your
            Windows <strong>Downloads</strong> folder. You double-click it and approve Windows prompts yourself. Never
            turn off Windows security or SmartScreen.
          </p>
        </div>
        <Link href="/launcher" className="btn btn-secondary shrink-0">
          <Laptop className="h-5 w-5" aria-hidden="true" />
          Windows Helper app
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {hasExpectedPrinter && expectedPrinterId && (
        <div className="rounded-2xl border-2 border-amber/50 bg-amber-soft p-4 text-text">
          <strong className="text-amber">Expected printer preview ({PRINTERS[expectedPrinterId].name}):</strong>{" "}
          nothing here confirms your machine. Wait for your box before installing slicers — check your original SD
          card first, and never download SmartPrep or Polaroid Prep from mirror sites.
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter software by type">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`btn !min-h-11 !py-2 !px-4 !text-base ${filter === f.id ? "btn-primary" : "btn-secondary"}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {hasVerifiedPrinter ? (
          <label className="inline-flex items-center gap-2.5 cursor-pointer font-bold text-text">
            <input
              type="checkbox"
              checked={onlyRelevant}
              onChange={(e) => setOnlyRelevant(e.target.checked)}
              className="h-5 w-5 accent-[var(--accent)]"
            />
            Only for {printer.shortName}
          </label>
        ) : (
          <Link href="/printer" className="btn btn-ghost !min-h-11 !py-2 !text-base">
            Identify your printer to filter →
          </Link>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-xl font-extrabold text-text">Nothing in this category for your current filter</p>
          <p className="mt-2 text-muted">
            Turn off &quot;Only for {printer.shortName}&quot; or choose <strong>Everything</strong> to see all tools.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button type="button" onClick={() => setOnlyRelevant(false)} className="btn btn-primary">
              Show all software
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {visible.map((item) => (
            <SoftwareCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <p className="text-sm text-muted">
        Prefer a desktop checklist beside your Windows 11 PC?{" "}
        <Link href="/launcher" className="font-bold text-accent underline">
          See the free Windows Helper companion app
        </Link>
        .
      </p>
    </div>
  );
}
