import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { CURA_COMPATIBILITY } from "@/data/curaStatus";

/**
 * Separates four facts that are easy to conflate:
 * (1) current Cura availability, (2) historical Polaroid V1.1 guide (Cura 4.5.0),
 * (3) missing manufacturer profiles, and (4) unverified G-code & temperatures.
 */
export function CuraCompatibilityNotice({ compact = false }: { compact?: boolean }) {
  const rows = [
    { label: "Available today", tone: "text-success", text: CURA_COMPATIBILITY.availabilityFact },
    { label: "Polaroid's old guide", tone: "text-text", text: CURA_COMPATIBILITY.historicalFact },
    { label: "Missing profiles", tone: "text-amber", text: CURA_COMPATIBILITY.missingProfilesFact },
    { label: "NOT verified", tone: "text-rose", text: CURA_COMPATIBILITY.unverifiedFact },
  ];

  return (
    <div
      className="rounded-xl border-2 border-amber/50 bg-amber-soft p-4 space-y-3"
      role="note"
      aria-label="Cura and PlaySmart compatibility status"
      data-testid="cura-compatibility-notice"
    >
      <p className="flex items-center gap-2 font-extrabold text-amber text-sm uppercase tracking-wide">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        Download verified — PlaySmart setup NOT verified
      </p>
      <ul className="space-y-2.5 list-none p-0 m-0">
        {rows.map((row) => (
          <li key={row.label} className="text-sm leading-relaxed text-text">
            <strong className={`block font-extrabold ${row.tone}`}>{row.label}</strong>
            <span>{row.text}</span>
          </li>
        ))}
      </ul>
      {!compact && (
        <>
          <p className="text-sm font-semibold text-text border-t border-amber/30 pt-3">
            {CURA_COMPATIBILITY.beforeSlicingRule}
          </p>
          <Link
            href="/first-print"
            className="btn btn-secondary w-full sm:w-auto !border-amber/60 text-text"
          >
            Check SD sample &amp; Cura gates on First Print
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </>
      )}
    </div>
  );
}
