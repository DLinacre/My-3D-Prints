"use client";

import { useSyncExternalStore } from "react";

export interface StoredSnapshot<T> {
  value: T;
  hydrated: boolean;
}

/**
 * Creates a localStorage-backed external store compatible with React 19 useSyncExternalStore.
 * - Server snapshot returns defaults with hydrated=false (no hydration mismatch).
 * - Client snapshot lazily reads localStorage once, caches in memory, and notifies subscribers.
 * - Synchronises across browser tabs via the `storage` event.
 */
export function createLocalStorageStore<T extends object>(key: string, defaults: T, sanitise: (raw: unknown) => T) {
  let cached: T | null = null;
  let cachedRaw: string | null | undefined = undefined;
  const listeners = new Set<() => void>();
  let listeningToStorage = false;
  const serverSnapshot: StoredSnapshot<T> = Object.freeze({ value: defaults, hydrated: false });
  let clientSnapshot: StoredSnapshot<T> = { value: defaults, hydrated: true };

  function readFromStorage(): T {
    if (typeof window === "undefined") return defaults;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cached ?? defaults;
    }
    if (cached !== null && raw === cachedRaw) return cached;
    cachedRaw = raw;
    if (!raw) {
      cached = defaults;
      return defaults;
    }
    try {
      cached = sanitise(JSON.parse(raw));
    } catch {
      cached = defaults;
    }
    return cached;
  }

  function getClientSnapshot(): StoredSnapshot<T> {
    const value = readFromStorage();
    if (clientSnapshot.value !== value) {
      clientSnapshot = { value, hydrated: true };
    }
    return clientSnapshot;
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    if (!listeningToStorage && typeof window !== "undefined") {
      listeningToStorage = true;
      window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null) {
          listeners.forEach((l) => l());
        }
      });
    }
    return () => {
      listeners.delete(listener);
    };
  }

  function update(updater: (prev: T) => T): T {
    const next = updater(readFromStorage());
    const serialised = JSON.stringify(next);
    try {
      window.localStorage.setItem(key, serialised);
      cachedRaw = serialised;
    } catch {
      // Storage may be full or blocked; keep working in memory for this session.
      cachedRaw = undefined;
    }
    cached = next;
    clientSnapshot = { value: next, hydrated: true };
    listeners.forEach((l) => l());
    return next;
  }

  function reset(): T {
    return update(() => defaults);
  }

  return {
    useStore: (): StoredSnapshot<T> => useSyncExternalStore(subscribe, getClientSnapshot, () => serverSnapshot),
    update,
    reset,
  };
}

const noopSubscribe = () => () => {};

/** Reads a client-only browser value (navigator, matchMedia, speechSynthesis) with a safe server fallback. */
export function useClientValue<T>(getClient: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, getClient, () => serverValue);
}
