"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Boxes,
  Camera,
  CheckCircle2,
  Download,
  FileCode2,
  FileText,
  FileUp,
  History,
  Loader2,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  MODEL_EXTENSIONS,
  SLICED_EXTENSIONS,
  addPhoto,
  addProjectFile,
  deletePhoto,
  deleteProject,
  deleteProjectFile,
  getFileBlob,
  getPhotoBlob,
  getProject,
  listPhotos,
  listPrintLogs,
  listProjectFiles,
  putProject,
  validateModelFile,
  validatePhotoFile,
  validateSlicedFile,
  type PhotoMeta,
  type PrintLog,
  type Project,
  type ProjectFileKind,
  type ProjectFileMeta,
} from "@/lib/db";
import { downloadBlob, summariseGcodeText } from "@/lib/geometry";
import { exportProjectBackup } from "@/lib/backup";
import { formatBytes, formatDate } from "@/lib/format";
import { ModelViewer } from "@/components/ModelViewer";
import { PrintLogPanel } from "@/components/PrintLogPanel";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { usePrinter } from "@/components/PrinterProvider";

type TabId = "model" | "prints" | "photos" | "notes";

export function ProjectDetailClient({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { printerId } = usePrinter();

  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [files, setFiles] = useState<ProjectFileMeta[]>([]);
  const [photos, setPhotos] = useState<PhotoMeta[]>([]);
  const [logs, setLogs] = useState<PrintLog[]>([]);
  const [tab, setTab] = useState<TabId>("model");

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [previewState, setPreviewState] = useState<{
    fileId: string;
    source: { blob: Blob; name: string; id: string } | null;
    gcode: ReturnType<typeof summariseGcodeText> | null;
  } | null>(null);


  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [descDraft, setDescDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const draftsLoadedForRef = useRef<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<ProjectFileMeta | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<PhotoMeta | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; name: string; caption: string } | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  const [busy, setBusy] = useState<string | null>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const slicedInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const effectiveSelectedFileId =
    selectedFileId ?? files.find((file) => file.kind !== "sliced")?.id ?? null;
  const previewSource = previewState?.fileId === effectiveSelectedFileId ? previewState.source : null;
  const gcodeSummary = previewState?.fileId === effectiveSelectedFileId ? previewState.gcode : null;

  const applyBundle = useCallback(
    ({ p, f, ph, l }: { p: Project | null; f: ProjectFileMeta[]; ph: PhotoMeta[]; l: PrintLog[] }) => {
      setProject(p);
      setFiles(f);
      setPhotos(ph);
      setLogs(l);
      if (p && draftsLoadedForRef.current !== p.id) {
        draftsLoadedForRef.current = p.id;
        setNotesDraft(p.notes);
        setDescDraft(p.description);
        setTitleDraft(p.name);
      }
    },
    [],
  );

  const loadAll = useCallback(async () => {
    const [p, f, ph, l] = await Promise.all([
      getProject(projectId),
      listProjectFiles(projectId),
      listPhotos(projectId),
      listPrintLogs(projectId),
    ]);
    applyBundle({ p, f, ph, l });
  }, [projectId, applyBundle]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getProject(projectId), listProjectFiles(projectId), listPhotos(projectId), listPrintLogs(projectId)])
      .then(([p, f, ph, l]) => {
        if (!cancelled) applyBundle({ p, f, ph, l });
      })
      .catch(() => {
        if (!cancelled) setProject(null);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, applyBundle]);

  // Load preview blob whenever selected file changes (keyed state clears stale preview automatically).
  useEffect(() => {
    let active = true;
    const fileId = effectiveSelectedFileId;
    if (!fileId) return;
    const meta = files.find((f) => f.id === fileId);
    if (!meta) return;
    getFileBlob(fileId).then(async (blob) => {
      if (!blob || !active) return;
      if (meta.kind === "sliced") {
        if (meta.extension === "ebp") {
          setPreviewState({
            fileId,
            source: null,
            gcode: {
              lines: 0,
              estimatedTime: null,
              filamentUsed: null,
              slicer: "Polaroid Prep (.ebp binary — preview not available in browser)",
              temperaturesFound: [],
            },
          });
          return;
        }
        const text = await blob.slice(0, 200_000).text();
        if (active) setPreviewState({ fileId, source: null, gcode: summariseGcodeText(text) });
      } else if (active) {
        setPreviewState({ fileId, source: { blob, name: meta.name, id: meta.id }, gcode: null });
      }
    });
    return () => {
      active = false;
    };
  }, [effectiveSelectedFileId, files]);

  // Load photo thumbnails and clean up object URLs.
  useEffect(() => {
    let active = true;
    const created: string[] = [];
    Promise.all(
      photos.map(async (p) => {
        const blob = await getPhotoBlob(p.id);
        return { id: p.id, url: blob ? URL.createObjectURL(blob) : null };
      }),
    ).then((entries) => {
      if (!active) {
        entries.forEach((e) => e.url && URL.revokeObjectURL(e.url));
        return;
      }
      const map: Record<string, string> = {};
      entries.forEach((e) => {
        if (e.url) {
          map[e.id] = e.url;
          created.push(e.url);
        }
      });
      setPhotoUrls(map);
    });
    return () => {
      active = false;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos]);

  const refreshListsOnly = useCallback(async () => {
    await loadAll();
  }, [loadAll]);

  const handleDownloadFile = async (file: ProjectFileMeta) => {
    const blob = await getFileBlob(file.id);
    if (!blob) {
      showToast("That file could not be read from local storage.", "error");
      return;
    }
    downloadBlob(blob, file.name);
  };

  const handleUploadFile = async (selected: File | undefined, kind: ProjectFileKind) => {
    if (!selected) return;
    const err = kind === "sliced" ? validateSlicedFile(selected) : validateModelFile(selected);
    if (err) {
      showToast(err, "error");
      return;
    }
    if (files.some((f) => f.name === selected.name && f.size === selected.size)) {
      showToast(`"${selected.name}" (same size) is already in this project. Nothing was overwritten.`, "info");
      return;
    }
    setBusy("upload-file");
    try {
      const added = await addProjectFile({
        projectId,
        kind,
        file: selected,
        name: selected.name,
      });
      showToast(`Added ${selected.name}.`, "success");
      setSelectedFileId(added.id);
      await loadAll();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save that file.", "error");
    } finally {
      setBusy(null);
      if (modelInputRef.current) modelInputRef.current.value = "";
      if (slicedInputRef.current) slicedInputRef.current.value = "";
    }
  };

  const handleUploadPhoto = async (selected: File | undefined) => {
    if (!selected) return;
    const err = validatePhotoFile(selected);
    if (err) {
      showToast(err, "error");
      return;
    }
    setBusy("upload-photo");
    try {
      const added = await addPhoto({ projectId, file: selected, name: selected.name, caption: "" });
      if (project && !project.coverPhotoId) {
        await putProject({ ...project, coverPhotoId: added.id });
      }
      showToast("Photo added.", "success");
      await loadAll();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save that photo.", "error");
    } finally {
      setBusy(null);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  const handleSaveNotes = async () => {
    if (!project) return;
    setSavingNotes(true);
    try {
      const updated = await putProject({ ...project, notes: notesDraft, description: descDraft });
      setProject(updated);
      showToast("Notes saved.", "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save notes.", "error");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleRename = async () => {
    if (!project || !titleDraft.trim()) return;
    try {
      const updated = await putProject({ ...project, name: titleDraft });
      setProject(updated);
      setEditingTitle(false);
      showToast("Project renamed.", "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not rename project.", "error");
    }
  };

  const handleToggleStatus = async () => {
    if (!project) return;
    const nextStatus = project.status === "completed" ? "active" : "completed";
    const updated = await putProject({ ...project, status: nextStatus });
    setProject(updated);
    showToast(nextStatus === "completed" ? "Moved to Completed projects." : "Moved back to In progress.", "success");
  };

  const handleExport = async () => {
    setBusy("export");
    try {
      const { blob, filename } = await exportProjectBackup(projectId);
      downloadBlob(blob, filename);
      showToast(`Exported ${filename}`, "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Export failed.", "error");
    } finally {
      setBusy(null);
    }
  };

  if (project === undefined) {
    return (
      <div className="card p-8 flex items-center gap-3 text-muted" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
        Opening project…
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="card p-8 max-w-xl mx-auto text-center">
        <h1 className="text-2xl font-extrabold text-text">This project isn’t on this device</h1>
        <p className="mt-2 text-muted">
          It may have been deleted, or it was saved in a different browser. You can restore it from a{" "}
          <code>.my3dprint</code> backup on the Files &amp; Backups page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/projects" className="btn btn-primary">Back to My Projects</Link>
          <Link href="/files" className="btn btn-secondary">Import a backup</Link>
        </div>
      </div>
    );
  }

  const modelFiles = files.filter((f) => f.kind !== "sliced");
  const slicedFiles = files.filter((f) => f.kind === "sliced");

  const tabs: { id: TabId; label: string; icon: typeof Boxes; count?: number }[] = [
    { id: "model", label: "3D Model & Files", icon: Boxes, count: files.length },
    { id: "prints", label: "Print Log", icon: History, count: logs.length },
    { id: "photos", label: "Photos", icon: Camera, count: photos.length },
    { id: "notes", label: "Notes", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/projects" className="inline-flex items-center gap-2 font-bold text-muted hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All projects
        </Link>

        <div className="mt-4 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-elevated text-muted border-border">
                {project.category === "imported" ? "Imported model" : "Original design"}
              </span>
              {project.status === "completed" && (
                <span className="badge bg-success-soft text-success border-success/40">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed project
                </span>
              )}
            </div>

            {editingTitle ? (
              <div className="mt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                <label htmlFor="rename-project" className="sr-only">Project name</label>
                <input
                  id="rename-project"
                  className="input-field"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  maxLength={120}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button type="button" onClick={() => void handleRename()} className="btn btn-primary">Save</button>
                  <button type="button" onClick={() => { setTitleDraft(project.name); setEditingTitle(false); }} className="btn btn-ghost">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-3">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-text break-words">{project.name}</h1>
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  className="mt-1.5 p-2 rounded-lg text-muted hover:text-accent hover:bg-elevated"
                  aria-label="Rename project"
                >
                  <Pencil className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}

            {project.description && <p className="mt-2 text-lg text-muted max-w-3xl">{project.description}</p>}
            <p className="mt-1 text-sm text-muted">Created {formatDate(project.createdAt)} · Last updated {formatDate(project.updatedAt)}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button type="button" onClick={() => void handleToggleStatus()} className="btn btn-secondary" data-testid="toggle-project-status">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              {project.status === "completed" ? "Mark in progress" : "Mark completed"}
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={busy === "export"}
              className="btn btn-secondary"
              data-testid="export-project-button"
            >
              {busy === "export" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />}
              Export backup
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="btn btn-ghost !border-rose/40 text-rose"
              aria-label="Delete project"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Project sections" className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`btn !min-h-12 !py-2.5 !px-4 !text-base ${active ? "btn-primary" : "btn-ghost"}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {t.label}
              {typeof t.count === "number" && (
                <span className={`ml-1 rounded-full px-2 py-0.5 text-xs font-extrabold ${active ? "bg-black/15" : "bg-elevated"}`}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3D Model & Files */}
      {tab === "model" && (
        <div role="tabpanel" id="panel-model" aria-labelledby="tab-model" className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-6 items-start">
          <div>
            {previewSource ? (
              <ModelViewer
                key={previewSource.id}
                source={{ type: "file", blob: previewSource.blob, filename: previewSource.name }}
                printerId={printerId}
              />
            ) : gcodeSummary ? (
              <div className="card p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <FileCode2 className="h-9 w-9 text-sky" aria-hidden="true" />
                  <h2 className="text-2xl font-extrabold text-text">Sliced print file summary</h2>
                </div>
                <p className="text-muted">
                  Sliced files contain printer movement instructions — we read the text header safely and never send
                  anything to a printer.
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  <div className="rounded-xl bg-elevated p-3.5">
                    <dt className="text-sm font-bold text-muted">Made by</dt>
                    <dd className="font-bold text-text mt-0.5">{gcodeSummary.slicer ?? "NO DATA AVAILABLE"}</dd>
                  </div>
                  <div className="rounded-xl bg-elevated p-3.5">
                    <dt className="text-sm font-bold text-muted">Estimated time</dt>
                    <dd className="font-bold text-text mt-0.5">{gcodeSummary.estimatedTime ?? "NO DATA AVAILABLE"}</dd>
                  </div>
                  <div className="rounded-xl bg-elevated p-3.5">
                    <dt className="text-sm font-bold text-muted">Filament listed</dt>
                    <dd className="font-bold text-text mt-0.5">{gcodeSummary.filamentUsed ?? "NO DATA AVAILABLE"}</dd>
                  </div>
                  <div className="rounded-xl bg-elevated p-3.5">
                    <dt className="text-sm font-bold text-muted">Temperatures in header</dt>
                    <dd className="font-bold text-text mt-0.5">
                      {gcodeSummary.temperaturesFound.length > 0 ? gcodeSummary.temperaturesFound.join(", ") : "NO DATA AVAILABLE"}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-amber font-semibold">
                  Before putting this on an SD card, check it was sliced for YOUR printer model and nozzle size.
                </p>
              </div>
            ) : (
              <div
                className="card p-8 sm:p-12 text-center border-2 border-dashed border-border-strong"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (!file) return;
                  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
                  const isSliced = (SLICED_EXTENSIONS as readonly string[]).includes(ext);
                  void handleUploadFile(file, isSliced ? "sliced" : project.category);
                }}
              >
                <Boxes className="h-14 w-14 text-accent mx-auto mb-3" aria-hidden="true" />
                <h2 className="text-2xl font-extrabold text-text">Add a 3D model to preview it here</h2>
                <p className="mt-2 text-muted max-w-md mx-auto">
                  Drop an .stl, .3mf or .obj file here, or choose one from your computer. You can turn it around and check
                  its size in millimetres.
                </p>
                <button
                  type="button"
                  onClick={() => modelInputRef.current?.click()}
                  className="btn btn-primary btn-xl mt-5"
                >
                  <FileUp className="h-5 w-5" aria-hidden="true" />
                  Choose 3D model
                </button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="card p-5 space-y-4">
              <h2 className="text-xl font-extrabold text-text">Project files</h2>

              <input
                ref={modelInputRef}
                type="file"
                accept={MODEL_EXTENSIONS.map((e) => `.${e}`).join(",")}
                className="sr-only"
                aria-label="Upload 3D model file"
                onChange={(e) => void handleUploadFile(e.target.files?.[0], project.category)}
              />
              <input
                ref={slicedInputRef}
                type="file"
                accept={SLICED_EXTENSIONS.map((e) => `.${e}`).join(",")}
                className="sr-only"
                aria-label="Upload sliced print file"
                onChange={(e) => void handleUploadFile(e.target.files?.[0], "sliced")}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => modelInputRef.current?.click()}
                  disabled={busy === "upload-file"}
                  className="btn btn-primary"
                  data-testid="add-model-file-button"
                >
                  <FileUp className="h-5 w-5" aria-hidden="true" />
                  Add 3D model
                </button>
                <button
                  type="button"
                  onClick={() => slicedInputRef.current?.click()}
                  disabled={busy === "upload-file"}
                  className="btn btn-secondary"
                  data-testid="add-sliced-file-button"
                >
                  <FileCode2 className="h-5 w-5" aria-hidden="true" />
                  Add sliced file
                </button>
              </div>
              <p className="text-xs text-muted">
                3D models: .stl, .3mf, .obj (up to 100 MB). Sliced print files: .gcode, .gco, .ebp. Duplicate names with
                the same size are never overwritten silently.
              </p>

              <FileGroup
                title="Design files (before slicing)"
                files={modelFiles}
                selectedId={effectiveSelectedFileId}
                onSelect={(f) => setSelectedFileId(f.id)}
                onDownload={handleDownloadFile}
                onDelete={setFileToDelete}
              />
              <FileGroup
                title="Sliced print files (ready for printer)"
                files={slicedFiles}
                selectedId={effectiveSelectedFileId}
                onSelect={(f) => setSelectedFileId(f.id)}
                onDownload={handleDownloadFile}
                onDelete={setFileToDelete}
              />
            </div>
          </div>
        </div>
      )}

      {/* Print Log */}
      {tab === "prints" && (
        <div role="tabpanel" id="panel-prints" aria-labelledby="tab-prints">
          <PrintLogPanel projectId={projectId} logs={logs} onChanged={refreshListsOnly} />
        </div>
      )}

      {/* Photos */}
      {tab === "photos" && (
        <div role="tabpanel" id="panel-photos" aria-labelledby="tab-photos" className="space-y-5">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            aria-label="Upload project photo"
            onChange={(e) => void handleUploadPhoto(e.target.files?.[0])}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted">
              Keep photos of failed first layers and finished prints — comparing them makes learning much faster. Max
              20 MB each (JPG, PNG, WebP, GIF).
            </p>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={busy === "upload-photo"}
              className="btn btn-primary"
              data-testid="add-photo-button"
            >
              <Camera className="h-5 w-5" aria-hidden="true" />
              Add photo
            </button>
          </div>

          {photos.length === 0 ? (
            <div className="card p-10 text-center border-dashed">
              <Camera className="h-12 w-12 text-muted mx-auto mb-3" aria-hidden="true" />
              <p className="text-xl font-extrabold text-text">No photos yet</p>
              <p className="mt-1 text-muted">Take a photo of your first finished print (or first spaghetti monster!).</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <figure key={photo.id} className="card overflow-hidden">
                  {photoUrls[photo.id] ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: photoUrls[photo.id],
                          name: photo.name,
                          caption: photo.caption,
                        })
                      }
                      className="block w-full aspect-[4/3] bg-bg"
                      aria-label={`Enlarge photo ${photo.name}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photoUrls[photo.id]} alt={photo.caption || photo.name} className="w-full h-full object-contain" />
                    </button>
                  ) : (
                    <div className="aspect-[4/3] bg-bg animate-pulse" />
                  )}
                  <figcaption className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-text truncate">{photo.caption || photo.name}</p>
                      <p className="text-xs text-muted">{formatBytes(photo.size)} · {formatDate(photo.addedAt)}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const caption = window.prompt("Photo caption (short description):", photo.caption);
                          if (caption === null) return;
                          void getPhotoBlob(photo.id).then(async (blob) => {
                            if (!blob) return;
                            await addPhoto({
                              id: photo.id,
                              projectId,
                              file: blob,
                              name: photo.name,
                              caption,
                              addedAt: photo.addedAt,
                            });
                            await loadAll();
                          });
                        }}
                        className="p-2 rounded-lg text-muted hover:text-accent"
                        aria-label={`Edit caption for ${photo.name}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoToDelete(photo)}
                        className="p-2 rounded-lg text-muted hover:text-rose"
                        aria-label={`Delete photo ${photo.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      {tab === "notes" && (
        <div role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" className="card p-5 sm:p-6 space-y-5 max-w-4xl">
          <div>
            <label htmlFor="project-description" className="label-text">Short description</label>
            <input
              id="project-description"
              className="input-field"
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              maxLength={500}
              placeholder="What is this object for?"
            />
          </div>
          <div>
            <label htmlFor="project-notes" className="label-text">Your notes</label>
            <textarea
              id="project-notes"
              rows={10}
              className="input-field"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder={"Ideas to try next time:\n- What worked?\n- What would you change?\n- Where did you download it from?"}
              maxLength={10000}
            />
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={() => void handleSaveNotes()} disabled={savingNotes} className="btn btn-primary btn-xl" data-testid="save-notes-button">
              <Save className="h-5 w-5" aria-hidden="true" />
              {savingNotes ? "Saving…" : "Save notes"}
            </button>
          </div>
        </div>
      )}

      {/* Delete project modal */}
      <Modal
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title={`Delete "${project.name}"?`}
        description="This removes the project, its files, photos and print logs from this browser."
      >
        <div className="space-y-4">
          <p className="text-amber font-semibold">
            This cannot be undone unless you export a backup first. Files you downloaded to your Windows Downloads
            folder are not touched.
          </p>
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button type="button" onClick={() => setShowDeleteConfirm(false)} className="btn btn-secondary" data-autofocus>
              Keep project
            </button>
            <button
              type="button"
              onClick={() => {
                void deleteProject(projectId).then(() => {
                  showToast("Project deleted from this device.", "info");
                  router.push("/projects");
                });
              }}
              className="btn btn-danger"
              data-testid="confirm-delete-project"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Delete permanently
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete file modal */}
      <Modal
        open={Boolean(fileToDelete)}
        onClose={() => setFileToDelete(null)}
        title={fileToDelete ? `Remove "${fileToDelete.name}"?` : "Remove file"}
        description="Removes this copy from the project on this device."
      >
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button type="button" onClick={() => setFileToDelete(null)} className="btn btn-secondary" data-autofocus>Cancel</button>
          <button
            type="button"
            onClick={() => {
              if (!fileToDelete) return;
              const id = fileToDelete.id;
              void deleteProjectFile(id).then(async () => {
                if (selectedFileId === id) setSelectedFileId(null);
                setFileToDelete(null);
                await loadAll();
                showToast("File removed.", "info");
              });
            }}
            className="btn btn-danger"
          >
            Remove file
          </button>
        </div>
      </Modal>

      {/* Delete photo modal */}
      <Modal
        open={Boolean(photoToDelete)}
        onClose={() => setPhotoToDelete(null)}
        title={photoToDelete ? `Delete photo "${photoToDelete.name}"?` : "Delete photo"}
      >
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button type="button" onClick={() => setPhotoToDelete(null)} className="btn btn-secondary" data-autofocus>Cancel</button>
          <button
            type="button"
            onClick={() => {
              if (!photoToDelete || !project) return;
              const id = photoToDelete.id;
              void deletePhoto(id).then(async () => {
                if (project.coverPhotoId === id) {
                  await putProject({ ...project, coverPhotoId: null });
                }
                setPhotoToDelete(null);
                await loadAll();
                showToast("Photo deleted.", "info");
              });
            }}
            className="btn btn-danger"
          >
            Delete photo
          </button>
        </div>
      </Modal>

      {/* Photo lightbox */}
      <Modal open={Boolean(lightbox)} onClose={() => setLightbox(null)} title={lightbox?.caption || lightbox?.name || "Photo"} wide>
        {lightbox && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightbox.url} alt={lightbox.caption || lightbox.name} className="w-full max-h-[65vh] object-contain rounded-xl bg-bg" />
            <button type="button" onClick={() => setLightbox(null)} className="btn btn-secondary w-full">
              <X className="h-5 w-5" aria-hidden="true" />
              Close photo
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function FileGroup({
  title,
  files,
  selectedId,
  onSelect,
  onDownload,
  onDelete,
}: {
  title: string;
  files: ProjectFileMeta[];
  selectedId: string | null;
  onSelect: (file: ProjectFileMeta) => void;
  onDownload: (file: ProjectFileMeta) => void;
  onDelete: (file: ProjectFileMeta) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted">{title}</h3>
      {files.length === 0 ? (
        <p className="text-sm text-muted italic">None yet.</p>
      ) : (
        <ul className="space-y-2">
          {files.map((file) => {
            const selected = file.id === selectedId;
            return (
              <li
                key={file.id}
                className={`rounded-xl border p-3 flex items-center gap-2 ${
                  selected ? "border-accent bg-accent-soft" : "border-border bg-bg"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(file)}
                  className="flex-1 min-w-0 text-left"
                  aria-pressed={selected}
                >
                  <span className="block font-bold text-text truncate">{file.name}</span>
                  <span className="text-xs text-muted uppercase">
                    .{file.extension} · {formatBytes(file.size)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void onDownload(file)}
                  className="p-2 rounded-lg text-muted hover:text-accent"
                  aria-label={`Download ${file.name}`}
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(file)}
                  className="p-2 rounded-lg text-muted hover:text-rose"
                  aria-label={`Remove ${file.name}`}
                >
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
