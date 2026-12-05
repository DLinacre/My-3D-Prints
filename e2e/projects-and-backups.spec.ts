import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("Project library, 3D preview & backups", () => {

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Runs once on desktop project");
    await page.goto("/");
    await page.evaluate(async () => {
      window.localStorage.clear();
      await new Promise<void>((resolve) => {
        const req = window.indexedDB.deleteDatabase("my-3d-prints");
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
        req.onblocked = () => resolve();
      });
    });
    await page.reload();
  });

  test("practice designer downloads STLs, saves project, renders WebGL 3D preview, logs prints and keeps notes", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // Identify PlaySmart so bed-fit check runs on the 3D viewer.
    await page.goto("/printer");
    await page.getByTestId("choose-playsmart").click();
    await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
    await page.getByTestId("physical-confirm-checkbox").check();
    await page.getByTestId("confirm-printer-button").click();

    await page.goto("/first-project");
    await expect(page.locator("#main-content").getByText("NON-FUNCTIONAL decorative learning model only")).toBeVisible();
    await expect(page.getByTestId("three-canvas").first()).toBeVisible();
    await expect(page.getByTestId("model-width").first()).toContainText("mm", { timeout: 15_000 });

    // Download Cup STL -> real binary STL file.
    const [cupDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("download-cup-stl").click(),
    ]);
    expect(cupDownload.suggestedFilename()).toBe("decorative-learning-cup-56mm.stl");
    const cupPath = await cupDownload.path();
    const cupBuf = await readFile(cupPath!);
    expect((cupBuf.byteLength - 84) % 50).toBe(0);
    expect(cupBuf.readUInt32LE(80)).toBeGreaterThan(100); // triangle count

    // Save both parts into My Projects.
    await page.getByTestId("save-practice-project").click();
    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Decorative learning pot");

    // 3D preview loads the saved STL from IndexedDB with real dimensions and bed-fit check.
    await expect(page.getByTestId("model-width")).toContainText("56", { timeout: 15_000 });
    await expect(page.getByTestId("model-height")).toContainText("8", { timeout: 15_000 });
    // Switch to the cup STL in the file list and verify 18 mm height loads from IndexedDB.
    await page.getByRole("button", { name: /^decorative-learning-cup-56mm\.stl/i }).click();
    await expect(page.getByTestId("model-height")).toContainText("18", { timeout: 15_000 });
    await expect(page.getByTestId("bed-fit-result")).toContainText(/fits/i);

    // Log a successful print.
    await page.getByRole("tab", { name: /Print Log/ }).click();
    await page.getByTestId("add-print-log-button").click();
    await page.getByLabel("Filament used (grams)").fill("25");
    await page.getByLabel(/How long did it take/i).fill("90");
    await page.getByLabel(/Notes \(optional\)/i).fill("Stuck nicely on clean glass.");
    await page.getByTestId("save-print-log-submit").click();
    await expect(page.getByTestId("total-filament")).toContainText("25 g");

    // Save notes and verify persistence across reload.
    await page.getByRole("tab", { name: "Notes" }).click();
    await page.getByLabel("Your notes").fill("Remember to print lid separately next time.");
    await page.getByTestId("save-notes-button").click();
    await expect(page.getByText("Notes saved.")).toBeVisible();
    await page.reload();
    await page.getByRole("tab", { name: "Notes" }).click();
    await expect(page.getByLabel("Your notes")).toHaveValue("Remember to print lid separately next time.");

    expect(errors).toEqual([]);
  });

  test("creates project from imported STL, uploads sliced G-code and rejects wrong file types", async ({ page }) => {
    // First grab a real STL from our generator to import back in.
    await page.goto("/first-project");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("download-lid-stl").click(),
    ]);
    const stlPath = await download.path();
    const stlBuffer = await readFile(stlPath!);

    await page.goto("/projects");
    await page.getByTestId("new-project-button").click();
    await page.getByLabel(/Project name/i).fill("My imported lid test");
    await page.getByText("Imported models", { exact: true }).click();
    await page.getByLabel("Choose STL, 3MF or OBJ files").setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "model/stl",
      buffer: stlBuffer,
    });
    await expect(page.getByText("decorative-learning-lid-56mm.stl")).toBeVisible();
    await page.getByTestId("create-project-submit").click();

    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    await expect(page.getByTestId("model-height")).toContainText("8", { timeout: 15_000 });

    // Upload a G-code file and check safe header summary.
    await page.getByLabel("Upload sliced print file").setInputFiles({
      name: "lid-test.gcode",
      mimeType: "text/plain",
      buffer: Buffer.from(";FLAVOR:Marlin\n;TIME:3600\n;Filament used: 1.20m\n;Generated with Cura_SteamEngine 5.14.0\nM104 S200\nM140 S60\nG28\n"),
    });
    await expect(page.getByText("Sliced print file summary")).toBeVisible();
    await expect(page.getByText("1 hr", { exact: false }).first()).toBeVisible();
    await expect(page.getByText(/Cura_SteamEngine 5.14.0/)).toBeVisible();
  });

  test("full backup export + re-import warns on conflict and never overwrites silently", async ({ page }) => {
    // Create one project with distinctive notes.
    await page.goto("/projects");
    await page.getByTestId("new-project-button").click();
    await page.getByLabel(/Project name/i).fill("Backup Safety Test");
    await page.getByTestId("create-project-submit").click();
    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    await page.getByRole("tab", { name: "Notes" }).click();
    await page.getByLabel("Your notes").fill("ORIGINAL_LOCAL_NOTES_DO_NOT_LOSE");
    await page.getByTestId("save-notes-button").click();
    await expect(page.getByText("Notes saved.")).toBeVisible();

    // Export everything on Files & Backups.
    await page.goto("/files");
    await expect(page.getByTestId("folder-original")).toBeVisible();
    const [backupDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("export-all-backup-button").click(),
    ]);
    const backupPath = await backupDownload.path();
    expect(backupDownload.suggestedFilename()).toMatch(/\.my3dprint$/);
    const parsed = JSON.parse(await readFile(backupPath!, "utf8")) as { app: string; projects: { name: string }[] };
    expect(parsed.app).toBe("my-3d-prints");
    expect(parsed.projects).toHaveLength(1);

    // Change notes locally after backup so we can prove re-import as copy didn't overwrite.
    await page.goto("/projects");
    await page.getByText("Backup Safety Test").click();
    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    const originalUrl = page.url();
    await page.getByRole("tab", { name: "Notes" }).click();
    await page.getByLabel("Your notes").fill("EDITED_AFTER_BACKUP");
    await page.getByTestId("save-notes-button").click();
    await expect(page.getByText("Notes saved.")).toBeVisible();

    // Re-import the same backup -> conflict warning modal MUST appear first.
    await page.goto("/files");
    await page.getByLabel("Choose a .my3dprint backup file").setInputFiles(backupPath!);
    await expect(page.getByRole("dialog")).toContainText(/matching project already exists/i);

    // Replace stays disabled until explicitly acknowledged.
    await expect(page.getByTestId("replace-existing-button")).toBeDisabled();

    // Choose safe copy import.
    await page.getByTestId("import-as-copy-button").click();
    await expect(page.getByRole("dialog")).not.toBeVisible();

    await page.goto("/projects");
    await expect(page.getByRole("heading", { name: /^Backup Safety Test/ })).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "Backup Safety Test (imported copy)", exact: true })).toBeVisible();

    // Original URL still holds the edited local notes.
    await page.goto(originalUrl);
    await page.getByRole("tab", { name: "Notes" }).click();
    await expect(page.getByLabel("Your notes")).toHaveValue("EDITED_AFTER_BACKUP");
  });
});
