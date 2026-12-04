"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileArchive,
  FileBox,
  FileCode2,
  FileUp,
  FolderOpen,
  HardDrive,
  History,
  Loader2,
  PencilRuler,
  Trash2,
} from "lucide-react";
import { ImportBackupControl } from "@/components/ProjectDialogs";
import { useToast } from "@/components/Toast";
import {
  getLibraryStats,
  getMeta,
  listPhotos,
  listPrintLogs,
  listProjectFiles,
  listProjects,
  setMeta,
  type BackupHistoryEntry,
  type LibraryStats,
  type PhotoMeta,
  type PrintLog,
  type Project,
  type ProjectFileMeta,
} from "@/lib/db";
import { exportFullBackup } from "@/lib/backup";
import { downloadBlob } from "@/lib/geometry";
import { formatBytes, formatDateTime } from "@/lib/format";

interface FolderData {
  id: string;
  title: string;
  description: string;
  icon: typeof FolderOpen;
  items: { id: string; name: string; sub: string; href?: string }[];
  totalBytes?: number;
  actionLabel?: string;
  actionHref?: string;
}

export default function FilesPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [stats, setStats] = useState<LibraryStats | null>(null);
  const [history, setHistory] = useState<BackupHistoryEntry[]>([]);
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [storageQuota, setStorageQuota] = useState<{ usage: number; quota: number } | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);

  const applySnapshot = useCallback(
    (data: {
      libraryStats: LibraryStats;
      projects: Project[];
      files: ProjectFileMeta[];
      photos: PhotoMeta[];
      logs: PrintLog[];
      backupHistory: BackupHistoryEntry[] | null;
      quota: { usage: number; quota: number } | null;
      persisted: boolean | null;
    }) => {
      setStats(data.libraryStats);
      setHistory(data.backupHistory ?? []);
      setFolders(buildFolders(data.projects, data.files, data.photos, data.logs));
      setStorageQuota(data.quota);
      setPersisted(data.persisted);
      setLoading(false);
    },
    [],
  );

  const refresh = useCallback(() => {
    return readFilesSnapshot()
      .then(applySnapshot)
      .catch((err: unknown) => {
        setLoading(false);
        showToast(err instanceof Error ? err.message : "Could not read your local files.", "error");
      });
  }, [applySnapshot, showToast]);

  useEffect(() => {
    let active = true;
    readFilesSnapshot()
      .then((data) => {
        if (active) applySnapshot(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoading(false);
        showToast(err instanceof Error ? err.message : "Could not read your local files.", "error");
      });
    return () => {
      active = false;
    };
  }, [applySnapshot, showToast]);

  const handleExportAll = async () => {
    setExporting(true);
    try {
      const { blob, filename, projectCount } = await exportFullBackup();
      downloadBlob(blob, filename);
      const entry: BackupHistoryEntry = {
        id: `${Date.now()}`,
        type: "export-all",
        filename,
        projectCount,
        createdAt: new Date().toISOString(),
      };
      const next = [entry, ...history].slice(0, 25);
      await setMeta("backup-history", next);
      setHistory(next);
      showToast(`Saved full backup of ${projectCount} project${projectCount === 1 ? "" : "s"} as ${filename}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not create the backup.", "error");
    } finally {
      setExporting(false);
    }
  };

  const requestPersistentStorage = async () => {
    if (!navigator.storage?.persist) return;
    const granted = await navigator.storage.persist();
    setPersisted(granted);
    showToast(
      granted
        ? "Browser will protect your saved projects from automatic cleanup."
        : "Browser kept its default storage policy. Export a backup regularly to stay safe.",
      granted ? "success" : "info",
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="text-accent font-extrabold uppercase tracking-wider text-sm">File management</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">Files &amp; Backups</h1>
          <p className="mt-2 text-lg text-muted max-w-2xl">
            Everything is sorted into six clear folders automatically. Back up your whole library into one file you
            can keep on a USB stick.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <ImportBackupControl
            onImported={() => void refresh()}
            className="btn btn-secondary btn-xl"
            label="Import backup file"
          />
          <button
            type="button"
            onClick={() => void handleExportAll()}
            disabled={exporting || loading}
            className="btn btn-primary btn-xl"
            data-testid="export-all-backup-button"
          >
            {exporting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileArchive className="h-5 w-5" aria-hidden="true" />}
            {exporting ? "Packing backup…" : "Back up everything"}
          </button>
        </div>
      </div>

      {/* Storage summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Storage summary">
        <div className="card p-5">
          <p className="text-sm font-bold text-muted">Library size (models + photos)</p>
          <p className="mt-1 text-3xl font-extrabold text-text">{stats ? formatBytes(stats.totalFileBytes) : "—"}</p>
          <p className="mt-1 text-xs text-muted">
            {stats?.fileCount ?? 0} files · {stats?.photoCount ?? 0} photos
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-bold text-muted">Projects</p>
          <p className="mt-1 text-3xl font-extrabold text-text">{stats?.projectCount ?? "—"}</p>
          <p className="mt-1 text-xs text-muted">{stats?.completedCount ?? 0} completed</p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-bold text-muted">Filament tracked</p>
          <p className="mt-1 text-3xl font-extrabold text-text">{stats ? `${stats.filamentUsedGrams} g` : "—"}</p>
          <p className="mt-1 text-xs text-muted">
            {stats?.filamentUsedMetres !== null && stats ? `≈ ${stats.filamentUsedMetres} m of PLA` : "Log PLA grams to estimate metres"}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-bold text-muted flex items-center gap-1.5">
            <HardDrive className="h-4 w-4" aria-hidden="true" />
            Browser storage
          </p>
          {storageQuota ? (
            <>
              <p className="mt-1 text-xl font-extrabold text-text">
                {formatBytes(storageQuota.usage)} <span className="text-sm text-muted font-semibold">/ {formatBytes(storageQuota.quota)} available</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                {persisted ? "Protected from automatic cleanup" : "Standard browser storage — export backups regularly"}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-muted">Storage quota not reported by this browser.</p>
          )}
          {persisted === false && (
            <button type="button" onClick={() => void requestPersistentStorage()} className="mt-2 text-sm font-bold text-accent underline">
              Ask browser to protect my data
            </button>
          )}
        </div>
      </section>

      {/* Six folders */}
      {loading ? (
        <div className="card p-8 flex items-center gap-3 text-muted" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
          Sorting your files into folders…
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {folders.map((folder) => {
            const Icon = folder.icon;
            return (
              <section key={folder.id} className="card p-5 flex flex-col" data-testid={`folder-${folder.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold text-text">{folder.title}</h2>
                      <p className="text-xs font-bold text-muted">
                        {folder.items.length} item{folder.items.length === 1 ? "" : "s"}
                        {typeof folder.totalBytes === "number" ? ` · ${formatBytes(folder.totalBytes)}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted">{folder.description}</p>

                <div className="mt-4 flex-1">
                  {folder.items.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border-strong p-4 text-sm text-muted">
                      Empty so far. {folder.actionLabel ? "" : "Items appear here automatically as you use My Projects."}
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {folder.items.map((item) => (
                        <li key={item.id}>
                          {item.href ? (
                            <Link href={item.href} className="block rounded-xl bg-elevated px-3.5 py-2.5 hover:border-accent border border-transparent">
                              <span className="block font-bold text-text truncate">{item.name}</span>
                              <span className="text-xs text-muted">{item.sub}</span>
                            </Link>
                          ) : (
                            <div className="rounded-xl bg-elevated px-3.5 py-2.5">
                              <span className="block font-bold text-text truncate">{item.name}</span>
                              <span className="text-xs text-muted">{item.sub}</span>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {folder.actionHref && folder.actionLabel && (
                  <Link href={folder.actionHref} className="mt-4 btn btn-ghost w-full">
                    {folder.actionLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Backup history & safety */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5 sm:p-6">
          <h2 className="text-xl font-extrabold text-text flex items-center gap-2">
            <History className="h-5 w-5 text-accent" aria-hidden="true" />
            Backup &amp; restore history (this device)
          </h2>
          {history.length === 0 ? (
            <p className="mt-3 text-muted">
              No backups made yet. Tap <strong className="text-text">Back up everything</strong> before cleaning your
              browser or changing computers.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {history.map((h) => (
                <li key={h.id} className="rounded-xl bg-elevated p-3.5">
                  <p className="font-bold text-text break-all">{h.filename}</p>
                  <p className="text-xs text-muted">
                    {h.type === "import" ? "Restored from backup" : "Full backup exported"} · {h.projectCount} project
                    {h.projectCount === 1 ? "" : "s"} · {formatDateTime(h.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                void setMeta("backup-history", []).then(() => {
                  setHistory([]);
                  showToast("History list cleared. Your backup files are untouched.", "info");
                });
              }}
              className="mt-4 text-sm font-bold text-muted hover:text-rose inline-flex items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear history list
            </button>
          )}
        </div>

        <div className="card p-5 sm:p-6 space-y-3">
          <h2 className="text-xl font-extrabold text-text">How backups protect you</h2>
          <ul className="space-y-2.5 text-muted">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <span>A <code>.my3dprint</code> file includes project notes, STL/3MF/OBJ models, sliced files, photos and print logs.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <span>If a backup contains a project already on this PC, you get a clear warning and choose <strong>Import as new copies</strong> or explicitly confirm overwrite.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <span>Keep a copy on a USB drive or your own cloud folder. Clearing browser site data deletes local storage.</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

async function readFilesSnapshot() {
  const [libraryStats, projects, files, photos, logs, backupHistory] = await Promise.all([
    getLibraryStats(),
    listProjects(),
    listProjectFiles(),
    listPhotos(),
    listPrintLogs(),
    getMeta<BackupHistoryEntry[]>("backup-history"),
  ]);
  let quota: { usage: number; quota: number } | null = null;
  let persisted: boolean | null = null;
  if (navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    if (typeof est.usage === "number" && typeof est.quota === "number") {
      quota = { usage: est.usage, quota: est.quota };
    }
  }
  if (navigator.storage?.persisted) {
    persisted = await navigator.storage.persisted();
  }
  return { libraryStats, projects, files, photos, logs, backupHistory, quota, persisted };
}

function buildFolders(
  projects: Project[],
  files: ProjectFileMeta[],
  photos: PhotoMeta[],
  logs: PrintLog[],
): FolderData[] {
  const projectName = (id: string) => projects.find((p) => p.id === id)?.name ?? "Project";
  const originals = files.filter((f) => f.kind === "original");
  const imported = files.filter((f) => f.kind === "imported");
  const sliced = files.filter((f) => f.kind === "sliced");
  const completed = projects.filter((p) => p.status === "completed");

  return [
    {
      id: "original",
      title: "1. Original Designs",
      description: "Models you designed yourself (from Tinkercad, My First Project, FreeCAD or Blender).",
      icon: PencilRuler,
      totalBytes: originals.reduce((s, f) => s + f.size, 0),
      items: originals.map((f) => ({
        id: f.id,
        name: f.name,
        sub: `${projectName(f.projectId)} · ${formatBytes(f.size)}`,
        href: `/projects/${f.projectId}`,
      })),
      actionLabel: "Start an original design",
      actionHref: "/first-project",
    },
    {
      id: "imported",
      title: "2. Imported Models",
      description: "Designs you downloaded from libraries such as Thingiverse or Printables.",
      icon: FileUp,
      totalBytes: imported.reduce((s, f) => s + f.size, 0),
      items: imported.map((f) => ({
        id: f.id,
        name: f.name,
        sub: `${projectName(f.projectId)} · ${formatBytes(f.size)}`,
        href: `/projects/${f.projectId}`,
      })),
      actionLabel: "Import a model",
      actionHref: "/projects",
    },
    {
      id: "sliced",
      title: "3. Sliced Print Files",
      description: "Printer-ready files (.gcode, .gco, .ebp) after slicing for your exact printer.",
      icon: FileCode2,
      totalBytes: sliced.reduce((s, f) => s + f.size, 0),
      items: sliced.map((f) => ({
        id: f.id,
        name: f.name,
        sub: `${projectName(f.projectId)} · ${formatBytes(f.size)}`,
        href: `/projects/${f.projectId}`,
      })),
      actionLabel: "How to slice (Lesson 9)",
      actionHref: "/learn/preparing-a-print",
    },
    {
      id: "completed",
      title: "4. Completed Projects",
      description: "Projects you have marked as finished, with their print history.",
      icon: CheckCircle2,
      items: completed.map((p) => {
        const pLogs = logs.filter((l) => l.projectId === p.id && l.outcome === "success");
        return {
          id: p.id,
          name: p.name,
          sub: `${pLogs.length} successful print${pLogs.length === 1 ? "" : "s"} logged`,
          href: `/projects/${p.id}`,
        };
      }),
      actionLabel: "View all projects",
      actionHref: "/projects",
    },
    {
      id: "photos",
      title: "5. Photographs",
      description: "Photos of your finished objects and failed prints, grouped by project.",
      icon: FolderOpen,
      totalBytes: photos.reduce((s, p) => s + p.size, 0),
      items: photos.map((ph) => ({
        id: ph.id,
        name: ph.caption || ph.name,
        sub: `${projectName(ph.projectId)} · ${formatBytes(ph.size)}`,
        href: `/projects/${ph.projectId}`,
      })),
    },
    {
      id: "backups",
      title: "6. Backups",
      description:
        "Use Back up everything above (or Export backup inside any project) to save a .my3dprint file to your Windows Downloads folder. Recent activity is listed below.",
      icon: FileBox,
      items: [],
    },
  ];
}
