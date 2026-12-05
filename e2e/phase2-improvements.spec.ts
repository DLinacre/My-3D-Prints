import { expect, test, type Page } from "@playwright/test";

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function resetStorage(page: Page) {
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
}

async function confirmPrinter(page: Page, id: "playsmart" | "modelsmart-250s") {
  await page.goto("/printer");
  // If an expected or confirmed printer is already shown, enter the wizard first.
  const changeBtn = page.getByRole("button", { name: /Change (printer|expected model)/ });
  if (await changeBtn.isVisible().catch(() => false)) {
    await changeBtn.first().click();
  }
  await page.getByTestId(`choose-${id}`).click();
  await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
  await page.getByTestId("physical-confirm-checkbox").check();
  await page.getByTestId("confirm-printer-button").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    id === "playsmart" ? "Polaroid PlaySmart" : "Polaroid ModelSmart 250S",
  );
}

test.describe("Improvement Phase 2", () => {
  test.beforeEach(async ({ page }) => {
    await resetStorage(page);
  });

  test("expected 'not arrived yet' PlaySmart stays locked until physical label confirmation, with persistent pre-arrival checklist", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Full wizard flow runs on desktop");
    const errors = trackPageErrors(page);

    await page.goto("/printer");
    await page.getByTestId("choose-not-arrived").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Printer not arrived yet/i);
    await page.getByTestId("expect-playsmart").click();

    await expect(page.getByTestId("expected-printer-badge")).toContainText(/EXPECTED — NOT CONFIRMED YET/i);
    await expect(page.getByTestId("pre-arrival-checklist")).toBeVisible();
    await expect(page.getByTestId("pre-arrival-progress")).toHaveText("0 of 7 ready");

    // All 7 pre-arrival topics exist (box, parts, spool, SD card, PC prep, don't buy, ventilation).
    for (const id of [
      "box-contents",
      "parts-to-find",
      "spool-look",
      "sd-card-role",
      "pc-prep",
      "dont-buy-yet",
      "air-space",
    ]) {
      await expect(page.getByTestId(`pre-arrival-card-${id}`)).toBeVisible();
    }

    await page.getByTestId("pre-arrival-toggle-pc-prep").click();
    await page.getByTestId("pre-arrival-toggle-dont-buy-yet").click();
    await expect(page.getByTestId("pre-arrival-progress")).toHaveText("2 of 7 ready");

    // Persists across reload, still never sets printerId.
    await page.reload();
    await expect(page.getByTestId("pre-arrival-progress")).toHaveText("2 of 7 ready");
    const saved = await page.evaluate(() => JSON.parse(window.localStorage.getItem("my3dprints:state:v1")!));
    expect(saved.printerId).toBeNull();
    expect(saved.expectedPrinterId).toBe("playsmart");

    // Machine lessons remain locked with an expected-specific explanation.
    await page.goto("/learn/loading-plastic");
    await expect(page.getByTestId("printer-gate")).toContainText(/Locked until your PlaySmart arrives/i);
    await expect(page.getByTestId("lesson-player")).toHaveCount(0);

    await page.goto("/learn/preparing-the-print-bed");
    await expect(page.getByTestId("printer-gate")).toBeVisible();

    // First Print shows waiting state, not SD/print controls.
    await page.goto("/first-print");
    await expect(page.getByText("Your printer hasn't arrived yet")).toBeVisible();
    await expect(page.getByTestId("first-print-sd-check")).toHaveCount(0);

    // Home shows expected card + pre-arrival progress.
    await page.goto("/");
    await expect(page.getByTestId("home-pre-arrival-cta")).toBeVisible();
    await expect(page.getByText("2 of 7 pre-arrival cards ticked")).toBeVisible();

    // Arrival: must tick physical label/features checkbox before Confirm enables.
    await page.goto("/printer");
    await page.getByTestId("printer-arrived-button").click();
    await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
    await page.getByTestId("physical-confirm-checkbox").check();
    await page.getByTestId("confirm-printer-button").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Polaroid PlaySmart");

    await page.goto("/learn/loading-plastic");
    await expect(page.getByTestId("lesson-player")).toBeVisible();
    await expect(page.getByTestId("printer-gate")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("official Polaroid 3D videos load on click for verified PlaySmart only and never for 250S", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop video card flow");
    const errors = trackPageErrors(page);

    await confirmPrinter(page, "playsmart");
    await page.goto("/learn/loading-plastic");

    // Step 3 of PlaySmart loading has the official Load video.
    await page.getByTestId("next-step-button").click();
    await page.getByTestId("next-step-button").click();
    const loadCard = page.getByTestId("official-video-playsmart-load");
    await expect(loadCard).toBeVisible();
    await expect(loadCard.locator("iframe")).toHaveCount(0);
    await expect(loadCard.getByRole("link", { name: /Watch on YouTube/i })).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=oRnE9oCH4_g",
    );

    // Block actual YouTube network in test — only verify the click-to-play iframe mount.
    await page.route("**/www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>embed</body></html>" }),
    );
    await page.getByTestId("play-video-playsmart-load").click();
    await expect(loadCard.locator("iframe")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/oRnE9oCH4_g?autoplay=1&rel=0",
    );
    await page.getByRole("button", { name: /Close video player/i }).click();
    await expect(loadCard.locator("iframe")).toHaveCount(0);

    // 250S must NEVER see PlaySmart videos on loading, bed prep, printing or troubleshooting.
    await confirmPrinter(page, "modelsmart-250s");
    for (const slug of ["loading-plastic", "preparing-the-print-bed", "printing", "troubleshooting"]) {
      await page.goto(`/learn/${slug}`);
      await expect(page.getByTestId("lesson-player")).toBeVisible();
      for (let i = 0; i < 12; i++) {
        await expect(page.locator('[data-testid^="official-video-"]')).toHaveCount(0);
        const nextBtn = page.getByTestId("next-step-button");
        if (/finish lesson/i.test(await nextBtn.innerText())) break;
        await nextBtn.click();
      }
    }
    expect(errors).toEqual([]);
  });

  test("/first-print branches on SD sample check and holds Cura slicing until all 3 gates are verified", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop First Print flow");
    const errors = trackPageErrors(page);

    await confirmPrinter(page, "playsmart");
    await page.goto("/first-print");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("My First Print");
    await expect(page.getByTestId("first-print-sd-check")).toBeVisible();
    await expect(page.getByTestId("sample-print-path")).toHaveCount(0);
    await expect(page.getByTestId("no-sample-path")).toHaveCount(0);

    // Branch A: genuine sample file found -> no slicer needed.
    await page.getByTestId("sd-status-has-sample").click();
    await expect(page.getByTestId("sample-print-path")).toBeVisible();
    await expect(page.getByTestId("official-video-playsmart-print")).toBeVisible();
    await expect(page.getByTestId("no-sample-path")).toHaveCount(0);
    await page.getByTestId("toggle-sample-started").click();
    await expect(page.getByTestId("toggle-sample-started")).toHaveAttribute("aria-pressed", "true");

    // Branch B: no sample file -> 3 verification gates before slicing for printing.
    await page.getByTestId("sd-status-no-sample").click();
    await expect(page.getByTestId("no-sample-path")).toBeVisible();
    await expect(page.getByTestId("cura-slicing-paused")).toContainText("0 of 3 checks verified");
    await expect(page.getByTestId("cura-slicing-unlocked")).toHaveCount(0);

    await page.getByTestId("toggle-gate-cura-version-known").click();
    await page.getByTestId("toggle-gate-temps-verified").click();
    await expect(page.getByTestId("cura-slicing-paused")).toContainText("2 of 3 checks verified");
    await expect(page.getByTestId("cura-slicing-unlocked")).toHaveCount(0);

    await page.getByTestId("toggle-gate-gcode-verified").click();
    await expect(page.getByTestId("cura-slicing-unlocked")).toBeVisible();
    await expect(page.getByTestId("cura-slicing-paused")).toHaveCount(0);

    // Persists on reload; unticking G-code immediately pauses slicing again.
    await page.reload();
    await expect(page.getByTestId("cura-slicing-unlocked")).toBeVisible();
    await page.getByTestId("toggle-gate-gcode-verified").click();
    await expect(page.getByTestId("cura-slicing-paused")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Download Centre separates Cura 5.14.0 availability from 4.5.0 guide, and PLA lesson cites HSE & NIOSH", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop content check");
    const errors = trackPageErrors(page);

    await page.goto("/downloads#ultimaker-cura");
    const curaCard = page.locator("#main-content #ultimaker-cura");
    await expect(curaCard).toContainText("5.14.0");
    await expect(curaCard.getByText("Recommended first")).toHaveCount(0);
    const notice = curaCard.getByTestId("cura-compatibility-notice");
    await expect(notice).toContainText("Cura 4.5.0");
    await expect(notice).toContainText("NOT a verified drop-in replacement");
    await expect(notice.getByRole("link", { name: /First Print/i })).toHaveAttribute("href", "/first-print");

    await confirmPrinter(page, "playsmart");
    await page.goto("/learn/understanding-filament");
    await expect(page.locator("#main-content").getByTestId("step-explanation")).not.toContainText(/smells mild/i);

    await page.getByTestId("next-step-button").click();
    await expect(page.getByTestId("step-title")).toContainText("PLA still puts invisible particles into the air");
    await expect(page.locator("#main-content").getByTestId("step-explanation")).toContainText("does NOT mean the air is harmless");
    await expect(page.getByRole("link", { name: /HSE RR1146/i })).toHaveAttribute(
      "href",
      "https://webarchive.nationalarchives.gov.uk/ukgwa/20241206190319/https://www.hse.gov.uk/research/rrhtm/rr1146.htm",
    );
    await expect(page.getByRole("link", { name: /NIOSH 2024-103/i })).toHaveAttribute(
      "href",
      "https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf",
    );
    expect(errors).toEqual([]);
  });

  test("local-only backup reminder warns after saving a project and exports a .my3dprint file in one click", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop download check");
    const errors = trackPageErrors(page);

    await page.goto("/");
    const homeReminder = page.locator("#main-content").getByTestId("local-backup-reminder");
    await expect(homeReminder).toContainText(/this browser only/i);
    await expect(homeReminder).toHaveAttribute("data-backup-level", "nothing-yet");

    await page.goto("/projects");
    await page.getByTestId("new-project-button").click();
    await page.locator("#new-project-name").fill("Backup reminder test stand");
    await page.getByTestId("create-project-submit").click();
    // Wait until the async IndexedDB save + client navigation to /projects/[id] finish
    // before navigating anywhere else (prevents unloading mid-write).
    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Backup reminder test stand");

    await page.goto("/projects");
    const reminder = page.locator("#main-content").getByTestId("local-backup-reminder");
    await expect(reminder).toHaveAttribute("data-backup-level", "never-backed-up");
    await expect(reminder).toContainText("No project backup exported yet");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("reminder-export-backup").click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^My-3D-Prints-Backup-\d{4}-\d{2}-\d{2}\.my3dprint$/);
    await expect(reminder).toHaveAttribute("data-backup-level", "up-to-date");
    expect(errors).toEqual([]);
  });

  test("mobile First Print and expected-printer checklist have no horizontal overflow", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile-only layout check");
    const errors = trackPageErrors(page);

    await page.goto("/printer");
    await page.getByTestId("choose-not-arrived").click();
    await page.getByTestId("expect-playsmart").click();
    await expect(page.getByTestId("pre-arrival-checklist")).toBeVisible();

    const assertNoOverflow = async (label: string) => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow on ${label}`).toBe(false);
    };
    await assertNoOverflow("expected printer checklist");

    const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await mobileNav.getByRole("link", { name: "First Print", exact: true }).click();
    await expect(page).toHaveURL(/\/first-print$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("My First Print");
    await assertNoOverflow("mobile /first-print");
    expect(errors).toEqual([]);
  });
});
