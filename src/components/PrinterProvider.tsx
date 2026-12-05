"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import {
  getPrinter,
  isVerifiedPrinter,
  PRINTERS,
  type PrinterId,
  type PrinterProfile,
  type VerifiedPrinterId,
} from "@/data/printers";
import { LESSONS } from "@/data/lessons";
import { createLocalStorageStore } from "@/lib/localStore";

const STATE_KEY = "my3dprints:state:v1";

export type SdSampleStatus = "unknown" | "has-sample" | "no-sample";

export interface LearnerState {
  /** Physically confirmed printer (label + visual features checked in person). */
  printerId: PrinterId | null;
  /**
   * "Not arrived yet" expectation. NEVER unlocks machine lessons:
   * `hasVerifiedPrinter` only ever inspects `printerId`.
   */
  expectedPrinterId: VerifiedPrinterId | null;
  customModelName: string;
  serialNote: string;
  completedLessons: number[];
  lessonStepIndex: Record<string, number>;
  setupChecklist: Record<string, boolean>;
  firstPrintMilestones: Record<string, boolean>;
  preArrivalChecklist: Record<string, boolean>;
  firstPrintChecklist: Record<string, boolean>;
  firstPrintSdStatus: SdSampleStatus;
}

const DEFAULT_STATE: LearnerState = {
  printerId: null,
  expectedPrinterId: null,
  customModelName: "",
  serialNote: "",
  completedLessons: [],
  lessonStepIndex: {},
  setupChecklist: {},
  firstPrintMilestones: {},
  preArrivalChecklist: {},
  firstPrintChecklist: {},
  firstPrintSdStatus: "unknown",
};

function parseBoolRecord(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "boolean") out[key] = value;
  }
  return out;
}

function parseStepIndexRecord(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      out[key] = Math.floor(value);
    }
  }
  return out;
}

export function sanitiseLearnerState(raw: unknown): LearnerState {
  const parsed = (raw && typeof raw === "object" ? raw : {}) as Partial<LearnerState>;
  const validPrinter =
    parsed.printerId && typeof parsed.printerId === "string" && parsed.printerId in PRINTERS
      ? (parsed.printerId as PrinterId)
      : null;
  // Defensive: if a confirmed printer exists, never also treat an expected printer as active.
  const validExpected =
    validPrinter === null && isVerifiedPrinter(parsed.expectedPrinterId) ? parsed.expectedPrinterId : null;
  return {
    printerId: validPrinter,
    expectedPrinterId: validExpected,
    customModelName: typeof parsed.customModelName === "string" ? parsed.customModelName.slice(0, 80) : "",
    serialNote: typeof parsed.serialNote === "string" ? parsed.serialNote.slice(0, 80) : "",
    completedLessons: Array.isArray(parsed.completedLessons)
      ? parsed.completedLessons.filter((n): n is number => typeof n === "number" && Number.isInteger(n))
      : [],
    lessonStepIndex: parseStepIndexRecord(parsed.lessonStepIndex),
    setupChecklist: parseBoolRecord(parsed.setupChecklist),
    firstPrintMilestones: parseBoolRecord(parsed.firstPrintMilestones),
    preArrivalChecklist: parseBoolRecord(parsed.preArrivalChecklist),
    firstPrintChecklist: parseBoolRecord(parsed.firstPrintChecklist),
    firstPrintSdStatus:
      parsed.firstPrintSdStatus === "has-sample" || parsed.firstPrintSdStatus === "no-sample"
        ? parsed.firstPrintSdStatus
        : "unknown",
  };
}

export const learnerStore = createLocalStorageStore<LearnerState>(STATE_KEY, DEFAULT_STATE, sanitiseLearnerState);

function stripMachineProgress(prev: LearnerState): Pick<LearnerState, "lessonStepIndex" | "completedLessons"> {
  return {
    // Keep general lesson completion, but clear machine-specific step positions when switching machines.
    lessonStepIndex: {},
    completedLessons: prev.completedLessons.filter((lessonId) => {
      const lesson = LESSONS.find((l) => l.id === lessonId);
      return lesson ? !lesson.requiresVerifiedPrinter : false;
    }),
  };
}

interface PrinterContextValue {
  state: LearnerState;
  hydrated: boolean;
  printer: PrinterProfile;
  printerId: PrinterId | null;
  expectedPrinterId: VerifiedPrinterId | null;
  hasVerifiedPrinter: boolean;
  hasExpectedPrinter: boolean;
  selectPrinter: (id: PrinterId, customModelName?: string) => void;
  setExpectedPrinter: (id: VerifiedPrinterId | null) => void;
  clearPrinter: () => void;
  setSerialNote: (note: string) => void;
  setLessonStepIndex: (lessonSlug: string, index: number) => void;
  markLessonComplete: (lessonId: number) => void;
  resetLesson: (lessonId: number, slug: string) => void;
  toggleChecklist: (key: string) => void;
  toggleMilestone: (key: string) => void;
  togglePreArrivalItem: (key: string) => void;
  toggleFirstPrintCheck: (key: string) => void;
  setFirstPrintSdStatus: (status: SdSampleStatus) => void;
  resetAllProgress: () => void;
  nextRecommendedLesson: { id: number; slug: string; title: string; stepIndex: number } | null;
  completedCount: number;
}

const PrinterContext = createContext<PrinterContextValue | null>(null);

export function PrinterProvider({ children }: { children: ReactNode }) {
  const { value: state, hydrated } = learnerStore.useStore();

  const selectPrinter = useCallback((id: PrinterId, customModelName = "") => {
    learnerStore.update((prev) => {
      const changed = prev.printerId !== id || prev.expectedPrinterId !== null;
      return {
        ...prev,
        printerId: id,
        expectedPrinterId: null,
        customModelName: id === "other-polaroid" ? customModelName : "",
        firstPrintChecklist: changed ? {} : prev.firstPrintChecklist,
        firstPrintSdStatus: changed ? "unknown" : prev.firstPrintSdStatus,
        ...(changed ? stripMachineProgress(prev) : {}),
      };
    });
  }, []);

  const setExpectedPrinter = useCallback((id: VerifiedPrinterId | null) => {
    learnerStore.update((prev) => ({
      ...prev,
      // Expected is NEVER a confirmed printerId.
      printerId: null,
      expectedPrinterId: id,
      customModelName: "",
      serialNote: "",
      firstPrintChecklist: {},
      firstPrintSdStatus: "unknown",
      ...stripMachineProgress(prev),
    }));
  }, []);

  const clearPrinter = useCallback(() => {
    learnerStore.update((prev) => ({
      ...prev,
      printerId: null,
      expectedPrinterId: null,
      customModelName: "",
      serialNote: "",
      firstPrintChecklist: {},
      firstPrintSdStatus: "unknown",
      ...stripMachineProgress(prev),
    }));
  }, []);

  const setSerialNote = useCallback((serialNote: string) => {
    learnerStore.update((prev) => ({ ...prev, serialNote: serialNote.slice(0, 80) }));
  }, []);

  const setLessonStepIndex = useCallback((slug: string, index: number) => {
    learnerStore.update((prev) => ({
      ...prev,
      lessonStepIndex: { ...prev.lessonStepIndex, [slug]: Math.max(0, index) },
    }));
  }, []);

  const markLessonComplete = useCallback((lessonId: number) => {
    learnerStore.update((prev) => ({
      ...prev,
      completedLessons: prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId].sort((a, b) => a - b),
    }));
  }, []);

  const resetLesson = useCallback((lessonId: number, slug: string) => {
    learnerStore.update((prev) => {
      const nextIndex = { ...prev.lessonStepIndex };
      delete nextIndex[slug];
      return {
        ...prev,
        lessonStepIndex: nextIndex,
        completedLessons: prev.completedLessons.filter((id) => id !== lessonId),
      };
    });
  }, []);

  const toggleChecklist = useCallback((key: string) => {
    learnerStore.update((prev) => ({
      ...prev,
      setupChecklist: { ...prev.setupChecklist, [key]: !prev.setupChecklist[key] },
    }));
  }, []);

  const toggleMilestone = useCallback((key: string) => {
    learnerStore.update((prev) => ({
      ...prev,
      firstPrintMilestones: {
        ...prev.firstPrintMilestones,
        [key]: !prev.firstPrintMilestones[key],
      },
    }));
  }, []);

  const togglePreArrivalItem = useCallback((key: string) => {
    learnerStore.update((prev) => ({
      ...prev,
      preArrivalChecklist: {
        ...prev.preArrivalChecklist,
        [key]: !prev.preArrivalChecklist[key],
      },
    }));
  }, []);

  const toggleFirstPrintCheck = useCallback((key: string) => {
    learnerStore.update((prev) => ({
      ...prev,
      firstPrintChecklist: {
        ...prev.firstPrintChecklist,
        [key]: !prev.firstPrintChecklist[key],
      },
    }));
  }, []);

  const setFirstPrintSdStatus = useCallback((firstPrintSdStatus: SdSampleStatus) => {
    learnerStore.update((prev) => ({ ...prev, firstPrintSdStatus }));
  }, []);

  const resetAllProgress = useCallback(() => {
    learnerStore.update((prev) => ({
      ...prev,
      completedLessons: [],
      lessonStepIndex: {},
      setupChecklist: {},
      firstPrintMilestones: {},
      preArrivalChecklist: {},
      firstPrintChecklist: {},
      firstPrintSdStatus: "unknown",
    }));
  }, []);

  const printer = getPrinter(state.printerId);
  const hasVerifiedPrinter = isVerifiedPrinter(state.printerId);
  const hasExpectedPrinter = !hasVerifiedPrinter && state.expectedPrinterId !== null;

  let nextRecommendedLesson: PrinterContextValue["nextRecommendedLesson"] = null;
  for (const lesson of LESSONS) {
    if (lesson.requiresVerifiedPrinter && !hasVerifiedPrinter) continue;
    if (!state.completedLessons.includes(lesson.id)) {
      nextRecommendedLesson = {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        stepIndex: state.lessonStepIndex[lesson.slug] ?? 0,
      };
      break;
    }
  }

  const availableCount = LESSONS.filter((l) => !l.requiresVerifiedPrinter || hasVerifiedPrinter).length;
  const completedCount = Math.min(
    availableCount,
    LESSONS.filter(
      (l) => (!l.requiresVerifiedPrinter || hasVerifiedPrinter) && state.completedLessons.includes(l.id),
    ).length,
  );

  const value: PrinterContextValue = {
    state,
    hydrated,
    printer,
    printerId: state.printerId,
    expectedPrinterId: hasExpectedPrinter ? state.expectedPrinterId : null,
    hasVerifiedPrinter,
    hasExpectedPrinter,
    selectPrinter,
    setExpectedPrinter,
    clearPrinter,
    setSerialNote,
    setLessonStepIndex,
    markLessonComplete,
    resetLesson,
    toggleChecklist,
    toggleMilestone,
    togglePreArrivalItem,
    toggleFirstPrintCheck,
    setFirstPrintSdStatus,
    resetAllProgress,
    nextRecommendedLesson,
    completedCount,
  };

  return <PrinterContext.Provider value={value}>{children}</PrinterContext.Provider>;
}

export function usePrinter(): PrinterContextValue {
  const ctx = useContext(PrinterContext);
  if (!ctx) throw new Error("usePrinter must be used inside PrinterProvider");
  return ctx;
}
