"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Cable,
  Check,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  Lock,
  PackageOpen,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Wind,
} from "lucide-react";
import { LocalBackupReminder } from "@/components/LocalBackupReminder";
import { OfficialVideoCard } from "@/components/OfficialVideoCard";
import { PrinterGate } from "@/components/PrinterGate";
import { usePrinter, type SdSampleStatus } from "@/components/PrinterProvider";
import { SpeechControls } from "@/components/SpeechControls";
import { StepDiagram } from "@/components/StepDiagram";
import { allCuraGatesSatisfied, PLAYSMART_CURA_GATES } from "@/data/firstPrint";
import { EMISSIONS_SOURCES } from "@/data/safety";
import { OFFICIAL_VIDEOS } from "@/data/videos";
import { getSoftwareForPrinter } from "@/data/software";

const SD_OPTIONS: { value: SdSampleStatus; label: string }[] = [
  { value: "has-sample", label: "Yes — my card has a ready-made print file" },
  { value: "no-sample", label: "No sample file (or original card is missing)" },
  { value: "unknown", label: "I haven't checked the card yet" },
];

export default function FirstPrintPage() {
  const {
    hydrated,
    printerId,
    hasVerifiedPrinter,
    hasExpectedPrinter,
    expectedPrinterId,
    state,
    setFirstPrintSdStatus,
    toggleFirstPrintCheck,
  } = usePrinter();
  const [showSlicerAnyway, setShowSlicerAnyway] = useState(false);

  const sdStatus = state.firstPrintSdStatus;
  const isPlaySmart = hasVerifiedPrinter && printerId === "playsmart";
  const is250S = hasVerifiedPrinter && printerId === "modelsmart-250s";
  const gatesDone = allCuraGatesSatisfied(state.firstPrintChecklist);
  const gatesTicked = PLAYSMART_CURA_GATES.filter((g) => state.firstPrintChecklist[g.id]).length;
  const dennerUrl =
    getSoftwareForPrinter("playsmart").find((s) => s.id === "polaroid-smartprep")?.officialPageUrl ??
    "https://www.denner.group/uk#contact";

  const introSpeech =
    "My First Print. Step one: check the SD card that came in your printer's box. Copy everything on it to your computer first. If it already has a ready-made sample print file, you can print that without installing any slicer. If it does not, we will check what must be verified before slicing your own model.";

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="space-y-3">
        <p className="text-accent font-extrabold uppercase tracking-wider text-sm">Your first real object</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text">My First Print</h1>
        <p className="text-lg text-muted max-w-3xl">
          Check your original SD card first. If it has a genuine ready-made sample print, you don&apos;t need a slicer
          at all. One picture, one short explanation, one action at a time.
        </p>
        <SpeechControls text={introSpeech} compact />
      </div>

      {!hydrated ? (
        <div className="card p-8 text-muted" role="status">
          Loading your saved progress…
        </div>
      ) : !hasVerifiedPrinter ? (
        <div className="space-y-6">
          {hasExpectedPrinter && expectedPrinterId ? (
            <section className="card p-5 sm:p-6 border-2 border-amber/50 grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-5 items-center">
              <StepDiagram kind="parcel-waiting" />
              <div className="space-y-3">
                <span className="badge bg-amber-soft text-amber border-amber/50">
                  <PackageOpen className="h-4 w-4" aria-hidden="true" />
                  EXPECTED — NOT CONFIRMED YET
                </span>
                <h2 className="text-2xl font-extrabold text-text">Your printer hasn&apos;t arrived yet</h2>
                <p className="text-[1.08rem] text-text leading-relaxed">
                  You can design your first object and get your PC ready now. SD-card and printing steps unlock once
                  the printer is with you and you confirm its identification label and features.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                  <Link href="/printer" className="btn btn-primary btn-xl">
                    Open pre-arrival checklist
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                  <Link href="/first-project" className="btn btn-secondary btn-xl">
                    Design my first object
                  </Link>
                </div>
              </div>
            </section>
          ) : (
            <PrinterGate
              title="Confirm your printer to unlock First Print steps"
              reason="PlaySmart and ModelSmart 250S use different cards, slots and files. We never guess which machine is in front of you."
            />
          )}

          <section className="card p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-text mb-3">How any first print works</h2>
            <StepDiagram kind="slicer-pipeline" />
            <p className="mt-3 text-text">
              Easiest route: a <strong>ready-made print file</strong> already on the original SD card goes straight
              into the printer. Otherwise an <strong>.stl design</strong> must go through a slicer with{" "}
              <strong>verified</strong> settings for your exact printer first.
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-7">
          {/* STEP 1: Conditional SD sample check — never assume a sample file exists */}
          <section
            className="card p-5 sm:p-6 space-y-5"
            aria-labelledby="sd-check-heading"
            data-testid="first-print-sd-check"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-sm font-extrabold uppercase tracking-wider text-accent">Step 1 of 3</span>
              {sdStatus !== "unknown" && (
                <span className="badge bg-success-soft text-success border-success/40">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Card check answered
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 items-start">
              <StepDiagram kind="sd-sample-file" />
              <div className="space-y-4">
                <h2 id="sd-check-heading" className="text-2xl font-extrabold text-text">
                  Check the SD card that came in your box
                </h2>
                <p className="text-[1.1rem] leading-relaxed text-text">
                  {isPlaySmart ? (
                    <>
                      Some PlaySmart SD cards included a ready-made sample print, but{" "}
                      <strong>we cannot confirm yours has one</strong>. Put the card in your PC reader,{" "}
                      <strong>copy everything to a PC folder first</strong>, and look for a file ending in{" "}
                      <code className="font-bold text-accent">.gcode</code> — not{" "}
                      <code className="font-bold">.stl</code> (an .stl is only a design).
                    </>
                  ) : (
                    <>
                      Put the original 512 MB card in your PC reader and{" "}
                      <strong>copy everything to a PC folder first</strong>. Look for a Polaroid Prep installer or a
                      ready-made Polaroid print file — never format the card, because the 250S needs a card in its rear
                      slot at all times.
                    </>
                  )}
                </p>
                <div className="space-y-2.5" role="radiogroup" aria-label="Does your original SD card have a sample print file?">
                  {SD_OPTIONS.map((opt) => {
                    const active = sdStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setFirstPrintSdStatus(opt.value);
                          if (opt.value !== "has-sample") setShowSlicerAnyway(false);
                        }}
                        className={`w-full text-left btn btn-xl justify-start !whitespace-normal !h-auto py-3.5 ${
                          active ? "btn-primary" : "btn-secondary"
                        }`}
                        data-testid={`sd-status-${opt.value}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            active ? "border-current bg-current/20" : "border-muted"
                          }`}
                        >
                          {active && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
                        </span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {sdStatus === "unknown" && (
            <div className="card p-5 border-sky/40 bg-sky-soft flex items-start gap-3" role="note">
              <BookOpen className="h-6 w-6 text-sky shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-text">
                No rush — check the card on your PC first, then tap one of the three answers above. Never guess or
                format the original card.
              </p>
            </div>
          )}

          {/* BRANCH A: Genuine sample print file found */}
          {sdStatus === "has-sample" && !showSlicerAnyway && (
            <div className="space-y-6" data-testid="sample-print-path">
              <section className="card p-5 sm:p-6 space-y-5">
                <span className="text-sm font-extrabold uppercase tracking-wider text-accent">Step 2 of 3</span>
                <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 items-start">
                  <StepDiagram kind={isPlaySmart ? "sd-insert-front" : "sd-insert-back"} />
                  <div className="space-y-4">
                    <h2 className="text-2xl font-extrabold text-text">Put the card back and start the sample</h2>
                    <p className="text-[1.1rem] leading-relaxed text-text">
                      {isPlaySmart ? (
                        <>
                          Safely eject the card in Windows, then push it into the <strong>front</strong> slot with the{" "}
                          <strong>metal contacts facing UP</strong>. On the screen tap{" "}
                          <strong>New Print &gt; SD card &gt; your sample file &gt; Confirm</strong> (filament loaded
                          and bed levelled first — Lessons 4–5).
                        </>
                      ) : (
                        <>
                          Safely eject the card in Windows and push it into the <strong>BACK</strong> slot — it must
                          stay inserted. With PLA loaded and a fresh Z-Axis sheet fitted within the last 15 minutes,
                          tap <strong>Print</strong> on the top screen and choose your file.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleFirstPrintCheck("sample-started")}
                      aria-pressed={Boolean(state.firstPrintChecklist["sample-started"])}
                      className={`btn btn-xl w-full sm:w-auto ${
                        state.firstPrintChecklist["sample-started"] ? "btn-secondary !border-success/60 text-success" : "btn-primary"
                      }`}
                      data-testid="toggle-sample-started"
                    >
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      {state.firstPrintChecklist["sample-started"]
                        ? "Sample print started — ticked"
                        : "Mark: my sample print has started"}
                    </button>
                    <div>
                      <Link href="/learn/printing" className="inline-flex items-center gap-1.5 font-bold text-accent hover:underline">
                        Need every screen? Open Lesson 10 (Printing)
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
                {isPlaySmart && <OfficialVideoCard video={OFFICIAL_VIDEOS["playsmart-print"]} />}
              </section>

              <section className="card p-5 sm:p-6 space-y-5">
                <span className="text-sm font-extrabold uppercase tracking-wider text-accent">Step 3 of 3</span>
                <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 items-start">
                  <StepDiagram kind="airflow-distance" />
                  <div className="space-y-4">
                    <h2 className="text-2xl font-extrabold text-text flex items-center gap-2">
                      <Wind className="h-6 w-6 text-sky" aria-hidden="true" />
                      Watch the first layer, then step back
                    </h2>
                    <p className="text-[1.1rem] leading-relaxed text-text">
                      Stay until the whole bottom outline sticks flat. Then step away into ventilated space and check
                      periodically from a distance — even PLA releases invisible ultrafine particles and vapours, so
                      don&apos;t sit beside the printer watching it.
                    </p>
                    <p className="text-sm text-muted">
                      Sources:{" "}
                      <a
                        href={EMISSIONS_SOURCES.hseRR1146.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent font-bold underline"
                      >
                        HSE RR1146 (2019)
                      </a>{" "}
                      &amp;{" "}
                      <a
                        href={EMISSIONS_SOURCES.nioshSummary.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent font-bold underline"
                      >
                        NIOSH Safe 3D Printing (2024)
                      </a>
                      . When finished, let the bed cool completely before lifting your object off.
                    </p>
                    <Link href="/projects" className="btn btn-primary btn-xl w-full sm:w-auto">
                      Log my finished print &amp; add a photo
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                {isPlaySmart && <OfficialVideoCard video={OFFICIAL_VIDEOS["playsmart-remove-model"]} />}
              </section>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowSlicerAnyway(true)}
                  className="text-sm font-bold text-muted hover:text-accent underline"
                >
                  Sample finished? See what must be verified before slicing your own model
                </button>
              </div>
            </div>
          )}

          {/* BRANCH B: No sample file — PlaySmart Cura verification gates OR 250S Prep requirement */}
          {(sdStatus === "no-sample" || showSlicerAnyway) && (
            <div className="space-y-6" data-testid="no-sample-path">
              {isPlaySmart ? (
                <>
                  <div className="card p-5 sm:p-6 border-2 border-amber/50 bg-amber-soft/50 space-y-2">
                    <h2 className="text-2xl font-extrabold text-text flex items-center gap-2.5">
                      <ShieldAlert className="h-7 w-7 text-amber shrink-0" aria-hidden="true" />
                      Step 2 of 3 — No sample file? Verify these 3 things before Cura
                    </h2>
                    <p className="text-text text-[1.05rem]">
                      Your physical printer label is already confirmed. Before printing anything sliced in Cura 5.14.0,
                      all three checks below must be genuinely true. Never invent temperatures or copy forum G-code.
                    </p>
                  </div>

                  {PLAYSMART_CURA_GATES.map((gate) => {
                    const done = Boolean(state.firstPrintChecklist[gate.id]);
                    return (
                      <section
                        key={gate.id}
                        className={`card p-5 sm:p-6 border-2 ${done ? "border-success/50" : "border-border"}`}
                        data-testid={`cura-gate-${gate.id}`}
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
                          <StepDiagram kind={gate.diagram} />
                          <div className="space-y-4">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-text">{gate.title}</h3>
                            <p className="text-[1.08rem] leading-relaxed text-text">{gate.explanation}</p>
                            <p className="text-xs font-semibold text-muted flex items-center gap-1.5">
                              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              {gate.source}
                            </p>
                            <button
                              type="button"
                              onClick={() => toggleFirstPrintCheck(gate.id)}
                              aria-pressed={done}
                              className={`btn btn-xl w-full ${done ? "btn-secondary !border-success/60 text-success" : "btn-primary"}`}
                              data-testid={`toggle-gate-${gate.id}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-md border-2 ${
                                  done ? "bg-success text-[#062612] border-success" : "border-current"
                                }`}
                              >
                                {done && <Check className="h-4 w-4" strokeWidth={3} />}
                              </span>
                              {done ? "Verified — tap to untick" : gate.actionLabel}
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  })}

                  {/* Step 3 status: locked until all 3 gates genuinely ticked */}
                  {!gatesDone ? (
                    <section
                      className="card p-5 sm:p-6 border-2 border-rose/45 space-y-4"
                      data-testid="cura-slicing-paused"
                    >
                      <span className="badge bg-rose/15 text-rose border-rose/40">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        Step 3 of 3 — {gatesTicked} of {PLAYSMART_CURA_GATES.length} checks verified
                      </span>
                      <h3 className="text-2xl font-extrabold text-text">
                        Slicing for printing stays paused until all 3 are verified
                      </h3>
                      <p className="text-[1.08rem] text-text leading-relaxed">
                        You can still design models in Tinkercad, download STLs and preview them in 3D in My Projects
                        right now. To print your own sliced file, ask Denner UK (current owner of the EBP/Polaroid 3D
                        brands) for the official PlaySmart Cura profiles and verified start/end G-code.
                      </p>
                      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                        <a
                          href={dennerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-xl"
                        >
                          Contact Denner UK for official profiles
                          <ExternalLink className="h-5 w-5" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <Link href="/downloads#ultimaker-cura" className="btn btn-secondary btn-xl">
                          Read Cura compatibility details
                        </Link>
                      </div>
                    </section>
                  ) : (
                    <section
                      className="card p-5 sm:p-6 border-2 border-success/55 bg-success-soft/50 space-y-4"
                      data-testid="cura-slicing-unlocked"
                    >
                      <span className="badge bg-success-soft text-success border-success/50">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Step 3 of 3 — all 3 checks ticked
                      </span>
                      <h3 className="text-2xl font-extrabold text-text">Ready to slice with your verified settings</h3>
                      <p className="text-[1.08rem] text-text leading-relaxed">
                        Lesson 9 walks you through layer height, infill, supports and brim one screen at a time. Keep
                        your verified Polaroid start/end G-code and material temperatures in place when saving.
                      </p>
                      <Link href="/learn/preparing-a-print" className="btn btn-primary btn-xl">
                        Open Lesson 9: Preparing a print
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </Link>
                    </section>
                  )}
                </>
              ) : is250S ? (
                <section className="card p-5 sm:p-6 border-2 border-amber/50 space-y-5">
                  <span className="text-sm font-extrabold uppercase tracking-wider text-amber">Step 2 of 3</span>
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
                    <StepDiagram kind="official-download" />
                    <div className="space-y-4">
                      <h2 className="text-2xl font-extrabold text-text">The 250S needs Polaroid Prep + a chipped cartridge</h2>
                      <p className="text-[1.1rem] leading-relaxed text-text">
                        Cura and PrusaSlicer cannot make ModelSmart 250S print files or read its cartridge chip. Check
                        your copied SD backup for a Polaroid Prep installer; if it isn&apos;t there, contact Denner UK
                        with your PL-250 serial number.
                      </p>
                      <p className="rounded-xl border border-amber/45 bg-amber-soft p-3.5 text-sm font-semibold text-text">
                        Polaroid Prep only listed Windows 7/8/10. Windows 11 support is unverified — never disable
                        Windows security or SmartScreen to force an old driver.
                      </p>
                      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                        <a href={dennerUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-xl">
                          Contact Denner UK
                          <ExternalLink className="h-5 w-5" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <Link href="/downloads#polaroid-prep" className="btn btn-secondary btn-xl">
                          Polaroid Prep status
                        </Link>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Choose what to make first — keeps decorative pot strictly non-functional */}
      <section className="card p-5 sm:p-6 space-y-4" aria-labelledby="choose-object-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber">Next: choose your object</p>
            <h2 id="choose-object-heading" className="text-2xl font-extrabold text-text">
              What will you make on My First Project?
            </h2>
          </div>
          <Link href="/first-project" className="btn btn-secondary shrink-0">
            <Sparkles className="h-5 w-5 text-amber" aria-hidden="true" />
            Open My First Project
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/first-project" className="rounded-2xl border border-border bg-elevated p-4 hover:border-accent transition-colors">
            <Smartphone className="h-7 w-7 text-accent" aria-hidden="true" />
            <h3 className="mt-2 font-extrabold text-text text-lg">Phone stand</h3>
            <p className="mt-1 text-sm text-muted">Genuinely useful desk stand with a charging-cable gap. No supports.</p>
          </Link>
          <Link href="/first-project" className="rounded-2xl border border-border bg-elevated p-4 hover:border-accent transition-colors">
            <Cable className="h-7 w-7 text-accent" aria-hidden="true" />
            <h3 className="mt-2 font-extrabold text-text text-lg">Cable organiser</h3>
            <p className="mt-1 text-sm text-muted">Chunky desk block with five slots that stop leads sliding away.</p>
          </Link>
          <Link href="/first-project" className="rounded-2xl border border-amber/40 bg-amber-soft/50 p-4 hover:border-amber transition-colors">
            <CircleDot className="h-7 w-7 text-amber" aria-hidden="true" />
            <h3 className="mt-2 font-extrabold text-text text-lg">Two-part pot &amp; lid</h3>
            <p className="mt-1 text-sm text-text font-semibold">
              Learning geometry only: smooth walls, NO teeth. Never for grinding, food, herbs or inhalation.
            </p>
          </Link>
        </div>
      </section>

      <LocalBackupReminder compact />
    </div>
  );
}
