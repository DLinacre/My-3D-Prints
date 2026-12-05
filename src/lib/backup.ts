import {
  openDatabase,
  getAllData,
  getProject,
  listProjectFiles,
  getFileBlob,
  listPhotos,
  getPhotoBlob,
  listPrintLogs,
  MAX_MODEL_BYTES,
  MAX_PHOTO_BYTES,
  type Project,
  type ProjectFileRecord,
  type PhotoRecord,
  type PrintLog,
  notifyDataChanged,
} from "./db";
import { createId } from "./format";

export const BACKUP_APP_ID = "my-3d-prints";
export const BACKUP_SCHEMA_VERSION = 1;
export const BACKUP_EXTENSION = ".my3dprint";
const MAX_BACKUP_TEXT_CHARS = 400 * 1024 * 1024;

export interface EncodedFile {
  id: string;
  projectId: string;
  kind: ProjectFileRecord["kind"];
  name: string;
  extension: string;
  mimeType: string;
  size: number;
  addedAt: string;
  dataBase64: string;
}

export interface EncodedPhoto {
  id: string;
  projectId: string;
  name: string;
  caption: string;
  addedAt: string;
  mimeType: string;
  dataBase64: string;
}

export interface BackupPayload {
  app: typeof BACKUP_APP_ID;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  kind: "project" | "library";
  exportedAt: string;
  projects: Project[];
  files: EncodedFile[];
  photos: EncodedPhoto[];
  printLogs: PrintLog[];
}

export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupValidationError";
  }
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBlob(base64: string, mimeType: string, maxBytes: number): Blob {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new BackupValidationError("One of the files inside the backup has corrupted data.");
  }
  if (binary.length > maxBytes) {
    throw new BackupValidationError("A file inside this backup is larger than the allowed limit.");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || "application/octet-stream" });
}

async function encodeProjectBundle(projectIds: string[] | null, kind: "project" | "library"): Promise<BackupPayload> {
  if (projectIds === null) {
    const all = await getAllData();
    return {
      app: BACKUP_APP_ID,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      kind,
      exportedAt: new Date().toISOString(),
      projects: all.projects,
      files: await Promise.all(
        all.files.map(async (f) => ({
          id: f.id,
          projectId: f.projectId,
          kind: f.kind,
          name: f.name,
          extension: f.extension,
          mimeType: f.mimeType,
          size: f.size,
          addedAt: f.addedAt,
          dataBase64: arrayBufferToBase64(await f.blob.arrayBuffer()),
        })),
      ),
      photos: await Promise.all(
        all.photos.map(async (p) => ({
          id: p.id,
          projectId: p.projectId,
          name: p.name,
          caption: p.caption,
          addedAt: p.addedAt,
          mimeType: p.blob.type || "image/jpeg",
          dataBase64: arrayBufferToBase64(await p.blob.arrayBuffer()),
        })),
      ),
      printLogs: all.printLogs,
    };
  }

  const projects: Project[] = [];
  const files: EncodedFile[] = [];
  const photos: EncodedPhoto[] = [];
  const printLogs: PrintLog[] = [];

  for (const projectId of projectIds) {
    const project = await getProject(projectId);
    if (!project) continue;
    projects.push(project);
    for (const meta of await listProjectFiles(projectId)) {
      const blob = await getFileBlob(meta.id);
      if (!blob) continue;
      files.push({
        ...meta,
        dataBase64: arrayBufferToBase64(await blob.arrayBuffer()),
      });
    }
    for (const meta of await listPhotos(projectId)) {
      const blob = await getPhotoBlob(meta.id);
      if (!blob) continue;
      photos.push({
        ...meta,
        mimeType: blob.type || "image/jpeg",
        dataBase64: arrayBufferToBase64(await blob.arrayBuffer()),
      });
    }
    printLogs.push(...(await listPrintLogs(projectId)));
  }

  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    kind,
    exportedAt: new Date().toISOString(),
    projects,
    files,
    photos,
    printLogs,
  };
}

export async function exportProjectBackup(projectId: string): Promise<{ blob: Blob; filename: string; project: Project }> {
  const project = await getProject(projectId);
  if (!project) {
    throw new BackupValidationError("That project no longer exists, so it cannot be exported.");
  }
  const payload = await encodeProjectBundle([projectId], "project");
  const date = new Date().toISOString().slice(0, 10);
  const safeName = project.name.replace(/[<>:"/\\|?*]/g, "").trim().slice(0, 50) || "project";
  return {
    blob: new Blob([JSON.stringify(payload)], { type: "application/json" }),
    filename: `${safeName}-${date}${BACKUP_EXTENSION}`,
    project,
  };
}

export async function exportFullBackup(): Promise<{ blob: Blob; filename: string; projectCount: number }> {
  const payload = await encodeProjectBundle(null, "library");
  const date = new Date().toISOString().slice(0, 10);
  return {
    blob: new Blob([JSON.stringify(payload)], { type: "application/json" }),
    filename: `My-3D-Prints-Backup-${date}${BACKUP_EXTENSION}`,
    projectCount: payload.projects.length,
  };
}

function validateBase64Payload(base64: string, maxBytes: number, label: string): void {
  if (base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
    throw new BackupValidationError(`The encoded data for ${label} in this backup is corrupted.`);
  }
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const estimatedBytes = Math.floor((base64.length * 3) / 4) - padding;
  if (estimatedBytes > maxBytes) {
    throw new BackupValidationError(`The backup contains ${label} larger than the allowed size limit.`);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateProject(raw: unknown): Project {
  if (!isRecord(raw)) throw new BackupValidationError("A project entry in this backup is malformed.");
  if (typeof raw.id !== "string" || !raw.id || typeof raw.name !== "string" || !raw.name.trim()) {
    throw new BackupValidationError("A project in this backup is missing its ID or name.");
  }
  if (typeof raw.createdAt !== "string" || typeof raw.updatedAt !== "string") {
    throw new BackupValidationError("A project in this backup has invalid dates.");
  }
  return {
    id: raw.id,
    name: raw.name.slice(0, 120),
    description: typeof raw.description === "string" ? raw.description.slice(0, 500) : "",
    notes: typeof raw.notes === "string" ? raw.notes : "",
    category: raw.category === "imported" ? "imported" : "original",
    status: raw.status === "completed" ? "completed" : "active",
    tags: Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === "string").slice(0, 10) : [],
    coverPhotoId: typeof raw.coverPhotoId === "string" ? raw.coverPhotoId : null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export function parseBackup(text: string): BackupPayload {
  if (text.length > MAX_BACKUP_TEXT_CHARS) {
    throw new BackupValidationError("This backup file is too large to read safely (over 400 MB of text).");
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupValidationError(
      "This file is not a readable My 3D Prints backup. Choose a file ending in .my3dprint.",
    );
  }
  if (!isRecord(raw) || raw.app !== BACKUP_APP_ID) {
    throw new BackupValidationError(
      "This JSON file was not created by My 3D Prints. Choose a .my3dprint backup file.",
    );
  }
  if (raw.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new BackupValidationError(
      `This backup uses version ${String(raw.schemaVersion)}, which this app does not recognise (expected version ${BACKUP_SCHEMA_VERSION}).`,
    );
  }
  if (!Array.isArray(raw.projects)) {
    throw new BackupValidationError("This backup has no project list.");
  }
  if (raw.projects.length > 5000) {
    throw new BackupValidationError("This backup contains too many projects to import safely.");
  }

  const projects = raw.projects.map(validateProject);
  const projectIds = new Set(projects.map((p) => p.id));

  const rawFiles = Array.isArray(raw.files) ? raw.files : [];
  const files: EncodedFile[] = rawFiles.map((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== "string" ||
      typeof entry.projectId !== "string" ||
      typeof entry.name !== "string" ||
      typeof entry.dataBase64 !== "string"
    ) {
      throw new BackupValidationError("A design file inside this backup is incomplete.");
    }
    if (!projectIds.has(entry.projectId)) {
      throw new BackupValidationError(`File "${entry.name}" points to a project that is missing from the backup.`);
    }
    validateBase64Payload(entry.dataBase64, MAX_MODEL_BYTES, `design file "${entry.name}"`);
    const kind =
      entry.kind === "sliced" ? "sliced" : entry.kind === "imported" ? "imported" : "original";
    return {
      id: entry.id,
      projectId: entry.projectId,
      kind,
      name: entry.name,
      extension: typeof entry.extension === "string" ? entry.extension : "",
      mimeType: typeof entry.mimeType === "string" ? entry.mimeType : "application/octet-stream",
      size: typeof entry.size === "number" ? entry.size : 0,
      addedAt: typeof entry.addedAt === "string" ? entry.addedAt : new Date().toISOString(),
      dataBase64: entry.dataBase64,
    };
  });

  const rawPhotos = Array.isArray(raw.photos) ? raw.photos : [];
  const photos: EncodedPhoto[] = rawPhotos.map((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== "string" ||
      typeof entry.projectId !== "string" ||
      typeof entry.dataBase64 !== "string"
    ) {
      throw new BackupValidationError("A photograph inside this backup is incomplete.");
    }
    if (!projectIds.has(entry.projectId)) {
      throw new BackupValidationError("A photograph points to a project missing from the backup.");
    }
    validateBase64Payload(entry.dataBase64, MAX_PHOTO_BYTES, "a photograph");
    const photoMime =
      typeof entry.mimeType === "string" ? entry.mimeType.toLowerCase().split(";")[0].trim() : "";
    if (
      photoMime &&
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(photoMime)
    ) {
      throw new BackupValidationError(
        "A photograph inside this backup is not a supported JPG, PNG, WebP or GIF image.",
      );
    }
    return {
      id: entry.id,
      projectId: entry.projectId,
      name: typeof entry.name === "string" ? entry.name : "photo.jpg",
      caption: typeof entry.caption === "string" ? entry.caption.slice(0, 200) : "",
      addedAt: typeof entry.addedAt === "string" ? entry.addedAt : new Date().toISOString(),
      mimeType: typeof entry.mimeType === "string" ? entry.mimeType : "image/jpeg",
      dataBase64: entry.dataBase64,
    };
  });

  const rawLogs = Array.isArray(raw.printLogs) ? raw.printLogs : [];
  const printLogs: PrintLog[] = rawLogs.map((entry) => {
    if (!isRecord(entry) || typeof entry.projectId !== "string" || !projectIds.has(entry.projectId)) {
      throw new BackupValidationError("A print log inside this backup is invalid.");
    }
    const numOrNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    return {
      id: typeof entry.id === "string" ? entry.id : createId(),
      projectId: entry.projectId,
      outcome:
        entry.outcome === "success" || entry.outcome === "in-progress" ? entry.outcome : "failed",
      material: typeof entry.material === "string" ? entry.material : "PLA",
      layerHeightMm: numOrNull(entry.layerHeightMm),
      nozzleTempC: numOrNull(entry.nozzleTempC),
      bedTempC: numOrNull(entry.bedTempC),
      infillPercent: numOrNull(entry.infillPercent),
      supports: Boolean(entry.supports),
      brim: Boolean(entry.brim),
      filamentUsedGrams: numOrNull(entry.filamentUsedGrams),
      durationMinutes: numOrNull(entry.durationMinutes),
      notes: typeof entry.notes === "string" ? entry.notes : "",
      createdAt: typeof entry.createdAt === "string" ? entry.createdAt : new Date().toISOString(),
    };
  });

  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    kind: raw.kind === "project" ? "project" : "library",
    exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : new Date().toISOString(),
    projects,
    files,
    photos,
    printLogs,
  };
}

export interface BackupConflict {
  projectId: string;
  incomingName: string;
  existingName: string;
  existingUpdatedAt: string;
}

export async function detectBackupConflicts(payload: BackupPayload): Promise<BackupConflict[]> {
  const conflicts: BackupConflict[] = [];
  for (const incoming of payload.projects) {
    const existing = await getProject(incoming.id);
    if (existing) {
      conflicts.push({
        projectId: incoming.id,
        incomingName: incoming.name,
        existingName: existing.name,
        existingUpdatedAt: existing.updatedAt,
      });
    }
  }
  return conflicts;
}

export type ConflictResolution = "copy" | "replace";

/**
 * Imports a validated backup.
 * If any project ID already exists and `resolution` is undefined, this ALWAYS throws
 * instead of overwriting — callers must show the conflict warning first.
 */
export async function importBackup(
  payload: BackupPayload,
  options?: { resolution?: ConflictResolution },
): Promise<{ importedCount: number; replacedCount: number }> {
  const conflicts = await detectBackupConflicts(payload);
  if (conflicts.length > 0 && !options?.resolution) {
    throw new BackupValidationError(
      `${conflicts.length} project(s) already exist in your library. Choose 'Import as new copies' or 'Replace existing' before continuing.`,
    );
  }

  const resolution = options?.resolution ?? "copy";
  const conflictIds = new Set(conflicts.map((c) => c.projectId));
  const idMap = new Map<string, string>();
  let replacedCount = 0;

  const db = await openDatabase();
  const tx = db.transaction(["projects", "files", "photos", "printLogs"], "readwrite");
  const projectsStore = tx.objectStore("projects");
  const filesStore = tx.objectStore("files");
  const photosStore = tx.objectStore("photos");
  const logsStore = tx.objectStore("printLogs");

  for (const project of payload.projects) {
    const isConflict = conflictIds.has(project.id);
    if (isConflict && resolution === "replace") {
      // Delete old child records for the replaced project inside the same transaction.
      for (const store of [filesStore, photosStore, logsStore]) {
        const keyReq = store.index("projectId").getAllKeys(project.id);
        keyReq.onsuccess = () => {
          for (const key of keyReq.result) store.delete(key);
        };
      }
      idMap.set(project.id, project.id);
      projectsStore.put(project);
      replacedCount += 1;
    } else if (isConflict && resolution === "copy") {
      const newId = createId();
      idMap.set(project.id, newId);
      projectsStore.add({
        ...project,
        id: newId,
        name: `${project.name} (imported copy)`.slice(0, 120),
        coverPhotoId: null,
      });
    } else {
      idMap.set(project.id, project.id);
      projectsStore.add(project);
    }
  }

  for (const file of payload.files) {
    const projectId = idMap.get(file.projectId)!;
    const blob = base64ToBlob(file.dataBase64, file.mimeType, MAX_MODEL_BYTES);
    const remapId = resolution === "copy" && conflictIds.has(file.projectId);
    const record: ProjectFileRecord = {
      id: remapId ? createId() : file.id,
      projectId,
      kind: file.kind,
      name: file.name,
      extension: file.extension,
      mimeType: file.mimeType,
      size: blob.size,
      addedAt: file.addedAt,
      blob,
    };
    filesStore.put(record);
  }

  for (const photo of payload.photos) {
    const projectId = idMap.get(photo.projectId)!;
    const blob = base64ToBlob(photo.dataBase64, photo.mimeType, MAX_PHOTO_BYTES);
    const remapId = resolution === "copy" && conflictIds.has(photo.projectId);
    const record: PhotoRecord = {
      id: remapId ? createId() : photo.id,
      projectId,
      name: photo.name,
      caption: photo.caption,
      size: blob.size,
      addedAt: photo.addedAt,
      blob,
    };
    photosStore.put(record);
  }

  for (const log of payload.printLogs) {
    const projectId = idMap.get(log.projectId)!;
    const remapId = resolution === "copy" && conflictIds.has(log.projectId);
    logsStore.put({ ...log, id: remapId ? createId() : log.id, projectId });
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () =>
      reject(
        new BackupValidationError(
          "Import could not finish (your browser may be out of storage). Your existing projects were left unchanged.",
        ),
      );
    tx.onerror = () => reject(new BackupValidationError("Import failed while writing to local storage."));
  });

  notifyDataChanged();
  return { importedCount: payload.projects.length, replacedCount };
}
