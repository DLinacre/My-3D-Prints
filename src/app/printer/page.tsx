"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  PackageOpen,
  Printer as PrinterIcon,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { PRINTERS, type PrinterId, type VerifiedPrinterId } from "@/data/printers";
import { usePrinter } from "@/components/PrinterProvider";
import { PreArrivalChecklist } from "@/components/PreArrivalChecklist";
import { StepDiagram } from "@/components/StepDiagram";
import { SpeechControls } from "@/components/SpeechControls";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { NoDataBadge, NoVerifiedBadge, ValueOrNoData, VerifiedBadge } from "@/components/StatusBadge";
import { deleteMeta, getMeta, setMeta, validatePhotoFile } from "@/lib/db";

type WizardView = "choose" | "not-sure" | "not-arrived" | "other" | "confirm";

export default function PrinterPage() {
  const {
    hydrated,
    printer,
    printerId,
    hasVerifiedPrinter,
    hasExpectedPrinter,
    expectedPrinterId,
    state,
    selectPrinter,
    setExpectedPrinter,
    clearPrinter,
    setSerialNote,
  } = usePrinter();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<WizardView>("choose");
  const [candidate, setCandidate] = useState<VerifiedPrinterId | null>(null);
  const [physicalConfirmed, setPhysicalConfirmed] = useState(false);
  const [customName, setCustomName] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [labelPhotoUrl, setLabelPhotoUrl] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    getMeta<Blob>("printer-label-photo")
      .then((blob) => {
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setLabelPhotoUrl(objectUrl);
        }
      })
      .catch(() => undefined);
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    const err = validatePhotoFile(file);
    if (err) {
      showToast(err, "error");
      return;
    }
    try {
      await setMeta("printer-label-photo", file);
      if (labelPhotoUrl) URL.revokeObjectURL(labelPhotoUrl);
      setLabelPhotoUrl(URL.createObjectURL(file));
      showToast("Saved your label photo privately on this device.", "success");
    } catch {
      showToast("Could not save that photo in local storage.", "error");
    }
  };

  const openConfirm = (id: VerifiedPrinterId) => {
    setCandidate(id);
    setPhysicalConfirmed(false);
    setView("confirm");
  };

  const saveExpected = (id: VerifiedPrinterId) => {
    setExpectedPrinter(id);
    setCandidate(null);
    setPhysicalConfirmed(false);
    setEditing(false);
    setView("choose");
    showToast(
      `Saved as EXPECTED: ${PRINTERS[id].name} — NOT confirmed yet. Loading, calibration and printing lessons stay locked until you check the real printer's label.`,
      "info",
    );
  };

  const confirmSelection = (id: PrinterId, otherName = "") => {
    selectPrinter(id, otherName);
    setCandidate(null);
    setPhysicalConfirmed(false);
    setEditing(false);
    setView("choose");
    if (id === "playsmart" || id === "modelsmart-250s") {
      showToast(`Saved: ${PRINTERS[id].name}. Lessons and downloads now match your machine.`, "success");
    } else {
      showToast("Saved. Model-specific settings will show NO VERIFIED INFORMATION.", "info");
    }
  };

  if (!hydrated) {
    return <p className="text-muted">Loading your printer details…</p>;
  }

  // ---- Profile view when a printer is already chosen and user isn't editing ----
  if (printerId && !editing) {
    return (
      <div className="space-y-7 max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {hasVerifiedPrinter ? <VerifiedBadge label="VERIFIED FROM USER GUIDE" /> : <NoVerifiedBadge />}
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-text">
              {printerId === "other-polaroid" && state.customModelName
                ? state.customModelName
                : printer.name}
            </h1>
            <p className="mt-2 text-lg text-muted">{printer.tagline}</p>
          </div>
          <button type="button" onClick={() => setEditing(true)} className="btn btn-secondary shrink-0">
            Change printer
          </button>
        </div>

        {!hasVerifiedPrinter && (
          <div className="card p-5 border-amber/50 bg-amber-soft">
            <p className="font-extrabold text-amber text-lg">NO VERIFIED INFORMATION for this model</p>
            <p className="mt-1 text-text">
              We only show machine-specific instructions for the Polaroid PlaySmart (PL-1001-00) and ModelSmart 250S
              (PL-1000-00). Please follow your own printed manual for filament, bed preparation and software.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-text">Verified specifications</h2>
            <dl className="mt-4 divide-y divide-border">
              {[
                {
                  label: "Model number",
                  value: printer.modelNumber ? <ValueOrNoData value={printer.modelNumber} /> : <NoVerifiedBadge />,
                },
                {
                  label: "Maximum object size (W × D × H)",
                  value: printer.specs.buildVolumeMm ? (
                    <ValueOrNoData
                      value={`${printer.specs.buildVolumeMm.x} × ${printer.specs.buildVolumeMm.y} × ${printer.specs.buildVolumeMm.z}`}
                      suffix=" mm"
                    />
                  ) : (
                    <NoVerifiedBadge />
                  ),
                },
                {
                  label: "Filament thickness",
                  value: printer.specs.filamentDiameterMm ? (
                    <ValueOrNoData value={printer.specs.filamentDiameterMm} suffix=" mm" />
                  ) : (
                    <NoVerifiedBadge />
                  ),
                },
                {
                  label: "Nozzle opening",
                  value: printer.specs.nozzleDiameterMm ? (
                    <ValueOrNoData value={printer.specs.nozzleDiameterMm} suffix=" mm" />
                  ) : (
                    <NoVerifiedBadge />
                  ),
                },
                {
                  label: "Heated print bed",
                  value:
                    printer.specs.heatedBed === null ? (
                      <NoVerifiedBadge />
                    ) : (
                      <ValueOrNoData value={printer.specs.heatedBed ? "Yes" : "No (uses Z-Axis sheets)"} />
                    ),
                },
                {
                  label: "Layer height range",
                  value: printer.specs.layerHeightMicrons ? (
                    <ValueOrNoData
                      value={`${printer.specs.layerHeightMicrons.min / 1000}–${printer.specs.layerHeightMicrons.max / 1000}`}
                      suffix=" mm"
                    />
                  ) : (
                    <NoVerifiedBadge />
                  ),
                },
                {
                  label: "Accepted design files",
                  value:
                    printer.acceptedModelFormats.length > 0 ? (
                      <ValueOrNoData value={printer.acceptedModelFormats.join(", ")} />
                    ) : (
                      <NoVerifiedBadge />
                    ),
                },
              ].map((row) => (
                <div key={row.label} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <dt className="text-muted font-semibold">{row.label}</dt>
                  <dd className="sm:text-right">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 rounded-xl bg-elevated p-4">
              <p className="font-bold text-text">Levelling &amp; calibration</p>
              <p className="text-muted mt-1">{printer.specs.levellingSummary}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-5 sm:p-6">
              <h2 className="text-xl font-extrabold text-text">Plastic you can use</h2>
              {printer.supportedMaterials.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {printer.supportedMaterials.map((m) => (
                    <li key={m.name} className="rounded-xl bg-elevated p-4">
                      <p className="font-extrabold text-accent text-lg">{m.name}</p>
                      <p className="text-sm text-text font-semibold mt-0.5">{m.packaging}</p>
                      <p className="text-sm text-muted mt-1">{m.notes}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3">
                  <NoDataBadge />
                </p>
              )}
              <p className="mt-4 text-sm text-amber font-semibold">{printer.unsupportedMaterialNote}</p>
            </div>

            <div className="card p-5 sm:p-6">
              <h2 className="text-xl font-extrabold text-text">Your serial number &amp; label photo</h2>
              <p className="mt-1 text-sm text-muted">{printer.labelLocation}</p>
              {printer.labelSafety && (
                <p className="mt-2 flex items-start gap-2 text-sm font-semibold text-amber">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  {printer.labelSafety}
                </p>
              )}
              <label htmlFor="serial-note" className="label-text mt-4">
                Serial number (kept only on this device)
              </label>
              <input
                id="serial-note"
                className="input-field"
                value={state.serialNote}
                onChange={(e) => setSerialNote(e.target.value)}
                placeholder={printerId === "modelsmart-250s" ? "e.g. PL-250-…" : "Type or leave blank"}
                maxLength={80}
              />

              <div className="mt-4">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  capture="environment"
                  className="sr-only"
                  aria-label="Add a photo of your printer label"
                  onChange={(e) => void handlePhoto(e.target.files?.[0])}
                />
                {labelPhotoUrl ? (
                  <div className="space-y-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={labelPhotoUrl}
                      alt="Your saved printer serial or model label"
                      className="w-full max-h-64 object-contain rounded-xl border border-border bg-bg"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => photoInputRef.current?.click()} className="btn btn-secondary !min-h-10 !py-1.5 !text-sm">
                        Replace photo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteMeta("printer-label-photo");
                          URL.revokeObjectURL(labelPhotoUrl);
                          setLabelPhotoUrl(null);
                          showToast("Label photo removed.", "info");
                        }}
                        className="btn btn-ghost !min-h-10 !py-1.5 !text-sm"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Remove photo
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => photoInputRef.current?.click()} className="btn btn-secondary mt-2">
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    Add photo of label
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {hasVerifiedPrinter && (
          <div className="card p-5 sm:p-6 border-amber/45 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-text">
                Slicer software status: {printer.officialSlicerName}
              </h2>
              <span className="badge bg-amber-soft text-amber border-amber/50">No verified drop-in replacement</span>
            </div>
            <p className="text-text leading-relaxed">{printer.alternativeSlicerNote}</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/first-print" className="btn btn-primary">
                Open First Print checklist
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/downloads" className="btn btn-secondary">
                Software Download Centre
              </Link>
            </div>
          </div>
        )}

        {hasVerifiedPrinter && printer.manual && (
          <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-text">{printer.manual.title}</h2>
              <p className="text-sm text-muted mt-1">{printer.manual.archivedCopyNote}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={printer.manual.referenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Read manual online
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/learn/setting-up-the-printer" className="btn btn-primary">
                Start setup lesson
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        <div className="pt-2">
          <button type="button" onClick={() => setShowResetConfirm(true)} className="text-sm font-semibold text-muted hover:text-rose underline">
            Clear printer choice
          </button>
        </div>

        <Modal
          open={showResetConfirm}
          onClose={() => setShowResetConfirm(false)}
          title="Clear your printer choice?"
          description="Your projects and general lessons are kept. Machine-specific lesson progress will reset."
        >
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button type="button" onClick={() => setShowResetConfirm(false)} className="btn btn-secondary" data-autofocus>
              Keep my printer
            </button>
            <button
              type="button"
              onClick={() => {
                clearPrinter();
                setShowResetConfirm(false);
                setEditing(true);
                setView("choose");
                showToast("Printer choice cleared.", "info");
              }}
              className="btn btn-danger"
            >
              Clear printer choice
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  // ---- Expected printer ("not arrived yet") — NEVER confirmed, machine lessons stay locked ----
  if (!printerId && hasExpectedPrinter && expectedPrinterId && !editing) {
    const expectedProfile = PRINTERS[expectedPrinterId];
    return (
      <div className="space-y-7 max-w-6xl">
        <div className="card p-5 sm:p-7 border-2 border-amber/55 bg-amber-soft/40">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-3 min-w-0 flex-1">
              <span
                className="badge bg-amber-soft text-amber border-amber/60"
                data-testid="expected-printer-badge"
              >
                <PackageOpen className="h-4 w-4" aria-hidden="true" />
                EXPECTED — NOT CONFIRMED YET
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-text">
                Expecting a {expectedProfile.name}
              </h1>
              <p className="text-lg text-text max-w-3xl leading-relaxed">
                You told us you believe a <strong>{expectedProfile.name} ({expectedProfile.modelNumber})</strong> is
                on its way. Until you physically check the real machine&apos;s identification label and features,
                loading, calibration and printing instructions stay{" "}
                <strong className="text-amber">locked</strong>.
              </p>
              <p className="text-muted">
                Meanwhile you can use Lesson 1 (What is a 3D printer?), Lessons 7–8 (finding &amp; designing models),
                My Projects and this pre-arrival checklist.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 shrink-0 lg:w-72">
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  openConfirm(expectedPrinterId);
                }}
                className="btn btn-primary btn-xl w-full"
                data-testid="printer-arrived-button"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                My printer has arrived — check label
              </button>
              <button
                type="button"
                onClick={() => {
                  setView("choose");
                  setEditing(true);
                }}
                className="btn btn-secondary w-full"
              >
                Change expected model
              </button>
            </div>
          </div>

          <details className="mt-5 rounded-xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-extrabold text-text">
              Verified original box contents ({expectedProfile.boxContentsSource})
            </summary>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 list-none p-0">
              {expectedProfile.boxContents.map((part) => (
                <li key={part} className="flex items-start gap-2 text-muted">
                  <Check className="h-4 w-4 text-accent shrink-0 mt-1" aria-hidden="true" />
                  {part}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-amber font-semibold">
              Buying second-hand? Ask the seller which of these original parts are still included before paying.
            </p>
          </details>
        </div>

        <PreArrivalChecklist expectedPrinterId={expectedPrinterId} />

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="text-sm font-semibold text-muted hover:text-rose underline"
          >
            Clear expected printer
          </button>
        </div>

        <Modal
          open={showResetConfirm}
          onClose={() => setShowResetConfirm(false)}
          title="Clear your expected printer?"
          description="Your projects and pre-arrival ticks are kept. You can pick a printer again at any time."
        >
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button type="button" onClick={() => setShowResetConfirm(false)} className="btn btn-secondary" data-autofocus>
              Keep expected printer
            </button>
            <button
              type="button"
              onClick={() => {
                clearPrinter();
                setShowResetConfirm(false);
                setEditing(true);
                setView("choose");
                showToast("Expected printer cleared.", "info");
              }}
              className="btn btn-danger"
            >
              Clear expected printer
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  // ---- Identification wizard ----
  const wizardText =
    view === "choose"
      ? "Step 1: Which Polaroid printer do you have? Choose the picture that looks like your machine, or tap Not sure."
      : view === "not-sure"
        ? "Compare three easy clues: where the screen is, which side the plastic sits on, and the size. PlaySmart has a front screen and a separate round scale on the right. ModelSmart 250S has a top screen, a big front door, and a cartridge holder screwed to the left."
        : view === "not-arrived"
          ? "Your printer has not arrived yet. Choose which printer you believe is coming. We will save it as EXPECTED, not confirmed. Loading, calibration and printing lessons stay locked until the real printer arrives and you check its label and features. Meanwhile you can get your Windows PC and table ready with our pre-arrival checklist."
          : view === "other"
          ? "Another Polaroid model: you can type its name if you know it. We will clearly show NO VERIFIED INFORMATION for machine-specific settings rather than guessing."
          : `Please confirm your choice: ${candidate ? PRINTERS[candidate].name : ""}. You can change this at any time.`;

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        {(printerId || expectedPrinterId) && (
          <button type="button" onClick={() => setEditing(false)} className="mb-3 inline-flex items-center gap-2 text-muted font-bold hover:text-text">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to my printer
          </button>
        )}
        <p className="text-accent font-extrabold uppercase tracking-wider text-sm">Printer identification wizard</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">
          {view === "choose"
            ? "Which Polaroid printer do you have?"
            : view === "not-sure"
              ? "Let’s work it out from 3 easy clues"
              : view === "not-arrived"
                ? "Printer not arrived yet?"
                : view === "other"
                ? "Another Polaroid model"
                : "Does this look right?"}
        </h1>
        <p className="mt-2 text-lg text-muted">
          We only show steps, filament and software that match your machine. You can change this later.
        </p>
      </div>

      <SpeechControls text={wizardText} compact />

      {view === "choose" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["playsmart", "modelsmart-250s"] as const).map((id) => {
            const p = PRINTERS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => openConfirm(id)}
                className="card p-5 text-left hover:border-accent border-2 transition-colors group"
                data-testid={`choose-${id}`}
              >
                <div className="rounded-xl overflow-hidden bg-bg border border-border">
                  <div className="[&_figcaption]:hidden [&_svg]:max-h-[15rem]">
                    <StepDiagram kind={id === "playsmart" ? "anatomy-playsmart" : "anatomy-250s"} />
                  </div>
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-text group-hover:text-accent">{p.name}</h2>
                    <p className="text-sm font-bold text-muted mt-0.5">Model {p.modelNumber}</p>
                    <p className="mt-2 text-muted">{p.tagline}</p>
                  </div>
                  <span className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <ArrowRight className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setView("not-sure")}
            className="card p-6 text-left hover:border-amber border-2 transition-colors"
            data-testid="choose-unsure"
          >
            <HelpCircle className="h-10 w-10 text-amber" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-extrabold text-text">Not sure which model I have</h2>
            <p className="mt-2 text-muted">
              Answer with your eyes: where is the screen, and which side does the plastic sit on?
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-amber">
              Help me identify it <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCustomName(state.customModelName);
              setView("other");
            }}
            className="card p-6 text-left hover:border-sky border-2 transition-colors"
            data-testid="choose-other"
          >
            <PrinterIcon className="h-10 w-10 text-sky" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-extrabold text-text">Another Polaroid model</h2>
            <p className="mt-2 text-muted">
              Neither of these is mine. Show general lessons only and mark machine details as NO VERIFIED INFORMATION.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-sky">
              Continue <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setView("not-arrived")}
            className="card p-6 md:col-span-2 text-left border-2 border-amber/45 bg-amber-soft/60 hover:border-amber transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-5"
            data-testid="choose-not-arrived"
          >
            <span className="shrink-0 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber/20 text-amber">
              <PackageOpen className="h-8 w-8" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold text-text">I haven&apos;t received my printer yet</span>
              <span className="mt-1 block text-muted text-[1.02rem]">
                Save what you believe is coming as <strong className="text-text">EXPECTED</strong> and get a simple
                pre-arrival checklist. Machine lessons stay locked until it arrives and you check its label.
              </span>
            </span>
            <span className="inline-flex items-center gap-2 font-extrabold text-amber shrink-0">
              Pre-arrival checklist <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}

      {view === "not-arrived" && (
        <div className="space-y-6 max-w-4xl">
          <div className="card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-5 items-center">
            <StepDiagram kind="parcel-waiting" />
            <div className="space-y-3">
              <span className="badge bg-amber-soft text-amber border-amber/50">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                EXPECTED — never unlocks machine lessons
              </span>
              <h2 className="text-2xl font-extrabold text-text">Which printer do you believe is coming?</h2>
              <p className="text-lg text-text leading-relaxed">
                We&apos;ll prepare a pre-arrival checklist for that model. Loading plastic, bed levelling,
                calibration and printing stay locked until the printer is physically with you and you confirm its
                identification label and features.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="card p-5 flex flex-col border-2 hover:border-accent transition-colors">
              <div className="[&_figcaption]:hidden rounded-xl overflow-hidden border border-border bg-bg">
                <StepDiagram kind="anatomy-playsmart" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-text">Polaroid PlaySmart</h3>
              <p className="mt-1 text-sm text-muted flex-1">
                Order listing says PlaySmart or PL-1001-00 · small open frame · front screen · separate round scale on
                the right · takes open 1.75 mm spools.
              </p>
              <button
                type="button"
                onClick={() => saveExpected("playsmart")}
                className="mt-4 btn btn-primary btn-xl w-full"
                data-testid="expect-playsmart"
              >
                I believe it&apos;s a Polaroid PlaySmart
              </button>
            </div>

            <div className="card p-5 flex flex-col border-2 hover:border-sky transition-colors">
              <div className="[&_figcaption]:hidden rounded-xl overflow-hidden border border-border bg-bg">
                <StepDiagram kind="anatomy-250s" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-text">Polaroid ModelSmart 250S</h3>
              <p className="mt-1 text-sm text-muted flex-1">
                Order listing says ModelSmart 250S or PL-1000-00 · large enclosed blue-trim door · top screen · uses
                discontinued chipped 750 g cartridges — check one is included before buying.
              </p>
              <button
                type="button"
                onClick={() => saveExpected("modelsmart-250s")}
                className="mt-4 btn btn-secondary btn-xl w-full"
                data-testid="expect-modelsmart-250s"
              >
                I believe it&apos;s a ModelSmart 250S
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setView("choose")} className="btn btn-secondary btn-xl">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                selectPrinter("unsure");
                showToast("Saved as 'not sure yet'. Only general lessons are unlocked.", "info");
                setEditing(false);
                setView("choose");
              }}
              className="btn btn-ghost btn-xl"
            >
              I don&apos;t know which one was ordered
            </button>
          </div>
        </div>
      )}

      {view === "not-sure" && (
        <div className="space-y-5">
          <div className="card overflow-x-auto">
            <table className="w-full text-left min-w-[640px]">
              <thead className="bg-elevated">
                <tr>
                  <th className="p-4 text-muted font-bold">Look at your printer</th>
                  <th className="p-4 text-accent font-extrabold text-lg">Polaroid PlaySmart</th>
                  <th className="p-4 text-sky font-extrabold text-lg">ModelSmart 250S</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <th scope="row" className="p-4 font-bold text-text">Where is the screen?</th>
                  <td className="p-4 text-muted">On the <strong className="text-text">FRONT</strong>, near the bottom.</td>
                  <td className="p-4 text-muted">On <strong className="text-text">TOP</strong>, on the right-hand side.</td>
                </tr>
                <tr>
                  <th scope="row" className="p-4 font-bold text-text">Where does the plastic sit?</th>
                  <td className="p-4 text-muted">Separate round <strong className="text-text">scale on the RIGHT</strong> on your table.</td>
                  <td className="p-4 text-muted">Cartridge holder <strong className="text-text">screwed onto the LEFT</strong> side.</td>
                </tr>
                <tr>
                  <th scope="row" className="p-4 font-bold text-text">Shape &amp; weight</th>
                  <td className="p-4 text-muted">Small open white frame, ~5 kg. 120 mm bed.</td>
                  <td className="p-4 text-muted">Big enclosed box with blue door. Heavy — needs 2 people. 250 mm wide bed.</td>
                </tr>
                <tr>
                  <th scope="row" className="p-4 font-bold text-text">Where is the label?</th>
                  <td className="p-4 text-muted">Underside (unplug first). Model PL-1001-00.</td>
                  <td className="p-4 text-muted">Back label / box: PL-250-… or LCD → Information. Model PL-1000-00.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <button type="button" onClick={() => openConfirm("playsmart")} className="btn btn-primary btn-xl">
              Mine is a PlaySmart
            </button>
            <button type="button" onClick={() => openConfirm("modelsmart-250s")} className="btn btn-primary btn-xl">
              Mine is a ModelSmart 250S
            </button>
            <button
              type="button"
              onClick={() => {
                selectPrinter("unsure");
                showToast("Saved as 'not sure'. Machine-specific lessons stay locked until identified.", "info");
              }}
              className="btn btn-ghost btn-xl"
            >
              Still not sure — save for later
            </button>
          </div>
          <button type="button" onClick={() => setView("choose")} className="btn btn-secondary">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            Back
          </button>
        </div>
      )}

      {view === "other" && (
        <div className="card p-6 max-w-2xl space-y-4">
          <label htmlFor="other-model" className="label-text">
            Model name (if you know it — optional)
          </label>
          <input
            id="other-model"
            className="input-field"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="e.g. Polaroid Nano, or leave blank"
            maxLength={80}
          />
          <div className="rounded-xl bg-amber-soft border border-amber/40 p-4 text-text">
            <p className="font-bold text-amber">Honest compatibility rule</p>
            <p className="mt-1 text-sm">
              Because compatibility cannot be established, filament, temperatures, slicer profiles and printer menus
              will show <strong>NO VERIFIED INFORMATION</strong>. General lessons (1, 7, 8) and My Projects still work.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => confirmSelection("other-polaroid", customName.trim())}
              className="btn btn-primary btn-xl"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              Save choice
            </button>
            <button type="button" onClick={() => setView("choose")} className="btn btn-secondary btn-xl">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Back
            </button>
          </div>
        </div>
      )}

      {view === "confirm" && candidate && (
        <div className="card p-6 max-w-3xl space-y-5">
          <div className="[&_figcaption]:hidden rounded-xl overflow-hidden border border-border bg-bg">
            <StepDiagram kind={candidate === "playsmart" ? "anatomy-playsmart" : "anatomy-250s"} />
          </div>
          <h2 className="text-2xl font-extrabold text-text">{PRINTERS[candidate].name}</h2>
          <ul className="space-y-2">
            {PRINTERS[candidate].visualClues.map((clue) => (
              <li key={clue} className="flex items-start gap-2.5 text-text">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
                {clue}
              </li>
            ))}
            <li className="flex items-start gap-2.5 text-text font-semibold">
              <ShieldAlert className="h-5 w-5 text-amber shrink-0 mt-0.5" aria-hidden="true" />
              {candidate === "playsmart"
                ? "Identification label: switch OFF and unplug first, then check the base label says Polaroid PlaySmart / PL-1001-00."
                : "Identification label: check the rear label or outer box says ModelSmart 250S / PL-1000-00 (serial PL-250-…). Never lift alone."}
            </li>
          </ul>

          <label className="flex items-start gap-3 rounded-2xl border-2 border-accent/50 bg-accent-soft p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={physicalConfirmed}
              onChange={(e) => setPhysicalConfirmed(e.target.checked)}
              className="mt-1 h-6 w-6 shrink-0 accent-[var(--accent)]"
              data-testid="physical-confirm-checkbox"
            />
            <span className="text-[1.05rem] font-bold text-text">
              The printer is physically here with me now, and I checked its identification label and the features
              above.
            </span>
          </label>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => confirmSelection(candidate)}
              disabled={!physicalConfirmed}
              className="btn btn-primary btn-xl flex-1"
              data-testid="confirm-printer-button"
            >
              <Check className="h-6 w-6" aria-hidden="true" />
              Yes, I checked the label — confirm my printer
            </button>
            <button type="button" onClick={() => setView("choose")} className="btn btn-secondary btn-xl">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              No, go back
            </button>
          </div>
          <button
            type="button"
            onClick={() => saveExpected(candidate)}
            className="text-sm font-bold text-amber hover:underline inline-flex items-center gap-1.5"
            data-testid="save-as-expected-instead"
          >
            <PackageOpen className="h-4 w-4" aria-hidden="true" />
            It hasn&apos;t arrived yet — save as EXPECTED instead
          </button>
        </div>
      )}
    </div>
  );
}
