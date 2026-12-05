import { expect, test, type Page } from "@playwright/test";

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
  });
});

test("every main route loads with an H1 and zero runtime errors", async ({ page }, testInfo) => {
  const errors = trackPageErrors(page);
  const routes = [
    { path: "/", h1: /Let’s make your first 3D print/i },
    { path: "/printer", h1: /Which Polaroid printer/i },
    { path: "/learn", h1: /Learn 3D printing step by step/i },
    { path: "/first-print", h1: /^My First Print$/i },
    { path: "/first-project", h1: /My First Project/i },
    { path: "/projects", h1: /My Projects/i },
    { path: "/downloads", h1: /Safe, verified downloads/i },
    { path: "/files", h1: /Files & Backups/i },
    { path: "/launcher", h1: /Windows Helper for My 3D Prints/i },
    { path: "/settings", h1: /^Settings$/i },
  ];

  for (const route of routes) {
    const response = await page.goto(route.path);
    expect(response?.status(), `Status for ${route.path}`).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(route.h1);
  }

  // 404 page is friendly, not broken.
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/can’t find that page/i);
  expect(errors).toEqual([]);
  void testInfo;
});

test("mobile bottom tab bar navigates and no horizontal overflow occurs", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile-specific tab bar check");
  const errors = trackPageErrors(page);
  await page.goto("/");
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();

  for (const label of ["Learn", "Projects", "First Print", "Software", "Home"]) {
    await mobileNav.getByRole("link", { name: label, exact: true }).click();
    await expect(mobileNav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow, `Horizontal overflow after tapping ${label}`).toBe(false);
  }
  expect(errors).toEqual([]);
});

test("printer wizard gates machine lessons, unlocks exact steps, and resets on model change", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Full wizard flow runs on desktop project");
  const errors = trackPageErrors(page);

  // 1. Machine lesson is gated before identification.
  await page.goto("/learn");
  await expect(page.getByTestId("lesson-card-4")).toHaveAttribute("aria-disabled", "true");
  await page.goto("/learn/loading-plastic");
  await expect(page.getByTestId("printer-gate")).toBeVisible();

  // 2. Identify PlaySmart via "Not sure" clues.
  await page.goto("/printer");
  await page.getByTestId("choose-unsure").click();
  await expect(page.getByText("Where is the screen?")).toBeVisible();
  await page.getByRole("button", { name: "Mine is a PlaySmart" }).click();
  await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
  await page.getByTestId("physical-confirm-checkbox").check();
  await page.getByTestId("confirm-printer-button").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Polaroid PlaySmart");
  await expect(page.getByText("120 × 120 × 120")).toBeVisible();

  // 3. Lesson 4 now shows PlaySmart lever instructions.
  await page.goto("/learn");
  await page.getByTestId("lesson-card-4").click();
  await expect(page.getByTestId("lesson-player")).toBeVisible();
  await expect(page.getByTestId("step-explanation")).not.toContainText("cartridge holder on the left");

  const playSmartSteps: string[] = [];
  for (let i = 0; i < 10; i++) {
    playSmartSteps.push(await page.getByTestId("step-explanation").innerText());
    const nextBtn = page.getByTestId("next-step-button");
    if (/finish lesson/i.test(await nextBtn.innerText())) break;
    await nextBtn.click();
  }
  expect(playSmartSteps.join(" ").toLowerCase()).toMatch(/lever|ptfe|filament holder/);

  // 4. Switch to ModelSmart 250S — instructions change to cartridge & red plug.
  await page.goto("/printer");
  await page.getByRole("button", { name: "Change printer" }).click();
  await page.getByTestId("choose-modelsmart-250s").click();
  await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
  await page.getByTestId("physical-confirm-checkbox").check();
  await page.getByTestId("confirm-printer-button").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Polaroid ModelSmart 250S");

  await page.goto("/learn/loading-plastic");
  const steps250s: string[] = [];
  for (let i = 0; i < 12; i++) {
    steps250s.push(await page.getByTestId("step-explanation").innerText());
    const nextBtn = page.getByTestId("next-step-button");
    if ((await nextBtn.innerText()).match(/finish lesson/i)) break;
    await nextBtn.click();
  }
  expect(steps250s.join(" ").toLowerCase()).toMatch(/cartridge|red plug/);

  // 5. Switch to "Another Polaroid" — NO VERIFIED INFORMATION, never guesses.
  await page.goto("/printer");
  await page.getByRole("button", { name: "Change printer" }).click();
  await page.getByTestId("choose-other").click();
  await page.getByLabel(/Model name/i).fill("Polaroid Nano");
  await page.getByRole("button", { name: "Save choice" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Polaroid Nano");
  await expect(page.getByText(/NO VERIFIED INFORMATION for this model/i)).toBeVisible();

  await page.goto("/learn/loading-plastic");
  await expect(page.getByTestId("printer-gate")).toContainText(/No verified instructions/i);
  expect(errors).toEqual([]);
});

test("theme toggle, text-size cycle and settings persist across reload", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Header control labels shown on desktop");
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  const textBtn = page.getByRole("button", { name: /Click to change text size/i });
  await textBtn.click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
  await textBtn.click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "xlarge");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "xlarge");

  await page.goto("/settings");
  await page.getByTestId("text-size-normal").click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "normal");
});

test("download centre shows honest Polaroid unavailability and verified free tools", async ({ page }) => {
  await page.goto("/downloads");
  // Scope to #main-content: React 19 Suspense streaming briefly stages a hidden copy
  // under <div hidden id="S:0"> before swapping it into <main>.
  const main = page.locator("#main-content");
  const smartPrep = main.getByTestId("software-card-polaroid-smartprep");
  await expect(smartPrep).toContainText(/DOWNLOAD UNAVAILABLE/i);
  await expect(smartPrep.getByRole("link", { name: /Download/i })).toHaveCount(0);

  const cura = main.getByTestId("software-card-ultimaker-cura");
  await expect(cura).toContainText("5.14.0");
  await expect(cura.getByTestId("download-ultimaker-cura")).toHaveAttribute(
    "href",
    "https://github.com/Ultimaker/Cura/releases/download/5.14.0/UltiMaker-Cura-5.14.0-win64-X64.exe",
  );

  const tinkercad = main.getByTestId("software-card-tinkercad");
  await expect(tinkercad).toContainText(/Runs in your browser/i);
  await expect(tinkercad.getByTestId("open-tinkercad")).toHaveAttribute("href", "https://www.tinkercad.com/");
});
