import type { BackupHistoryEntry } from "./db";

export const BACKUP_OVERDUE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export type BackupReminderLevel =
  | "nothing-yet"
  | "never-backed-up"
  | "changes-since-backup"
  | "overdue"
  | "up-to-date";

export interface BackupReminderInput {
  projectCount: number;
  /** Newest project updatedAt (or createdAt) ISO string, if any. */
  latestProjectActivityIso: string | null;
  history: BackupHistoryEntry[];
  /** True when lessons / printer / pre-arrival progress exist without projects. */
  hasLearnerProgress: boolean;
  nowMs?: number;
}

export interface BackupReminderStatus {
  level: BackupReminderLevel;
  lastFullBackupIso: string | null;
  /** True when an amber export reminder should be shown prominently. */
  needsAttention: boolean;
  headline: string;
  detail: string;
}

export function latestFullBackupIso(history: BackupHistoryEntry[]): string | null {
  const stamps = history
    .filter((h) => h.type === "export-all" && Number.isFinite(Date.parse(h.createdAt)))
    .map((h) => Date.parse(h.createdAt));
  if (stamps.length === 0) return null;
  return new Date(Math.max(...stamps)).toISOString();
}

export function getBackupReminderStatus(input: BackupReminderInput): BackupReminderStatus {
  const now = input.nowMs ?? Date.now();
  const last = latestFullBackupIso(input.history);
  // .my3dprint backups contain projects, model files, photos and print logs —
  // NOT localStorage lesson ticks — so only saved projects trigger export alerts.
  const hasWork = input.projectCount > 0;
  const activityMs = input.latestProjectActivityIso ? Date.parse(input.latestProjectActivityIso) : NaN;

  if (!hasWork && !last) {
    return {
      level: "nothing-yet",
      lastFullBackupIso: null,
      needsAttention: false,
      headline: input.hasLearnerProgress
        ? "Lesson ticks stay in this browser — no projects to back up yet"
        : "Saved in this browser on this computer only",
      detail: input.hasLearnerProgress
        ? "Nothing syncs to another browser, PC or phone. Lesson ticks live in this browser's local storage; once you save a project, export a .my3dprint backup (which covers projects, files, photos and print logs)."
        : "Nothing syncs to another browser, PC or phone. Once you save a project, export a .my3dprint backup file (projects, files, photos and print logs) so you can move or restore it.",
    };
  }

  if (!last) {
    return {
      level: "never-backed-up",
      lastFullBackupIso: null,
      needsAttention: input.projectCount > 0,
      headline:
        input.projectCount > 0 ? "No project backup exported yet" : "No projects saved yet — nothing syncs",
      detail:
        input.projectCount > 0
          ? `Your ${input.projectCount === 1 ? "project is" : `${input.projectCount} projects are`} only inside this browser on this computer. Clearing browser data or switching PCs/browsers loses access — tap Export backup now (covers projects, files, photos & print logs) and keep the file somewhere safe.`
          : "Lesson ticks stay in this browser only. When you save your first project, export a .my3dprint backup so your models, photos and print logs are safe.",
    };
  }

  if (Number.isFinite(activityMs) && activityMs > Date.parse(last) + 1000) {
    return {
      level: "changes-since-backup",
      lastFullBackupIso: last,
      needsAttention: true,
      headline: "You have project changes since your last backup",
      detail:
        "Your newest edits are only in this browser on this computer — they do NOT sync anywhere. Export a fresh backup file now so your latest work is safe.",
    };
  }

  const ageDays = Math.floor((now - Date.parse(last)) / DAY_MS);
  if (input.projectCount > 0 && ageDays >= BACKUP_OVERDUE_DAYS) {
    return {
      level: "overdue",
      lastFullBackupIso: last,
      needsAttention: true,
      headline: `Last full backup was ${ageDays} days ago`,
      detail:
        "Browser storage on this computer can be cleared accidentally and never syncs across devices. Export a fresh backup to your Documents folder or a USB stick.",
    };
  }

  return {
    level: "up-to-date",
    lastFullBackupIso: last,
    needsAttention: false,
    headline: "Backed up — still only on this computer until you copy the file",
    detail:
      "Your last full export is up to date with your projects. Remember: nothing syncs across browsers or computers. To move to another PC, copy your .my3dprint file and import it there. Lesson progress is stored separately in this browser.",
  };
}
