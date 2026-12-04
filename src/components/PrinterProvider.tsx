"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { getPrinter, isVerifiedPrinter, PRINTERS, type PrinterId, type PrinterProfile } from "@/data/printers";
import { LESSONS } from "@/data/lessons";
import { createLocalStorageStore } from "@/lib/localStore";

const STATE_KEY = "my3dprints:state:v1";

export interface LearnerState {
  printerId: PrinterId | null;
  customModelName: string;
  serialNote: string;
  completedLessons: number[];
  lessonStepIndex: Record<string, number>;
  setupChecklist: Record<string, boolean>;
  firstPrintMilestones: Record<string, boolean>;
}

const DEFAULT_STATE: LearnerState = {
  printerId: null,
  customModelName: "",
  serialNote: "",
  completedLessons: [],
  lessonStepIndex: {},
  setupChecklist: {},
  firstPrintMilestones: {},
};

const learnerStore = createLocalStorageStore<LearnerState>(STATE_KEY, DEFAULT_STATE, (raw) => {
  const parsed = (raw ?? {}) as Partial<LearnerState>;
  const validPrinter =
    parsed.printerId && typeof parsed.printerId === "string" && parsed.printerId in PRINTERS
      ? (parsed.printerId as PrinterId)
      : null;
  return {
    printerId: validPrinter,
    customModelName: typeof parsed.customModelName === "string" ? parsed.customModelName.slice(0, 80) : "",
    serialNote: typeof parsed.serialNote === "string" ? parsed.serialNote.slice(0, 80) : "",
    completedLessons: Array.isArray(parsed.completedLessons)
      ? parsed.completedLessons.filter((n): n is number => typeof n === "number")
      : [],
    lessonStepIndex:
      parsed.lessonStepIndex && typeof parsed.lessonStepIndex === "object" ? parsed.lessonStepIndex : {},
    setupChecklist:
      parsed.setupChecklist && typeof parsed.setupChecklist === "object" ? parsed.setupChecklist : {},
    firstPrintMilestones:
      parsed.firstPrintMilestones && typeof parsed.firstPrintMilestones === "object"
        ? parsed.firstPrintMilestones
        : {},
  };
});

interface PrinterContextValue {
  state: LearnerState;
  hydrated: boolean;
  printer: PrinterProfile;
  printerId: PrinterId | null;
  hasVerifiedPrinter: boolean;
  selectPrinter: (id: PrinterId, customModelName?: string) => void;
  clearPrinter: () => void;
  setSerialNote: (note: string) => void;
  setLessonStepIndex: (lessonSlug: string, index: number) => void;
  markLessonComplete: (lessonId: number) => void;
  resetLesson: (lessonId: number, slug: string) => void;
  toggleChecklist: (key: string) => void;
  toggleMilestone: (key: string) => void;
  resetAllProgress: () => void;
  nextRecommendedLesson: { id: number; slug: string; title: string; stepIndex: number } | null;
  completedCount: number;
}

const PrinterContext = createContext<PrinterContextValue | null>(null);

export function PrinterProvider({ children }: { children: ReactNode }) {
  const { value: state, hydrated } = learnerStore.useStore();

  const selectPrinter = useCallback((id: PrinterId, customModelName = "") => {
    learnerStore.update((prev) => {
      const changed = prev.printerId !== id;
      return {
        ...prev,
        printerId: id,
        customModelName: id === "other-polaroid" ? customModelName : "",
        // Keep general lesson completion, but clear machine-specific step positions when switching machines.
        lessonStepIndex: changed ? {} : prev.lessonStepIndex,
        completedLessons: changed
          ? prev.completedLessons.filter((lessonId) => {
              const lesson = LESSONS.find((l) => l.id === lessonId);
              return lesson ? !lesson.requiresVerifiedPrinter : false;
            })
          : prev.completedLessons,
      };
    });
  }, []);

  const clearPrinter = useCallback(() => {
    learnerStore.update((prev) => ({
      ...prev,
      printerId: null,
      customModelName: "",
      serialNote: "",
      lessonStepIndex: {},
      completedLessons: prev.completedLessons.filter((lessonId) => {
        const lesson = LESSONS.find((l) => l.id === lessonId);
        return lesson ? !lesson.requiresVerifiedPrinter : false;
      }),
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

  const resetAllProgress = useCallback(() => {
    learnerStore.update((prev) => ({
      ...prev,
      completedLessons: [],
      lessonStepIndex: {},
      setupChecklist: {},
      firstPrintMilestones: {},
    }));
  }, []);

  const printer = getPrinter(state.printerId);
  const hasVerifiedPrinter = isVerifiedPrinter(state.printerId);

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
    hasVerifiedPrinter,
    selectPrinter,
    clearPrinter,
    setSerialNote,
    setLessonStepIndex,
    markLessonComplete,
    resetLesson,
    toggleChecklist,
    toggleMilestone,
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
