"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Lock, Play, Printer, Wrench } from "lucide-react";
import { LESSONS, TROUBLESHOOTING_TOPICS, getLessonSteps } from "@/data/lessons";
import { usePrinter } from "@/components/PrinterProvider";

const ACCENT_CLASSES = {
  teal: "text-accent bg-accent-soft border-accent/35",
  amber: "text-amber bg-amber-soft border-amber/35",
  sky: "text-sky bg-sky-soft border-sky/35",
  rose: "text-rose bg-rose-soft border-rose/35",
} as const;

export default function LearnPage() {
  const { hydrated, hasVerifiedPrinter, printer, printerId, state, completedCount } = usePrinter();

  const availableLessons = LESSONS.filter((l) => !l.requiresVerifiedPrinter || hasVerifiedPrinter);
  const progressPercent = Math.round((completedCount / availableLessons.length) * 100);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="text-accent font-extrabold uppercase tracking-wider text-sm">Complete beginner course</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">Learn 3D printing step by step</h1>
          <p className="mt-2 text-lg text-muted max-w-2xl">
            Every lesson shows one picture and one short instruction at a time, with Back, Next, Read Aloud and Show Me
            Again buttons.
          </p>
        </div>
        <div className="card p-4 min-w-[16rem]">
          <p className="text-sm font-bold text-muted">Your course progress</p>
          <p className="text-2xl font-extrabold text-text mt-0.5">
            {completedCount} <span className="text-base text-muted font-bold">/ {availableLessons.length} lessons</span>
          </p>
          <div className="mt-2 h-2.5 rounded-full bg-elevated overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </div>

      {hydrated && !hasVerifiedPrinter && (
        <div className="card p-5 sm:p-6 border-amber/45 bg-amber-soft flex flex-col sm:flex-row sm:items-center gap-4">
          <Printer className="h-9 w-9 text-amber shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-xl font-extrabold text-text">
              {printerId === "other-polaroid"
                ? "Machine-specific lessons need a verified model"
                : "Identify your printer to unlock Lessons 2–6 and 9–12"}
            </h2>
            <p className="text-muted mt-1">
              Lessons 1, 7 and 8 work right now. Lessons about loading plastic, bed levelling, software and printing stay
              locked so you never see the wrong machine’s instructions.
            </p>
          </div>
          <Link href="/printer" className="btn btn-primary shrink-0">
            Identify my printer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {hydrated && hasVerifiedPrinter && (
        <p className="text-base font-semibold text-muted">
          Showing steps for: <span className="text-accent font-extrabold">{printer.name}</span>{" "}
          <Link href="/printer" className="ml-2 underline text-sm hover:text-text">
            change
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {LESSONS.map((lesson) => {
          const locked = lesson.requiresVerifiedPrinter && !hasVerifiedPrinter;
          const completed = state.completedLessons.includes(lesson.id);
          const steps = getLessonSteps(lesson, printerId);
          const savedStep = state.lessonStepIndex[lesson.slug] ?? 0;
          const inProgress = !completed && savedStep > 0;
          const tone = ACCENT_CLASSES[lesson.accent];

          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border font-extrabold text-lg ${tone}`}>
                  {locked ? <Lock className="h-5 w-5" aria-hidden="true" /> : completed ? <CheckCircle2 className="h-6 w-6" aria-hidden="true" /> : lesson.id}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                  {locked ? (
                    "Printer needed"
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{lesson.minutes} min · {steps.length} steps
                    </>
                  )}
                </span>
              </div>
              <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-muted">Lesson {lesson.id}</p>
              <h2 className={`mt-0.5 text-xl font-extrabold ${locked ? "text-muted" : "text-text group-hover:text-accent"}`}>
                {lesson.title}
              </h2>
              <p className="mt-2 text-muted flex-1">{lesson.shortGoal}</p>
              <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-extrabold ${
                    completed ? "text-success" : locked ? "text-muted" : inProgress ? "text-amber" : "text-accent"
                  }`}
                >
                  {locked
                    ? "Identify printer to unlock"
                    : completed
                      ? "Completed — review anytime"
                      : inProgress
                        ? `Resume at step ${Math.min(savedStep + 1, steps.length)}`
                        : "Start lesson"}
                </span>
                {!locked && <ArrowRight className="h-5 w-5 text-accent" aria-hidden="true" />}
              </div>
            </>
          );

          if (locked) {
            return (
              <div
                key={lesson.id}
                aria-disabled="true"
                className="card p-5 flex flex-col opacity-75"
                data-testid={`lesson-card-${lesson.id}`}
              >
                {body}
              </div>
            );
          }

          return (
            <Link
              key={lesson.id}
              href={`/learn/${lesson.slug}`}
              className={`card p-5 flex flex-col group transition-colors hover:border-accent/60 ${
                inProgress ? "border-amber/50" : completed ? "border-success/35" : ""
              }`}
              data-testid={`lesson-card-${lesson.id}`}
            >
              {body}
            </Link>
          );
        })}
      </div>

      {/* Troubleshooting quick finder */}
      <section className="card p-5 sm:p-7 border-rose/30" aria-labelledby="trouble-finder-heading">
        <div className="flex items-center gap-3">
          <Wrench className="h-7 w-7 text-rose" aria-hidden="true" />
          <div>
            <h2 id="trouble-finder-heading" className="text-2xl font-extrabold text-text">
              Quick troubleshooting finder
            </h2>
            <p className="text-muted">Pick what you see happening — jump straight to the fix for your printer.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {TROUBLESHOOTING_TOPICS.map((topic) =>
            hasVerifiedPrinter ? (
              <Link
                key={topic.id}
                href={`/learn/troubleshooting?topic=${topic.id}`}
                className="btn btn-secondary !min-h-12 !py-2.5 !text-base hover:!border-rose"
              >
                {topic.symptom}
              </Link>
            ) : (
              <Link
                key={topic.id}
                href="/printer"
                className="btn btn-ghost !min-h-12 !py-2.5 !text-base opacity-80"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {topic.symptom}
              </Link>
            ),
          )}
        </div>
        {hasVerifiedPrinter && (
          <Link href="/learn/troubleshooting" className="mt-5 inline-flex items-center gap-2 font-extrabold text-rose hover:underline">
            <Play className="h-4 w-4" aria-hidden="true" />
            Open full troubleshooting lesson
          </Link>
        )}
      </section>
    </div>
  );
}
