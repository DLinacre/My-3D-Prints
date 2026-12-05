"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Cable, CircleDot, PlayCircle, Smartphone } from "lucide-react";
import { GUIDED_EXERCISES } from "@/data/firstProject";
import { FirstProjectDesigner, UtilityStlCard } from "@/components/FirstProjectDesigner";
import { LessonPlayer } from "@/components/LessonPlayer";
import { LocalBackupReminder } from "@/components/LocalBackupReminder";

type ExerciseId = (typeof GUIDED_EXERCISES)[number]["id"];

const ICONS = {
  "decorative-grinder": CircleDot,
  "phone-stand": Smartphone,
  "cable-organiser": Cable,
} as const;

export default function FirstProjectPage() {
  const [selected, setSelected] = useState<ExerciseId>("decorative-grinder");
  const exercise = GUIDED_EXERCISES.find((e) => e.id === selected)!;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-amber font-extrabold uppercase tracking-wider text-sm">Guided practice</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">My First Project</h1>
        <p className="mt-2 text-lg text-muted max-w-3xl">
          Start with something small, quick and support-free. Either build it yourself in Tinkercad using the
          one-step-at-a-time guide below, or download our ready-made practice STL to learn slicing first.
        </p>
      </div>

      <div className="card p-4 sm:p-5 border-accent/40 bg-accent-soft/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-text font-semibold">
          Finished designing or downloaded a practice STL? Check your original SD card and slicer gates before trying
          to print it.
        </p>
        <Link href="/first-print" className="btn btn-primary shrink-0">
          <PlayCircle className="h-5 w-5" aria-hidden="true" />
          Go to My First Print
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Exercise picker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="group" aria-label="Choose a first project">
        {GUIDED_EXERCISES.map((item, index) => {
          const Icon = ICONS[item.id];
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item.id)}
              aria-pressed={active}
              className={`card p-5 text-left border-2 transition-colors ${
                active ? "border-amber bg-amber-soft" : "border-border hover:border-amber/50"
              }`}
              data-testid={`select-exercise-${item.id}`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className={`h-8 w-8 ${active ? "text-amber" : "text-accent"}`} aria-hidden="true" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-muted">Option {index + 1}</span>
              </div>
              <h2 className="mt-3 text-xl font-extrabold text-text">{item.title}</h2>
              <p className="mt-1 text-sm text-muted">{item.subtitle}</p>
              <span className="mt-3 inline-block text-xs font-bold text-amber">
                {item.difficulty} · {item.steps.length} steps · No supports
              </span>
            </button>
          );
        })}
      </div>

      {selected === "decorative-grinder" && <FirstProjectDesigner />}

      {selected === "phone-stand" && (
        <section className="card p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold text-text">Beginner Phone Stand</h2>
          <p className="text-muted mt-1">
            A genuinely useful desk stand — easy to measure, no moving parts and no supports required.
          </p>
          <div className="mt-5">
            <UtilityStlCard
              id="phone-stand"
              title="Phone stand"
              description="Build it from a flat base, a sloped backrest and a front lip with a gap for your charging lead."
            />
          </div>
        </section>
      )}

      {selected === "cable-organiser" && (
        <section className="card p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold text-text">Beginner Cable Organiser</h2>
          <p className="text-muted mt-1">
            Teaches copying and spacing identical blocks in a straight row — one of the fastest tricks in Tinkercad.
          </p>
          <div className="mt-5">
            <UtilityStlCard
              id="cable-organiser"
              title="Cable organiser"
              description="Five neat slots hold charging and USB cables so they stop slipping behind your desk."
            />
          </div>
        </section>
      )}

      {/* Step-by-step build guide */}
      <section className="space-y-4" aria-labelledby="build-guide-heading">
        <div className="card p-5 bg-elevated/60">
          <h2 id="build-guide-heading" className="text-2xl font-extrabold text-text">
            Build it yourself: {exercise.title}
          </h2>
          <p className="mt-2 text-text">{exercise.whySafeAndUseful}</p>
          <p className="mt-2 text-sm text-muted">
            <strong className="text-text">Print position:</strong> {exercise.printOrientation} ·{" "}
            <strong className="text-text">Supports:</strong>{" "}
            {exercise.supportsNeeded ? "Needed" : "None needed"}
          </p>
        </div>

        <LessonPlayer
          key={exercise.id}
          steps={exercise.steps}
          storageKey={`exercise-${exercise.id}`}
          finishReturnHref="/projects"
          finishReturnLabel="Save to My Projects"
        />
      </section>

      <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-text font-semibold">
          Got your .stl file? Next, check your original SD card and verify slicer settings before printing.
        </p>
        <Link href="/first-print" className="btn btn-primary shrink-0">
          My First Print checklist
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      <LocalBackupReminder compact />
    </div>
  );
}
