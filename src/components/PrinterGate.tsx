"use client";

import Link from "next/link";
import { ArrowRight, PackageOpen, Printer, ShieldAlert } from "lucide-react";
import { PRINTERS } from "@/data/printers";
import { usePrinter } from "./PrinterProvider";
import { NoVerifiedBadge } from "./StatusBadge";

interface PrinterGateProps {
  title?: string;
  reason?: string;
  children?: React.ReactNode;
}

/**
 * Wraps machine-specific content. Never shows another model's instructions as a fallback.
 */
export function PrinterGate({
  title = "Identify your printer to see exact steps",
  reason = "Loading filament, bed preparation and software are different on the PlaySmart and ModelSmart 250S. We never guess or show the wrong machine's steps.",
  children,
}: PrinterGateProps) {
  const { hydrated, hasVerifiedPrinter, hasExpectedPrinter, expectedPrinterId, printerId, state } = usePrinter();

  if (!hydrated) {
    return (
      <div className="card p-8 flex items-center gap-3 text-muted" role="status">
        <span className="h-5 w-5 rounded-full border-2 border-accent border-t-transparent animate-spin" aria-hidden="true" />
        Checking your saved printer…
      </div>
    );
  }

  if (hasVerifiedPrinter) return <>{children}</>;

  const isOther = printerId === "other-polaroid" || printerId === "unsure";
  const isExpected = hasExpectedPrinter && expectedPrinterId !== null;

  return (
    <div className="card p-6 sm:p-8 border-2 border-amber/45" data-testid="printer-gate">
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <div className="shrink-0 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-soft text-amber">
          {isExpected ? (
            <PackageOpen className="h-7 w-7" aria-hidden="true" />
          ) : isOther ? (
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          ) : (
            <Printer className="h-7 w-7" aria-hidden="true" />
          )}
        </div>
        <div className="flex-1 space-y-3">
          {isExpected ? (
            <>
              <span className="badge bg-amber-soft text-amber border-amber/50">EXPECTED — NOT CONFIRMED YET</span>
              <h2 className="text-2xl font-extrabold text-text">
                Locked until your {PRINTERS[expectedPrinterId].shortName} arrives and you check its label
              </h2>
              <p className="text-lg text-muted">
                You saved an <strong className="text-text">expected</strong> printer, not a confirmed one. Expecting a
                model never unlocks machine steps: once it arrives, check its identification label (
                {expectedPrinterId === "playsmart"
                  ? "PL-1001-00 on the base — unplug first"
                  : "PL-1000-00 / PL-250- on the rear or box"}
                ) and visual features on <strong className="text-text">My Printer</strong> to unlock this lesson.
              </p>
            </>
          ) : isOther ? (
            <>
              <NoVerifiedBadge />
              <h2 className="text-2xl font-extrabold text-text">
                {state.customModelName
                  ? `No verified instructions for "${state.customModelName}"`
                  : "Printer model not verified"}
              </h2>
              <p className="text-lg text-muted">
                My 3D Prints only has verified, manual-checked instructions for the{" "}
                <strong className="text-text">Polaroid PlaySmart (PL-1001-00)</strong> and{" "}
                <strong className="text-text">Polaroid ModelSmart 250S (PL-1000-00)</strong>. Check your printed user
                guide rather than guessing settings.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold text-text">{title}</h2>
              <p className="text-lg text-muted">{reason}</p>
            </>
          )}
          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/printer" className="btn btn-primary btn-xl" data-testid="identify-printer-cta">
              <Printer className="h-5 w-5" aria-hidden="true" />
              {isExpected
                ? "Open My Printer & pre-arrival checklist"
                : printerId
                  ? "Check my printer model"
                  : "Identify my printer"}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            {isExpected && (
              <Link href="/first-project" className="btn btn-secondary btn-xl">
                Design a model while you wait
              </Link>
            )}
            <Link href="/learn/what-is-a-3d-printer" className="btn btn-secondary btn-xl">
              Start Lesson 1 first
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
