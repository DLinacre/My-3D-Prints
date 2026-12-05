import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const outDir = join(process.cwd(), "docs", "screenshots");
await mkdir(outDir, { recursive: true });

let launchOptions = { args: ["--enable-webgl", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
const sparticuzEntry = "/tmp/chromium-pkg/node_modules/@sparticuz/chromium/build/index.js";
if (process.env.CHROMIUM_EXECUTABLE_PATH) {
  launchOptions = { ...launchOptions, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: [...launchOptions.args, "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"] };
} else if (existsSync(sparticuzEntry)) {
  const mod = await import(pathToFileURL(sparticuzEntry).href);
  if (!existsSync("/tmp/al2023/lib")) {
    await mod.inflate("/tmp/chromium-pkg/node_modules/@sparticuz/chromium/bin/al2023.tar.br");
  }
  mod.setupLambdaEnvironment("/tmp/al2023/lib");
  const executablePath = await mod.default.executablePath();
  launchOptions = { ...launchOptions, executablePath, args: [...launchOptions.args, "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"] };
}

const browser = await chromium.launch(launchOptions);
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();

const dismissToasts = async () => {
  const dismissButtons = page.locator('button[aria-label="Dismiss message"]:visible');
  const count = await dismissButtons.count();
  for (let i = 0; i < count; i++) {
    await dismissButtons.first().click().catch(() => {});
  }
};

const shot = async (name, fullPage = false) => {
  await dismissToasts();
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(outDir, name), fullPage });
  console.log("Saved", name);
};

// 1. Home (fresh)
await page.goto(baseURL + "/");
await page.evaluate(() => window.localStorage.clear());
await page.reload();
await page.waitForSelector("h1");
await shot("01-home-fresh.png");

// 2. Printer wizard
await page.goto(baseURL + "/printer");
await shot("02-printer-wizard.png", true);

// Identify PlaySmart
await page.getByTestId("choose-playsmart").click();
await page.getByTestId("physical-confirm-checkbox").check();
await page.getByTestId("confirm-printer-button").click();
await page.waitForSelector("text=Polaroid PlaySmart");

// Home with PlaySmart
await page.goto(baseURL + "/");
await shot("03-home-identified.png", true);

// 3. Lesson 4 step 2 (levers + PTFE)
await page.goto(baseURL + "/learn/loading-plastic");
await page.waitForSelector('[data-testid="step-title"]');
await page.getByTestId("next-step-button").click();
await page.waitForTimeout(300);
await shot("04-lesson-step.png");

// 4. First project studio
await page.goto(baseURL + "/first-project");
await page.waitForSelector('[data-testid="three-canvas"]');
await page.waitForTimeout(1500);
await shot("05-first-project.png", true);

// Save practice project -> project workspace
await page.getByTestId("save-practice-project").click();
await page.waitForURL(/\/projects\/[^/]+$/);
await page.waitForSelector('[data-testid="model-width"]');
await page.waitForFunction(() => document.querySelector('[data-testid="model-width"]')?.textContent?.includes("56"));
await page.waitForTimeout(1000);
await shot("06-project-3d-preview.png", true);

// Log a print for realistic project data
await page.getByRole("tab", { name: /Print Log/ }).click();
await page.getByTestId("add-print-log-button").click();
await page.getByLabel("Filament used (grams)").fill("18.5");
await page.getByLabel(/How long did it take/i).fill("55");
await page.getByLabel(/Notes \(optional\)/i).fill("Clean glass bed first — first layer stuck evenly.");
await page.getByTestId("save-print-log-submit").click();
await page.waitForSelector("text=18.5 g");

// 5. Course overview
await page.goto(baseURL + "/learn");
await shot("07-course-overview.png", true);

// 6. Downloads centre
await page.goto(baseURL + "/downloads");
await shot("08-downloads.png", true);

// 7. Files & Backups + export + conflict dialog
await page.goto(baseURL + "/files");
await page.waitForSelector('[data-testid="folder-original"]');
await shot("09-files-backups.png", true);

const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.getByTestId("export-all-backup-button").click(),
]);
const backupPath = await download.path();
await page.getByLabel("Choose a .my3dprint backup file").setInputFiles(backupPath);
await page.waitForSelector('[role="dialog"]');
await shot("10-backup-conflict-warning.png");
await page.getByRole("button", { name: /Cancel — keep everything/i }).click();

// 8. Light mode lesson
await page.goto(baseURL + "/learn/preparing-the-print-bed");
await page.getByRole("button", { name: "Switch to light mode" }).click();
await page.getByTestId("next-step-button").click();
await shot("11-lesson-light-mode.png");

// 9. Mobile dark + mobile light
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mpage = await mobile.newPage();
await mpage.goto(baseURL + "/");
await mpage.evaluate(() => {
  window.localStorage.setItem(
    "my3dprints:state:v1",
    JSON.stringify({ printerId: "playsmart", completedLessons: [1, 2, 3], lessonStepIndex: {}, setupChecklist: {}, firstPrintMilestones: { setup: true }, customModelName: "", serialNote: "" }),
  );
});
await mpage.goto(baseURL + "/learn/loading-plastic");
await mpage.waitForSelector('[data-testid="step-title"]');
await mpage.getByTestId("next-step-button").click();
await mpage.waitForTimeout(500);
await mpage.screenshot({ path: join(outDir, "12-mobile-lesson.png") });
console.log("Saved 12-mobile-lesson.png");

await mpage.getByRole("button", { name: "Switch to light mode" }).click();
await mpage.goto(baseURL + "/");
await mpage.waitForTimeout(500);
await mpage.screenshot({ path: join(outDir, "13-mobile-home-light.png") });
console.log("Saved 13-mobile-home-light.png");

// 10. Phase 2 screens (isolated contexts so earlier project/backup state never leaks)
const freshPage = async (viewport = { width: 1440, height: 900 }) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(baseURL + "/");
  await p.evaluate(() => window.localStorage.clear());
  await p.reload();
  return { ctx, p };
};

const confirmPlaySmartOn = async (p) => {
  await p.goto(baseURL + "/printer");
  await p.getByTestId("choose-playsmart").click();
  await p.getByTestId("physical-confirm-checkbox").check();
  await p.getByTestId("confirm-printer-button").click();
  await p.waitForSelector("h1");
};

{
  const { ctx, p } = await freshPage();
  await p.goto(baseURL + "/printer");
  await p.getByTestId("choose-not-arrived").click();
  await p.getByTestId("expect-playsmart").click();
  await p.getByTestId("pre-arrival-toggle-pc-prep").click();
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "17-pre-arrival-checklist.png"), fullPage: true });
  console.log("Saved 17-pre-arrival-checklist.png");
  await ctx.close();
}

{
  const { ctx, p } = await freshPage();
  await confirmPlaySmartOn(p);
  await p.goto(baseURL + "/first-print");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "18-first-print-sd-check.png") });
  console.log("Saved 18-first-print-sd-check.png");

  await p.getByTestId("sd-status-no-sample").click();
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "19-first-print-cura-gates-paused.png"), fullPage: true });
  console.log("Saved 19-first-print-cura-gates-paused.png");

  for (const id of ["cura-version-known", "gcode-verified", "temps-verified"]) {
    await p.getByTestId(`toggle-gate-${id}`).click();
  }
  await p.getByTestId("cura-slicing-unlocked").scrollIntoViewIfNeeded();
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "20-first-print-cura-unlocked.png") });
  console.log("Saved 20-first-print-cura-unlocked.png");

  await p.goto(baseURL + "/learn/understanding-filament");
  await p.getByTestId("next-step-button").click();
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "22-pla-emissions-hse-niosh.png") });
  console.log("Saved 22-pla-emissions-hse-niosh.png");
  await ctx.close();
}

{
  const { ctx, p } = await freshPage();
  await p.goto(baseURL + "/downloads#ultimaker-cura");
  await p.locator("#ultimaker-cura").scrollIntoViewIfNeeded();
  await p.waitForTimeout(450);
  await p.screenshot({ path: join(outDir, "21-downloads-cura-compatibility.png") });
  console.log("Saved 21-downloads-cura-compatibility.png");
  await ctx.close();
}

{
  const { ctx, p } = await freshPage();
  await confirmPlaySmartOn(p);
  await p.goto(baseURL + "/projects");
  await p.getByTestId("new-project-button").click();
  await p.locator("#new-project-name").fill("Phone stand v1");
  await p.getByTestId("create-project-submit").click();
  await p.waitForURL(/\/projects\/[^/]+$/);
  await p.goto(baseURL + "/");
  await p.getByTestId("local-backup-reminder").scrollIntoViewIfNeeded();
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "23-home-backup-reminder.png") });
  console.log("Saved 23-home-backup-reminder.png");
  await ctx.close();
}

{
  const { ctx, p } = await freshPage({ width: 390, height: 844 });
  await p.goto(baseURL + "/printer");
  await p.getByTestId("choose-not-arrived").click();
  await p.getByTestId("expect-playsmart").click();
  await p.goto(baseURL + "/first-print");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(outDir, "24-mobile-first-print-expected.png") });
  console.log("Saved 24-mobile-first-print-expected.png");
  await ctx.close();
}

await browser.close();
