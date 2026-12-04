"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useClientValue } from "./localStore";

export type SpeechState = "idle" | "speaking" | "paused";

export interface UseSpeechOptions {
  defaultRate?: number;
  voiceURI?: string | null;
  onStateChange?: (state: SpeechState) => void;
}

/** Splits text into short spoken sentences so pause/resume/stop stay responsive in Chrome & Edge. */
export function splitIntoSpeechChunks(text: string, maxLength = 220): string[] {
  const normalised = text.replace(/\s+/g, " ").trim();
  if (!normalised) return [];
  const sentences = normalised.match(/[^.!?]+[.!?]*\s*/g) ?? [normalised];
  const chunks: string[] = [];
  let current = "";
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if ((current + " " + sentence).trim().length <= maxLength) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLength) {
        current = sentence;
      } else {
        const words = sentence.split(" ");
        current = "";
        for (const word of words) {
          if ((current + " " + word).trim().length > maxLength && current) {
            chunks.push(current);
            current = word;
          } else {
            current = (current + " " + word).trim();
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function sortVoices(list: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return [...list].sort((a, b) => {
    const aEn = a.lang.toLowerCase().startsWith("en") ? 0 : 1;
    const bEn = b.lang.toLowerCase().startsWith("en") ? 0 : 1;
    if (aEn !== bEn) return aEn - bEn;
    const aGb = a.lang.toLowerCase() === "en-gb" ? 0 : 1;
    const bGb = b.lang.toLowerCase() === "en-gb" ? 0 : 1;
    return aGb - bGb;
  });
}

export function useSpeech(options: UseSpeechOptions = {}) {
  const checked = useClientValue(() => true, false);
  const supported = useClientValue(
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    false,
  );
  const [state, setState] = useState<SpeechState>("idle");
  const [rate, setRateState] = useState(options.defaultRate ?? 0.95);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURIState] = useState<string | null>(options.voiceURI ?? null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  const chunksRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const rateRef = useRef(rate);
  const voiceURIRef = useRef<string | null>(voiceURI);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const onStateChangeRef = useRef(options.onStateChange);
  const speakChunkRef = useRef<() => void>(() => {});
  const cancelledRef = useRef(false);
  const pausedRef = useRef(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const onStateChange = options.onStateChange;
  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    voiceURIRef.current = voiceURI;
  }, [voiceURI]);

  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);

  const updateState = useCallback((next: SpeechState) => {
    setState(next);
    onStateChangeRef.current?.(next);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    let alive = true;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (alive && list.length > 0) setVoices(sortVoices(list));
    };
    // Defer initial read to a microtask so effect body has no synchronous setState.
    const initialTimer = window.setTimeout(loadVoices, 0);
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      alive = false;
      window.clearTimeout(initialTimer);
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakChunk = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (cancelledRef.current) return;
    if (indexRef.current >= chunksRef.current.length) {
      setProgress({ current: 0, total: 0 });
      updateState("idle");
      return;
    }

    const text = chunksRef.current[indexRef.current];
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rateRef.current;
    utterance.pitch = 1;
    const available = voicesRef.current;
    const selected = available.find((v) => v.voiceURI === voiceURIRef.current) ?? available[0];
    if (selected) {
      utterance.voice = selected;
      utterance.lang = selected.lang;
    } else {
      utterance.lang = "en-GB";
    }

    utterance.onend = () => {
      if (cancelledRef.current) return;
      indexRef.current += 1;
      setProgress({ current: indexRef.current, total: chunksRef.current.length });
      speakChunkRef.current();
    };

    utterance.onerror = (event) => {
      if (cancelledRef.current || event.error === "canceled" || event.error === "interrupted") {
        return;
      }
      setError(
        "Your browser could not read this aloud. Check your device volume and speech settings in Windows (Settings > Time & language > Speech).",
      );
      updateState("idle");
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [updateState]);

  useEffect(() => {
    speakChunkRef.current = speakChunk;
  }, [speakChunk]);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    pausedRef.current = false;
    indexRef.current = 0;
    chunksRef.current = [];
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setProgress({ current: 0, total: 0 });
    updateState("idle");
  }, [updateState]);

  const speak = useCallback(
    (text: string) => {
      setError(null);
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setError("Read aloud is not supported in this browser. Try Microsoft Edge or Google Chrome.");
        return;
      }
      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;
      pausedRef.current = false;
      chunksRef.current = chunks;
      indexRef.current = 0;
      setProgress({ current: 0, total: chunks.length });
      updateState("speaking");
      // Small delay lets cancel() settle in Chromium before speaking the new utterance.
      window.setTimeout(() => {
        if (!cancelledRef.current) speakChunkRef.current();
      }, 50);
    },
    [updateState],
  );

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (state !== "speaking") return;
    pausedRef.current = true;
    window.speechSynthesis.pause();
    updateState("paused");
  }, [state, updateState]);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (state !== "paused") return;
    pausedRef.current = false;
    // Some Android/Linux engines do not resume a paused utterance reliably; if not speaking after resume, replay current chunk.
    window.speechSynthesis.resume();
    updateState("speaking");
    window.setTimeout(() => {
      if (!cancelledRef.current && !pausedRef.current && !window.speechSynthesis.speaking) {
        speakChunkRef.current();
      }
    }, 250);
  }, [state, updateState]);

  const setRate = useCallback(
    (next: number) => {
      const clamped = Math.min(1.6, Math.max(0.5, Math.round(next * 20) / 20));
      setRateState(clamped);
      rateRef.current = clamped;
      // Restart current sentence at new speed if currently speaking or paused so the change is audible immediately.
      if ((state === "speaking" || state === "paused") && chunksRef.current.length > 0) {
        const wasPaused = state === "paused";
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
        window.setTimeout(() => {
          if (cancelledRef.current) return;
          speakChunkRef.current();
          if (wasPaused && "speechSynthesis" in window) {
            window.speechSynthesis.pause();
          }
        }, 50);
      }
    },
    [state],
  );

  const setVoiceURI = useCallback((next: string | null) => {
    voiceURIRef.current = next;
    setVoiceURIState(next);
  }, []);

  return {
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
  };
}
