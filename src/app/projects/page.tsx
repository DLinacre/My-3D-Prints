"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  FileUp,
  FolderInput,
  Loader2,
  Search,
} from "lucide-react";
import { LocalBackupReminder } from "@/components/LocalBackupReminder";
import { NewProjectButton } from "@/components/ProjectDialogs";
import { useToast } from "@/components/Toast";
import {
  createProject,
  listPhotos,
  listPrintLogs,
  listProjectFiles,
  listProjects,
  addProjectFile,
  validateModelFile,
  type Project,
  type ProjectCategory,
} from "@/lib/db";
import { parseModelBuffer } from "@/lib/geometry";
import { formatDate, formatMinutes } from "@/lib/format";

type ViewFilter = "all" | "active" | "completed" | "imported" | "original";

interface ProjectSummary {
  fileCount: number;
  photoCount: number;
  successCount: number;
  failedCount: number;
  totalMinutes: number;
}

export default function ProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [summaries, setSummaries] = useState<Record<string, ProjectSummary>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ViewFilter>("all");
  const [query, setQuery] = useState("");
  const [importing, setImporting] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      const [allProjects, allFiles, allPhotos, allLogs] = await Promise.all([
        listProjects(),
        listProjectFiles(),
        listPhotos(),
        listPrintLogs(),
      ]);
      const nextSummaries: Record<string, ProjectSummary> = {};
      for (const p of allProjects) {
        const logs = allLogs.filter((l) => l.projectId === p.id);
        nextSummaries[p.id] = {
          fileCount: allFiles.filter((f) => f.projectId === p.id).length,
          photoCount: allPhotos.filter((ph) => ph.projectId === p.id).length,
          successCount: logs.filter((l) => l.outcome === "success").length,
          failedCount: logs.filter((l) => l.outcome === "failed").length,
          totalMinutes: logs.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0),
        };
      }
      setProjects(allProjects);
      setSummaries(nextSummaries);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Your browser blocked local storage (IndexedDB). Check that you are not in a restricted private window.",
      );
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const handleQuickImport = async (files: FileList | File[]) => {
    setImporting(true);
    let created = 0;
    try {
      for (const file of Array.from(files)) {
        const err = validateModelFile(file);
        if (err) {
          showToast(`${file.name}: ${err}`, "error");
          continue;
        }
        try {
          await parseModelBuffer(await file.arrayBuffer(), file.name);
        } catch (parseErr) {
          showToast(parseErr instanceof Error ? parseErr.message : `Cannot read ${file.name}`, "error");
          continue;
        }
        const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        const project = await createProject({
          name: baseName || "Imported model",
          category: "imported" satisfies ProjectCategory,
          description: `Imported from ${file.name}`,
        });
        await addProjectFile({ projectId: project.id, kind: "imported", file, name: file.name });
        created += 1;
      }
      if (created > 0) {
        showToast(`Imported ${created} model${created === 1 ? "" : "s"} as ${created === 1 ? "a project" : "separate projects"}.`, "success");
        await refresh();
      }
    } finally {
      setImporting(false);
      if (importRef.current) importRef.current.value = "";
    }
  };

  const filtered = (projects ?? []).filter((p) => {
    if (filter === "active" && p.status !== "active") return false;
    if (filter === "completed" && p.status !== "completed") return false;
    if (filter === "imported" && p.category !== "imported") return false;
    if (filter === "original" && p.category !== "original") return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-7">
      <LocalBackupReminder compact />
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="text-sky font-extrabold uppercase tracking-wider text-sm">My Project Library</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">My Projects</h1>
          <p className="mt-2 text-lg text-muted max-w-2xl">
            Keep your designs, 3D previews, notes, photos and print results in one place. Stored in THIS browser on
            THIS computer only — no account and no sync across browsers or devices.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <input
            ref={importRef}
            type="file"
            accept=".stl,.3mf,.obj"
            multiple
            className="sr-only"
            aria-label="Import STL, 3MF or OBJ files"
            onChange={(e) => e.target.files && void handleQuickImport(e.target.files)}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            disabled={importing}
            className="btn btn-secondary btn-xl"
            data-testid="quick-import-button"
          >
            {importing ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileUp className="h-5 w-5" aria-hidden="true" />}
            {importing ? "Importing…" : "Import STL / 3MF / OBJ"}
          </button>
          <NewProjectButton />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" aria-hidden="true" />
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, description or tag…"
            className="input-field !pl-12"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {(
            [
              { id: "all", label: `All (${projects?.length ?? 0})` },
              { id: "active", label: "In progress" },
              { id: "completed", label: "Completed" },
              { id: "original", label: "My designs" },
              { id: "imported", label: "Imported" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`btn !min-h-11 !py-2 !px-3.5 !text-base ${filter === f.id ? "btn-primary" : "btn-secondary"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loadError && (
        <div role="alert" className="card border-rose/50 bg-rose-soft p-5 text-rose font-semibold">
          {loadError}
        </div>
      )}

      {!projects && !loadError && (
        <div className="card p-8 flex items-center gap-3 text-muted" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
          Loading your projects…
        </div>
      )}

      {projects && projects.length === 0 && (
        <div className="card p-8 sm:p-12 text-center">
          <Boxes className="h-16 w-16 text-accent mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Your library is empty — let’s add your first one</h2>
          <p className="mt-3 text-lg text-muted max-w-xl mx-auto">
            You can create a blank project for your own idea, drop in an .stl file you downloaded, or grab a free
            practice model in 10 seconds.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center flex-wrap gap-3">
            <NewProjectButton label="＋ Create my first project" testId="empty-new-project-button" />
            <Link href="/first-project" className="btn btn-secondary btn-xl">
              Get a free practice model
            </Link>
            <Link href="/files" className="btn btn-ghost btn-xl">
              <FolderInput className="h-5 w-5" aria-hidden="true" />
              Restore a backup
            </Link>
          </div>
        </div>
      )}

      {projects && projects.length > 0 && filtered.length === 0 && (
        <div className="card p-8 text-center">
          <p className="text-xl font-extrabold text-text">No projects match that search or filter</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="btn btn-primary mt-4"
          >
            Clear search and show all
          </button>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((project) => {
            const s = summaries[project.id];
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className={`card p-5 flex flex-col hover:border-accent/60 transition-colors group ${
                  project.status === "completed" ? "border-success/35" : ""
                }`}
                data-testid={`project-card-${project.id}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge bg-elevated text-muted border-border">
                    {project.category === "imported" ? "Imported model" : "Original design"}
                  </span>
                  {project.status === "completed" && (
                    <span className="badge bg-success-soft text-success border-success/40">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-2xl font-extrabold text-text group-hover:text-accent break-words">
                  {project.name}
                </h2>
                <p className="mt-2 text-muted line-clamp-2 flex-1">
                  {project.description || "No description yet — open to add notes, files and print logs."}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-elevated py-2">
                    <span className="block text-lg font-extrabold text-text">{s?.fileCount ?? 0}</span>
                    <span className="text-xs font-semibold text-muted">files</span>
                  </div>
                  <div className="rounded-lg bg-elevated py-2">
                    <span className="block text-lg font-extrabold text-success">{s?.successCount ?? 0}</span>
                    <span className="text-xs font-semibold text-muted">successes</span>
                  </div>
                  <div className="rounded-lg bg-elevated py-2">
                    <span className="block text-lg font-extrabold text-rose">{s?.failedCount ?? 0}</span>
                    <span className="text-xs font-semibold text-muted">failed</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted">
                    {s && s.totalMinutes > 0 ? formatMinutes(s.totalMinutes) : `Updated ${formatDate(project.updatedAt)}`}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-accent">
                    Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
