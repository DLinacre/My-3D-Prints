import { AlertTriangle, Ban, CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

export function NoVerifiedBadge({ label = "NO VERIFIED INFORMATION" }: { label?: string }) {
  return (
    <span className="badge bg-amber-soft text-amber border-amber/40" data-testid="no-verified-badge">
      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function NoDataBadge({ label = "NO DATA AVAILABLE" }: { label?: string }) {
  return (
    <span className="badge bg-elevated text-muted" data-testid="no-data-badge">
      <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function VerifiedBadge({ label = "VERIFIED" }: { label?: string }) {
  return (
    <span className="badge bg-success-soft text-success border-success/40">
      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function UnavailableBadge({ label = "DOWNLOAD UNAVAILABLE" }: { label?: string }) {
  return (
    <span className="badge bg-rose-soft text-rose border-rose/40">
      <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function WarningBadge({ children }: { children: ReactNode }) {
  return (
    <span className="badge bg-amber-soft text-amber border-amber/40">
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}

export function ValueOrNoData({
  value,
  suffix = "",
}: {
  value: string | number | null | undefined;
  suffix?: string;
}) {
  if (value === null || value === undefined || value === "") {
    return <NoDataBadge />;
  }
  return (
    <span className="font-semibold text-text">
      {value}
      {suffix}
    </span>
  );
}
