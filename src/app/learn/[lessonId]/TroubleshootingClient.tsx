"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { ArrowLeft, ListChecks } from "lucide-react";
import { getLessonById, getLessonSteps, TROUBLESHOOTING_TOPICS } from "@/data/lessons";
import { usePrinter } from "@/components/PrinterProvider";
import { PrinterGate } from "@/components/PrinterGate";
import { LessonPlayer } from "@/components/LessonPlayer";

export function TroubleshootingClient({ initialTopic }: { initialTopic?: string }) {
  const router = useRouter();
  const { printerId, hasVerifiedPrinter, printer, state } = usePrinter();

  const activeTopic = useMemo(
    () => TROUBLESHOOTING_TOPICS.find((t) => t.id === initialTopic) ?? null,
    [initialTopic],
  );

  const steps = useMemo(() => {
    const lesson12 = getLessonById(12)!;
    const allModelSteps = getLessonSteps(lesson12, printerId);
    if (!activeTopic) return allModelSteps;
    const filtered = allModelSteps.filter((s) => activeTopic.stepIds.includes(s.id));
    // Escalation advice is always appended for safety on symptom-specific flows.
    const escalation = allModelSteps.find((s) => s.id === "l12-s9");
    if (escalation && !filtered.some((s) => s.id === escalation.id)) filtered.push(escalation);
    return filtered;
  }, [activeTopic, printerId]);

  const completed = state.completedLessons.includes(12);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/learn" className="inline-flex items-center gap-2 font-bold text-muted hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All 12 lessons
        </Link>
        <p className="mt-4 text-sm font-extrabold uppercase tracking-wider text-rose">Lesson 12 · Troubleshooting</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">
          {activeTopic ? activeTopic.symptom : "Fix a printing problem"}
        </h1>
        <p className="mt-2 text-lg text-muted">
          {hasVerifiedPrinter
            ? `Verified guidance from the ${printer.name} manual and Polaroid support notes.`
            : "Identify your printer first so we show the right fix."}
        </p>
      </div>

      {!hasVerifiedPrinter ? (
        <PrinterGate
          title="Identify your printer before troubleshooting"
          reason="Clearing a feed jam on a PlaySmart uses a different tube and lever than on a ModelSmart 250S. We won't guess."
        />
      ) : (
        <>
          <div className="card p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-muted">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              Choose what you see happening
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => router.push("/learn/troubleshooting")}
                aria-pressed={!activeTopic}
                className={`btn !min-h-11 !py-2 !px-3.5 !text-sm ${!activeTopic ? "btn-primary" : "btn-secondary"}`}
              >
                {completed ? "✓ " : ""}Full lesson (all fixes)
              </button>
              {TROUBLESHOOTING_TOPICS.map((topic) => {
                // Hide PlaySmart-only topic for 250S.
                if (topic.id === "bed-heat" && printerId === "modelsmart-250s") return null;
                const selected = activeTopic?.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => router.push(`/learn/troubleshooting?topic=${topic.id}`)}
                    aria-pressed={selected}
                    className={`btn !min-h-11 !py-2 !px-3.5 !text-sm ${selected ? "btn-primary" : "btn-secondary"}`}
                  >
                    {topic.symptom}
                  </button>
                );
              })}
            </div>
          </div>

          {steps.length > 0 ? (
            <LessonPlayer
              key={`trouble-${activeTopic?.id ?? "all"}-${printerId}`}
              steps={steps}
              storageKey={activeTopic ? `trouble-${activeTopic.id}` : "troubleshooting"}
              lessonId={activeTopic ? undefined : 12}
              nextHref="/projects"
              nextLabel="Log what happened in My Projects"
            />
          ) : (
            <div className="card p-6">
              <p className="text-muted">No specific steps for that symptom on this model. Try the full lesson.</p>
              <Link href="/learn/troubleshooting" className="btn btn-primary mt-4">
                Show all fixes
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
