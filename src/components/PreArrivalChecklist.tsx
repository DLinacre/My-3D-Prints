"use client";

import { useState } from "react";
import { BookOpen, Check, CheckCircle2, ExternalLink, Square, Volume2 } from "lucide-react";
import type { VerifiedPrinterId } from "@/data/printers";
import { getPreArrivalDiagram, PRE_ARRIVAL_ITEMS } from "@/data/preArrival";
import { useSpeech } from "@/lib/speech";
import { usePreferences } from "./PreferencesProvider";
import { usePrinter } from "./PrinterProvider";
import { StepDiagram } from "./StepDiagram";

/**
 * "Before your printer arrives" checklist.
 * Every card follows one rule: ONE picture, ONE short explanation, ONE action.
 * Ticking these cards NEVER unlocks machine-specific lessons.
 */
export function PreArrivalChecklist({ expectedPrinterId }: { expectedPrinterId: VerifiedPrinterId }) {
  const { state, togglePreArrivalItem } = usePrinter();
  const { preferences } = usePreferences();
  const speech = useSpeech({
    defaultRate: preferences.speechRate,
    voiceURI: preferences.voiceURI,
  });
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const doneCount = PRE_ARRIVAL_ITEMS.filter((item) => state.preArrivalChecklist[item.id]).length;
  const allDone = doneCount === PRE_ARRIVAL_ITEMS.length;

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id && speech.state !== "idle") {
      speech.stop();
      setSpeakingId(null);
      return;
    }
    speech.stop();
    setSpeakingId(id);
    speech.speak(text);
  };

  return (
    <section aria-labelledby="pre-arrival-heading" className="space-y-5" data-testid="pre-arrival-checklist">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wider text-amber">While you wait for delivery</p>
          <h2 id="pre-arrival-heading" className="mt-1 text-2xl sm:text-3xl font-extrabold text-text">
            Your pre-arrival checklist
          </h2>
          <p className="mt-1 text-muted">
            One picture, one short explanation, one tick on each card. Ticking these does{" "}
            <strong className="text-text">not</strong> confirm your printer.
          </p>
        </div>
        <span className="badge bg-amber-soft text-amber border-amber/45 shrink-0" data-testid="pre-arrival-progress">
          {doneCount} of {PRE_ARRIVAL_ITEMS.length} ready
        </span>
      </div>

      {allDone && (
        <div className="rounded-2xl border-2 border-success/45 bg-success-soft p-4 flex items-start gap-3" role="status">
          <CheckCircle2 className="h-6 w-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-text font-semibold">
            You&apos;re ready for delivery day! Loading, calibration and printing lessons stay locked until the
            printer is in front of you and you confirm its label and features.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {PRE_ARRIVAL_ITEMS.map((item, index) => {
          const done = Boolean(state.preArrivalChecklist[item.id]);
          const isSpeaking = speakingId === item.id && speech.state !== "idle";
          const spokenText = `${item.title}. ${item.explanation[expectedPrinterId]} Your action: ${item.actionLabel}.`;
          return (
            <article
              key={item.id}
              className={`card overflow-hidden flex flex-col border-2 transition-colors ${
                done ? "border-success/55" : "border-border"
              }`}
              data-testid={`pre-arrival-card-${item.id}`}
            >
              <div className="p-4 pb-0">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-muted">
                    Card {index + 1} of {PRE_ARRIVAL_ITEMS.length}
                  </span>
                  {speech.supported && (
                    <button
                      type="button"
                      onClick={() => handleSpeak(item.id, spokenText)}
                      className="btn btn-ghost !min-h-9 !py-1 !px-2.5 !text-xs"
                      aria-label={isSpeaking ? `Stop reading: ${item.title}` : `Read aloud: ${item.title}`}
                    >
                      {isSpeaking ? (
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      {isSpeaking ? "Stop" : "Listen"}
                    </button>
                  )}
                </div>
                <StepDiagram kind={getPreArrivalDiagram(item, expectedPrinterId)} />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-xl font-extrabold text-text">{item.title}</h3>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-text flex-1">
                  {item.explanation[expectedPrinterId]}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {item.source}
                  </span>
                  {item.extraSources?.map((src) => (
                    <a
                      key={src.href}
                      href={src.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-accent hover:underline"
                    >
                      {src.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => togglePreArrivalItem(item.id)}
                  aria-pressed={done}
                  className={`mt-4 btn btn-xl w-full ${done ? "btn-secondary !border-success/60 text-success" : "btn-primary"}`}
                  data-testid={`pre-arrival-toggle-${item.id}`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md border-2 ${
                      done ? "bg-success text-[#062612] border-success" : "border-current"
                    }`}
                  >
                    {done && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  {done ? "Done — tap to untick" : item.actionLabel}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
