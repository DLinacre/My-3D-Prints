import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocalBackupReminder } from "@/components/LocalBackupReminder";
import { clearAllData, createProject, setMeta } from "@/lib/db";
import {
  learnerStore,
  PrinterProvider,
  sanitiseLearnerState,
  usePrinter,
} from "@/components/PrinterProvider";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { ToastProvider } from "@/components/Toast";
import { PrinterGate } from "@/components/PrinterGate";
import { OfficialVideoCard } from "@/components/OfficialVideoCard";
import { DIAGRAM_META } from "@/components/StepDiagram";
import { getLessonById, getLessonBySlug, getLessonSteps, LESSONS } from "@/data/lessons";
import {
  OFFICIAL_VIDEOS,
  PLAYSMART_TUTORIAL_PLAYLIST_URL,
  POLAROID_3D_CHANNEL_ID,
  videoWatchUrl,
} from "@/data/videos";
import { CURA_COMPATIBILITY } from "@/data/curaStatus";
import { EMISSIONS_SOURCES } from "@/data/safety";
import { SOFTWARE_CATALOGUE } from "@/data/software";
import { PRINTERS } from "@/data/printers";
import { getPreArrivalDiagram, PRE_ARRIVAL_ITEMS } from "@/data/preArrival";
import { allCuraGatesSatisfied, PLAYSMART_CURA_GATES } from "@/data/firstPrint";
import { getBackupReminderStatus, latestFullBackupIso } from "@/lib/backupReminder";
import type { BackupHistoryEntry } from "@/lib/db";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

function Harness({ children }: { children: React.ReactNode }) {
  return (
    <PreferencesProvider>
      <PrinterProvider>
        <ToastProvider>{children}</ToastProvider>
      </PrinterProvider>
    </PreferencesProvider>
  );
}

function StateProbe() {
  const {
    state,
    printerId,
    expectedPrinterId,
    hasVerifiedPrinter,
    hasExpectedPrinter,
    nextRecommendedLesson,
    setExpectedPrinter,
    selectPrinter,
  } = usePrinter();
  return (
    <div>
      <output data-testid="probe-summary">
        {JSON.stringify({
          printerId,
          expectedPrinterId,
          hasVerifiedPrinter,
          hasExpectedPrinter,
          nextLessonId: nextRecommendedLesson?.id ?? null,
          preArrival: state.preArrivalChecklist,
        })}
      </output>
      <button type="button" onClick={() => setExpectedPrinter("playsmart")}>
        Expect PlaySmart
      </button>
      <button type="button" onClick={() => selectPrinter("playsmart")}>
        Confirm PlaySmart
      </button>
    </div>
  );
}

describe("Phase 2 — expected printer ('not arrived yet') never unlocks machine lessons", () => {
  it("sanitises expected vs confirmed printer defensively", () => {
    const expectedOnly = sanitiseLearnerState({ expectedPrinterId: "playsmart" });
    expect(expectedOnly.printerId).toBeNull();
    expect(expectedOnly.expectedPrinterId).toBe("playsmart");

    // If both are somehow stored, the physically confirmed printer wins and expected is cleared.
    const both = sanitiseLearnerState({ printerId: "playsmart", expectedPrinterId: "modelsmart-250s" });
    expect(both.printerId).toBe("playsmart");
    expect(both.expectedPrinterId).toBeNull();

    // Unknown / non-verified strings are never accepted as expected models.
    expect(sanitiseLearnerState({ expectedPrinterId: "other-polaroid" }).expectedPrinterId).toBeNull();
    expect(sanitiseLearnerState({ expectedPrinterId: "ender-3" }).expectedPrinterId).toBeNull();
    expect(sanitiseLearnerState(null).expectedPrinterId).toBeNull();
    expect(sanitiseLearnerState("bad").printerId).toBeNull();

    // Checklist records keep booleans only; step indices must be finite non-negative integers.
    const cleaned = sanitiseLearnerState({
      preArrivalChecklist: { "pc-prep": true, evil: "yes", zero: 1 },
      lessonStepIndex: { ok: 2.9, bad: -1, nan: "x" },
      firstPrintSdStatus: "guessed",
    });
    expect(cleaned.preArrivalChecklist).toEqual({ "pc-prep": true });
    expect(cleaned.lessonStepIndex).toEqual({ ok: 2 });
    expect(cleaned.firstPrintSdStatus).toBe("unknown");
  });

  it("keeps every requiresVerifiedPrinter lesson empty when only an expected printer exists", () => {
    for (const lesson of LESSONS.filter((l) => l.requiresVerifiedPrinter)) {
      expect(getLessonSteps(lesson, null)).toHaveLength(0);
    }
    // Lesson 1, 7 and 8 remain available while waiting.
    expect(getLessonSteps(getLessonById(1)!, null).length).toBeGreaterThan(0);
    expect(getLessonSteps(getLessonById(7)!, null).length).toBeGreaterThan(0);
    expect(getLessonSteps(getLessonById(8)!, null).length).toBeGreaterThan(0);
  });

  it("stores expected printer separately from printerId and only unlocks on selectPrinter", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    learnerStore.reset();

    render(
      <Harness>
        <StateProbe />
        <PrinterGate>
          <p>Secret PlaySmart load steps</p>
        </PrinterGate>
      </Harness>,
    );

    await user.click(screen.getByRole("button", { name: "Expect PlaySmart" }));
    await waitFor(() => {
      const summary = JSON.parse(screen.getByTestId("probe-summary").textContent!);
      expect(summary).toMatchObject({
        printerId: null,
        expectedPrinterId: "playsmart",
        hasVerifiedPrinter: false,
        hasExpectedPrinter: true,
        nextLessonId: 1,
      });
    });
    const stored = JSON.parse(window.localStorage.getItem("my3dprints:state:v1")!);
    expect(stored.printerId).toBeNull();
    expect(stored.expectedPrinterId).toBe("playsmart");

    expect(screen.getByTestId("printer-gate")).toHaveTextContent(/Locked until your PlaySmart arrives/i);
    expect(screen.queryByText("Secret PlaySmart load steps")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirm PlaySmart" }));
    await waitFor(() => {
      const summary = JSON.parse(screen.getByTestId("probe-summary").textContent!);
      expect(summary).toMatchObject({
        printerId: "playsmart",
        expectedPrinterId: null,
        hasVerifiedPrinter: true,
        hasExpectedPrinter: false,
      });
    });
    expect(await screen.findByText("Secret PlaySmart load steps")).toBeInTheDocument();
  });
});

describe("Phase 2 — genuine official Polaroid 3D videos", () => {
  it("lists only verified Polaroid 3D PlaySmart videos with short captions and no transcripts", () => {
    expect(POLAROID_3D_CHANNEL_ID).toBe("UCnhz2KTwjTe-cAVzPkHJIoQ");
    expect(PLAYSMART_TUTORIAL_PLAYLIST_URL).toContain("PLJO3ItyPzGSOGEXIroffCtliDZhl0AkHj");

    const requiredIds = [
      "playsmart-load",
      "playsmart-unload",
      "playsmart-level",
      "playsmart-calibrate",
      "playsmart-print",
      "playsmart-nozzle-replace",
      "playsmart-nozzle-unblock",
    ];
    for (const id of requiredIds) {
      expect(OFFICIAL_VIDEOS[id], `Missing official video ${id}`).toBeDefined();
    }

    const ytIds = new Set<string>();
    for (const video of Object.values(OFFICIAL_VIDEOS)) {
      expect(video.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(ytIds.has(video.youtubeId)).toBe(false);
      ytIds.add(video.youtubeId);
      expect(video.appliesTo).toBe("playsmart");
      expect(video.caption.length).toBeGreaterThan(40);
      expect(video.caption.length).toBeLessThan(320);
      expect(video.caption.toLowerCase()).not.toContain("transcript");
      expect(videoWatchUrl(video.youtubeId)).toBe(`https://www.youtube.com/watch?v=${video.youtubeId}`);
    }
  });

  it("attaches videos only to steps that apply to PlaySmart, never 250S-only steps", () => {
    const attached = LESSONS.flatMap((l) => l.steps.filter((s) => s.videoId));
    expect(attached.length).toBeGreaterThanOrEqual(10);
    for (const step of attached) {
      expect(OFFICIAL_VIDEOS[step.videoId!], `Unknown videoId on ${step.id}`).toBeDefined();
      expect(step.appliesTo === "all" || step.appliesTo.includes("playsmart")).toBe(true);
      if (Array.isArray(step.appliesTo)) {
        expect(step.appliesTo).not.toEqual(["modelsmart-250s"]);
      }
    }
  });

  it("click-to-play facade loads youtube-nocookie iframe only after user taps Play", async () => {
    const user = userEvent.setup();
    const video = OFFICIAL_VIDEOS["playsmart-load"];
    const { container } = render(<OfficialVideoCard video={video} />);

    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText(video.caption)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Watch on YouTube/i })).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=oRnE9oCH4_g",
    );

    await user.click(screen.getByTestId("play-video-playsmart-load"));
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe!.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/oRnE9oCH4_g?autoplay=1&rel=0",
    );
    // Caption stays on screen without needing a transcript.
    expect(screen.getByText(video.caption)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Close video player/i }));
    expect(container.querySelector("iframe")).toBeNull();
  });
});

describe("Phase 2 — Cura compatibility & PLA emissions honesty", () => {
  it("separates Cura 5.14.0 availability from the historical Cura 4.5.0 guide and unverified G-code", () => {
    expect(CURA_COMPATIBILITY.currentVersion).toBe("5.14.0");
    expect(CURA_COMPATIBILITY.historicalGuideCuraVersion).toBe("4.5.0");
    expect(CURA_COMPATIBILITY.unverifiedFact).toContain("NOT a verified drop-in");

    const cura = SOFTWARE_CATALOGUE.find((s) => s.id === "ultimaker-cura")!;
    expect(cura.beginnerPriority).not.toBe("start-here");
    expect(cura.printerCompatibility.playsmart).toContain("4.5.0");
    expect(cura.printerCompatibility.playsmart).toContain("UNVERIFIED");
    expect(cura.installSteps.join(" ")).toContain("start/end G-code");

    expect(PRINTERS.playsmart.hasVerifiedDropInSlicer).toBe(false);
    expect(PRINTERS.playsmart.alternativeSlicerNote).toContain("4.5.0");
    expect(PRINTERS["modelsmart-250s"].hasVerifiedDropInSlicer).toBe(false);
  });

  it("never invents nozzle/bed temperatures or start G-code lines in lessons or First Print gates", () => {
    const tempStep = getLessonById(9)!.steps.find((s) => s.id === "l9-s4-play")!;
    expect(tempStep.explanation).toContain("NO VERIFIED INFORMATION");
    // No invented 3-digit temperature setpoints like 200°C / 205°C / 215°C / 60°C.
    expect(tempStep.explanation + tempStep.safety + tempStep.tip).not.toMatch(/\b[1-9]\d{2}\s*°C|\b[5-9]\d\s*°C/);
    for (const lesson of LESSONS) {
      for (const step of lesson.steps) {
        const allText = [step.explanation, step.why, step.safety, step.tip].filter(Boolean).join("\n");
        expect(allText).not.toMatch(/G28|G29|M104|M109|M140|M190/);
      }
    }
    for (const gate of PLAYSMART_CURA_GATES) {
      expect(gate.explanation).not.toMatch(/G28|G29|M104|M109|\b[1-9]\d{2}\s*°C/);
    }
  });

  it("removes 'smells mild' / 'harmless' claims and cites HSE RR1146 + NIOSH 2024-103", () => {
    for (const lesson of LESSONS) {
      const body = lesson.steps
        .map((s) => [s.title, s.explanation, s.why, s.safety, s.tip].filter(Boolean).join(" "))
        .join(" ")
        .toLowerCase();
      expect(body).not.toContain("smells mild");
      expect(body).not.toContain("harmless fumes");
    }

    const lesson3 = getLessonBySlug("understanding-filament")!;
    const emissionsStep = lesson3.steps.find((s) => s.id === "l3-s1b")!;
    expect(emissionsStep).toBeDefined();
    expect(emissionsStep.diagram).toBe("airflow-distance");
    expect(emissionsStep.explanation).toContain("does NOT mean the air is harmless");
    expect(emissionsStep.source).toContain("RR1146");
    expect(emissionsStep.source).toContain("2024-103");
    const hrefs = (emissionsStep.extraSources ?? []).map((s) => s.href);
    expect(hrefs).toContain(EMISSIONS_SOURCES.hseRR1146.href);
    expect(hrefs).toContain(EMISSIONS_SOURCES.nioshGuide.href);
    expect(EMISSIONS_SOURCES.hseRR1146.href).toMatch(/^https:\/\//);
    expect(EMISSIONS_SOURCES.nioshGuide.href).toBe(
      "https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf",
    );

    const monitorStep = getLessonById(10)!.steps.find((s) => s.id === "l10-s5")!;
    expect(monitorStep.title).toContain("distance");
    expect(monitorStep.diagram).toBe("airflow-distance");
  });
});

describe("Phase 2 — pre-arrival checklist & First Print gate diagrams", () => {
  it("covers box, parts, spool, SD card, PC prep, what not to buy, and ventilation", () => {
    expect(PRE_ARRIVAL_ITEMS.map((i) => i.id)).toEqual([
      "box-contents",
      "parts-to-find",
      "spool-look",
      "sd-card-role",
      "pc-prep",
      "dont-buy-yet",
      "air-space",
    ]);
    for (const item of PRE_ARRIVAL_ITEMS) {
      for (const pid of ["playsmart", "modelsmart-250s"] as const) {
        const kind = getPreArrivalDiagram(item, pid);
        expect(DIAGRAM_META[kind], `Missing diagram meta for ${kind}`).toBeDefined();
        expect(item.explanation[pid].length).toBeGreaterThan(60);
        expect(item.actionLabel.length).toBeGreaterThan(10);
      }
    }
    expect(PRINTERS.playsmart.boxContents.length).toBeGreaterThanOrEqual(8);
    expect(PRINTERS["modelsmart-250s"].boxContents.join(" ")).toContain("TWO adults");
  });

  it("requires all 3 PlaySmart Cura gates before slicing for printing", () => {
    expect(PLAYSMART_CURA_GATES).toHaveLength(3);
    for (const gate of PLAYSMART_CURA_GATES) {
      expect(DIAGRAM_META[gate.diagram]).toBeDefined();
    }
    expect(allCuraGatesSatisfied({})).toBe(false);
    expect(allCuraGatesSatisfied({ "cura-version-known": true, "temps-verified": true })).toBe(false);
    expect(
      allCuraGatesSatisfied({
        "cura-version-known": true,
        "gcode-verified": true,
        "temps-verified": true,
      }),
    ).toBe(true);
  });
});

describe("Phase 2 — local-only backup reminder logic", () => {
  const entry = (createdAt: string, type: BackupHistoryEntry["type"] = "export-all"): BackupHistoryEntry => ({
    id: createdAt,
    type,
    filename: "My-3D-Prints-Backup-2026-12-04.my3dprint",
    projectCount: 1,
    createdAt,
  });
  const NOW = Date.parse("2026-12-04T12:00:00.000Z");

  it("only treats full-library exports as full backups (never single-project exports)", () => {
    expect(latestFullBackupIso([entry("2026-12-04T10:00:00.000Z", "export-project")])).toBeNull();
    expect(
      latestFullBackupIso([
        entry("2026-12-01T10:00:00.000Z"),
        entry("2026-12-03T10:00:00.000Z"),
      ]),
    ).toBe("2026-12-03T10:00:00.000Z");
  });

  it("flags never-backed-up, newer edits, and >14-day-old backups without claiming cloud sync", () => {
    const none = getBackupReminderStatus({
      projectCount: 0,
      latestProjectActivityIso: null,
      history: [],
      hasLearnerProgress: false,
      nowMs: NOW,
    });
    expect(none.level).toBe("nothing-yet");
    expect(none.needsAttention).toBe(false);
    expect(none.detail).toContain("Nothing syncs");

    // Lesson ticks alone must NOT claim a .my3dprint file backs up lesson progress.
    const ticksOnly = getBackupReminderStatus({
      projectCount: 0,
      latestProjectActivityIso: null,
      history: [],
      hasLearnerProgress: true,
      nowMs: NOW,
    });
    expect(ticksOnly.needsAttention).toBe(false);
    expect(ticksOnly.detail).toContain("projects, files, photos and print logs");

    const never = getBackupReminderStatus({
      projectCount: 2,
      latestProjectActivityIso: "2026-12-04T11:00:00.000Z",
      history: [],
      hasLearnerProgress: true,
      nowMs: NOW,
    });
    expect(never.level).toBe("never-backed-up");
    expect(never.needsAttention).toBe(true);

    const stale = getBackupReminderStatus({
      projectCount: 1,
      latestProjectActivityIso: "2026-12-04T11:30:00.000Z",
      history: [entry("2026-12-04T10:00:00.000Z")],
      hasLearnerProgress: true,
      nowMs: NOW,
    });
    expect(stale.level).toBe("changes-since-backup");
    expect(stale.needsAttention).toBe(true);

    const overdue = getBackupReminderStatus({
      projectCount: 1,
      latestProjectActivityIso: "2026-11-10T10:00:00.000Z",
      history: [entry("2026-11-15T10:00:00.000Z")],
      hasLearnerProgress: true,
      nowMs: NOW,
    });
    expect(overdue.level).toBe("overdue");
    expect(overdue.needsAttention).toBe(true);

    const ok = getBackupReminderStatus({
      projectCount: 1,
      latestProjectActivityIso: "2026-12-04T09:00:00.000Z",
      history: [entry("2026-12-04T10:00:00.000Z")],
      hasLearnerProgress: true,
      nowMs: NOW,
    });
    expect(ok.level).toBe("up-to-date");
    expect(ok.needsAttention).toBe(false);
    expect(ok.detail).toContain("nothing syncs");
  });

  it("LocalBackupReminder refreshes LIVE on IndexedDB changes without remounting", async () => {
    render(
      <Harness>
        <LocalBackupReminder />
      </Harness>,
    );
    const reminder = screen.getByTestId("local-backup-reminder");
    await waitFor(() => expect(reminder).toHaveAttribute("data-backup-level", "nothing-yet"));

    // Creating a project on the same page (e.g. via /projects modal) updates immediately.
    await act(async () => {
      await createProject({ name: "Live reminder project" });
    });
    await waitFor(() => expect(reminder).toHaveAttribute("data-backup-level", "never-backed-up"));
    expect(reminder).toHaveTextContent("No project backup exported yet");

    // Recording a full-backup history entry flips it to up-to-date without remounting.
    await act(async () => {
      await setMeta("backup-history", [
        {
          id: "test-export",
          type: "export-all",
          filename: "My-3D-Prints-Backup-2026-12-05.my3dprint",
          projectCount: 1,
          createdAt: new Date().toISOString(),
        },
      ]);
    });
    await waitFor(() => expect(reminder).toHaveAttribute("data-backup-level", "up-to-date"));

    // Wiping all data resets it live as well.
    await act(async () => {
      await clearAllData();
    });
    await waitFor(() => expect(reminder).toHaveAttribute("data-backup-level", "nothing-yet"));
  });
});
