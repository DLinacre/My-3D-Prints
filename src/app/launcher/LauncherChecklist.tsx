"use client";

import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Globe, ShieldCheck } from "lucide-react";
import { usePrinter } from "@/components/PrinterProvider";
import { SOFTWARE_CATALOGUE } from "@/data/software";

const CHECKLIST_ITEMS = [
  { id: "printer-placed", text: "Printer is on a flat, sturdy surface away from curtains and edges" },
  { id: "serial-found", text: "I found my serial number (without lifting a heavy printer alone)" },
  { id: "sd-checked", text: "I checked the original Polaroid SD card for test files / installers" },
  { id: "filament-ready", text: "I have verified filament (PLA first) matching my exact model" },
  { id: "software-ready", text: "I have Tinkercad (or an STL) and verified slicing software / test files" },
];

export function LauncherChecklist() {
  const { state, toggleChecklist, printer, hasVerifiedPrinter } = usePrinter();

  return (
    <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="launcher-checklist-heading">
      <div>
        <h2 id="launcher-checklist-heading" className="text-2xl font-extrabold text-text">
          First-print readiness checklist
        </h2>
        <p className="text-muted mt-1">
          Shared with My 3D Prints in this browser
          {hasVerifiedPrinter ? ` · ${printer.shortName}` : ""}.
        </p>
      </div>
      <ul className="space-y-2.5">
        {CHECKLIST_ITEMS.map((item) => {
          const checked = Boolean(state.setupChecklist[item.id]);
          return (
            <li key={item.id}>
              <label
                className={`flex items-center gap-3.5 rounded-xl border-2 p-3.5 cursor-pointer ${
                  checked ? "border-success/45 bg-success-soft" : "border-border bg-bg"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklist(item.id)}
                  className="sr-only"
                />
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 font-extrabold ${
                    checked ? "bg-success text-[#062612] border-success" : "border-border-strong text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-5 w-5" />
                </span>
                <span className={`font-semibold ${checked ? "text-text line-through decoration-success/60" : "text-text"}`}>
                  {item.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <Link href="/learn/setting-up-the-printer" className="btn btn-secondary w-full">
        Open illustrated setup lesson
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </Link>
    </section>
  );
}

export function LauncherQuickLinks() {
  const verifiedDownloads = SOFTWARE_CATALOGUE.filter((s) => s.availability !== "publisher-unavailable");
  return (
    <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="launcher-links-heading">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="h-6 w-6 text-accent" aria-hidden="true" />
        <h2 id="launcher-links-heading" className="text-2xl font-extrabold text-text">
          Same safe downloads, right here
        </h2>
      </div>
      <p className="text-muted">
        While you build the desktop EXE, these are the exact same official publisher links the Windows Helper uses.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {verifiedDownloads.map((s) => (
          <a
            key={s.id}
            href={s.officialPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl bg-elevated px-4 py-3 font-bold text-text hover:border-accent border border-transparent"
          >
            <span>
              {s.name}
              <span className="block text-xs font-normal text-muted">{s.version ?? "Web app"}</span>
            </span>
            <ExternalLink className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
          </a>
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5 pt-2">
        <a
          href="https://www.denner.group/uk#contact"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          <Globe className="h-5 w-5" aria-hidden="true" />
          Denner / Polaroid support contact
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <Link href="/downloads" className="btn btn-ghost">
          Full software details &amp; versions
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
