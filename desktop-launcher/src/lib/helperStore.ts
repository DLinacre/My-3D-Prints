import { useCallback, useState } from "react";
import type { PrinterId } from "@shared/printers";

export const DEFAULT_SITE_URL =
  import.meta.env.VITE_MY3DPRINTS_SITE_URL?.trim() ||
  "https://github.com/DLinacre/My-3D-Prints";

export const CHECKLIST_ITEMS = [
  { id: "printer-placed", text: "Printer is on a flat, sturdy surface away from curtains and edges" },
  { id: "serial-found", text: "I found my serial number (without lifting a heavy printer alone)" },
  { id: "sd-checked", text: "I checked the original Polaroid SD card for test files / installers" },
  { id: "filament-ready", text: "I have verified filament (PLA first) matching my exact model" },
  { id: "software-ready", text: "I have Tinkercad (or an STL) and verified slicing software / test files" },
] as const;

export interface HelperState {
  printerId: PrinterId | null;
  checklist: Record<string, boolean>;
  siteUrl: string;
}

const STORAGE_KEY = "my3dprints:windows-helper:v1";

function isPrinterId(value: unknown): value is PrinterId {
  return (
    value === "playsmart" ||
    value === "modelsmart-250s" ||
    value === "other-polaroid" ||
    value === "unsure"
  );
}

function loadInitial(): HelperState {
  const fallback: HelperState = {
    printerId: null,
    checklist: {},
    siteUrl: DEFAULT_SITE_URL,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HelperState>;
    const checklist: Record<string, boolean> = {};
    if (parsed.checklist && typeof parsed.checklist === "object") {
      for (const item of CHECKLIST_ITEMS) {
        checklist[item.id] = parsed.checklist[item.id] === true;
      }
    }
    return {
      printerId: isPrinterId(parsed.printerId) ? parsed.printerId : null,
      checklist,
      siteUrl:
        typeof parsed.siteUrl === "string" && /^https?:\/\//i.test(parsed.siteUrl)
          ? parsed.siteUrl
          : DEFAULT_SITE_URL,
    };
  } catch {
    return fallback;
  }
}

export function useHelperState() {
  const [state, setState] = useState<HelperState>(loadInitial);

  const persist = useCallback((updater: (prev: HelperState) => HelperState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // WebView storage full/blocked: keep working in memory.
      }
      return next;
    });
  }, []);

  const setPrinterId = useCallback(
    (printerId: PrinterId | null) => persist((prev) => ({ ...prev, printerId })),
    [persist],
  );

  const toggleChecklist = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        checklist: { ...prev.checklist, [id]: !prev.checklist[id] },
      })),
    [persist],
  );

  const setSiteUrl = useCallback(
    (siteUrl: string) => persist((prev) => ({ ...prev, siteUrl })),
    [persist],
  );

  return { state, setPrinterId, toggleChecklist, setSiteUrl };
}
