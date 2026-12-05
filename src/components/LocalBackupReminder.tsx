"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FileArchive, HardDriveDownload, Loader2, ShieldCheck } from "lucide-react";
import { DATA_CHANGED_EVENT, getMeta, listProjects, type BackupHistoryEntry } from "@/lib/db";
import { downloadFullBackupAndRecord } from "@/lib/backupExport";
import { getBackupReminderStatus } from "@/lib/backupReminder";
import { formatDateTime } from "@/lib/format";
import { usePrinter } from "./PrinterProvider";
import { useToast } from "./Toast";

export function LocalBackupReminder({ compact = false }: { compact?: boolean }) {
  const { showToast } = useToast();
  const { state, hydrated } = usePrinter();
  const [projectCount, setProjectCount] = useState(0);
  const [latestActivity, setLatestActivity] = useState<string | null>(null);
  const [history, setHistory] = useState<BackupHistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    let queued = false;
    let inFlight = false;
    let rerun = false;

    function schedule() {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (active) load();
      });
    }

    function load() {
      if (inFlight) {
        rerun = true;
        return;
      }
      inFlight = true;
      Promise.all([listProjects(), getMeta<BackupHistoryEntry[]>("backup-history")])
        .then(([projects, backupHistory]) => {
          if (!active) return;
          setProjectCount(projects.length);
          const newest = projects.reduce<number>((max, p) => {
            const t = Date.parse(p.updatedAt);
            return Number.isFinite(t) && t > max ? t : max;
          }, 0);
          setLatestActivity(newest > 0 ? new Date(newest).toISOString() : null);
          setHistory(backupHistory ?? []);
          setLoaded(true);
        })
        .catch(() => {
          if (active) setLoaded(true);
        })
        .finally(() => {
          inFlight = false;
          if (rerun && active) {
            rerun = false;
            schedule();
          }
        });
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") schedule();
    }

    // Refresh without remounting when projects/files/logs/imports change in this tab,
    // or when the user returns to this tab after editing in another tab/window.
    schedule();
    window.addEventListener(DATA_CHANGED_EVENT, schedule);
    window.addEventListener("focus", schedule);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.removeEventListener(DATA_CHANGED_EVENT, schedule);
      window.removeEventListener("focus", schedule);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const hasLearnerProgress =
    state.completedLessons.length > 0 ||
    state.printerId !== null ||
    state.expectedPrinterId !== null ||
    Object.values(state.preArrivalChecklist).some(Boolean);

  const status = getBackupReminderStatus({
    projectCount,
    latestProjectActivityIso: latestActivity,
    history,
    hasLearnerProgress: hydrated && hasLearnerProgress,
  });

  const handleExport = async () => {
    setExporting(true);
    try {
      const result = await downloadFullBackupAndRecord();
      setHistory(result.history);
      showToast(
        `Backup saved as ${result.entry.filename}. Move it to a USB stick or another folder for safekeeping.`,
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not create the backup.", "error");
    } finally {
      setExporting(false);
    }
  };

  const attention = status.needsAttention;

  return (
    <section
      aria-label="Local storage and backup reminder"
      data-testid="local-backup-reminder"
      data-backup-level={status.level}
      className={`rounded-2xl border-2 p-4 sm:p-5 ${
        attention ? "border-amber/60 bg-amber-soft" : "border-accent/35 bg-surface"
      }`}
    >
      <div className={`flex flex-col ${compact ? "lg:flex-row lg:items-center" : "md:flex-row md:items-center"} gap-4`}>
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <span
            className={`shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
              attention ? "bg-amber/20 text-amber" : "bg-accent-soft text-accent"
            }`}
          >
            {attention ? (
              <HardDriveDownload className="h-6 w-6" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
              This computer · this browser only · no cloud sync
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-text">
              {loaded ? status.headline : "Saved on this computer, in this browser only"}
            </h2>
            <p className="mt-1 text-sm sm:text-[0.97rem] leading-relaxed text-text">
              {loaded
                ? status.detail
                : "Your projects never sync automatically to another browser, phone or PC. Export a backup file to move or protect them."}
            </p>
            {status.lastFullBackupIso && (
              <p className="mt-1.5 text-xs font-semibold text-muted">
                Last full export: {formatDateTime(status.lastFullBackupIso)} · Backup covers projects, files,
                photos &amp; print logs. Lesson ticks stay in this browser only.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exporting}
            className={`btn btn-xl ${attention ? "btn-primary" : "btn-secondary"}`}
            data-testid="reminder-export-backup"
          >
            {exporting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <FileArchive className="h-5 w-5" aria-hidden="true" />
            )}
            {exporting ? "Packing…" : "Export backup file"}
          </button>
          <Link href="/files" className="btn btn-ghost">
            Files &amp; import
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
