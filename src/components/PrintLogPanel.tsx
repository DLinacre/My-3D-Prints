"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, Droplets, Plus, Trash2, XCircle } from "lucide-react";
import {
  addPrintLog,
  deletePrintLog,
  estimatePlaMetres,
  type PrintLog,
  type PrintOutcome,
} from "@/lib/db";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { useToast } from "./Toast";
import { ValueOrNoData } from "./StatusBadge";

function optionalNumber(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function PrintLogPanel({
  projectId,
  logs,
  onChanged,
}: {
  projectId: string;
  logs: PrintLog[];
  onChanged: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [outcome, setOutcome] = useState<PrintOutcome>("success");
  const [material, setMaterial] = useState("PLA");
  const [layerHeight, setLayerHeight] = useState("0.2");
  const [nozzleTemp, setNozzleTemp] = useState("");
  const [bedTemp, setBedTemp] = useState("");
  const [infill, setInfill] = useState("15");
  const [supports, setSupports] = useState(false);
  const [brim, setBrim] = useState(false);
  const [filamentGrams, setFilamentGrams] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [notes, setNotes] = useState("");

  const totalGrams = logs.reduce((sum, l) => sum + (l.filamentUsedGrams ?? 0), 0);
  const totalMinutes = logs.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);
  const successes = logs.filter((l) => l.outcome === "success").length;
  const failures = logs.filter((l) => l.outcome === "failed").length;

  const resetForm = () => {
    setOutcome("success");
    setMaterial("PLA");
    setLayerHeight("0.2");
    setNozzleTemp("");
    setBedTemp("");
    setInfill("15");
    setSupports(false);
    setBrim(false);
    setFilamentGrams("");
    setDurationMinutes("");
    setNotes("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await addPrintLog({
        projectId,
        outcome,
        material: material.trim() || "NO DATA AVAILABLE",
        layerHeightMm: optionalNumber(layerHeight),
        nozzleTempC: optionalNumber(nozzleTemp),
        bedTempC: optionalNumber(bedTemp),
        infillPercent: optionalNumber(infill),
        supports,
        brim,
        filamentUsedGrams: optionalNumber(filamentGrams),
        durationMinutes: optionalNumber(durationMinutes),
        notes: notes.trim(),
      });
      showToast("Print attempt saved.", "success");
      resetForm();
      setShowForm(false);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this print log.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5" data-testid="print-log-panel">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-elevated p-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Success / Failed</span>
          <p className="mt-1 text-xl font-extrabold text-text">
            <span className="text-success">{successes}</span> / <span className="text-rose">{failures}</span>
          </p>
        </div>
        <div className="rounded-xl bg-elevated p-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Filament used</span>
          <p className="mt-1 text-xl font-extrabold text-text" data-testid="total-filament">
            {totalGrams > 0 ? `${Math.round(totalGrams * 10) / 10} g` : "NO DATA AVAILABLE"}
          </p>
          {totalGrams > 0 && (
            <p className="text-xs text-muted">≈ {estimatePlaMetres(totalGrams).toFixed(1)} m of 1.75 mm PLA</p>
          )}
        </div>
        <div className="rounded-xl bg-elevated p-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Print time logged</span>
          <p className="mt-1 text-lg font-extrabold text-text">{totalMinutes > 0 ? formatMinutes(totalMinutes) : "—"}</p>
        </div>
        <div className="rounded-xl bg-elevated p-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Attempts</span>
          <p className="mt-1 text-xl font-extrabold text-text">{logs.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn btn-primary"
          data-testid="add-print-log-button"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          {showForm ? "Close log form" : "Log a print attempt"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card bg-elevated/70 p-5 space-y-4">
          <fieldset>
            <legend className="label-text">How did the print go?</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { value: "success", label: "Worked!", cls: "peer-checked:border-success peer-checked:bg-success-soft" },
                  { value: "failed", label: "Failed / stopped", cls: "peer-checked:border-rose peer-checked:bg-rose-soft" },
                  { value: "in-progress", label: "Still printing", cls: "peer-checked:border-sky peer-checked:bg-sky-soft" },
                ] as const
              ).map((opt) => (
                <label key={opt.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="outcome"
                    value={opt.value}
                    checked={outcome === opt.value}
                    onChange={() => setOutcome(opt.value)}
                    className="peer sr-only"
                  />
                  <span className={`block text-center font-extrabold rounded-xl border-2 border-border bg-bg px-3 py-3 ${opt.cls}`}>
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="log-material" className="label-text">Plastic used</label>
              <input id="log-material" className="input-field" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="e.g. PLA" />
            </div>
            <div>
              <label htmlFor="log-layer" className="label-text">Layer height (mm)</label>
              <input id="log-layer" type="number" step="0.05" min="0.05" max="0.4" className="input-field" value={layerHeight} onChange={(e) => setLayerHeight(e.target.value)} />
            </div>
            <div>
              <label htmlFor="log-infill" className="label-text">Infill (%)</label>
              <input id="log-infill" type="number" min="0" max="100" className="input-field" value={infill} onChange={(e) => setInfill(e.target.value)} />
            </div>
            <div>
              <label htmlFor="log-nozzle" className="label-text">Nozzle temp (°C)</label>
              <input id="log-nozzle" type="number" min="0" max="400" className="input-field" value={nozzleTemp} onChange={(e) => setNozzleTemp(e.target.value)} placeholder="Leave blank if unknown" />
            </div>
            <div>
              <label htmlFor="log-bed" className="label-text">Bed temp (°C)</label>
              <input id="log-bed" type="number" min="0" max="150" className="input-field" value={bedTemp} onChange={(e) => setBedTemp(e.target.value)} placeholder="Leave blank if unheated" />
            </div>
            <div>
              <label htmlFor="log-grams" className="label-text">Filament used (grams)</label>
              <input id="log-grams" type="number" min="0" step="0.1" className="input-field" value={filamentGrams} onChange={(e) => setFilamentGrams(e.target.value)} placeholder="Shown by slicer or scale" />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="log-duration" className="label-text">How long did it take? (minutes)</label>
              <input id="log-duration" type="number" min="0" step="1" className="input-field" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} placeholder="e.g. 90 for 1½ hours" />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2.5 font-bold text-text cursor-pointer">
              <input type="checkbox" checked={supports} onChange={(e) => setSupports(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
              Supports were on
            </label>
            <label className="inline-flex items-center gap-2.5 font-bold text-text cursor-pointer">
              <input type="checkbox" checked={brim} onChange={(e) => setBrim(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
              Brim / raft was on
            </label>
          </div>

          <div>
            <label htmlFor="log-notes" className="label-text">
              {outcome === "failed" ? "What went wrong? (helps you fix it next time)" : "Notes (optional)"}
            </label>
            <textarea id="log-notes" rows={3} className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Corner lifted — next time clean glass and add a brim." maxLength={1000} />
          </div>

          {error && <p role="alert" className="text-rose font-semibold">{error}</p>}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary" data-testid="save-print-log-submit">
              Save print log
            </button>
          </div>
        </form>
      )}

      {logs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong p-5 text-muted">
          No print attempts logged yet. After your first try — whether it works or fails — tap{" "}
          <strong className="text-text">Log a print attempt</strong> so you remember the settings.
        </p>
      ) : (
        <ul className="space-y-3">
          {logs.map((log) => (
            <li
              key={log.id}
              className={`rounded-2xl border p-4 sm:p-5 ${
                log.outcome === "success"
                  ? "border-success/35 bg-success-soft"
                  : log.outcome === "failed"
                    ? "border-rose/35 bg-rose-soft"
                    : "border-sky/35 bg-sky-soft"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {log.outcome === "success" ? (
                    <CheckCircle2 className="h-6 w-6 text-success shrink-0" aria-hidden="true" />
                  ) : log.outcome === "failed" ? (
                    <XCircle className="h-6 w-6 text-rose shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock3 className="h-6 w-6 text-sky shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-extrabold text-lg text-text capitalize">{log.outcome.replace("-", " ")}</p>
                    <p className="text-xs text-muted">{formatDateTime(log.createdAt)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void deletePrintLog(log.id).then(onChanged).then(() => showToast("Log entry removed.", "info"));
                  }}
                  className="p-2 rounded-lg text-muted hover:text-rose hover:bg-elevated"
                  aria-label={`Delete log from ${formatDateTime(log.createdAt)}`}
                >
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-text">
                <span><strong>Plastic:</strong> {log.material}</span>
                <span><strong>Layer:</strong> <ValueOrNoData value={log.layerHeightMm} suffix=" mm" /></span>
                <span><strong>Nozzle:</strong> <ValueOrNoData value={log.nozzleTempC} suffix=" °C" /></span>
                <span><strong>Bed:</strong> <ValueOrNoData value={log.bedTempC} suffix=" °C" /></span>
                <span><strong>Infill:</strong> <ValueOrNoData value={log.infillPercent} suffix="%" /></span>
                <span><strong>Supports:</strong> {log.supports ? "On" : "Off"}</span>
                <span><strong>Brim:</strong> {log.brim ? "On" : "Off"}</span>
              </div>
              {(log.filamentUsedGrams !== null || log.durationMinutes !== null) && (
                <p className="mt-2 flex flex-wrap gap-4 text-sm font-bold text-muted">
                  {log.filamentUsedGrams !== null && (
                    <span className="inline-flex items-center gap-1.5">
                      <Droplets className="h-4 w-4" aria-hidden="true" />
                      {log.filamentUsedGrams} g (≈ {estimatePlaMetres(log.filamentUsedGrams).toFixed(1)} m)
                    </span>
                  )}
                  {log.durationMinutes !== null && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-4 w-4" aria-hidden="true" />
                      {formatMinutes(log.durationMinutes)}
                    </span>
                  )}
                </p>
              )}
              {log.notes && <p className="mt-3 rounded-xl bg-surface p-3 text-text whitespace-pre-wrap">{log.notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
