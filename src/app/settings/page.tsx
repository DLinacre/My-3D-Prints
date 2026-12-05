"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  ExternalLink,
  Info,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
  Trash2,
  Type,
  Volume2,
  Waves,
} from "lucide-react";
import { usePreferences, type TextSize, type ThemeMode } from "@/components/PreferencesProvider";
import { usePrinter } from "@/components/PrinterProvider";
import { SpeechControls } from "@/components/SpeechControls";
import { InstallPWAButton } from "@/components/PWA";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { ImportBackupControl } from "@/components/ProjectDialogs";
import { clearAllData } from "@/lib/db";
import { LAST_VERIFIED_DATE } from "@/data/printers";

export default function SettingsPage() {
  const router = useRouter();
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  const { resetAllProgress } = usePrinter();
  const { showToast } = useToast();

  const [eraseOpen, setEraseOpen] = useState(false);
  const [resetProgressOpen, setResetProgressOpen] = useState(false);
  const [eraseText, setEraseText] = useState("");
  const [erasing, setErasing] = useState(false);

  const themes: { id: ThemeMode; label: string; desc: string; icon: typeof Moon }[] = [
    { id: "graphite", label: "Dark graphite (default)", desc: "Low glare — comfortable next to a bright printer screen.", icon: Moon },
    { id: "light", label: "Light mode", desc: "Dark text on a clean light background.", icon: Sun },
  ];

  const sizes: { id: TextSize; label: string; sample: string }[] = [
    { id: "normal", label: "Comfortable", sample: "17 px base text" },
    { id: "large", label: "Large", sample: "19 px base text" },
    { id: "xlarge", label: "Extra large", sample: "21 px base text" },
  ];

  return (
    <div className="space-y-7 max-w-4xl">
      <div>
        <p className="text-accent font-extrabold uppercase tracking-wider text-sm">Accessibility &amp; data</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">Settings</h1>
        <p className="mt-2 text-lg text-muted">
          Make the text and voice comfortable for you. Changes save automatically on this device.
        </p>
      </div>

      {/* Appearance */}
      <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading" className="text-2xl font-extrabold text-text flex items-center gap-2">
          <Sun className="h-6 w-6 text-amber" aria-hidden="true" />
          Colours &amp; brightness
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {themes.map((t) => {
            const Icon = t.icon;
            const active = preferences.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => updatePreferences({ theme: t.id })}
                aria-pressed={active}
                className={`rounded-2xl border-2 p-4 text-left flex items-start gap-3 ${
                  active ? "border-accent bg-accent-soft" : "border-border bg-bg"
                }`}
              >
                <Icon className="h-6 w-6 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block font-extrabold text-text">{t.label}</span>
                  <span className="block text-sm text-muted mt-0.5">{t.desc}</span>
                </span>
                {active && <Check className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Text size & motion */}
      <section className="card p-5 sm:p-6 space-y-5" aria-labelledby="text-heading">
        <h2 id="text-heading" className="text-2xl font-extrabold text-text flex items-center gap-2">
          <Type className="h-6 w-6 text-accent" aria-hidden="true" />
          Text size &amp; motion
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label="Text size">
          {sizes.map((s) => {
            const active = preferences.textSize === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => updatePreferences({ textSize: s.id })}
                aria-pressed={active}
                className={`rounded-2xl border-2 p-4 text-left ${
                  active ? "border-accent bg-accent-soft" : "border-border bg-bg"
                }`}
                data-testid={`text-size-${s.id}`}
              >
                <span className="block font-extrabold text-text text-lg">{s.label}</span>
                <span className="block text-sm text-muted mt-0.5">{s.sample}</span>
              </button>
            );
          })}
        </div>

        <label className="flex items-start gap-3.5 rounded-2xl border border-border bg-bg p-4 cursor-pointer">
          <Waves className="h-6 w-6 text-sky shrink-0 mt-0.5" aria-hidden="true" />
          <span className="flex-1">
            <span className="block font-extrabold text-text">Reduce animations</span>
            <span className="block text-sm text-muted mt-0.5">
              Stops pulsing and flowing arrows in diagrams. Your system &quot;reduce motion&quot; setting is also respected automatically.
            </span>
          </span>
          <input
            type="checkbox"
            checked={preferences.reduceMotion}
            onChange={(e) => updatePreferences({ reduceMotion: e.target.checked })}
            className="mt-1 h-6 w-6 accent-[var(--accent)]"
          />
        </label>
      </section>

      {/* Read aloud */}
      <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="voice-heading">
        <h2 id="voice-heading" className="text-2xl font-extrabold text-text flex items-center gap-2">
          <Volume2 className="h-6 w-6 text-sky" aria-hidden="true" />
          Read-aloud voice &amp; speed
        </h2>
        <p className="text-muted">
          Uses the voices already built into Windows 11, Microsoft Edge, Chrome, Android or iOS. Nothing is uploaded to
          the internet. Choose your preferred voice and speaking speed below — every lesson uses them.
        </p>
        <SpeechControls
          text="Hello! Welcome to My 3D Prints. Take one small step at a time. You can pause me, resume me, or slow me down whenever you like."
        />
      </section>

      {/* App install */}
      <section className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-text">Install as an app</h2>
          <p className="text-muted mt-1">Works offline for pages you have visited. Free, no Microsoft Store needed.</p>
        </div>
        <InstallPWAButton />
      </section>

      {/* Data management */}
      <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="data-heading">
        <h2 id="data-heading" className="text-2xl font-extrabold text-text">Your data &amp; progress</h2>
        <p className="text-muted">
          All projects, photos and settings stay in this browser on this device. Export a backup before clearing browser
          data or switching PCs.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/files" className="btn btn-primary">
            Back up everything
          </Link>
          <ImportBackupControl />
          <button type="button" onClick={() => setResetProgressOpen(true)} className="btn btn-secondary">
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Reset course progress
          </button>
          <button type="button" onClick={resetPreferences} className="btn btn-ghost">
            Reset display &amp; voice defaults
          </button>
        </div>
      </section>

      {/* Danger zone */}
      <section className="card p-5 sm:p-6 border-rose/40 space-y-3">
        <h2 className="text-xl font-extrabold text-rose flex items-center gap-2">
          <Trash2 className="h-5 w-5" aria-hidden="true" />
          Erase all local data
        </h2>
        <p className="text-muted">
          Deletes every saved project, 3D file, photo, print log, backup history and lesson progress stored by My 3D
          Prints in this browser.
        </p>
        <button type="button" onClick={() => { setEraseText(""); setEraseOpen(true); }} className="btn btn-danger">
          Erase all My 3D Prints data…
        </button>
      </section>

      {/* Honest verification & privacy note */}
      <section className="card p-5 sm:p-6 space-y-3 text-sm">
        <h2 className="text-lg font-extrabold text-text flex items-center gap-2">
          <Info className="h-5 w-5 text-accent" aria-hidden="true" />
          About verification &amp; privacy
        </h2>
        <p className="text-muted">
          Printer specifications and lesson page references were checked against the Polaroid PlaySmart User Guide
          (2019) and Polaroid ModelSmart 250S User Guide (2016). Software links and release versions were last checked on{" "}
          <strong className="text-text">{LAST_VERIFIED_DATE}</strong>. Where official Polaroid downloads or Windows 11
          support cannot be verified, My 3D Prints shows <strong>NO VERIFIED INFORMATION</strong> or{" "}
          <strong>NO DATA AVAILABLE</strong> rather than guessing.
        </p>
        <p className="text-muted">
          My 3D Prints is an independent, free community learning tool and is not affiliated with or endorsed by
          Polaroid, Environmental Business Products Ltd, Denner Group, Autodesk or UltiMaker.
        </p>
        <a
          href="https://github.com/DLinacre/My-3D-Prints"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-accent hover:underline"
        >
          Open-source repository on GitHub
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      {/* Reset progress modal */}
      <Modal
        open={resetProgressOpen}
        onClose={() => setResetProgressOpen(false)}
        title="Reset course progress?"
        description="Your projects, files and photos are kept. Only lesson ticks and step positions reset."
      >
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button type="button" onClick={() => setResetProgressOpen(false)} className="btn btn-secondary" data-autofocus>Cancel</button>
          <button
            type="button"
            onClick={() => {
              resetAllProgress();
              setResetProgressOpen(false);
              showToast("Course progress reset. Your printer choice is kept.", "success");
            }}
            className="btn btn-primary"
          >
            Reset course progress
          </button>
        </div>
      </Modal>

      {/* Erase data modal */}
      <Modal
        open={eraseOpen}
        onClose={() => setEraseOpen(false)}
        dismissible={!erasing}
        title="Erase ALL data on this device?"
        description="This cannot be undone without a .my3dprint backup file."
      >
        <div className="space-y-4">
          <p className="rounded-xl bg-rose-soft border border-rose/40 p-4 text-rose font-semibold flex items-start gap-2">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            Type ERASE below to confirm you want to permanently delete all projects, files, photos and progress.
          </p>
          <label htmlFor="erase-confirm" className="label-text">Type ERASE</label>
          <input
            id="erase-confirm"
            data-autofocus
            className="input-field"
            value={eraseText}
            onChange={(e) => setEraseText(e.target.value)}
            autoComplete="off"
          />
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button type="button" onClick={() => setEraseOpen(false)} className="btn btn-secondary">Cancel</button>
            <button
              type="button"
              disabled={eraseText !== "ERASE" || erasing}
              onClick={async () => {
                setErasing(true);
                try {
                  await clearAllData();
                  resetAllProgress();
                  window.localStorage.removeItem("my3dprints:state:v1");
                  showToast("All local data erased.", "info");
                  router.replace("/");
                  router.refresh();
                } catch {
                  showToast("Could not erase local data. Try again.", "error");
                  setErasing(false);
                }
              }}
              className="btn btn-danger"
              data-testid="confirm-erase-data"
            >
              Permanently erase everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
