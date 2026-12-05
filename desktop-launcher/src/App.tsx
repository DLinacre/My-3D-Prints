import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { save } from "@tauri-apps/plugin-dialog";
import {
  LAST_VERIFIED_DATE,
  PRINTERS,
  isVerifiedPrinter,
  type PrinterId,
} from "@shared/printers";
import {
  SOFTWARE_CATALOGUE,
  type SoftwareItem,
} from "@shared/software";
import { CURA_COMPATIBILITY } from "@shared/curaStatus";
import {
  BrandCube,
  IconBook,
  IconCheck,
  IconClose,
  IconCopy,
  IconDownload,
  IconExternal,
  IconFolder,
  IconGlobe,
  IconHistory,
  IconHome,
  IconShield,
  IconWarning,
} from "./icons";
import {
  fileNameFromUrl,
  formatBytes,
  parseSha256ForFile,
} from "./lib/checksum";
import {
  CHECKLIST_ITEMS,
  DEFAULT_SITE_URL,
  useHelperState,
} from "./lib/helperStore";
import type {
  ApprovedDownloadRequest,
  DownloadLogEntry,
  DownloadOutcome,
  DownloadProgress,
} from "./types";

type Tab = "overview" | "software" | "guides" | "log";

interface DownloadVariant {
  id: string;
  label: string;
  url: string;
}

function getVariants(item: SoftwareItem): DownloadVariant[] {
  const variants: DownloadVariant[] = [];
  if (item.directWindowsX64Url) {
    const isMsi = item.directWindowsX64Url.toLowerCase().includes(".msi");
    variants.push({
      id: "x64-primary",
      label: isMsi ? "Windows 64-bit (x64) — .msi" : "Windows 64-bit (x64) — .exe",
      url: item.directWindowsX64Url,
    });
  }
  if (item.directWindowsX64MsiUrl) {
    variants.push({
      id: "x64-msi",
      label: "Windows 64-bit (x64) — .msi installer",
      url: item.directWindowsX64MsiUrl,
    });
  }
  if (item.directWindowsArm64Url) {
    variants.push({
      id: "arm64",
      label: "Windows on ARM (ARM64) — only if Settings > System > About says ARM",
      url: item.directWindowsArm64Url,
    });
  }
  return variants;
}

function openLink(url: string, onError: (msg: string) => void) {
  invoke("open_external_url", { url }).catch((err: unknown) =>
    onError(typeof err === "string" ? err : "Could not open link in your browser."),
  );
}

function AvailabilityBadge({ item }: { item: SoftwareItem }) {
  if (item.availability === "verified-download") {
    return <span className="badge badge-green">Verified publisher download</span>;
  }
  if (item.availability === "web-app") {
    return <span className="badge badge-sky">Official web app — no EXE</span>;
  }
  return <span className="badge badge-amber">Download unavailable</span>;
}

interface ApprovalDialogProps {
  item: SoftwareItem;
  onClose: () => void;
  onFinished: () => void;
}

function ApprovalDialog({ item, onClose, onFinished }: ApprovalDialogProps) {
  const variants = useMemo(() => getVariants(item), [item]);
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const fileName = variant ? fileNameFromUrl(variant.url) : "";

  const [checksumState, setChecksumState] = useState<
    "not-applicable" | "loading" | "found" | "not-found" | "error"
  >(item.checksumUrl ? "loading" : "not-applicable");
  const [expectedHash, setExpectedHash] = useState<string | null>(null);
  const [checksumMessage, setChecksumMessage] = useState<string>("");
  const [skipChecksum, setSkipChecksum] = useState(false);
  const [approved, setApproved] = useState(false);
  const [phase, setPhase] = useState<"review" | "downloading" | "done" | "error">("review");
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [outcome, setOutcome] = useState<DownloadOutcome | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const lookupChecksum = useCallback(
    async (targetFileName: string) => {
      if (!item.checksumUrl) {
        setChecksumState("not-applicable");
        setExpectedHash(null);
        return;
      }
      setChecksumState("loading");
      setExpectedHash(null);
      setChecksumMessage("");
      try {
        const text = await invoke<string>("fetch_checksum_text", { url: item.checksumUrl });
        const hash = parseSha256ForFile(text, targetFileName);
        if (hash) {
          setExpectedHash(hash);
          setChecksumState("found");
        } else {
          setChecksumState("not-found");
          setChecksumMessage(
            `The publisher's checksum file did not list an entry matching "${targetFileName}".`,
          );
        }
      } catch (err) {
        setChecksumState("error");
        setChecksumMessage(
          typeof err === "string" ? err : "Could not fetch the publisher's checksum file.",
        );
      }
    },
    [item.checksumUrl],
  );

  useEffect(() => {
    void lookupChecksum(fileName);
  }, [fileName, lookupChecksum]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && phase !== "downloading") {
        onClose();
      }
      if (event.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex="0"]',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [phase, onClose]);

  useEffect(() => {
    if (phase !== "downloading") return;
    let unlisten: (() => void) | undefined;
    let cancelled = false;
    listen<DownloadProgress>("download-progress", (event) => {
      if (!cancelled && event.payload.softwareId === item.id) {
        setProgress(event.payload);
      }
    }).then((fn) => {
      if (cancelled) fn();
      else unlisten = fn;
    });
    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [phase, item.id]);

  const willVerify = checksumState === "found" && Boolean(expectedHash);
  const blockedByChecksum =
    Boolean(item.checksumUrl) && !willVerify && !(skipChecksum && checksumState !== "loading");
  const canStart =
    Boolean(variant) && approved && !blockedByChecksum && (phase === "review" || phase === "error");

  const startDownload = async () => {
    if (!variant || !canStart) return;
    setErrorMessage("");
    const ext = fileName.toLowerCase().endsWith(".msi") ? "msi" : "exe";
    try {
      const destination = await save({
        title: `Choose where to save ${fileName}`,
        defaultPath: fileName,
        filters: [{ name: "Windows installer", extensions: [ext] }],
      });
      if (!destination) return;

      setPhase("downloading");
      setProgress({ softwareId: item.id, downloadedBytes: 0, totalBytes: null });
      setErrorMessage("");

      const request: ApprovedDownloadRequest = {
        softwareId: item.id,
        softwareName: item.name,
        softwareVersion: item.version,
        publisher: item.publisher,
        url: variant.url,
        savePath: destination,
        expectedSha256: willVerify ? expectedHash : null,
        checksumMode: willVerify ? "publisher-verified" : "none-published",
      };

      const result = await invoke<DownloadOutcome>("download_installer", { request });
      setOutcome(result);
      setPhase("done");
      onFinished();
    } catch (err) {
      setErrorMessage(typeof err === "string" ? err : "Download failed.");
      setPhase("error");
    }
  };

  const copyHash = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Clipboard blocked by Windows. Select the hash text to copy manually.");
    }
  };

  const reveal = async (path: string) => {
    try {
      await invoke("reveal_downloaded_file", { path });
    } catch (err) {
      setErrorMessage(typeof err === "string" ? err : "Could not open the download folder.");
    }
  };

  const closeDialog = () => {
    if (phase === "downloading") return;
    onClose();
  };

  const pct =
    progress?.totalBytes && progress.totalBytes > 0
      ? Math.min(100, Math.round((progress.downloadedBytes / progress.totalBytes) * 100))
      : null;

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && closeDialog()}>
      <div
        className="modal stack"
        role="dialog"
        aria-modal="true"
        aria-labelledby="approve-title"
        ref={modalRef}
      >
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p className="eyebrow">Review before anything downloads</p>
            <h2 id="approve-title">{item.name}</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={closeDialog}
            disabled={phase === "downloading"}
            aria-label="Close review dialog"
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="stack" style={{ gap: 10 }}>
          <p>
            <strong>Publisher:</strong> {item.publisher}
          </p>
          <p className="muted small">
            Version: <strong>{item.version ?? "NO DATA AVAILABLE"}</strong> · Released:{" "}
            {item.releaseDate ?? "NO DATA AVAILABLE"} · Link checked {item.lastChecked}
          </p>

          {phase === "review" && variants.length > 1 && (
            <label className="stack" style={{ gap: 6 }}>
              <strong className="small">Choose your Windows version</strong>
              <select
                className="select"
                value={variant?.id}
                onChange={(e) => {
                  setVariantId(e.target.value);
                  setSkipChecksum(false);
                }}
              >
                {variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div>
            <p className="small muted" style={{ marginBottom: 4 }}>
              Exact publisher download address:
            </p>
            <div className="code">{variant?.url}</div>
          </div>
        </div>

        {item.checksumUrl ? (
          <div className={`callout ${willVerify ? "callout-green" : "callout-amber"}`}>
            {willVerify ? <IconShield size={22} /> : <IconWarning size={22} />}
            <div className="stack" style={{ gap: 8, flex: 1 }}>
              {checksumState === "loading" && (
                <strong>Fetching official SHA-256 from publisher…</strong>
              )}
              {willVerify && (
                <>
                  <strong>Official SHA-256 found — will verify automatically</strong>
                  <p className="small muted">
                    After downloading, the Helper compares the file&apos;s SHA-256 against this value
                    and deletes it immediately if it does not match.
                  </p>
                  <span className="hash">{expectedHash}</span>
                </>
              )}
              {(checksumState === "error" || checksumState === "not-found") && (
                <>
                  <strong>Could not confirm publisher checksum</strong>
                  <p className="small">{checksumMessage}</p>
                  <label className="check-row" style={{ marginTop: 4 }}>
                    <input
                      type="checkbox"
                      checked={skipChecksum}
                      onChange={(e) => setSkipChecksum(e.target.checked)}
                    />
                    <span className="small">
                      Proceed anyway without checksum verification (only from this official URL).
                    </span>
                  </label>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="callout callout-amber">
            <IconWarning size={22} />
            <div>
              <strong>No publisher SHA-256 published for this installer</strong>
              <p className="small" style={{ marginTop: 4 }}>
                {item.checksumStatus}
              </p>
              <p className="small" style={{ marginTop: 6 }}>
                <strong>Before running it:</strong> {item.signatureGuidance}
              </p>
            </div>
          </div>
        )}

        {phase === "downloading" && (
          <div className="stack" style={{ gap: 8 }} role="status" aria-live="polite">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>Downloading {fileName}…</strong>
              <span className="muted small">
                {formatBytes(progress?.downloadedBytes ?? 0)}
                {progress?.totalBytes ? ` of ${formatBytes(progress.totalBytes)} (${pct}%)` : ""}
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={pct ?? undefined}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${pct ?? 12}%` }} />
            </div>
            <p className="small muted">
              Saved as a .part file until finished{willVerify ? " and SHA-256 verified" : ""}. Never run automatically.
            </p>
          </div>
        )}

        {phase === "done" && outcome && (
          <div
            className={`callout ${outcome.checksumStatus === "verified-publisher-sha256" ? "callout-green" : "callout-amber"}`}
            role="status"
          >
            {outcome.checksumStatus === "verified-publisher-sha256" ? (
              <IconShield size={24} />
            ) : (
              <IconCheck size={24} />
            )}
            <div className="stack" style={{ gap: 8, flex: 1 }}>
              <strong>
                {outcome.checksumStatus === "verified-publisher-sha256"
                  ? "Download complete — SHA-256 matches the publisher"
                  : "Download complete — no publisher checksum was available"}
              </strong>
              <p className="small">
                Saved to: <span className="code">{outcome.savedPath}</span>
              </p>
              <div>
                <p className="small muted">Computed SHA-256 fingerprint:</p>
                <p className="hash">{outcome.sha256Hex}</p>
              </div>
              {outcome.checksumStatus !== "verified-publisher-sha256" && (
                <p className="small">
                  Right-click the file in Explorer &gt; Properties &gt; Digital Signatures before
                  running it. {item.signatureGuidance}
                </p>
              )}
              <div className="row">
                <button type="button" className="btn btn-sm" onClick={() => void reveal(outcome.savedPath)}>
                  <IconFolder size={16} /> Show in folder
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => void copyHash(outcome.sha256Hex)}
                >
                  <IconCopy size={15} /> {copied ? "Copied!" : "Copy SHA-256"}
                </button>
              </div>
            </div>
          </div>
        )}

        {(phase === "error" || errorMessage) && (
          <div className="callout callout-rose" role="alert">
            <IconWarning size={22} />
            <div>
              <strong>Download stopped</strong>
              <p className="small" style={{ marginTop: 4 }}>{errorMessage}</p>
            </div>
          </div>
        )}

        {phase === "review" && (
          <label className="check-row">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
            />
            <span>
              I approve downloading this file from the publisher address above. Nothing installs automatically.
            </span>
          </label>
        )}

        <div className="row" style={{ justifyContent: "flex-end" }}>
          {phase === "review" || phase === "error" ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={closeDialog}>
                Cancel — nothing downloaded
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canStart}
                onClick={() => void startDownload()}
              >
                <IconDownload size={18} /> Choose folder &amp; download
              </button>
            </>
          ) : phase === "done" ? (
            <button type="button" className="btn btn-primary" onClick={closeDialog}>
              Done
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({
  printerId,
  onSelectPrinter,
  checklist,
  onToggleChecklist,
  siteUrl,
  onSiteUrlChange,
  onError,
  onGoToSoftware,
}: {
  printerId: PrinterId | null;
  onSelectPrinter: (id: PrinterId | null) => void;
  checklist: Record<string, boolean>;
  onToggleChecklist: (id: string) => void;
  siteUrl: string;
  onSiteUrlChange: (url: string) => void;
  onError: (msg: string) => void;
  onGoToSoftware: () => void;
}) {
  const [editingUrl, setEditingUrl] = useState(siteUrl);
  const profile = printerId ? PRINTERS[printerId] : null;
  const verified = isVerifiedPrinter(printerId) && profile;
  const doneCount = CHECKLIST_ITEMS.filter((c) => checklist[c.id]).length;

  return (
    <div className="stack">
      <div>
        <p className="eyebrow">Your patient companion</p>
        <h1>Printer &amp; software readiness</h1>
        <p className="muted">
          Everything here stays on this PC. Nothing installs silently, and no account or password is ever requested.
        </p>
      </div>

      {!verified ? (
        <div className="card card-amber stack" style={{ gap: 12 }}>
          <div className="row">
            <span className="badge badge-amber">NO VERIFIED INFORMATION</span>
            <h2>Choose your exact Polaroid model</h2>
          </div>
          <p className="muted">
            PlaySmart and ModelSmart 250S use different filaments, beds and print files. Selecting
            your model unlocks only the steps and software verified for that machine.
          </p>
          <div className="row">
            {(["playsmart", "modelsmart-250s", "other-polaroid"] as PrinterId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={`btn ${printerId === id ? "btn-primary" : ""}`}
                onClick={() => onSelectPrinter(id)}
              >
                {PRINTERS[id].name}
              </button>
            ))}
          </div>
          {profile && !profile.verified && (
            <p className="small muted">{profile.tagline}</p>
          )}
        </div>
      ) : (
        <section className="card card-strong stack" aria-labelledby="printer-summary-title">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <span className="badge badge-green">Verified manual profile</span>
              <h2 id="printer-summary-title" style={{ marginTop: 8 }}>
                {profile.name}{" "}
                <span className="muted" style={{ fontWeight: 600, fontSize: 15 }}>
                  ({profile.modelNumber})
                </span>
              </h2>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onSelectPrinter(null)}>
              Change printer
            </button>
          </div>

          <div className="spec-grid">
            <div className="spec-box">
              <div className="spec-label">Build space</div>
              <div className="spec-value">
                {profile.specs.buildVolumeMm
                  ? `${profile.specs.buildVolumeMm.x} × ${profile.specs.buildVolumeMm.y} × ${profile.specs.buildVolumeMm.z} mm`
                  : "NO DATA AVAILABLE"}
              </div>
            </div>
            <div className="spec-box">
              <div className="spec-label">Filament / nozzle</div>
              <div className="spec-value">
                {profile.specs.filamentDiameterMm ?? "?"} mm / {profile.specs.nozzleDiameterMm ?? "?"} mm
              </div>
            </div>
            <div className="spec-box">
              <div className="spec-label">Print bed</div>
              <div className="spec-value">
                {profile.specs.heatedBed ? "Heated" : "Unheated"}
              </div>
            </div>
            <div className="spec-box">
              <div className="spec-label">Official materials</div>
              <div className="spec-value">
                {profile.supportedMaterials.map((m) => m.name).join(", ") || "PLA only"}
              </div>
            </div>
          </div>

          <div className="callout callout-amber">
            <IconWarning size={22} />
            <div>
              <strong>Safety before touching anything:</strong>
              <p className="small" style={{ marginTop: 4 }}>
                {profile.labelSafety ?? "Unplug before moving or inspecting."}{" "}
                <strong>Serial number:</strong> {profile.serialLocation}
              </p>
              <p className="small" style={{ marginTop: 4 }}>
                <strong>Unverified materials:</strong> {profile.unsupportedMaterialNote}
              </p>
            </div>
          </div>

          <div className="row">
            {profile.manual && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => openLink(profile.manual!.referenceUrl, onError)}
              >
                <IconBook size={16} /> Original user manual <IconExternal size={14} />
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={onGoToSoftware}>
              <IconDownload size={16} /> Software for {profile.shortName}
            </button>
          </div>
        </section>
      )}

      <div className="grid-2">
        <section className="card stack" style={{ gap: 12 }} aria-labelledby="checklist-title">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 id="checklist-title">First-print checklist</h2>
            <span className="badge badge-muted">
              {doneCount} / {CHECKLIST_ITEMS.length}
            </span>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            {CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(checklist[item.id]);
              return (
                <label key={item.id} className={`check-row ${checked ? "checked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleChecklist(item.id)}
                  />
                  <span style={checked ? { textDecoration: "line-through", opacity: 0.85 } : undefined}>
                    {item.text}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="card stack" style={{ gap: 12 }} aria-labelledby="support-title">
          <h2 id="support-title">Support &amp; My 3D Prints website</h2>
          <p className="muted small">
            Polaroid 3D&apos;s UK licensee (Environmental Business Products Ltd) closed in April 2024.
            Denner UK now owns the brands. Never use serial-gated mirrors.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn"
              onClick={() => openLink("https://www.denner.group/uk#contact", onError)}
            >
              <IconGlobe size={17} /> Contact Denner UK <IconExternal size={14} />
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => openLink("https://github.com/DLinacre/My-3D-Prints", onError)}
            >
              Source code &amp; issues <IconExternal size={14} />
            </button>
          </div>

          <div className="stack" style={{ gap: 8, marginTop: 6 }}>
            <label htmlFor="site-url" className="small">
              <strong>My 3D Prints website address</strong> (for lessons, 3D preview &amp; backups)
            </label>
            <input
              id="site-url"
              className="input"
              type="url"
              value={editingUrl}
              onChange={(e) => setEditingUrl(e.target.value)}
              onBlur={() => editingUrl.trim() && onSiteUrlChange(editingUrl.trim())}
              placeholder="https://your-my-3d-prints.vercel.app"
            />
            <div className="row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const trimmed = editingUrl.trim();
                  onSiteUrlChange(trimmed);
                  openLink(trimmed, onError);
                }}
              >
                <IconGlobe size={17} /> Open My 3D Prints in browser <IconExternal size={14} />
              </button>
              {editingUrl !== DEFAULT_SITE_URL && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditingUrl(DEFAULT_SITE_URL);
                    onSiteUrlChange(DEFAULT_SITE_URL);
                  }}
                >
                  Reset address
                </button>
              )}
            </div>
            <p className="small muted">
              {editingUrl === DEFAULT_SITE_URL
                ? "Set this to your deployed My 3D Prints URL (for example your Vercel address) to open the full 12-lesson course in one click."
                : "Saved locally on this PC. Opens in your default browser, never inside this window."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function SoftwareList({
  printerId,
  guidesOnly,
  onReview,
  onError,
}: {
  printerId: PrinterId | null;
  guidesOnly: boolean;
  onReview: (item: SoftwareItem) => void;
  onError: (msg: string) => void;
}) {
  const items = useMemo(() => {
    const priorityOrder: Record<SoftwareItem["beginnerPriority"], number> = {
      "start-here": 0,
      blocked: 1,
      "when-needed": 2,
      later: 3,
    };
    const filtered = SOFTWARE_CATALOGUE.filter((item) => {
      if (!printerId) return true;
      if (item.relevantPrinters === "all") return true;
      return item.relevantPrinters.includes(printerId);
    });
    return [...filtered].sort(
      (a, b) => priorityOrder[a.beginnerPriority] - priorityOrder[b.beginnerPriority],
    );
  }, [printerId]);

  return (
    <div className="stack">
      <div>
        <p className="eyebrow">{guidesOnly ? "Plain-English setup" : "Verified official sources only"}</p>
        <h1>{guidesOnly ? "Step-by-step install guides" : "Software & downloads"}</h1>
        <p className="muted">
          Showing {printerId ? `software relevant to ${PRINTERS[printerId].name}` : "all catalogued software — choose a printer on Overview for tailored guidance"}.
          Links checked {LAST_VERIFIED_DATE}.
        </p>
      </div>

      {items.map((item) => {
        const compat = printerId ? item.printerCompatibility[printerId] : undefined;
        const hasInstaller = item.availability === "verified-download" && getVariants(item).length > 0;
        return (
          <article
            key={item.id}
            className={`card stack ${item.availability === "publisher-unavailable" ? "card-amber" : ""}`}
            style={{ gap: 12 }}
          >
            <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="row" style={{ marginBottom: 6 }}>
                  <AvailabilityBadge item={item} />
                  {item.beginnerPriority === "start-here" && (
                    <span className="badge badge-sky">Start here</span>
                  )}
                  {item.beginnerPriority === "later" && (
                    <span className="badge badge-muted">Optional — later</span>
                  )}
                </div>
                <h2>{item.name}</h2>
                <p className="small muted" style={{ marginTop: 3 }}>
                  By {item.publisher} · {item.costNote}
                </p>
              </div>
              {!guidesOnly && (
                <div className="row">
                  {hasInstaller ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onReview(item)}
                    >
                      <IconDownload size={17} /> Review &amp; download…
                    </button>
                  ) : item.availability === "web-app" ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openLink(item.officialPageUrl, onError)}
                    >
                      <IconGlobe size={17} /> Open official web app <IconExternal size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => openLink(item.officialPageUrl, onError)}
                    >
                      {item.officialPageLabel} <IconExternal size={14} />
                    </button>
                  )}
                  {item.availability !== "publisher-unavailable" && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => openLink(item.officialPageUrl, onError)}
                      title="Open official page in browser"
                    >
                      Publisher page <IconExternal size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            <p>{item.whatItDoes}</p>
            <p className="muted small">
              <strong>Why you need it:</strong> {item.whyYouNeedIt}
            </p>

            {compat && (
              <div
                className={
                  item.id === "ultimaker-cura" || item.id === "prusaslicer"
                    ? "callout callout-amber"
                    : "callout"
                }
              >
                {item.id === "ultimaker-cura" || item.id === "prusaslicer" ? (
                  <IconWarning size={20} />
                ) : (
                  <IconShield size={20} />
                )}
                <p className="small">
                  <strong>Your printer:</strong> {compat}
                </p>
              </div>
            )}

            {item.id === "ultimaker-cura" && (
              <div className="callout callout-amber">
                <IconWarning size={20} />
                <div className="small stack" style={{ gap: 6 }}>
                  <strong>Download verified — PlaySmart setup NOT verified</strong>
                  <span>{CURA_COMPATIBILITY.availabilityFact}</span>
                  <span>{CURA_COMPATIBILITY.historicalFact}</span>
                  <span>{CURA_COMPATIBILITY.missingProfilesFact}</span>
                  <span>{CURA_COMPATIBILITY.unverifiedFact}</span>
                </div>
              </div>
            )}

            {(!guidesOnly || item.availability === "publisher-unavailable") && (
              <p className="small muted">
                <strong>Account:</strong> {item.accountNote}
              </p>
            )}

            {guidesOnly && (
              <>
                <ol className="steps">
                  {item.installSteps.map((step, idx) => (
                    <li key={idx}>
                      <span className="step-num">{idx + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="callout callout-amber" style={{ marginTop: 4 }}>
                  <IconWarning size={18} />
                  <p className="small">
                    <strong>Windows security:</strong> {item.signatureGuidance}
                  </p>
                </div>
                <p className="small muted">{item.sourceNote}</p>
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}

function LogTab({
  entries,
  logPath,
  onClear,
  onError,
}: {
  entries: DownloadLogEntry[];
  logPath: string;
  onClear: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const reveal = async (path: string) => {
    try {
      await invoke("reveal_downloaded_file", { path });
    } catch (err) {
      onError(typeof err === "string" ? err : "Could not open folder.");
    }
  };

  const copy = async (id: string, hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onError("Clipboard blocked by Windows.");
    }
  };

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <p className="eyebrow">Local audit trail</p>
          <h1>Approved download log</h1>
          <p className="muted">
            Stored only on this PC. Records what you approved and its SHA-256 — no personal data, serials or passwords.
          </p>
        </div>
        {entries.length > 0 &&
          (confirmClear ? (
            <div className="row">
              <button type="button" className="btn btn-danger btn-sm" onClick={() => void onClear()}>
                Yes, clear log (keeps files)
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>
              Clear log
            </button>
          ))}
      </div>

      <p className="small muted">
        Log file: <span className="code">{logPath || "Resolving local app data folder…"}</span>
      </p>

      {entries.length === 0 ? (
        <div className="card">
          <h2>No downloads approved yet</h2>
          <p className="muted" style={{ marginTop: 6 }}>
            When you approve a download on the Software tab, its publisher URL, destination and
            SHA-256 fingerprint will appear here.
          </p>
        </div>
      ) : (
        entries.map((entry) => (
          <div key={entry.id} className="log-item">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="row">
                <strong style={{ fontSize: 16 }}>{entry.softwareName}</strong>
                {entry.softwareVersion && <span className="badge badge-muted">v{entry.softwareVersion}</span>}
                {entry.checksumStatus === "verified-publisher-sha256" ? (
                  <span className="badge badge-green">SHA-256 verified</span>
                ) : (
                  <span className="badge badge-amber">No published checksum</span>
                )}
              </div>
              <span className="small muted">
                {new Date(entry.timestamp).toLocaleString("en-GB")} · {formatBytes(entry.bytesWritten)}
              </span>
            </div>
            <p className="small muted">Saved to: {entry.savedPath}</p>
            <p className="small muted">Source: {entry.sourceUrl}</p>
            {entry.finalUrl !== entry.sourceUrl && (
              <p className="small muted">Final CDN/mirror URL: {entry.finalUrl}</p>
            )}
            <p className="hash">SHA-256: {entry.sha256Hex}</p>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => void reveal(entry.savedPath)}>
                <IconFolder size={15} /> Show in folder
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void copy(entry.id, entry.sha256Hex)}
              >
                <IconCopy size={14} /> {copiedId === entry.id ? "Copied!" : "Copy SHA-256"}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default function App() {
  const isTauri = "__TAURI_INTERNALS__" in window;
  const { state, setPrinterId, toggleChecklist, setSiteUrl } = useHelperState();
  const [tab, setTab] = useState<Tab>("overview");
  const [reviewItem, setReviewItem] = useState<SoftwareItem | null>(null);
  const [logEntries, setLogEntries] = useState<DownloadLogEntry[]>([]);
  const [logPath, setLogPath] = useState<string>("");
  const [globalError, setGlobalError] = useState<string>("");

  const refreshLog = useCallback(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;
    invoke<DownloadLogEntry[]>("get_download_log")
      .then(setLogEntries)
      .catch((err: unknown) =>
        setGlobalError(typeof err === "string" ? err : "Could not read local download log."),
      );
    invoke<string>("get_log_file_path")
      .then(setLogPath)
      .catch(() => setLogPath(""));
  }, []);

  useEffect(() => {
    refreshLog();
  }, [refreshLog]);

  const clearLog = async () => {
    try {
      await invoke("clear_download_log");
      setLogEntries([]);
    } catch (err) {
      setGlobalError(typeof err === "string" ? err : "Could not clear log.");
    }
  };

  const navItems: { id: Tab; label: string; icon: typeof IconHome }[] = [
    { id: "overview", label: "Overview", icon: IconHome },
    { id: "software", label: "Software", icon: IconDownload },
    { id: "guides", label: "Install guides", icon: IconBook },
    { id: "log", label: `Download log${logEntries.length ? ` (${logEntries.length})` : ""}`, icon: IconHistory },
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandCube size={38} />
          <div>
            <div className="brand-title">My 3D Prints</div>
            <div className="brand-sub">Windows Helper · v0.1.0</div>
          </div>
        </div>

        <nav className="nav" aria-label="Helper sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${tab === item.id ? "active" : ""}`}
                aria-current={tab === item.id ? "page" : undefined}
                onClick={() => setTab(item.id)}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="card small" style={{ padding: 12 }}>
            <div className="row" style={{ gap: 6, marginBottom: 6 }}>
              <IconShield size={16} />
              <strong>Safety promise</strong>
            </div>
            <p className="muted" style={{ fontSize: 12.5 }}>
              Never runs installers, disables SmartScreen or touches Windows security. You approve every action.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openLink(state.siteUrl, setGlobalError)}
          >
            <IconGlobe size={17} /> Open My 3D Prints
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <span className="small muted">Guidance for: </span>
            <strong>
              {state.printerId && isVerifiedPrinter(state.printerId)
                ? PRINTERS[state.printerId].name
                : "NO VERIFIED INFORMATION (choose your printer)"}
            </strong>
          </div>
          <div className="topbar-controls">
            <label htmlFor="top-printer" className="small muted">
              Printer:
            </label>
            <select
              id="top-printer"
              className="select"
              value={state.printerId ?? ""}
              onChange={(e) =>
                setPrinterId(e.target.value ? (e.target.value as PrinterId) : null)
              }
            >
              <option value="">Not identified yet</option>
              <option value="playsmart">Polaroid PlaySmart</option>
              <option value="modelsmart-250s">Polaroid ModelSmart 250S</option>
              <option value="other-polaroid">Other Polaroid model</option>
            </select>
          </div>
        </div>

        {!isTauri && (
          <div className="callout callout-amber" style={{ marginBottom: 18 }} role="status">
            <IconWarning size={20} />
            <p className="small">
              Running in a plain browser preview. Native downloads, folder reveal and the Rust download log
              activate inside the Tauri desktop window (<code>npm run tauri dev</code>).
            </p>
          </div>
        )}

        {globalError && (
          <div className="callout callout-rose" style={{ marginBottom: 18 }} role="alert">
            <IconWarning size={20} />
            <div style={{ flex: 1 }}>
              <strong>Action blocked for your safety</strong>
              <p className="small">{globalError}</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGlobalError("")}>
              Dismiss
            </button>
          </div>
        )}

        {tab === "overview" && (
          <OverviewTab
            printerId={state.printerId}
            onSelectPrinter={setPrinterId}
            checklist={state.checklist}
            onToggleChecklist={toggleChecklist}
            siteUrl={state.siteUrl}
            onSiteUrlChange={setSiteUrl}
            onError={setGlobalError}
            onGoToSoftware={() => setTab("software")}
          />
        )}

        {tab === "software" && (
          <SoftwareList
            printerId={state.printerId}
            guidesOnly={false}
            onReview={setReviewItem}
            onError={setGlobalError}
          />
        )}

        {tab === "guides" && (
          <SoftwareList
            printerId={state.printerId}
            guidesOnly
            onReview={setReviewItem}
            onError={setGlobalError}
          />
        )}

        {tab === "log" && (
          <LogTab
            entries={logEntries}
            logPath={logPath}
            onClear={clearLog}
            onError={setGlobalError}
          />
        )}
      </main>

      {reviewItem && (
        <ApprovalDialog
          item={reviewItem}
          onClose={() => setReviewItem(null)}
          onFinished={() => refreshLog()}
        />
      )}
    </div>
  );
}
