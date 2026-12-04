"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { AlertTriangle, Download, Loader2, Save, ShieldX } from "lucide-react";
import {
  DEFAULT_GRINDER_DIMENSIONS,
  buildDecorativeCupGeometry,
  buildDecorativeLidGeometry,
  buildPracticeObject,
  downloadBlob,
  exportObjectToBinaryStl,
  type GrinderDimensions,
  type PracticeModelId,
} from "@/lib/geometry";
import { GRINDER_SAFETY_REASONS } from "@/data/firstProject";
import { ModelViewer } from "./ModelViewer";
import { usePrinter } from "./PrinterProvider";
import { useToast } from "./Toast";
import { savePracticeFilesAsProject } from "./ProjectDialogs";

type PartChoice = "both" | "cup" | "lid";

export function FirstProjectDesigner() {
  const { printerId } = usePrinter();
  const { showToast } = useToast();
  const router = useRouter();

  const [dims, setDims] = useState<GrinderDimensions>(DEFAULT_GRINDER_DIMENSIONS);
  const [part, setPart] = useState<PartChoice>("both");
  const [saving, setSaving] = useState(false);

  const previewModel = useMemo(() => {
    if (part === "cup") return buildPracticeObject("decorative-cup", dims);
    if (part === "lid") return buildPracticeObject("decorative-lid", dims);
    const group = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.5 });
    const lidMat = new THREE.MeshStandardMaterial({ color: "#2dd4bf", roughness: 0.45 });
    const cup = new THREE.Mesh(buildDecorativeCupGeometry(dims), cupMat);
    const lid = new THREE.Mesh(buildDecorativeLidGeometry(dims), lidMat);
    // Display exploded side-by-side in print orientation (lid flat disc on the bed).
    const gap = dims.outerDiameterMm / 2 + 6;
    cup.position.set(-gap, 0, 0);
    lid.position.set(gap, 0, 0);
    group.add(cup, lid);
    return group;
  }, [dims, part]);

  const innerDiameter = Math.max(2, dims.outerDiameterMm - dims.wallMm * 2);
  const isTooWideForPlaySmart =
    part === "both" && printerId === "playsmart" && dims.outerDiameterMm * 2 + 12 > 120;
  const fitsSinglePartPlaySmart = printerId !== "playsmart" || dims.outerDiameterMm + 10 <= 120;

  const makeStl = (id: PracticeModelId): { blob: Blob; name: string } => {
    const obj = buildPracticeObject(id, dims);
    const blob = exportObjectToBinaryStl(obj);
    const d = Math.round(dims.outerDiameterMm);
    const name =
      id === "decorative-cup"
        ? `decorative-learning-cup-${d}mm.stl`
        : id === "decorative-lid"
          ? `decorative-learning-lid-${d}mm.stl`
          : id === "phone-stand"
            ? "beginner-phone-stand.stl"
            : "beginner-cable-organiser.stl";
    return { blob, name };
  };

  const handleDownload = (which: "cup" | "lid") => {
    const item = makeStl(which === "cup" ? "decorative-cup" : "decorative-lid");
    downloadBlob(item.blob, item.name);
    showToast(`Downloaded ${item.name} to your Downloads folder.`, "success");
  };

  const handleSaveBoth = async () => {
    setSaving(true);
    try {
      const cup = makeStl("decorative-cup");
      const lid = makeStl("decorative-lid");
      const id = await savePracticeFilesAsProject({
        name: `Decorative learning pot (${Math.round(dims.outerDiameterMm)} mm)`,
        description: `Two smooth circular parts: cup + lift-off lid (${dims.clearancePerSideMm} mm clearance per side). NON-FUNCTIONAL learning ornament only — never for food, herbs or inhalation.`,
        files: [cup, lid],
      });
      showToast("Saved both STLs as a new project in My Projects.", "success");
      router.push(`/projects/${id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save the project.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6" id="practice-designer">
      {/* Mandatory safety explanation */}
      <div className="card border-2 border-rose/55 p-5 sm:p-7 bg-rose-soft" role="note" aria-labelledby="grinder-safety-heading">
        <div className="flex items-start gap-4">
          <ShieldX className="h-10 w-10 text-rose shrink-0" aria-hidden="true" />
          <div>
            <h2 id="grinder-safety-heading" className="text-2xl font-extrabold text-text">
              NON-FUNCTIONAL decorative learning model only
            </h2>
            <p className="mt-2 text-lg text-text font-semibold">
              Do NOT use any 3D-printed grinder for herbs, food, spices, medicine or anything you eat or inhale. This
              design has <strong>no teeth and no grinding surfaces</strong> — it is a smooth two-piece trinket pot that
              teaches circles, hollow walls and a lift-off lid.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {GRINDER_SAFETY_REASONS.map((reason) => (
            <div key={reason.title} className="rounded-xl bg-surface border border-rose/25 p-4">
              <p className="flex items-center gap-2 font-extrabold text-rose">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {reason.title}
              </p>
              <p className="mt-1.5 text-sm text-muted">{reason.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live geometry studio */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.1fr] gap-6 items-start">
        <div className="card p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-text">Try the geometry live</h2>
            <p className="text-muted mt-1">
              Move the sliders to see how diameter, wall thickness and clearance change the two circular parts. All
              sizes are in millimetres (mm).
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Which part to preview">
            {(
              [
                { id: "both", label: "Cup + lid" },
                { id: "cup", label: "Bottom cup" },
                { id: "lid", label: "Lift-off lid" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPart(opt.id)}
                aria-pressed={part === opt.id}
                className={`btn ${part === opt.id ? "btn-primary" : "btn-secondary"}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <SliderField
              id="outer-diameter"
              label="Outside diameter (how wide across)"
              value={dims.outerDiameterMm}
              min={40}
              max={90}
              step={2}
              suffix="mm"
              hint={`Inside opening = ${innerDiameter} mm across`}
              onChange={(v) => setDims((d) => ({ ...d, outerDiameterMm: v }))}
            />
            <SliderField
              id="cup-height"
              label="Cup height"
              value={dims.cupHeightMm}
              min={12}
              max={30}
              step={1}
              suffix="mm"
              hint="Keep it low at first so your test print finishes quickly."
              onChange={(v) => setDims((d) => ({ ...d, cupHeightMm: v }))}
            />
            <SliderField
              id="wall-thickness"
              label="Wall thickness"
              value={dims.wallMm}
              min={2}
              max={6}
              step={0.5}
              suffix="mm"
              hint="2–4 mm prints cleanly on a 0.4 mm nozzle."
              onChange={(v) => setDims((d) => ({ ...d, wallMm: v }))}
            />
            <SliderField
              id="clearance"
              label="Lid clearance gap (per side)"
              value={dims.clearancePerSideMm}
              min={0.3}
              max={1}
              step={0.1}
              suffix="mm"
              hint="0.4–0.6 mm per side lets the lid lift off without sticking."
              onChange={(v) => setDims((d) => ({ ...d, clearancePerSideMm: v }))}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDims(DEFAULT_GRINDER_DIMENSIONS)}
              className="text-sm font-bold text-muted hover:text-accent underline"
            >
              Reset to beginner sizes (56 mm)
            </button>
          </div>

          {!fitsSinglePartPlaySmart && (
            <p role="alert" className="rounded-xl border border-rose/50 bg-rose-soft p-3.5 text-rose font-semibold">
              Too wide for your PlaySmart: {dims.outerDiameterMm} mm + a 10 mm brim exceeds 120 mm. Set diameter to
              110 mm or less.
            </p>
          )}
          {isTooWideForPlaySmart && (
            <p className="rounded-xl border border-amber/50 bg-amber-soft p-3.5 text-amber font-semibold">
              Print the cup and lid in <strong>two separate prints</strong> on your PlaySmart — side by side they are
              wider than 120 mm.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <ModelViewer source={{ type: "object", object: previewModel }} printerId={printerId} />
          <p className="text-sm text-muted px-1">
            <strong className="text-text">Print orientation (no supports needed):</strong> cup open-side UP; lid flat
            face DOWN with its locating ring pointing UP (turn it over to put it on the pot after printing).
          </p>
        </div>
      </div>

      {/* Export & save */}
      <div className="card p-5 sm:p-6">
        <h2 className="text-xl font-extrabold text-text">Get your ready-to-slice STL files</h2>
        <p className="text-muted mt-1">
          Binary STL in millimetres, Z-up, watertight revolved geometry — accepted by Tinkercad exports, UltiMaker Cura
          and Polaroid software.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button type="button" onClick={() => handleDownload("cup")} className="btn btn-primary btn-xl" data-testid="download-cup-stl">
            <Download className="h-5 w-5" aria-hidden="true" />
            Download Cup STL
          </button>
          <button type="button" onClick={() => handleDownload("lid")} className="btn btn-secondary btn-xl" data-testid="download-lid-stl">
            <Download className="h-5 w-5" aria-hidden="true" />
            Download Lid STL
          </button>
          <button
            type="button"
            onClick={() => void handleSaveBoth()}
            disabled={saving}
            className="btn btn-primary btn-xl"
            data-testid="save-practice-project"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Save className="h-5 w-5" aria-hidden="true" />}
            {saving ? "Saving…" : "Save both to My Projects"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function UtilityStlCard({ id, title, description }: { id: "phone-stand" | "cable-organiser"; title: string; description: string }) {
  const { showToast } = useToast();
  const object = useMemo(() => buildPracticeObject(id), [id]);
  return (
    <div className="space-y-4">
      <p className="text-lg text-muted">{description}</p>
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
        <ModelViewer source={{ type: "object", object }} />
        <div className="card p-5 space-y-4">
          <h3 className="text-xl font-extrabold text-text">Free practice STL</h3>
          <p className="text-muted">
            {id === "phone-stand"
              ? "70 mm wide · 80 mm deep · 65 mm tall · 20 mm charging-cable gap in the front lip. Fits both verified Polaroid beds."
              : "80 mm wide · 24 mm deep · 14 mm tall · 5 slots (6 mm wide) for charging and USB cables. Stick to your desk with removable tape."}
          </p>
          <button
            type="button"
            onClick={() => {
              const blob = exportObjectToBinaryStl(object);
              const filename = `${id}.stl`;
              downloadBlob(blob, filename);
              showToast(`Downloaded ${filename}`, "success");
            }}
            className="btn btn-primary btn-xl w-full"
            data-testid={`download-${id}-stl`}
          >
            <Download className="h-5 w-5" aria-hidden="true" />
            Download {title} STL
          </button>
        </div>
      </div>
    </div>
  );
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  suffix,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  hint: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl bg-elevated p-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-bold text-text">
          {label}
        </label>
        <span className="badge bg-surface text-accent border-accent/40 font-extrabold text-base">
          {value} {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full h-2.5 accent-[var(--accent)] cursor-pointer"
      />
      <p className="mt-1.5 text-xs text-muted">{hint}</p>
    </div>
  );
}
