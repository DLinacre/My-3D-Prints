"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileBox,
  FileUp,
  FolderInput,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import {
  addProjectFile,
  createProject,
  setMeta,
  getMeta,
  putProject,
  validateModelFile,
  type BackupHistoryEntry,
  type ProjectCategory,
} from "@/lib/db";
import {
  detectBackupConflicts,
  importBackup,
  parseBackup,
  type BackupConflict,
  type BackupPayload,
} from "@/lib/backup";
import { parseModelBuffer } from "@/lib/geometry";
import { formatBytes, formatDateTime, slugifyFilename } from "@/lib/format";

export interface PendingModelFile {
  file: File | Blob;
  name: string;
  size: number;
}

interface NewProjectDialogProps {
  open: boolean;
  onClose: () => void;
  initialName?: string;
  initialCategory?: ProjectCategory;
  initialDescription?: string;
  initialFiles?: PendingModelFile[];
  onCreated?: (projectId: string) => void;
  navigateOnCreate?: boolean;
}

export function NewProjectDialog({
  open,
  onClose,
  initialName = "",
  initialCategory = "original",
  initialDescription = "",
  initialFiles = [],
  onCreated,
  navigateOnCreate = true,
}: NewProjectDialogProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!busy}
      title="Start a new project"
      description="Saved privately in this browser. No account needed."
      wide
    >
      {open && (
        <NewProjectForm
          onClose={onClose}
          initialName={initialName}
          initialCategory={initialCategory}
          initialDescription={initialDescription}
          initialFiles={initialFiles}
          onCreated={onCreated}
          navigateOnCreate={navigateOnCreate}
          setParentBusy={setBusy}
        />
      )}
    </Modal>
  );
}

interface NewProjectFormProps {
  onClose: () => void;
  initialName: string;
  initialCategory: ProjectCategory;
  initialDescription: string;
  initialFiles: PendingModelFile[];
  onCreated?: (projectId: string) => void;
  navigateOnCreate: boolean;
  setParentBusy: (v: boolean) => void;
}

function NewProjectForm({
  onClose,
  initialName,
  initialCategory,
  initialDescription,
  initialFiles,
  onCreated,
  navigateOnCreate,
  setParentBusy,
}: NewProjectFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState(initialName);
  const [category, setCategory] = useState<ProjectCategory>(initialCategory);
  const [description, setDescription] = useState(initialDescription);
  const [files, setFiles] = useState<PendingModelFile[]>(initialFiles);
  const [busy, setBusyState] = useState(false);
  const setBusy = (v: boolean) => {
    setBusyState(v);
    setParentBusy(v);
  };
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (selected: FileList | File[]) => {
    setError(null);
    setValidating(true);
    try {
      const next: PendingModelFile[] = [...files];
      for (const file of Array.from(selected)) {
        const validationError = validateModelFile(file);
        if (validationError) {
          setError(`${file.name}: ${validationError}`);
          continue;
        }
        if (next.some((f) => f.name === file.name && f.size === file.size)) {
          setError(`"${file.name}" is already attached to this project.`);
          continue;
        }
        // Verify the file actually parses as a 3D mesh before accepting it.
        try {
          await parseModelBuffer(await file.arrayBuffer(), file.name);
          next.push({ file, name: file.name, size: file.size });
        } catch (err) {
          setError(err instanceof Error ? err.message : `Could not read ${file.name}.`);
        }
      }
      setFiles(next);
    } finally {
      setValidating(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Please give your project a name so you can recognise it later.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const project = await createProject({ name, description, category });
      for (const item of files) {
        await addProjectFile({
          projectId: project.id,
          kind: category === "imported" ? "imported" : "original",
          file: item.file,
          name: item.name,
        });
      }
      showToast(
        files.length > 0
          ? `Created "${project.name}" with ${files.length} model file${files.length === 1 ? "" : "s"}.`
          : `Created "${project.name}".`,
        "success",
      );
      onClose();
      onCreated?.(project.id);
      if (navigateOnCreate) router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your project. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="new-project-name" className="label-text">
            Project name <span className="text-accent">*</span>
          </label>
          <input
            id="new-project-name"
            data-autofocus
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Desk cable organiser"
            maxLength={120}
            required
          />
        </div>

        <fieldset>
          <legend className="label-text">Which folder should it go in?</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                { value: "original", label: "Original designs", desc: "Something you made yourself (e.g. in Tinkercad)." },
                { value: "imported", label: "Imported models", desc: "A design you downloaded from a model library." },
              ] as const
            ).map((option) => (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border-2 p-4 ${
                  category === option.value ? "border-accent bg-accent-soft" : "border-border bg-bg"
                }`}
              >
                <span className="flex items-center gap-2 font-extrabold text-text">
                  <input
                    type="radio"
                    name="project-category"
                    value={option.value}
                    checked={category === option.value}
                    onChange={() => setCategory(option.value)}
                    className="h-5 w-5 accent-[var(--accent)]"
                  />
                  {option.label}
                </span>
                <span className="mt-1 block text-sm text-muted">{option.desc}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="new-project-desc" className="label-text">
            Short description <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="new-project-desc"
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is it for?"
            maxLength={500}
          />
        </div>

        <div>
          <span className="label-text">Add 3D model files (.stl, .3mf, .obj)</span>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length > 0) void addFiles(e.dataTransfer.files);
            }}
            className="rounded-2xl border-2 border-dashed border-border-strong bg-bg p-5 text-center"
          >
            <FileBox className="h-9 w-9 text-accent mx-auto mb-2" aria-hidden="true" />
            <p className="font-semibold text-text">Drag files here, or choose from your computer</p>
            <p className="text-sm text-muted mt-1">You can also create an empty project and add files later. Max 100 MB each.</p>
            <input
              ref={inputRef}
              type="file"
              accept=".stl,.3mf,.obj"
              multiple
              className="sr-only"
              aria-label="Choose STL, 3MF or OBJ files"
              onChange={(e) => e.target.files && void addFiles(e.target.files)}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={validating}
              className="btn btn-secondary mt-3"
            >
              {validating ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <FileUp className="h-5 w-5" aria-hidden="true" />
              )}
              {validating ? "Checking 3D file…" : "Choose 3D files"}
            </button>
          </div>

          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((item, idx) => (
                <li key={`${item.name}-${idx}`} className="flex items-center justify-between gap-3 rounded-xl bg-elevated px-4 py-2.5">
                  <span className="min-w-0">
                    <span className="block font-bold text-text truncate">{item.name}</span>
                    <span className="text-xs text-muted">{formatBytes(item.size)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 rounded-lg text-muted hover:text-rose hover:bg-rose-soft"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose/50 bg-rose-soft p-3.5 text-rose font-semibold">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={busy} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={busy || validating} className="btn btn-primary btn-xl" data-testid="create-project-submit">
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-5 w-5" aria-hidden="true" />
            )}
            {busy ? "Saving…" : "Create project"}
          </button>
        </div>
      </form>
  );
}

export function NewProjectButton({
  label = "New project",
  className = "btn btn-primary btn-xl",
  testId = "new-project-button",
}: {
  label?: string;
  className?: string;
  testId?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} data-testid={testId}>
        <Plus className="h-6 w-6" aria-hidden="true" />
        {label}
      </button>
      <NewProjectDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

interface ImportBackupControlProps {
  onImported?: () => void;
  className?: string;
  label?: string;
}

export function ImportBackupControl({
  onImported,
  className = "btn btn-secondary",
  label = "Import backup",
}: ImportBackupControlProps) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [payload, setPayload] = useState<BackupPayload | null>(null);
  const [sourceFilename, setSourceFilename] = useState("");
  const [conflicts, setConflicts] = useState<BackupConflict[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acknowledgedOverwrite, setAcknowledgedOverwrite] = useState(false);

  const closeDialog = () => {
    setPayload(null);
    setConflicts([]);
    setError(null);
    setAcknowledgedOverwrite(false);
  };

  const recordHistory = async (filename: string, projectCount: number) => {
    const history = (await getMeta<BackupHistoryEntry[]>("backup-history")) ?? [];
    const entry: BackupHistoryEntry = {
      id: `${Date.now()}`,
      type: "import",
      filename,
      projectCount,
      createdAt: new Date().toISOString(),
    };
    await setMeta("backup-history", [entry, ...history].slice(0, 25));
  };

  const handleFile = async (file: File) => {
    setError(null);
    setBusy(true);
    try {
      const parsed = parseBackup(await file.text());
      const found = await detectBackupConflicts(parsed);
      setSourceFilename(file.name);
      setPayload(parsed);
      setConflicts(found);
      if (found.length === 0) {
        // No existing project IDs would be touched — safe to import straight away.
        const result = await importBackup(parsed);
        await recordHistory(file.name, result.importedCount);
        showToast(
          `Imported ${result.importedCount} project${result.importedCount === 1 ? "" : "s"} from ${file.name}.`,
          "success",
        );
        closeDialog();
        onImported?.();
      }
    } catch (err) {
      setPayload(null);
      showToast(err instanceof Error ? err.message : "Could not read that backup file.", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const runImport = async (resolution: "copy" | "replace") => {
    if (!payload) return;
    if (resolution === "replace" && !acknowledgedOverwrite) {
      setError("Please tick the confirmation box so we know you want to overwrite the existing project(s).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await importBackup(payload, { resolution });
      await recordHistory(sourceFilename, result.importedCount);
      showToast(
        resolution === "replace"
          ? `Replaced ${result.replacedCount} existing project${result.replacedCount === 1 ? "" : "s"} and restored the backup.`
          : `Imported ${result.importedCount} project${result.importedCount === 1 ? "" : "s"} as new copies. Nothing was overwritten.`,
        "success",
      );
      closeDialog();
      onImported?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed. Your existing projects were not changed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".my3dprint,.json,application/json"
        className="sr-only"
        aria-label="Choose a .my3dprint backup file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy && !payload}
        className={className}
        data-testid="import-backup-button"
      >
        {busy && !payload ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : (
          <FolderInput className="h-5 w-5" aria-hidden="true" />
        )}
        {busy && !payload ? "Reading backup…" : label}
      </button>

      <Modal
        open={Boolean(payload && conflicts.length > 0)}
        onClose={closeDialog}
        dismissible={!busy}
        title="Warning: matching project already exists"
        description="Nothing has been changed yet. Choose what to do."
      >
        <div className="space-y-4">
          <div className="rounded-xl border-2 border-amber/50 bg-amber-soft p-4 flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-amber shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-extrabold text-text">
                {conflicts.length} project{conflicts.length === 1 ? "" : "s"} in <code>{sourceFilename}</code> already
                exist in your library.
              </p>
              <p className="text-sm text-muted mt-1">
                We will never overwrite your work silently. Importing as copies keeps both versions.
              </p>
            </div>
          </div>

          <ul className="space-y-2 max-h-48 overflow-y-auto">
            {conflicts.map((c) => (
              <li key={c.projectId} className="rounded-xl bg-elevated p-3.5">
                <p className="font-bold text-text">{c.existingName}</p>
                <p className="text-sm text-muted">
                  Saved on this device: {formatDateTime(c.existingUpdatedAt)} · Backup name: {c.incomingName}
                </p>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => void runImport("copy")}
            disabled={busy}
            className="btn btn-primary btn-xl w-full"
            data-testid="import-as-copy-button"
          >
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            Import as new copies (recommended)
          </button>

          <div className="rounded-xl border border-rose/45 p-4 space-y-3">
            <p className="font-bold text-rose">Or replace the existing project(s)</p>
            <label className="flex items-start gap-3 cursor-pointer text-text">
              <input
                type="checkbox"
                checked={acknowledgedOverwrite}
                onChange={(e) => setAcknowledgedOverwrite(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[var(--rose)]"
              />
              <span className="text-sm">
                I understand this will permanently overwrite the {conflicts.length} matching project
                {conflicts.length === 1 ? "" : "s"} currently on this device, including their notes, photos and print logs.
              </span>
            </label>
            <button
              type="button"
              onClick={() => void runImport("replace")}
              disabled={busy || !acknowledgedOverwrite}
              className="btn btn-danger w-full"
              data-testid="replace-existing-button"
            >
              <Upload className="h-5 w-5" aria-hidden="true" />
              Replace existing project{conflicts.length === 1 ? "" : "s"}
            </button>
          </div>

          {error && (
            <p role="alert" className="text-rose font-semibold">
              {error}
            </p>
          )}

          <button type="button" onClick={closeDialog} disabled={busy} className="btn btn-ghost w-full">
            Cancel — keep everything as it is
          </button>
        </div>
      </Modal>
    </>
  );
}

/** Creates a project directly from generated practice STLs, used on My First Project. */
export async function savePracticeFilesAsProject(input: {
  name: string;
  description: string;
  files: { blob: Blob; name: string }[];
}): Promise<string> {
  const base = slugifyFilename(input.name);
  const project = await createProject({
    name: input.name,
    description: input.description,
    category: "original",
    tags: ["practice", "beginner"],
  });
  for (const f of input.files) {
    await addProjectFile({
      projectId: project.id,
      kind: "original",
      file: f.blob,
      name: f.name || `${base}.stl`,
    });
  }
  await putProject(project);
  return project.id;
}
