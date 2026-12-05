import { expect, test } from "@playwright/test";

test.describe("Lesson player & read-aloud", () => {

  test.beforeEach(async ({ page }) => {
    // Mock browser SpeechSynthesis API deterministically so pause/resume/rate/stop are fully testable headlessly.
    await page.addInitScript(() => {
      const spoken: { text: string; rate: number; lang: string }[] = [];
      const synth = {
        speaking: false,
        paused: false,
        pending: false,
        _current: null as { onend?: () => void; onerror?: (e: { error: string }) => void } | null,
        getVoices: () => [
          { voiceURI: "mock-en-gb", name: "Mock British Voice", lang: "en-GB", default: true, localService: true },
        ],
        speak(utterance: { text: string; rate: number; lang: string; onend?: () => void; onerror?: (e: { error: string }) => void }) {
          spoken.push({ text: utterance.text, rate: utterance.rate, lang: utterance.lang });
          this._current = utterance;
          this.speaking = true;
          this.paused = false;
        },
        pause() {
          this.paused = true;
        },
        resume() {
          this.paused = false;
        },
        cancel() {
          this.speaking = false;
          this.paused = false;
          this._current = null;
        },
        addEventListener() {},
        removeEventListener() {},
      };
      class MockUtterance {
        text: string;
        rate = 1;
        pitch = 1;
        lang = "";
        voice: unknown = null;
        onend?: () => void;
        onerror?: (e: { error: string }) => void;
        constructor(text: string) {
          this.text = text;
        }
      }
      Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
      Object.defineProperty(window, "SpeechSynthesisUtterance", { value: MockUtterance, configurable: true });
      (window as unknown as { __spoken: typeof spoken }).__spoken = spoken;
    });
    await page.goto("/");
    await page.evaluate(() => window.localStorage.clear());
  });

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Runs once on desktop project");
  });

  test("walks one step at a time with Next, Back, Show me again and persists progress across reload", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/learn/what-is-a-3d-printer");
    await expect(page.getByTestId("step-counter")).toHaveText(/Step 1 of \d+/);
    const firstTitle = await page.getByTestId("step-title").innerText();
    await expect(page.getByTestId("back-step-button")).toBeDisabled();

    // Diagram replays when "Show me again" is clicked.
    const diagram = page.getByTestId("step-diagram");
    await expect(diagram).toBeVisible();
    const initialKey = await diagram.getAttribute("data-replay-key");
    await page.getByTestId("show-me-again-button").click();
    const nextKey = await diagram.getAttribute("data-replay-key");
    expect(nextKey).not.toBe(initialKey);

    await page.getByTestId("next-step-button").click();
    await expect(page.getByTestId("step-counter")).toHaveText(/Step 2 of \d+/);
    const secondTitle = await page.getByTestId("step-title").innerText();
    expect(secondTitle).not.toBe(firstTitle);

    // Reload restores step 2 from localStorage.
    await page.reload();
    await expect(page.getByTestId("step-counter")).toHaveText(/Step 2 of \d+/);
    await expect(page.getByTestId("step-title")).toHaveText(secondTitle);

    // Back returns to step 1.
    await page.getByTestId("back-step-button").click();
    await expect(page.getByTestId("step-title")).toHaveText(firstTitle);

    // Walk through to completion.
    for (let guard = 0; guard < 20; guard++) {
      const label = await page.getByTestId("next-step-button").innerText();
      await page.getByTestId("next-step-button").click();
      if (/finish lesson/i.test(label)) break;
    }
    await expect(page.getByRole("heading", { name: /Lesson complete/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Lesson 2:/i })).toBeVisible();

    await page.goto("/learn");
    await expect(page.getByTestId("lesson-card-1")).toContainText(/Completed/i);
    expect(errors).toEqual([]);
  });

  test("read aloud supports play, pause, resume, adjustable speed and stop", async ({ page }) => {
    await page.goto("/learn/what-is-a-3d-printer");
    const readBtn = page.getByTestId("read-aloud-button");
    await readBtn.click();

    await expect(page.getByTestId("pause-speech-button")).toBeVisible();
    await expect.poll(async () => page.evaluate(() => (window as unknown as { __spoken: unknown[] }).__spoken.length)).toBeGreaterThan(0);

    const spokenFirst = await page.evaluate(() => (window as unknown as { __spoken: { rate: number; text: string }[] }).__spoken[0]);
    expect(spokenFirst.text.length).toBeGreaterThan(10);
    expect(spokenFirst.rate).toBeCloseTo(0.95, 1);

    await page.getByTestId("pause-speech-button").click();
    await expect(page.getByTestId("resume-speech-button")).toBeVisible();

    // Change speed while paused — restarts at new rate.
    await page.getByTestId("speech-rate-slider").fill("0.7");
    await page.getByTestId("resume-speech-button").click();
    await expect(page.getByTestId("pause-speech-button")).toBeVisible();

    await page.getByTestId("stop-speech-button").click();
    await expect(page.getByTestId("read-aloud-button")).toBeVisible();

    const rates = await page.evaluate(() => (window as unknown as { __spoken: { rate: number }[] }).__spoken.map((s) => s.rate));
    expect(rates.some((r) => Math.abs(r - 0.7) < 0.01)).toBe(true);
  });

  test("troubleshooting topic filter jumps to relevant verified PlaySmart steps", async ({ page }) => {
    await page.goto("/printer");
    await page.getByTestId("choose-playsmart").click();
    await expect(page.getByTestId("confirm-printer-button")).toBeDisabled();
    await page.getByTestId("physical-confirm-checkbox").check();
    await page.getByTestId("confirm-printer-button").click();

    await page.goto("/learn/troubleshooting?topic=first-layer");
    await expect(page.getByTestId("lesson-player")).toBeVisible();
    const body = await page.getByTestId("lesson-player").innerText();
    expect(body.toLowerCase()).toMatch(/first layer|level|paper|clean/);
  });
});
