import { describe, expect, it } from "vitest";
import {
  addPhoto,
  addPrintLog,
  addProjectFile,
  createProject,
  deleteProject,
  estimatePlaMetres,
  getLibraryStats,
  getProject,
  listPhotos,
  listPrintLogs,
  listProjectFiles,
  listProjects,
  putProject,
  validateModelFile,
  validatePhotoFile,
  validateSlicedFile,
} from "@/lib/db";
import {
  detectBackupConflicts,
  exportFullBackup,
  exportProjectBackup,
  importBackup,
  parseBackup,
} from "@/lib/backup";
import { buildPracticeObject, exportObjectToBinaryStl } from "@/lib/geometry";

async function seedProject(name = "Phone stand") {
  const project = await createProject({ name, description: "Test stand", category: "original" });
  const stl = exportObjectToBinaryStl(buildPracticeObject("phone-stand"));
  await addProjectFile({ projectId: project.id, kind: "original", file: stl, name: "stand.stl" });
  await addPhoto({
    projectId: project.id,
    file: new Blob(["fake-png"], { type: "image/png" }),
    name: "front.png",
    caption: "Finished stand",
  });
  await addPrintLog({
    projectId: project.id,
    outcome: "success",
    material: "PLA",
    layerHeightMm: 0.2,
    nozzleTempC: 205,
    bedTempC: 60,
    infillPercent: 15,
    supports: false,
    brim: false,
    filamentUsedGrams: 24.8,
    durationMinutes: 90,
    notes: "Stuck well after cleaning glass.",
  });
  return project;
}

describe("IndexedDB project library", () => {
  it("creates, updates, lists and cascades deletion of a project with files, photos and logs", async () => {
    const project = await seedProject();
    expect((await listProjects())).toHaveLength(1);
    expect((await listProjectFiles(project.id))).toHaveLength(1);
    expect((await listPhotos(project.id))).toHaveLength(1);
    expect((await listPrintLogs(project.id))).toHaveLength(1);

    const updated = await putProject({ ...project, name: "Renamed stand", status: "completed" });
    expect(updated.name).toBe("Renamed stand");
    expect((await getProject(project.id))?.status).toBe("completed");

    const stats = await getLibraryStats();
    expect(stats.projectCount).toBe(1);
    expect(stats.completedCount).toBe(1);
    expect(stats.modelFileCount).toBe(1);
    expect(stats.photoCount).toBe(1);
    expect(stats.successfulPrints).toBe(1);
    expect(stats.filamentUsedGrams).toBe(24.8);
    expect(stats.totalFileBytes).toBeGreaterThan(1000);

    await deleteProject(project.id);
    expect(await getProject(project.id)).toBeNull();
    expect(await listProjectFiles(project.id)).toHaveLength(0);
    expect(await listPhotos(project.id)).toHaveLength(0);
    expect(await listPrintLogs(project.id)).toHaveLength(0);
  });

  it("validates file extensions and size limits", () => {
    expect(validateModelFile({ name: "model.exe", size: 100 })).toMatch(/\.stl, \.3mf or \.obj/i);
    expect(validateModelFile({ name: "ok.stl", size: 500 })).toBeNull();
    expect(validateModelFile({ name: "huge.stl", size: 101 * 1024 * 1024 })).toMatch(/100 MB/);
    expect(validatePhotoFile({ name: "x.svg", size: 100, type: "image/svg+xml" })).toMatch(/JPG, PNG/i);
    expect(validateSlicedFile({ name: "print.stl", size: 100 })).toMatch(/\.gcode/i);
    expect(validateSlicedFile({ name: "print.gcode", size: 100 })).toBeNull();
  });

  it("estimates PLA metres accurately for 1.75 mm filament (333 g ≈ 110.8 m)", () => {
    expect(estimatePlaMetres(0)).toBe(0);
    // 1.75 mm PLA is ~2.98 g/m -> 1000 g spool ≈ 335 m.
    expect(estimatePlaMetres(1000)).toBeGreaterThan(330);
    expect(estimatePlaMetres(1000)).toBeLessThan(340);
  });
});

describe(".my3dprint backup export, validation & overwrite protection", () => {
  it("round-trips a single project backup including blobs and logs", async () => {
    const project = await seedProject("Desk organiser");
    const { blob, filename } = await exportProjectBackup(project.id);
    expect(filename).toMatch(/^Desk organiser.*\.my3dprint$/);

    const parsed = parseBackup(await blob.text());
    expect(parsed.projects).toHaveLength(1);
    expect(parsed.files).toHaveLength(1);
    expect(parsed.photos).toHaveLength(1);
    expect(parsed.printLogs).toHaveLength(1);

    await deleteProject(project.id);
    expect(await listProjects()).toHaveLength(0);

    const result = await importBackup(parsed);
    expect(result.importedCount).toBe(1);
    expect((await listProjectFiles(project.id))[0].name).toBe("stand.stl");
    expect((await listPhotos(project.id))[0].caption).toBe("Finished stand");
    expect((await listPrintLogs(project.id))[0].filamentUsedGrams).toBe(24.8);
  });

  it("refuses to overwrite an existing project unless an explicit resolution is given", async () => {
    const original = await seedProject("Original local version");
    const { blob } = await exportProjectBackup(original.id);

    // Change local notes after export so we can prove whether overwrite happened.
    await putProject({ ...original, notes: "My important local notes" });
    const payload = parseBackup(await blob.text());

    const conflicts = await detectBackupConflicts(payload);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].existingName).toBe("Original local version");

    await expect(importBackup(payload)).rejects.toThrow(/already exist/i);

    // Import as copy: original untouched, new copy gets a new ID.
    const copyResult = await importBackup(payload, { resolution: "copy" });
    expect(copyResult.importedCount).toBe(1);
    const all = await listProjects();
    expect(all).toHaveLength(2);
    const keptOriginal = await getProject(original.id);
    expect(keptOriginal?.notes).toBe("My important local notes");

    // Import again as copy must not collide file IDs across projects.
    expect(await listProjectFiles()).toHaveLength(2);
    const copyProject = all.find((p) => p.id !== original.id)!;
    expect(await listProjectFiles(copyProject.id)).toHaveLength(1);
  });

  it("overwrites only when explicitly told to replace", async () => {
    const original = await seedProject("Replace me");
    const { blob } = await exportProjectBackup(original.id);
    await putProject({ ...original, notes: "Newer local edit" });
    const payload = parseBackup(await blob.text());

    const result = await importBackup(payload, { resolution: "replace" });
    expect(result.replacedCount).toBe(1);
    expect(await listProjects()).toHaveLength(1);
    expect((await getProject(original.id))?.notes).toBe("");
  });

  it("exports full library and rejects tampered or foreign JSON", async () => {
    await seedProject("One");
    await seedProject("Two");
    const { blob, projectCount } = await exportFullBackup();
    expect(projectCount).toBe(2);
    const parsed = parseBackup(await blob.text());
    expect(parsed.projects).toHaveLength(2);

    expect(() => parseBackup("not json")).toThrow();
    expect(() => parseBackup(JSON.stringify({ hello: "world" }))).toThrow();
    const tampered = { ...parsed, files: [{ ...parsed.files[0], dataBase64: "!!!not-base64!!!" }] };
    expect(() => parseBackup(JSON.stringify(tampered))).toThrow();
  });
});
