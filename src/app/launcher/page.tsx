import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  Laptop,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { LauncherChecklist, LauncherQuickLinks } from "./LauncherChecklist";
import { UnavailableBadge, VerifiedBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Windows Helper companion app",
  description:
    "Free, open-source Tauri desktop companion for Windows 11: verified software downloads, checksum checks, install guidance and printer readiness checklist.",
};

interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  prerelease: boolean;
  assets: GitHubReleaseAsset[];
}

async function getLatestHelperRelease(): Promise<{ release: GitHubRelease | null; error: string | null }> {
  try {
    const res = await fetch(
      "https://api.github.com/repos/DLinacre/My-3D-Prints/releases?per_page=10",
      {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store",
      },
    );
    if (res.status === 404) return { release: null, error: null };
    if (!res.ok) return { release: null, error: `GitHub returned status ${res.status}.` };
    const releases = (await res.json()) as GitHubRelease[];
    const withWindows = releases.find((r) =>
      r.assets.some((a) => a.name.startsWith("My-3D-Prints-Helper") && /\.(msi|exe)$/i.test(a.name)),
    );
    return { release: withWindows ?? null, error: null };
  } catch {
    return { release: null, error: "Could not reach GitHub Releases right now (offline or rate-limited)." };
  }
}

export default async function LauncherPage() {
  const { release, error } = await getLatestHelperRelease();
  const installerAsset = release?.assets.find(
    (a) => a.name.startsWith("My-3D-Prints-Helper") && a.name.endsWith(".msi"),
  ) ?? release?.assets.find(
    (a) => a.name.startsWith("My-3D-Prints-Helper") && a.name.endsWith(".exe"),
  );

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sky font-extrabold uppercase tracking-wider text-sm">Companion desktop app</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-text">Windows Helper for My 3D Prints</h1>
        <p className="mt-2 text-lg text-muted max-w-3xl">
          A separate, free, open-source Windows 11 desktop app (built with Tauri v2 + Rust + React) that sits beside
          your browser and keeps your software downloads, checksum checks and printer checklist in one window.
        </p>
      </div>

      {/* Real release status — never faked */}
      <div className="card p-5 sm:p-7 border-2 border-border-strong">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="shrink-0 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-soft text-sky">
              <Laptop className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {installerAsset && release ? (
                  <VerifiedBadge label="PUBLISHED ON GITHUB RELEASES" />
                ) : (
                  <UnavailableBadge label="NO WINDOWS INSTALLER PUBLISHED YET" />
                )}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-text">
                {installerAsset && release
                  ? `Windows Helper ${release.tag_name}`
                  : "Source &amp; Windows build pipeline included — awaiting first release tag"}
              </h2>
              <p className="mt-1 text-muted max-w-2xl">
                {installerAsset && release
                  ? `Published ${release.published_at ? new Date(release.published_at).toLocaleDateString("en-GB") : "on GitHub"}. Check Windows SmartScreen / Properties > Digital Signatures before running.`
                  : "The Tauri v2 desktop app lives in desktop-launcher/ and builds a real .msi / .exe on windows-latest via .github/workflows/launcher-release.yml. We do not show a fake download button before a release exists."}
              </p>
              {error && (
                <p className="mt-2 text-sm text-amber flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  {error} You can still check GitHub directly.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 min-w-[15rem]">
            {installerAsset && release ? (
              <a
                href={installerAsset.browser_download_url}
                className="btn btn-primary btn-xl"
                data-testid="download-windows-helper"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                Download {installerAsset.name}
              </a>
            ) : (
              <a
                href="https://github.com/DLinacre/My-3D-Prints/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-xl"
              >
                <Code2 className="h-5 w-5" aria-hidden="true" />
                Check GitHub Releases
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href="https://github.com/DLinacre/My-3D-Prints/tree/main/desktop-launcher"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              View source &amp; build guide
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Strict safety promises */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Helper safety promises">
        {[
          {
            icon: LockKeyhole,
            title: "You approve every download",
            body: "Nothing downloads or installs silently. Every button tells you the publisher, URL and file size first.",
          },
          {
            icon: PackageCheck,
            title: "Checks SHA-256 when published",
            body: "Verifies official checksums (e.g. Blender) where the publisher provides them; states clearly when none is published.",
          },
          {
            icon: ShieldCheck,
            title: "Never bypasses Windows security",
            body: "Never disables SmartScreen, Defender or driver signing. Serial/email-gated downloads are finished by you on the publisher site.",
          },
          {
            icon: CheckCircle2,
            title: "No passwords or tracking",
            body: "Never asks for or stores passwords, API keys or printer serials on a server. Open-source Rust + TypeScript you can audit.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="card p-5">
              <Icon className="h-7 w-7 text-accent" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-extrabold text-text">{card.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{card.body}</p>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <LauncherChecklist />
        <LauncherQuickLinks />
      </div>

      <section className="card p-5 sm:p-6 space-y-3">
        <h2 className="text-xl font-extrabold text-text">What the Windows Helper dashboard shows</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 list-none">
          {[
            "1. Your chosen Polaroid printer (or NO VERIFIED INFORMATION until identified).",
            "2. Verified download buttons with version, date checked, publisher URL and approval prompt.",
            "3. Plain-English install guidance for each program, including Windows 11 notes.",
            "4. Printer readiness checklist and manufacturer / Denner support links.",
            "5. 'Open My 3D Prints' shortcut that opens the website in your default browser.",
          ].map((step) => (
            <li key={step} className="rounded-xl bg-elevated p-3.5 font-semibold text-text">
              {step}
            </li>
          ))}
          <li className="rounded-xl bg-elevated p-3.5 flex items-center justify-between gap-3">
            <span className="font-semibold text-text">6. Local JSON log of downloads you approved (no personal data).</span>
            <Link href="/downloads" className="text-accent font-bold hover:underline shrink-0 inline-flex items-center gap-1">
              Web version <ArrowRight className="h-4 w-4" />
            </Link>
          </li>
        </ol>
      </section>
    </div>
  );
}
