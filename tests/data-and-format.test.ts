import { describe, expect, it } from "vitest";
import { clamp, formatBytes, formatDate, formatMinutes, slugifyFilename } from "@/lib/format";
import { fitsBuildVolume, getPrinter, isVerifiedPrinter, PRINTERS } from "@/data/printers";
import { getLessonById, getLessonSteps, LESSONS, TROUBLESHOOTING_TOPICS } from "@/data/lessons";
import { DIAGRAM_META } from "@/components/StepDiagram";
import { SOFTWARE_CATALOGUE } from "@/data/software";
import { GUIDED_EXERCISES, GRINDER_SAFETY_REASONS } from "@/data/firstProject";

describe("plain-language formatters", () => {
  it("shows NO DATA AVAILABLE instead of NaN or undefined", () => {
    expect(formatBytes(null)).toBe("NO DATA AVAILABLE");
    expect(formatMinutes(undefined)).toBe("NO DATA AVAILABLE");
    expect(formatDate(null)).toBe("NO DATA AVAILABLE");
  });

  it("formats bytes, minutes and valid ISO dates", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatMinutes(90)).toBe("1 hr 30 min");
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatDate("2026-12-04T12:00:00.000Z")).not.toBe("NO DATA AVAILABLE");
  });

  it("creates safe Windows filenames and clamps numbers", () => {
    expect(slugifyFilename("My First: Herb/Grinder?!")).toBe("my-first-herb-grinder");
    expect(slugifyFilename("   ")).toBe("my-project");
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
  });
});

describe("verified printer profiles & build-volume fit", () => {
  it("never treats other or unsure printers as verified", () => {
    expect(isVerifiedPrinter("playsmart")).toBe(true);
    expect(isVerifiedPrinter("modelsmart-250s")).toBe(true);
    expect(isVerifiedPrinter("other-polaroid")).toBe(false);
    expect(isVerifiedPrinter("unsure")).toBe(false);
    expect(isVerifiedPrinter(null)).toBe(false);
  });

  it("returns NO VERIFIED INFORMATION specs for unknown models", () => {
    const other = getPrinter("other-polaroid");
    expect(other.verified).toBe(false);
    expect(other.specs.buildVolumeMm).toBeNull();
    expect(other.supportedMaterials).toHaveLength(0);
    expect(other.unsupportedMaterialNote).toContain("NO VERIFIED INFORMATION");
  });

  it("does not copy ModelSmart 250S speed specs onto PlaySmart", () => {
    expect(PRINTERS.playsmart.specs.speedMmS).toBeNull();
    expect(PRINTERS["modelsmart-250s"].specs.speedMmS).toEqual({ min: 20, max: 100, default: 50 });
  });

  it("checks PlaySmart 120 mm cube and 110 mm brim limit accurately", () => {
    expect(fitsBuildVolume("playsmart", { x: 100, y: 100, z: 100 })!.fits).toBe(true);
    expect(fitsBuildVolume("playsmart", { x: 118, y: 100, z: 100 })).toMatchObject({
      fits: true,
      withBrimFits: false,
    });
    expect(fitsBuildVolume("playsmart", { x: 121, y: 100, z: 100 })!.fits).toBe(false);
  });

  it("checks ModelSmart 250S 250 × 150 × 150 mm volume", () => {
    expect(fitsBuildVolume("modelsmart-250s", { x: 250, y: 150, z: 150 })!.fits).toBe(true);
    expect(fitsBuildVolume("modelsmart-250s", { x: 251, y: 150, z: 150 })!.fits).toBe(false);
    expect(fitsBuildVolume("other-polaroid", { x: 10, y: 10, z: 10 })).toBeNull();
  });
});

describe("12-lesson course integrity", () => {
  it("contains all 12 required lessons in order", () => {
    expect(LESSONS).toHaveLength(12);
    expect(LESSONS.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const slugs = new Set(LESSONS.map((l) => l.slug));
    expect(slugs.size).toBe(12);
  });

  it("has an illustration caption and legend for every diagram used in lessons & exercises", () => {
    const usedKinds = new Set<string>();
    for (const lesson of LESSONS) {
      for (const step of lesson.steps) usedKinds.add(step.diagram);
    }
    for (const exercise of GUIDED_EXERCISES) {
      for (const step of exercise.steps) usedKinds.add(step.diagram);
    }
    expect(usedKinds.size).toBeGreaterThan(25);
    for (const kind of Object.keys(DIAGRAM_META)) {
      const meta = DIAGRAM_META[kind as keyof typeof DIAGRAM_META];
      expect(meta, `Missing diagram meta for ${kind}`).toBeDefined();
      expect(meta.caption.length).toBeGreaterThan(10);
      expect(meta.legend.length).toBeGreaterThan(0);
    }
    for (const kind of usedKinds) {
      expect(DIAGRAM_META[kind as keyof typeof DIAGRAM_META], `Step references unknown diagram ${kind}`).toBeDefined();
    }
  });

  it("only returns machine-matching steps for verified printers and never leaks across models", () => {
    for (const lesson of LESSONS) {
      const psSteps = getLessonSteps(lesson, "playsmart");
      const msSteps = getLessonSteps(lesson, "modelsmart-250s");
      for (const s of psSteps) {
        expect(s.appliesTo === "all" || (Array.isArray(s.appliesTo) && s.appliesTo.includes("playsmart"))).toBe(true);
      }
      for (const s of msSteps) {
        expect(s.appliesTo === "all" || (Array.isArray(s.appliesTo) && s.appliesTo.includes("modelsmart-250s"))).toBe(true);
      }
      if (lesson.requiresVerifiedPrinter) {
        expect(getLessonSteps(lesson, "other-polaroid")).toHaveLength(0);
        expect(getLessonSteps(lesson, "unsure")).toHaveLength(0);
        expect(getLessonSteps(lesson, null)).toHaveLength(0);
      } else {
        expect(getLessonSteps(lesson, null).length).toBeGreaterThan(0);
      }
    }
  });

  it("has valid troubleshooting topic step references", () => {
    const lesson12 = getLessonById(12)!;
    for (const printerId of ["playsmart", "modelsmart-250s"] as const) {
      const steps = getLessonSteps(lesson12, printerId);
      const ids = new Set(steps.map((s) => s.id));
      for (const topic of TROUBLESHOOTING_TOPICS) {
        if (topic.id === "bed-heat" && printerId === "modelsmart-250s") continue;
        expect(topic.stepIds.some((id) => ids.has(id))).toBe(true);
      }
    }
  });

  it("explains why on every step that changes a slicer or printer setting", () => {
    const prepSteps = getLessonSteps(getLessonById(9)!, "playsmart");
    expect(prepSteps.length).toBeGreaterThan(0);
    for (const step of prepSteps) {
      expect(step.why, `Step ${step.id} must explain why`).toBeTruthy();
    }
  });
});

describe("software catalogue & first-project safety", () => {
  it("has required verified metadata for every software entry", () => {
    expect(SOFTWARE_CATALOGUE.length).toBeGreaterThanOrEqual(7);
    const softwareIds = SOFTWARE_CATALOGUE.map((s) => s.id);
    expect(new Set(softwareIds).size).toBe(softwareIds.length);
    for (const item of SOFTWARE_CATALOGUE) {
      expect(item.publisher.length).toBeGreaterThan(3);
      expect(item.officialPageUrl).toMatch(/^https?:\/\//);
      expect(item.supportedWindows.length).toBeGreaterThan(3);
      expect(item.lastChecked).toBe("2026-12-04");
      expect(item.installSteps.length).toBeGreaterThan(0);
      if (item.availability === "publisher-unavailable") {
        expect(item.directWindowsX64Url).toBeNull();
      }
      if (item.directWindowsX64Url) {
        expect(item.directWindowsX64Url).toMatch(/^https:\/\//);
      }
    }
  });

  it("keeps the grinder exercise strictly non-functional with safety explanations", () => {
    expect(GRINDER_SAFETY_REASONS.length).toBeGreaterThanOrEqual(4);
    const grinder = GUIDED_EXERCISES.find((e) => e.id === "decorative-grinder")!;
    expect(grinder.steps.length).toBeGreaterThanOrEqual(6);
    expect(grinder.whySafeAndUseful).toContain("NO teeth");
    expect(GUIDED_EXERCISES.map((e) => e.id)).toEqual([
      "decorative-grinder",
      "phone-stand",
      "cable-organiser",
    ]);
  });
});
