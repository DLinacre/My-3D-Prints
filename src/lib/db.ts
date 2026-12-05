import { createId } from "./format";

export const DB_NAME = "my-3d-prints";
export const DB_VERSION = 1;

export type ProjectCategory = "original" | "imported";
export type ProjectStatus = "active" | "completed";
export type ProjectFileKind = "original" | "imported" | "sliced";
export type PrintOutcome = "success" | "failed" | "in-progress";

export const MODEL_EXTENSIONS = ["stl", "3mf", "obj"] as const;
export const SLICED_EXTENSIONS = ["gcode", "gco", "ebp"] as const;
export const MAX_MODEL_BYTES = 100 * 1024 * 1024; // 100 MB per design file
export const MAX_PHOTO_BYTES = 20 * 1024 * 1024; // 20 MB per photo

export interface Project {
  id: string;
  name: string;
  description: string;
  notes: string;
  category: ProjectCategory;
  status: ProjectStatus;
  tags: string[];
  coverPhotoId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFileRecord {
  id: string;
  projectId: string;
  kind: ProjectFileKind;
  name: string;
  extension: string;
  mimeType: string;
  size: number;
  addedAt: string;
  blob: Blob;
}

/** Metadata without the Blob, for fast list rendering. */
export type ProjectFileMeta = Omit<ProjectFileRecord, "blob">;

export interface PhotoRecord {
  id: string;
  projectId: string;
  name: string;
  caption: string;
  size: number;
  addedAt: string;
  blob: Blob;
}

export type PhotoMeta = Omit<PhotoRecord, "blob">;

export interface PrintLog {
  id: string;
  projectId: string;
  outcome: PrintOutcome;
  material: string;
  layerHeightMm: number | null;
  nozzleTempC: number | null;
  bedTempC: number | null;
  infillPercent: number | null;
  supports: boolean;
  brim: boolean;
  filamentUsedGrams: number | null;
  durationMinutes: number | null;
  notes: string;
  createdAt: string;
}

export interface BackupHistoryEntry {
  id: string;
  type: "export-project" | "export-all" | "import" | "restore";
  filename: string;
  projectCount: number;
  createdAt: string;
}

export class LocalStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalStorageError";
  }
}

let dbPromise: Promise<IDBDatabase> | null = null;

export const DATA_CHANGED_EVENT = "my3dprints:data-changed";

/** Notifies same-tab subscribers (e.g. LocalBackupReminder) after an IndexedDB write commits. */
export function notifyDataChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
  }
}

export function isIndexedDBSupported(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

export function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDBSupported()) {
    return Promise.reject(
      new LocalStorageError(
        "This browser cannot open local project storage. Try Microsoft Edge or Chrome, and make sure you are not blocking site storage.",
      ),
    );
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("projects")) {
        const store = db.createObjectStore("projects", { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt");
        store.createIndex("status", "status");
        store.createIndex("category", "category");
      }
      if (!db.objectStoreNames.contains("files")) {
        const store = db.createObjectStore("files", { keyPath: "id" });
        store.createIndex("projectId", "projectId");
      }
      if (!db.objectStoreNames.contains("photos")) {
        const store = db.createObjectStore("photos", { keyPath: "id" });
        store.createIndex("projectId", "projectId");
      }
      if (!db.objectStoreNames.contains("printLogs")) {
        const store = db.createObjectStore("printLogs", { keyPath: "id" });
        store.createIndex("projectId", "projectId");
      }
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta", { keyPath: "key" });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(
        new LocalStorageError(
          "Could not open your local project library. Check that this site is allowed to save data in your browser.",
        ),
      );
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(
        new LocalStorageError(
          "Another tab is using an older version of My 3D Prints. Close other My 3D Prints tabs and try again.",
        ),
      );
    };
  });

  return dbPromise;
}

/** Test-only helper to reset the cached connection (used with fake-indexeddb). */
export function __resetDatabaseForTests(): void {
  if (dbPromise) {
    void dbPromise.then((db) => db.close()).catch(() => undefined);
  }
  dbPromise = null;
}

function reqToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new LocalStorageError(request.error?.message || "A local storage operation failed."));
  });
}

async function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () =>
      reject(
        new LocalStorageError(
          tx.error?.message ||
            "Saving was stopped. Your device may be low on storage space — export a backup and remove old files.",
        ),
      );
    tx.onerror = () =>
      reject(new LocalStorageError(tx.error?.message || "Could not complete saving."));
  });
}

async function getStore(
  storeName: string,
  mode: IDBTransactionMode,
): Promise<{ store: IDBObjectStore; tx: IDBTransaction }> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, mode);
  return { store: tx.objectStore(storeName), tx };
}

function stripBlob<T extends { blob: Blob }>(record: T): Omit<T, "blob"> {
  const meta = { ...record } as Partial<T>;
  delete meta.blob;
  return meta as Omit<T, "blob">;
}

export function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx === -1 ? "" : filename.slice(idx + 1).toLowerCase();
}

export function validateModelFile(file: { name: string; size: number }): string | null {
  const ext = getExtension(file.name);
  if (!(MODEL_EXTENSIONS as readonly string[]).includes(ext)) {
    return "Please choose a 3D model ending in .stl, .3mf or .obj.";
  }
  if (file.size === 0) return "That file is empty (0 bytes). Please export or download it again.";
  if (file.size > MAX_MODEL_BYTES) {
    return "That file is larger than 100 MB. Try simplifying or decimating the model first.";
  }
  return null;
}

export function validateSlicedFile(file: { name: string; size: number }): string | null {
  const ext = getExtension(file.name);
  if (!(SLICED_EXTENSIONS as readonly string[]).includes(ext)) {
    return "Sliced print files must end in .gcode, .gco or .ebp.";
  }
  if (file.size === 0) return "That file is empty (0 bytes).";
  if (file.size > MAX_MODEL_BYTES) return "That print file is larger than 100 MB.";
  return null;
}

const ALLOWED_PHOTO_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function validatePhotoFile(file: { name: string; size: number; type: string }): string | null {
  const mime = (file.type || "").toLowerCase().split(";")[0].trim();
  // Explicit raster allowlist: SVG (image/svg+xml) is rejected even if it claims an image/* MIME type.
  const isImage = ALLOWED_PHOTO_MIMES.has(mime) || (!mime && /\.(png|jpe?g|webp|gif)$/i.test(file.name));
  if (!isImage) return "Please choose a photograph (JPG, PNG, WebP or GIF).";
  if (file.size === 0) return "That photo is empty (0 bytes).";
  if (file.size > MAX_PHOTO_BYTES) return "That photo is larger than 20 MB. Please choose a smaller image.";
  return null;
}

export async function createProject(input: {
  name: string;
  description?: string;
  category?: ProjectCategory;
  tags?: string[];
}): Promise<Project> {
  const name = input.name.trim();
  if (!name) throw new LocalStorageError("Please give your project a name.");
  const now = new Date().toISOString();
  const project: Project = {
    id: createId(),
    name: name.slice(0, 120),
    description: (input.description ?? "").trim().slice(0, 500),
    notes: "",
    category: input.category ?? "original",
    status: "active",
    tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 10),
    coverPhotoId: null,
    createdAt: now,
    updatedAt: now,
  };
  const { store, tx } = await getStore("projects", "readwrite");
  store.add(project);
  await txDone(tx);
  notifyDataChanged();
  return project;
}

export async function listProjects(): Promise<Project[]> {
  const { store } = await getStore("projects", "readonly");
  const all = await reqToPromise(store.getAll() as IDBRequest<Project[]>);
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getProject(id: string): Promise<Project | null> {
  const { store } = await getStore("projects", "readonly");
  const result = await reqToPromise(store.get(id) as IDBRequest<Project | undefined>);
  return result ?? null;
}

export async function putProject(project: Project): Promise<Project> {
  if (!project.name.trim()) throw new LocalStorageError("Project name cannot be empty.");
  const updated: Project = {
    ...project,
    name: project.name.trim().slice(0, 120),
    updatedAt: new Date().toISOString(),
  };
  const { store, tx } = await getStore("projects", "readwrite");
  store.put(updated);
  await txDone(tx);
  notifyDataChanged();
  return updated;
}

export async function addProjectFile(input: {
  projectId: string;
  kind: ProjectFileKind;
  file: File | Blob;
  name: string;
  id?: string;
  addedAt?: string;
}): Promise<ProjectFileMeta> {
  const extension = getExtension(input.name);
  const record: ProjectFileRecord = {
    id: input.id ?? createId(),
    projectId: input.projectId,
    kind: input.kind,
    name: input.name,
    extension,
    mimeType: input.file.type || "application/octet-stream",
    size: input.file.size,
    addedAt: input.addedAt ?? new Date().toISOString(),
    blob: input.file,
  };
  const db = await openDatabase();
  const tx = db.transaction(["files", "projects"], "readwrite");
  tx.objectStore("files").put(record);
  const projectReq = tx.objectStore("projects").get(input.projectId);
  projectReq.onsuccess = () => {
    const project = projectReq.result as Project | undefined;
    if (project) {
      tx.objectStore("projects").put({ ...project, updatedAt: new Date().toISOString() });
    }
  };
  await txDone(tx);
  notifyDataChanged();
  return stripBlob(record);
}

export async function listProjectFiles(projectId?: string): Promise<ProjectFileMeta[]> {
  const { store } = await getStore("files", "readonly");
  const records = projectId
    ? await reqToPromise(
        store.index("projectId").getAll(projectId) as IDBRequest<ProjectFileRecord[]>,
      )
    : await reqToPromise(store.getAll() as IDBRequest<ProjectFileRecord[]>);
  return records
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .map(stripBlob);
}

export async function getFileBlob(fileId: string): Promise<Blob | null> {
  const { store } = await getStore("files", "readonly");
  const record = await reqToPromise(
    store.get(fileId) as IDBRequest<ProjectFileRecord | undefined>,
  );
  return record?.blob ?? null;
}

export async function deleteProjectFile(fileId: string): Promise<void> {
  const { store, tx } = await getStore("files", "readwrite");
  store.delete(fileId);
  await txDone(tx);
  notifyDataChanged();
}

export async function addPhoto(input: {
  projectId: string;
  file: File | Blob;
  name: string;
  caption?: string;
  id?: string;
  addedAt?: string;
}): Promise<PhotoMeta> {
  const record: PhotoRecord = {
    id: input.id ?? createId(),
    projectId: input.projectId,
    name: input.name,
    caption: (input.caption ?? "").slice(0, 200),
    size: input.file.size,
    addedAt: input.addedAt ?? new Date().toISOString(),
    blob: input.file,
  };
  const { store, tx } = await getStore("photos", "readwrite");
  store.put(record);
  await txDone(tx);
  notifyDataChanged();
  return stripBlob(record);
}

export async function listPhotos(projectId?: string): Promise<PhotoMeta[]> {
  const { store } = await getStore("photos", "readonly");
  const records = projectId
    ? await reqToPromise(store.index("projectId").getAll(projectId) as IDBRequest<PhotoRecord[]>)
    : await reqToPromise(store.getAll() as IDBRequest<PhotoRecord[]>);
  return records.sort((a, b) => b.addedAt.localeCompare(a.addedAt)).map(stripBlob);
}

export async function getPhotoBlob(photoId: string): Promise<Blob | null> {
  const { store } = await getStore("photos", "readonly");
  const record = await reqToPromise(store.get(photoId) as IDBRequest<PhotoRecord | undefined>);
  return record?.blob ?? null;
}

export async function deletePhoto(photoId: string): Promise<void> {
  const { store, tx } = await getStore("photos", "readwrite");
  store.delete(photoId);
  await txDone(tx);
  notifyDataChanged();
}

export async function addPrintLog(
  input: Omit<PrintLog, "id" | "createdAt"> & { id?: string; createdAt?: string },
): Promise<PrintLog> {
  const record: PrintLog = {
    ...input,
    id: input.id ?? createId(),
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
  const { store, tx } = await getStore("printLogs", "readwrite");
  store.put(record);
  await txDone(tx);
  notifyDataChanged();
  return record;
}

export async function listPrintLogs(projectId?: string): Promise<PrintLog[]> {
  const { store } = await getStore("printLogs", "readonly");
  const records = projectId
    ? await reqToPromise(store.index("projectId").getAll(projectId) as IDBRequest<PrintLog[]>)
    : await reqToPromise(store.getAll() as IDBRequest<PrintLog[]>);
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deletePrintLog(logId: string): Promise<void> {
  const { store, tx } = await getStore("printLogs", "readwrite");
  store.delete(logId);
  await txDone(tx);
  notifyDataChanged();
}

export async function deleteProject(projectId: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(["projects", "files", "photos", "printLogs"], "readwrite");
  tx.objectStore("projects").delete(projectId);
  for (const name of ["files", "photos", "printLogs"]) {
    const store = tx.objectStore(name);
    const req = store.index("projectId").getAllKeys(projectId);
    req.onsuccess = () => {
      for (const key of req.result) store.delete(key);
    };
  }
  await txDone(tx);
  notifyDataChanged();
}

export async function getAllData(): Promise<{
  projects: Project[];
  files: ProjectFileRecord[];
  photos: PhotoRecord[];
  printLogs: PrintLog[];
}> {
  const db = await openDatabase();
  const tx = db.transaction(["projects", "files", "photos", "printLogs"], "readonly");
  const [projects, files, photos, printLogs] = await Promise.all([
    reqToPromise(tx.objectStore("projects").getAll() as IDBRequest<Project[]>),
    reqToPromise(tx.objectStore("files").getAll() as IDBRequest<ProjectFileRecord[]>),
    reqToPromise(tx.objectStore("photos").getAll() as IDBRequest<PhotoRecord[]>),
    reqToPromise(tx.objectStore("printLogs").getAll() as IDBRequest<PrintLog[]>),
  ]);
  return { projects, files, photos, printLogs };
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  const { store, tx } = await getStore("meta", "readwrite");
  store.put({ key, value });
  await txDone(tx);
  notifyDataChanged();
}

export async function getMeta<T>(key: string): Promise<T | null> {
  const { store } = await getStore("meta", "readonly");
  const row = await reqToPromise(
    store.get(key) as IDBRequest<{ key: string; value: T } | undefined>,
  );
  return row ? row.value : null;
}

export async function deleteMeta(key: string): Promise<void> {
  const { store, tx } = await getStore("meta", "readwrite");
  store.delete(key);
  await txDone(tx);
  notifyDataChanged();
}

export async function clearAllData(): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(["projects", "files", "photos", "printLogs", "meta"], "readwrite");
  for (const name of ["projects", "files", "photos", "printLogs", "meta"]) {
    tx.objectStore(name).clear();
  }
  await txDone(tx);
  notifyDataChanged();
}

export interface LibraryStats {
  projectCount: number;
  completedCount: number;
  fileCount: number;
  modelFileCount: number;
  slicedFileCount: number;
  photoCount: number;
  totalFileBytes: number;
  successfulPrints: number;
  failedPrints: number;
  filamentUsedGrams: number;
  filamentUsedMetres: number | null;
}

/** Approximate metres from grams for 1.75 mm PLA (density 1.24 g/cm³). Returns null if no PLA logs. */
export function estimatePlaMetres(grams: number, diameterMm = 1.75, densityGPerCm3 = 1.24): number {
  if (grams <= 0) return 0;
  const radiusCm = diameterMm / 20;
  const crossSectionCm2 = Math.PI * radiusCm * radiusCm;
  const lengthCm = grams / (densityGPerCm3 * crossSectionCm2);
  return lengthCm / 100;
}

export async function getLibraryStats(): Promise<LibraryStats> {
  const [projects, files, photos, logs] = await Promise.all([
    listProjects(),
    listProjectFiles(),
    listPhotos(),
    listPrintLogs(),
  ]);
  let successfulPrints = 0;
  let failedPrints = 0;
  let filamentUsedGrams = 0;
  let hasPla = false;
  for (const log of logs) {
    if (log.outcome === "success") successfulPrints += 1;
    if (log.outcome === "failed") failedPrints += 1;
    if (log.filamentUsedGrams && log.filamentUsedGrams > 0) {
      filamentUsedGrams += log.filamentUsedGrams;
      if (log.material.toUpperCase().includes("PLA")) hasPla = true;
    }
  }
  return {
    projectCount: projects.length,
    completedCount: projects.filter((p) => p.status === "completed").length,
    fileCount: files.length,
    modelFileCount: files.filter((f) => f.kind !== "sliced").length,
    slicedFileCount: files.filter((f) => f.kind === "sliced").length,
    photoCount: photos.length,
    totalFileBytes:
      files.reduce((sum, f) => sum + f.size, 0) + photos.reduce((sum, p) => sum + (p.size ?? 0), 0),
    successfulPrints,
    failedPrints,
    filamentUsedGrams: Math.round(filamentUsedGrams * 10) / 10,
    filamentUsedMetres: hasPla ? Math.round(estimatePlaMetres(filamentUsedGrams) * 10) / 10 : null,
  };
}
