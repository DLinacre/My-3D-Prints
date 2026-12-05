"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertOctagon,
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Globe,
  MonitorCheck,
  ShieldCheck,
} from "lucide-react";
import type { SoftwareItem } from "@/data/software";
import { usePrinter } from "./PrinterProvider";
import { NoDataBadge, NoVerifiedBadge, UnavailableBadge, ValueOrNoData, VerifiedBadge } from "./StatusBadge";
import { CuraCompatibilityNotice } from "./CuraCompatibilityNotice";

export function SoftwareCard({ item }: { item: SoftwareItem }) {
  const { printerId, hasVerifiedPrinter } = usePrinter();
  const [showSteps, setShowSteps] = useState(false);
  const [downloadClicked, setDownloadClicked] = useState(false);

  const isUnavailable = item.availability === "publisher-unavailable";
  const isWebApp = item.availability === "web-app";
  const relevantToCurrent =
    item.relevantPrinters === "all" || (printerId ? item.relevantPrinters.includes(printerId) : true);
  const compatText = printerId ? item.printerCompatibility[printerId] : undefined;
  const isCura = item.id === "ultimaker-cura";
  const unverifiedPrinterProfile = isCura || item.id === "prusaslicer";

  return (
    <article
      id={item.id}
      className={`card scroll-mt-24 p-5 sm:p-6 flex flex-col ${isUnavailable || isCura ? "border-amber/50" : ""}`}
      data-testid={`software-card-${item.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {isUnavailable ? (
          <UnavailableBadge />
        ) : isWebApp ? (
          <span className="badge bg-sky-soft text-sky border-sky/40">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Runs in your browser
          </span>
        ) : (
          <VerifiedBadge label="OFFICIAL PUBLISHER LINK" />
        )}
        {item.beginnerPriority === "start-here" && (
          <span className="badge bg-accent-soft text-accent border-accent/40">Recommended first</span>
        )}
        {isCura && (
          <span className="badge bg-amber-soft text-amber border-amber/50">PlaySmart G-code unverified</span>
        )}
        {printerId && !relevantToCurrent && (
          <span className="badge bg-elevated text-muted border-border">For a different printer</span>
        )}
      </div>

      <h3 className="mt-3 text-2xl font-extrabold text-text">{item.name}</h3>
      <p className="mt-1 text-sm font-semibold text-muted">By {item.publisher}</p>

      <div className="mt-4 space-y-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-accent">What it does</p>
          <p className="text-text">{item.whatItDoes}</p>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber">Why you need it</p>
          <p className="text-text">{item.whyYouNeedIt}</p>
        </div>
      </div>

      {compatText && (
        <p
          className={`mt-4 rounded-xl border p-3.5 text-sm font-semibold ${
            hasVerifiedPrinter && relevantToCurrent && !isUnavailable && !unverifiedPrinterProfile
              ? "border-accent/35 bg-accent-soft text-text"
              : "border-border bg-elevated text-muted"
          }`}
        >
          {compatText}
        </p>
      )}

      <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-elevated p-4 text-sm">
        <div>
          <dt className="font-bold text-muted">Version</dt>
          <dd className="mt-0.5">
            <ValueOrNoData value={item.version} />
          </dd>
        </div>
        <div>
          <dt className="font-bold text-muted">Released</dt>
          <dd className="mt-0.5">
            <ValueOrNoData value={item.releaseDate} />
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-bold text-muted flex items-center gap-1.5">
            <MonitorCheck className="h-4 w-4" aria-hidden="true" />
            Windows support
          </dt>
          <dd className="mt-0.5 text-text flex flex-wrap items-center gap-2">
            {item.supportedWindows}
            {item.windows11Verified === false && <NoVerifiedBadge />}
            {item.windows11Verified === null && item.availability !== "web-app" && <NoDataBadge />}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-bold text-muted flex items-center gap-1.5">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            Link last checked
          </dt>
          <dd className="mt-0.5 font-semibold text-text">{item.lastChecked}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-bold text-muted">Account &amp; cost</dt>
          <dd className="mt-0.5 text-text">
            {item.costNote} · {item.accountNote}
          </dd>
        </div>
      </dl>

      {isCura && (
        <div className="mt-4">
          <CuraCompatibilityNotice />
        </div>
      )}

      <div className="mt-4 space-y-2 text-sm">
        <p className="flex items-start gap-2 text-muted">
          <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-text">Safety check: </strong>
            {item.checksumStatus}
          </span>
        </p>
        <p className="text-muted">{item.signatureGuidance}</p>
      </div>

      {isUnavailable && (
        <div className="mt-4 rounded-xl border border-amber/45 bg-amber-soft p-4 flex items-start gap-2.5">
          <AlertOctagon className="h-5 w-5 text-amber shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-text">{item.sourceNote}</p>
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-border flex flex-col gap-2.5">
        {isUnavailable ? (
          <a
            href={item.officialPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-xl w-full"
          >
            {item.officialPageLabel}
            <ExternalLink className="h-5 w-5" aria-hidden="true" />
          </a>
        ) : isWebApp ? (
          <a
            href={item.officialPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-xl w-full"
            data-testid={`open-${item.id}`}
          >
            <Globe className="h-5 w-5" aria-hidden="true" />
            Open {item.name} in browser
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <>
            {item.directWindowsX64Url && (
              <a
                href={item.directWindowsX64Url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDownloadClicked(true);
                  setShowSteps(true);
                }}
                className="btn btn-primary btn-xl w-full"
                data-testid={`download-${item.id}`}
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                Download {item.version} (Windows x64)
              </a>
            )}
            <div className="flex flex-wrap gap-2">
              {item.directWindowsX64MsiUrl && (
                <a
                  href={item.directWindowsX64MsiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setDownloadClicked(true);
                    setShowSteps(true);
                  }}
                  className="btn btn-secondary flex-1"
                >
                  {item.directWindowsX64Url ? "MSI installer" : "Windows x64 MSI"}
                </a>
              )}
              {item.directWindowsArm64Url && (
                <a
                  href={item.directWindowsArm64Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setDownloadClicked(true);
                    setShowSteps(true);
                  }}
                  className="btn btn-secondary flex-1"
                >
                  Windows ARM64
                </a>
              )}
              <a
                href={item.officialPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost flex-1"
              >
                Official page
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              {item.checksumUrl && (
                <a
                  href={item.checksumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost flex-1"
                >
                  SHA-256 file
                </a>
              )}
            </div>
            {downloadClicked && (
              <p className="text-sm font-semibold text-success flex items-start gap-2">
                <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                Your browser is downloading the official installer. Open your Downloads folder and follow the numbered
                steps below — you approve every prompt yourself.
              </p>
            )}
          </>
        )}

        <button
          type="button"
          onClick={() => setShowSteps((v) => !v)}
          aria-expanded={showSteps}
          className="btn btn-ghost w-full justify-between !border-border"
        >
          <span>{showSteps ? "Hide" : "Show"} step-by-step install guide ({item.installSteps.length} steps)</span>
          {showSteps ? <ChevronUp className="h-5 w-5" aria-hidden="true" /> : <ChevronDown className="h-5 w-5" aria-hidden="true" />}
        </button>

        {showSteps && (
          <ol className="space-y-2.5 rounded-xl bg-bg border border-border p-4 list-none">
            {item.installSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-accent font-extrabold text-sm">
                  {idx + 1}
                </span>
                <span className="text-text pt-0.5">{step}</span>
              </li>
            ))}
            {item.id === "ultimaker-cura" && (
              <li className="pt-2 border-t border-border">
                <Link href="/learn/installing-software" className="inline-flex items-center gap-2 font-extrabold text-accent hover:underline">
                  Open Lesson 6 (Cura 4.5.0 guide vs 5.14.0 — what is verified)
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            )}
          </ol>
        )}
      </div>
    </article>
  );
}
