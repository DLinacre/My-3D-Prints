"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getLessonSteps, type Lesson } from "@/data/lessons";
import { usePrinter } from "@/components/PrinterProvider";
import { PrinterGate } from "@/components/PrinterGate";
import { LessonPlayer } from "@/components/LessonPlayer";

export function LessonClient({ lesson }: { lesson: Lesson }) {
  const { printerId, hydrated, hasVerifiedPrinter } = usePrinter();

  if (!hydrated) {
    return (
      <div className="card p-8 text-muted" role="status">
        Loading your saved place…
      </div>
    );
  }

  const steps = getLessonSteps(lesson, printerId);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/learn" className="inline-flex items-center gap-2 font-bold text-muted hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All 12 lessons
        </Link>
        <p className="mt-2.5 text-sm font-extrabold uppercase tracking-wider text-accent">
          Lesson {lesson.id} of 12 · About {lesson.minutes} minutes
        </p>
        <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold text-text">{lesson.title}</h1>
        <p className="mt-1 text-base sm:text-lg text-muted">{lesson.shortGoal}</p>
      </div>

      {lesson.requiresVerifiedPrinter && !hasVerifiedPrinter ? (
        <PrinterGate />
      ) : steps.length === 0 ? (
        <PrinterGate title="No verified steps for this printer" />
      ) : (
        <LessonPlayer
          key={`${lesson.slug}-${printerId ?? "none"}`}
          steps={steps}
          storageKey={lesson.slug}
          lessonId={lesson.id}
        />
      )}
    </div>
  );
}
