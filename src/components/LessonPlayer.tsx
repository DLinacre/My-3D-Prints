"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Info,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from "lucide-react";
import type { LessonStep } from "@/data/lessons";
import { LESSONS } from "@/data/lessons";
import { getOfficialVideo } from "@/data/videos";
import { OfficialVideoCard } from "./OfficialVideoCard";
import { StepDiagram } from "./StepDiagram";
import { SpeechControls } from "./SpeechControls";
import { usePrinter } from "./PrinterProvider";
import { usePreferences } from "./PreferencesProvider";

export function buildSpokenText(step: LessonStep, videoCaption?: string): string {
  const parts = [step.title, step.explanation];
  if (step.why) parts.push(`Why this matters: ${step.why}`);
  if (step.safety) parts.push(`Safety note: ${step.safety}`);
  if (step.tip) parts.push(`Tip: ${step.tip}`);
  if (videoCaption) parts.push(`Official Polaroid video tip: ${videoCaption}`);
  return parts.join(" ");
}

interface LessonPlayerProps {
  steps: LessonStep[];
  storageKey: string;
  lessonId?: number;
  nextHref?: string;
  nextLabel?: string;
  finishReturnHref?: string;
  finishReturnLabel?: string;
}

export function LessonPlayer({
  steps,
  storageKey,
  lessonId,
  nextHref,
  nextLabel,
  finishReturnHref = "/learn",
  finishReturnLabel = "Back to course",
}: LessonPlayerProps) {
  const {
    state,
    hydrated,
    printerId,
    hasVerifiedPrinter,
    setLessonStepIndex,
    markLessonComplete,
    resetLesson,
  } = usePrinter();
  const { preferences } = usePreferences();

  const savedIndex = state.lessonStepIndex[storageKey] ?? 0;
  const stepIndex = Math.min(savedIndex, Math.max(0, steps.length - 1));
  const [replayKey, setReplayKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const diagramWrapRef = useRef<HTMLDivElement>(null);
  const playerTopRef = useRef<HTMLDivElement>(null);
  const reduceMotion = preferences.reduceMotion;

  const focusStepStart = useCallback(() => {
    window.requestAnimationFrame(() => {
      // Announce via focus without yanking the scroll position past the picture on mobile.
      headingRef.current?.focus({ preventScroll: true });
      playerTopRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }, [reduceMotion]);

  const goToStep = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(steps.length - 1, next));
      setLessonStepIndex(storageKey, clamped);
      setFinished(false);
      setAnnouncement(`Step ${clamped + 1} of ${steps.length}`);
      focusStepStart();
    },
    [focusStepStart, setLessonStepIndex, steps.length, storageKey],
  );

  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;
  // Official Polaroid 3D videos are PlaySmart-only: never show them for 250S or unverified users.
  const officialVideo =
    hasVerifiedPrinter && printerId === "playsmart" ? getOfficialVideo(step?.videoId) : null;

  const finishLesson = useCallback(() => {
    if (typeof lessonId === "number") {
      markLessonComplete(lessonId);
    }
    setLessonStepIndex(storageKey, 0);
    setFinished(true);
    setAnnouncement("Well done! You finished this lesson.");
    focusStepStart();
  }, [focusStepStart, lessonId, markLessonComplete, setLessonStepIndex, storageKey]);

  const nextLesson = useMemo(() => {
    if (typeof lessonId !== "number") return null;
    return LESSONS.find((l) => l.id === lessonId + 1) ?? null;
  }, [lessonId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.altKey && event.key === "ArrowRight" && !isLast && !finished) {
        event.preventDefault();
        goToStep(stepIndex + 1);
      } else if (event.altKey && event.key === "ArrowLeft" && stepIndex > 0 && !finished) {
        event.preventDefault();
        goToStep(stepIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, goToStep, isLast, stepIndex]);

  if (!hydrated || !step) {
    return (
      <div className="card p-8 flex items-center gap-3 text-muted" role="status">
        <span className="h-5 w-5 rounded-full border-2 border-accent border-t-transparent animate-spin" aria-hidden="true" />
        Loading your saved place…
      </div>
    );
  }

  if (finished) {
    return (
      <div className="card p-6 sm:p-10 text-center border-2 border-success/40">
        <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-success-soft text-success">
          <Trophy className="h-10 w-10" aria-hidden="true" />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl sm:text-3xl font-extrabold text-text">
          Lesson complete — well done!
        </h2>
        <p className="mt-3 text-lg text-muted max-w-xl mx-auto">
          Your lesson ticks are saved in this browser on this computer only — they never sync to another browser or PC. Take a break whenever you like.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
          {nextLesson && (
            <Link href={`/learn/${nextLesson.slug}`} className="btn btn-primary btn-xl w-full sm:w-auto">
              Lesson {nextLesson.id}: {nextLesson.title}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
          {!nextLesson && nextHref && (
            <Link href={nextHref} className="btn btn-primary btn-xl w-full sm:w-auto">
              {nextLabel ?? "Continue"}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
          <Link href={finishReturnHref} className="btn btn-secondary btn-xl w-full sm:w-auto">
            {finishReturnLabel}
          </Link>
          <button
            type="button"
            className="btn btn-ghost w-full sm:w-auto"
            onClick={() => {
              if (typeof lessonId === "number") resetLesson(lessonId, storageKey);
              setLessonStepIndex(storageKey, 0);
              setFinished(false);
            }}
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Do this lesson again
          </button>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);

  const handleShowAgain = () => {
    setReplayKey((k) => k + 1);
    setAnnouncement(`Showing step ${stepIndex + 1} again: ${step.title}`);
    diagramWrapRef.current?.scrollIntoView({
      behavior: preferences.reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  return (
    <div ref={playerTopRef} className="space-y-4 scroll-mt-20" data-testid="lesson-player">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {/* Step progress */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-extrabold text-accent" data-testid="step-counter">
            Step {stepIndex + 1} of {steps.length}
          </span>
          <span className="text-sm font-semibold text-muted">One thing at a time</span>
        </div>
        <div
          className="h-2.5 w-full rounded-full bg-elevated overflow-hidden"
          role="progressbar"
          aria-valuenow={stepIndex + 1}
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-label={`Step ${stepIndex + 1} of ${steps.length}`}
        >
          <div
            className="h-full bg-accent rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.08fr_1fr] gap-5 items-start">
        {/* 1. Picture showing what to do */}
        <div ref={diagramWrapRef} className="card p-4 sm:p-5">
          <StepDiagram kind={step.diagram} replayKey={replayKey} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
            <button
              type="button"
              onClick={handleShowAgain}
              className="btn btn-secondary"
              data-testid="show-me-again-button"
            >
              <RotateCcw className={`h-5 w-5 ${replayKey > 0 ? "text-accent" : ""}`} aria-hidden="true" />
              Show me again
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              Source: {step.source}
            </span>
          </div>
          {step.extraSources && step.extraSources.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 list-none p-0" aria-label="Primary source links">
              {step.extraSources.map((src) => (
                <li key={src.href}>
                  <a
                    href={src.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
                  >
                    {src.label}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2. One simple explanation */}
        <div className="space-y-4">
          <div className="card p-5 sm:p-6">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-2xl sm:text-[1.7rem] font-extrabold text-text focus:outline-none"
              data-testid="step-title"
            >
              {step.title}
            </h2>
            <p className="mt-3 text-[1.12rem] sm:text-[1.18rem] leading-relaxed text-text" data-testid="step-explanation">
              {step.explanation}
            </p>

            {step.why && (
              <div className="mt-4 rounded-xl border border-sky/35 bg-sky-soft p-4">
                <p className="flex items-center gap-2 font-extrabold text-sky text-sm uppercase tracking-wide">
                  <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Why am I doing this?
                </p>
                <p className="mt-1.5 text-text text-[1rem] leading-relaxed">{step.why}</p>
              </div>
            )}

            {step.safety && (
              <div className="mt-4 rounded-xl border-2 border-amber/50 bg-amber-soft p-4" role="note">
                <p className="flex items-center gap-2 font-extrabold text-amber text-sm uppercase tracking-wide">
                  <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Safety first
                </p>
                <p className="mt-1.5 text-text font-semibold text-[1rem] leading-relaxed">{step.safety}</p>
              </div>
            )}

            {step.tip && (
              <p className="mt-4 flex items-start gap-2.5 text-muted text-[0.98rem]">
                <Lightbulb className="h-5 w-5 shrink-0 text-accent mt-0.5" aria-hidden="true" />
                <span>{step.tip}</span>
              </p>
            )}

            {step.externalLink && (
              <div className="mt-5">
                {step.externalLink.href.startsWith("/") ? (
                  <Link href={step.externalLink.href} className="btn btn-ghost !border-accent/50 text-accent w-full sm:w-auto">
                    {step.externalLink.label}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <a
                    href={step.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost !border-accent/50 text-accent w-full sm:w-auto"
                  >
                    {step.externalLink.label}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* 5. Read aloud (pause, resume, speed) */}
          <SpeechControls text={buildSpokenText(step, officialVideo?.caption)} />
        </div>
      </div>

      {/* Optional official Polaroid 3D video (PlaySmart only) — click-to-play, short caption, no transcript */}
      {officialVideo && <OfficialVideoCard video={officialVideo} />}

      {/* 3 & 4. Large NEXT and BACK buttons */}
      <div className="sticky bottom-[4.5rem] lg:bottom-3 z-30 card p-2.5 sm:p-3 border-2 border-border-strong shadow-2xl bg-surface/97 backdrop-blur">
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToStep(stepIndex - 1)}
            disabled={stepIndex === 0}
            className="btn btn-secondary btn-xl sm:min-w-[10rem]"
            data-testid="back-step-button"
          >
            <ArrowLeft className="h-6 w-6" aria-hidden="true" />
            Back
          </button>

          <div className="hidden md:flex items-center gap-1.5" aria-hidden="true">
            {steps.map((s, idx) => (
              <span
                key={s.id}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex ? "w-6 bg-accent" : idx < stepIndex ? "w-2 bg-accent/50" : "w-2 bg-border-strong"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => (isLast ? finishLesson() : goToStep(stepIndex + 1))}
            className="btn btn-primary btn-xl sm:min-w-[13rem]"
            data-testid="next-step-button"
          >
            {isLast ? (
              <>
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                Finish lesson
              </>
            ) : (
              <>
                Next step
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
