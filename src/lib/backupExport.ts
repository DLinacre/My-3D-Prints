"use client";

import { exportFullBackup } from "./backup";
import { getMeta, setMeta, type BackupHistoryEntry } from "./db";
import { downloadBlob } from "./geometry";

/**
 * Shared full-library export used by Files & Backups AND the backup reminder
 * banners so backup history always records the download.
 */
export async function downloadFullBackupAndRecord(): Promise<{
  entry: BackupHistoryEntry;
  history: BackupHistoryEntry[];
}> {
  const { blob, filename, projectCount } = await exportFullBackup();
  downloadBlob(blob, filename);
  const entry: BackupHistoryEntry = {
    id: `${Date.now()}`,
    type: "export-all",
    filename,
    projectCount,
    createdAt: new Date().toISOString(),
  };
  const previous = (await getMeta<BackupHistoryEntry[]>("backup-history")) ?? [];
  const history = [entry, ...previous].slice(0, 25);
  await setMeta("backup-history", history);
  return { entry, history };
}
