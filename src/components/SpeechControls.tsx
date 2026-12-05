"use client";

import { useEffect, useId } from "react";
import { AlertCircle, Pause, Play, Square, Volume2 } from "lucide-react";
import { useSpeech } from "@/lib/speech";
import { usePreferences } from "./PreferencesProvider";

interface SpeechControlsProps {
  text: string;
  compact?: boolean;
  autoStopOnTextChange?: boolean;
}

export function SpeechControls({
  text,
  compact = false,
  autoStopOnTextChange = true,
}: SpeechControlsProps) {
  const sliderId = useId();
  const { preferences, updatePreferences } = usePreferences();
  const {
    supported,
    checked,
    state,
    rate,
    setRate,
    voices,
    voiceURI,
    setVoiceURI,
    speak,
    pause,
    resume,
    stop,
    progress,
    error,
  } = useSpeech({
    defaultRate: preferences.speechRate,
    voiceURI: preferences.voiceURI,
  });

  // Keep speed and voice in sync when changed in Settings or another speech bar.
  const preferredRate = preferences.speechRate;
  const preferredVoice = preferences.voiceURI;
  useEffect(() => {
    if (preferredRate !== rate) setRate(preferredRate);
  }, [preferredRate, rate, setRate]);

  useEffect(() => {
    if (preferredVoice !== voiceURI) setVoiceURI(preferredVoice);
  }, [preferredVoice, voiceURI, setVoiceURI]);

  // Stop any previous speech as soon as the instruction changes.
  useEffect(() => {
    if (autoStopOnTextChange) {
      stop();
    }
    // Only react to text changes, not stop identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoStopOnTextChange]);

  const handleRateChange = (next: number) => {
    setRate(next);
    updatePreferences({ speechRate: next });
  };

  const handleVoiceChange = (uri: string) => {
    const value = uri || null;
    setVoiceURI(value);
    updatePreferences({ voiceURI: value });
  };

  return (
    <section
      aria-label="Read aloud controls"
      className={`rounded-2xl border border-border bg-elevated ${compact ? "p-3.5" : "p-4 sm:p-5"}`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        {state === "idle" ? (
          <button
            type="button"
            onClick={() => speak(text)}
            className="btn btn-secondary !border-accent/60"
            data-testid="read-aloud-button"
          >
            <Volume2 className="h-5 w-5 text-accent" aria-hidden="true" />
            Read aloud
          </button>
        ) : state === "speaking" ? (
          <button
            type="button"
            onClick={pause}
            className="btn btn-primary"
            data-testid="pause-speech-button"
          >
            <Pause className="h-5 w-5" aria-hidden="true" />
            Pause reading
          </button>
        ) : (
          <button
            type="button"
            onClick={resume}
            className="btn btn-primary"
            data-testid="resume-speech-button"
          >
            <Play className="h-5 w-5" aria-hidden="true" />
            Resume reading
          </button>
        )}

        {state !== "idle" && (
          <button
            type="button"
            onClick={stop}
            className="btn btn-ghost"
            data-testid="stop-speech-button"
          >
            <Square className="h-4 w-4" aria-hidden="true" />
            Stop
          </button>
        )}

        <div className="flex items-center gap-3 flex-1 min-w-[13rem]">
          <label htmlFor={sliderId} className="text-sm font-bold text-muted whitespace-nowrap">
            Speed: <span className="text-text">{rate.toFixed(2)}×</span>
          </label>
          <input
            id={sliderId}
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={rate}
            onChange={(e) => handleRateChange(Number(e.target.value))}
            className="w-full accent-[var(--accent)] h-8 cursor-pointer"
            aria-valuetext={`${rate.toFixed(2)} times normal speed`}
            data-testid="speech-rate-slider"
          />
          <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-muted whitespace-nowrap">
            <button
              type="button"
              onClick={() => handleRateChange(0.75)}
              className="px-2 py-1 rounded-md border border-border hover:border-accent"
            >
              Slow
            </button>
            <button
              type="button"
              onClick={() => handleRateChange(1)}
              className="px-2 py-1 rounded-md border border-border hover:border-accent"
            >
              Normal
            </button>
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite" data-testid="speech-status">
          {!checked
            ? "Checking browser speech support…"
            : !supported
              ? "Read aloud is not available in this browser. Try Microsoft Edge or Chrome."
              : state === "idle"
              ? "Uses your browser's built-in voice. Nothing is uploaded."
              : state === "paused"
                ? "Reading paused."
                : progress.total > 1
                  ? `Reading part ${Math.min(progress.current + 1, progress.total)} of ${progress.total}…`
                  : "Reading aloud…"}
        </p>

        {supported && voices.length > 0 && (
          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="font-semibold">Voice</span>
            <select
              value={voiceURI ?? voices[0]?.voiceURI ?? ""}
              onChange={(e) => handleVoiceChange(e.target.value)}
              className="max-w-[15rem] rounded-lg border border-border-strong bg-bg text-text px-2.5 py-1.5 text-sm"
              aria-label="Choose reading voice"
            >
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-semibold text-amber">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </section>
  );
}
