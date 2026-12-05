# My 3D Prints

**A patient, picture-first 3D printing course, 3D project workspace and safe download centre for Polaroid PlaySmart & ModelSmart 250S owners — and complete beginners.**

Free (£0), open source (MIT), installable as a PWA, with a companion **Tauri v2 Windows 11 Helper** in [`desktop-launcher/`](desktop-launcher/README.md). No accounts, no tracking, no cloud database: your projects, notes, photos and print logs stay on your device until you choose to export a backup.

![My 3D Prints home after identifying a Polaroid PlaySmart](docs/screenshots/03-home-identified.png)

---

## Why this exists

Polaroid 3D's UK licensee (Environmental Business Products Ltd) closed in April 2024. `polaroid3d.com/software` now redirects to Denner UK's closure notice, and the old serial-gated portals for **Polaroid SmartPrep** (PlaySmart) and **Polaroid Prep + Helpful Printer Driver** (ModelSmart 250S) are gone. Beginners searching for software today land on unsigned mirrors, incompatible filament advice, or generic tutorials that skip the exact touchscreen menus on these machines.

**My 3D Prints** fills that gap honestly:

- **One picture. One simple step at a time.** Every lesson step pairs an animated, numbered SVG diagram (with **Show me again**) with a short plain-English explanation, optional **Read aloud** (play / pause / resume / adjustable speed / stop) and the original manual page reference.
- **Gated by your exact printer — including "not arrived yet".** Machine-specific steps stay locked until you physically check the real printer's label and features. You can save an **expected** PlaySmart or 250S while waiting for delivery (unlocking a 7-card pre-arrival checklist, Lessons 1, 7 & 8, My Projects and `/first-print` preparation) without unlocking loading, calibration or printing steps. Changing or resetting your printer re-locks machine steps so PlaySmart and ModelSmart 250S instructions can never be mixed up.
- **`NO DATA AVAILABLE` / `NO VERIFIED INFORMATION` over guessing.** Where a manual or publisher gives no figure (for example PlaySmart print speed), the app says so instead of inventing numbers.
- **Honest Cura compatibility.** UltiMaker Cura **5.14.0** is available to download today, but Polaroid's V1.1 guide documented **Cura 4.5.0** with extra Polaroid profiles that are no longer officially downloadable. Cura 5.14.0 is **NOT** a verified drop-in for either printer: `src/data/curaStatus.ts` separates the 4 facts (available version, historical guide version, missing profiles, unverified G-code/temps), and `/first-print` holds PlaySmart slicing behind 3 explicit verification checks. We never invent nozzle/bed temperatures or start/end G-code.
- **HSE & NIOSH emissions safety.** Even PLA releases ultrafine particles (UFPs) and VOCs — a mild smell does *not* mean harmless air. Lesson 3, Lesson 10, pre-arrival card 7 and `/first-print` cite [UK HSE RR1146 (2019, archived)](https://webarchive.nationalarchives.gov.uk/ukgwa/20241206190319/https://www.hse.gov.uk/research/rrhtm/rr1146.htm) and [US NIOSH 2024-103 (*Approaches to Safe 3D Printing*)](https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf): ventilate, watch the first layer then keep your distance, use the lowest supplier-recommended nozzle temperature, and keep children, pets and anyone with asthma away while printing.
- **Local-only backup reminders.** Home, `/projects`, `/first-project` and `/first-print` show when projects have never been backed up, have edits newer than the last full export, or have a backup ≥14 days old — with a one-click `.my3dprint` export button. Nothing syncs between devices.
- **Safety-first practice model.** The built-in First Project designer generates a smooth **decorative learning pot + lift-off lid** (56 mm) — *never* a functional herb grinder, because FDM layers, brass/steel nozzles and uncertified filament are unsafe for food or inhalation contact. Guided exercises explain why directly.

---

## Screenshots

| Illustrated step-by-step lesson (desktop) | Interactive Three.js project preview & bed-fit check |
| --- | --- |
| ![Lesson 4 step 2: squeeze the levers and feed 2 cm](docs/screenshots/04-lesson-step.png) | ![Project workspace with 3D preview and PlaySmart bed fit](docs/screenshots/06-project-3d-preview.png) |

| First Project designer (procedural STL cup + lid) | Backup conflict warning — never overwrites silently |
| --- | --- |
| ![First Project studio](docs/screenshots/05-first-project.png) | ![Backup conflict dialog offering import as copies or explicit replace](docs/screenshots/10-backup-conflict-warning.png) |

| Mobile lesson (390×844) | Light mode | Windows Helper (Tauri v2) |
| --- | --- | --- |
| ![Mobile lesson view](docs/screenshots/12-mobile-lesson.png) | ![Lesson in light mode](docs/screenshots/11-lesson-light-mode.png) | ![Windows Helper software dashboard](docs/screenshots/16-windows-helper-software.png) |

| Pre-arrival checklist (expected PlaySmart) | My First Print — SD sample check | Cura compatibility notice |
| --- | --- | --- |
| ![Pre-arrival checklist](docs/screenshots/17-pre-arrival-checklist.png) | ![My First Print SD card check](docs/screenshots/18-first-print-sd-check.png) | ![Cura 5.14.0 vs 4.5.0 notice](docs/screenshots/21-downloads-cura-compatibility.png) |

All 24 real screenshots live in [`docs/screenshots/`](docs/screenshots/).

---

## What's inside (12 routes)

| Route | What it does |
| --- | --- |
| `/` | Dashboard: next recommended lesson, setup checklist progress, printer summary (confirmed or expected), pre-arrival progress, local backup reminder, first-project milestones. |
| `/printer` | Identification wizard (PlaySmart / ModelSmart 250S / Other Polaroid / Not sure / **Not arrived yet**) with visual clues, label location & lift safety, physical label/features confirmation checkbox, optional local label photo (raster formats only), exact verified specs, original box contents and the 7-card **pre-arrival checklist**. |
| `/learn` | All 12 lessons with completion state and estimated minutes. |
| `/learn/[slug]` | Step-by-step `LessonPlayer` (Back / Next / keyboard arrows, persisted step index, Show me again diagram replay, Read aloud, original manual page links, guided safety exercises). For a confirmed PlaySmart, relevant steps embed **official Polaroid 3D YouTube tutorials** behind a click-to-play facade (short caption, no transcript; zero YouTube requests until tapped). Also powers `/learn/troubleshooting?topic=<id>` filtered symptom shortcuts. |
| `/first-print` | First real print pathway: **(1)** check & back up the original SD card for a ready-made `.gcode` sample (no slicer needed if present); **(2)** if no sample on PlaySmart, 3 Cura verification gates (version gap, custom start/end G-code, verified spool temperatures) before Lesson 9 slicing unlocks, or Polaroid Prep + chipped cartridge guidance on 250S; **(3)** choose a first design to make. |
| `/first-project` | Procedural decorative pot + lid designer (diameter, height, wall thickness, clearance), live Three.js preview, STL downloads, one-click **Save both STLs as a project**. |
| `/projects` | Local IndexedDB project library: create original or imported projects, filter by status/category, total filament used. |
| `/projects/[id]` | Project workspace: 3D model preview (`STL` / `OBJ` / `3MF`) with orbit/zoom/wireframe/spin/grid/bed-box, real X/Y/Z dimensions & PlaySmart/250S bed-fit + 5 mm brim check, sliced print files (`.gcode`/`.gco`/`.ebp`) with G-code time/filament/layer summary, print log, raster photos, notes, per-project `.my3dprint` backup export, delete confirmation. |
| `/downloads` | Verified software centre: publisher, version, release date, last-checked date, Windows 11 support, cost/account notes, checksum status, digital-signature guidance, install steps, honest unavailability for SmartPrep / Polaroid Prep. |
| `/files` | Virtual folder organiser (`01 Original Designs`, `02 Imported Models`, `03 Sliced Print Files`, `04 Completed Prints`, `05 Photos`, `06 Backups`), full-library `.my3dprint` export & import with conflict dialog (**Import as copies** recommended; **Replace** requires explicit typed acknowledgement). |
| `/launcher` | Live GitHub Releases check for `My-3D-Prints-Helper*.msi`/`.exe` (shows honest *No Windows installer published yet* until a `helper-v*` release exists), safety promises, shared checklist. |
| `/settings` | Dark graphite / light theme, Normal / Large / Extra large text, reduced motion, default speech rate & voice, storage summary, full data wipe with confirmation. |

### The 12-lesson beginner course

1. **What is a 3D printer?**
2. **Setting up the printer**
3. **Understanding filament**
4. **Loading plastic**
5. **Preparing the print bed**
6. **Installing software**
7. **Finding 3D designs**
8. **Creating my own designs**
9. **Preparing a print**
10. **Printing**
11. **Removing the finished object**
12. **Troubleshooting**

Every lesson step has an accessible SVG diagram (`StepDiagram.tsx`), plain-English text, and `why` explanations on every machine-setting step.

---

## Verified printer facts (checked 2026-12-04)

| | Polaroid PlaySmart (`PL-1001-00`) | Polaroid ModelSmart 250S (`PL-1000-00`) |
| --- | --- | --- |
| Build volume | 120 × 120 × 120 mm | 250 × 150 × 150 mm |
| Nozzle / filament | 0.4 mm / 1.75 mm | 0.4 mm / 1.75 mm |
| Layer height | 0.05–0.30 mm | 0.05–0.35 mm |
| Print speed | `NO DATA AVAILABLE` (not specified in manual) | 20–100 mm/s (default 50 mm/s) |
| Bed | Heated removable glass (unplug bed cable before removing) | Unheated glass + Z-Axis sheets (print within 15 min of applying) |
| Levelling | Manual-assisted | Automatic |
| Official materials | **PLA, PETG, P-Wood only** (ABS/TPU not in manual spec) | **Chipped 750 g Polaroid PLA & Wood cartridges only** |
| Official slicer | Polaroid SmartPrep — *publisher unavailable*; Cura documented by Polaroid as alternative (Custom FFF 120³ mm) | Polaroid Prep (`.ebp`) + Helpful Printer Driver — *publisher unavailable*; Cura/PrusaSlicer **not verified** for 250S |
| Critical safety | SD card front slot contacts up; nozzle/calibration only below 50 °C; unplug before tilting to read base serial | 2-person lift; rear SD card always inserted; 8-character LCD filename limit; LCD `Shutdown` before power off |

### Verified Windows software links (`src/data/software.ts`)

- **UltiMaker Cura 5.14.0** (released 2026-11-05) — x64 `.exe` / `.msi` / ARM64 `.exe` on official `Ultimaker/Cura` GitHub. No published Windows SHA-256; check UltiMaker digital signature. **PlaySmart caveat:** Polaroid's V1.1 guide used **Cura 4.5.0** + Polaroid printer/material profiles; Cura 5.14.0 has **no official Polaroid PlaySmart profile** and its G-code output is **unverified** until a user verifies start/end G-code and material temperatures. Never labelled "Recommended first".
- **Autodesk Tinkercad** — official browser app only (`tinkercad.com`); Autodesk publishes **no** Windows EXE.
- **Blender 5.3.0** (released 2026-11-10) — official `.msi` + published `blender-5.3.0.sha256` (verified automatically in the Windows Helper).
- **FreeCAD 26.3** (released 2026-12-03) — official `FreeCAD/FreeCAD` Windows x86_64 installer.
- **PrusaSlicer 2.9.7** (released 2026-11-02) — listed for completeness; **no verified Polaroid profile**.
- **Polaroid SmartPrep / Polaroid Prep** — `DOWNLOAD UNAVAILABLE`; original publisher closed April 2024. Only official contact linked: [Denner UK](https://www.denner.group/uk#contact). Mirrors are never linked.

---

## Architecture & privacy

- **Web stack:** Next.js **16.5.0** (App Router) · React **19.3.1** · TypeScript **5.9** (strict) · Tailwind CSS **4.3.5** · Three.js **0.187.0** · `lucide-react`. Only **4 runtime dependencies** in `package.json`.
- **No backend database:** preferences & learner progress use `useSyncExternalStore` over versioned `localStorage` (`my3dprints:prefs:v1`, `my3dprints:state:v1`); projects, binary files, photos, print logs and backup history use IndexedDB (`my-3d-prints`, v1).
- **Backups (`.my3dprint`):** JSON envelope with SHA-256 integrity check, schema version, and **projects, binary files, raster photos and print logs**. `parseBackup` eagerly validates base64 size/syntax and enforces a raster-only photo allowlist (`image/jpeg`, `image/png`, `image/webp`, `image/gif`) *before* opening the import dialog. Conflicts default to **Import as new copies** (`<name> (imported copy)`), never silent overwrite. Full exports record up to 25 entries in IndexedDB `backup-history`, driving `getBackupReminderStatus()` (`never-backed-up` / `changes-since-backup` / `overdue` ≥14 days / `up-to-date`). **Honest coverage limit:** lesson ticks (`localStorage`) and the printer label photo are **not** inside `.my3dprint`, so lesson ticks alone never trigger a false "projects backed up" claim.
- **PWA / offline:** `public/manifest.webmanifest` + dependency-free `public/sw.js` (network-first navigations falling back to cached pages / `offline.html`; cache-first with background refresh for same-origin static assets; external origins and IndexedDB never cached by the SW).
- **Read aloud:** Web Speech API (`window.speechSynthesis`) with text chunking for long passages and Chrome's ~15 s pause/resume keep-alive bug handled. Nothing is sent to a speech server.
- **Accessibility:** large touch targets, 3 text sizes, dark & light high-contrast themes, reduced-motion support, focus-trapped modals, ARIA live announcements, keyboard step navigation (`←` / `→`).
- **Strict React Compiler lint rules:** no disabled `set-state-in-effect`, `refs` or memo-preservation rules.

---

## Getting started (local development)

Requires **Node.js 22 LTS**.

```bash
npm ci
npm run dev        # http://localhost:3000 (binds 0.0.0.0)
```

Production build:

```bash
npm run build
npm run start      # serves .next on port 3000
```

### Useful scripts

| Command | What runs |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production Next.js build |
| `npm run start` | Production server |
| `npm run lint` | ESLint 9 + `eslint-config-next` (0 warnings) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit + component suite (69 tests across 7 files) |
| `npm run test:e2e` | Playwright desktop + mobile Chromium E2E (build first, or set `PLAYWRIGHT_BASE_URL`) |
| `npm run check` | `lint && typecheck && test && build` in one gate |
| `node scripts/generate-icons.mjs` | Regenerates PWA + Tauri icons (requires `sharp`; generated icons are committed) |
| `node scripts/capture-screenshots.mjs` | Regenerates `docs/screenshots/` against a running local server |

To run Playwright locally on a standard dev machine:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

---

## Testing status (honest scope)

Run on **2026-12-04** in a Debian 12 / Node 22 environment:

- ✅ **ESLint:** 0 errors, 0 warnings.
- ✅ **TypeScript:** `tsc --noEmit` clean (web + `desktop-launcher` frontend).
- ✅ **Vitest:** **7 files, 69/69 passing locally** — formatters, printer specs & brim fit, 12-lesson data integrity & machine gating, diagram coverage for every referenced diagram kind, STL/OBJ parse & round-trip, G-code summary, speech chunking, IndexedDB CRUD/cascade/stats, `.my3dprint` copy-vs-replace & tamper/oversize/SVG rejection, Windows Helper SHA-256 parser, `LessonPlayer`, `PrinterGate`, `Modal`, **plus** Phase 2 tests (`phase2-content-and-state.test.tsx`: expected vs confirmed state sanitiser & provider actions, official Polaroid 3D video IDs & click-to-play facade, Cura 4.5.0/5.14.0 separation & no invented temps/G-code, HSE/NIOSH PLA claims, pre-arrival & Cura gate diagrams, backup reminder staleness & live IndexedDB change refresh without remount) and `windows-installer-verify.test.ts` (OLE2 MSI + MZ/PE EXE header checks, minimum-size stub rejection, exact release filenames, SHA256SUMS round-trip & tamper detection, duplicate-bundle fail-closed, static GitHub Actions gate contract).
- ✅ **Playwright E2E:** **19/19 active tests passing locally** (15 device-skipped) against the production build on desktop (1440×900) and mobile Pixel 7 (390×844) Chromium with SwiftShader WebGL. Covers all 12 routes + 404 with zero page errors, mobile tab bar & no horizontal overflow, physical label checkbox gating & model-switch reset, expected-printer pre-arrival checklist persistence & locked machine lessons until arrival confirmation, PlaySmart click-to-play official videos (and zero PlaySmart videos on 250S lessons), `/first-print` SD sample branch + 3-gate Cura slicing hold/unlock/pause-on-untick, Cura notice & HSE/NIOSH links, one-click backup reminder export, theme/text-size persistence, speech play/pause/resume/rate/stop, troubleshooting jump, procedural STL → save → WebGL preview → print log → notes reload, STL/G-code upload & wrong-type rejection, and full backup conflict copy-vs-replace.
- ✅ **Rust allowlist CI guard:** 8 installer/checksum URLs + 9 publisher/manual URLs verified against `src-tauri/src/lib.rs`.
- ✅ **Real native Windows build verified in CI (run [`47512060075`](https://github.com/DLinacre/My-3D-Prints/actions/runs/47512060075)):** compiled Rust + WiX MSI + NSIS EXE on `windows-latest` (cold uncached build: 21m56s; subsequent runs reuse `Swatinem/rust-cache`). `verify-installers.mjs` confirmed `My-3D-Prints-Helper-0.1.0-x64.msi` (**6,283,264 bytes**, valid OLE2 Compound File header) and `My-3D-Prints-Helper-0.1.0-x64-setup.exe` (**4,826,854 bytes**, valid `MZ` + `PE\0\0` header), generated `SHA256SUMS.txt` and re-verified both hashes. `Get-AuthenticodeSignature` reported **`NotSigned`** on both (no paid certificate; never claimed as signed). Full output is published on every run as the **`Windows Helper — native build & verification report`** PR check. *(Local sandbox note: this Linux sandbox has no `cargo`/`rustc`, so native compilation runs on GitHub's Windows runner, not locally.)*

CI (`.github/workflows/ci.yml`) runs **four** jobs on every PR/push to `main`:

1. `web-quality` — ESLint, TypeScript, Vitest, Next production build (Ubuntu).
2. `web-e2e` — Playwright desktop + mobile against production build, uploads failure report (Ubuntu).
3. `desktop-frontend` — Rust allowlist check + Helper TypeScript/Vite build only (**explicitly labelled NOT an installer test**; Ubuntu).
4. `windows-native-installer` — calls reusable [`.github/workflows/windows-installer.yml`](.github/workflows/windows-installer.yml) on **`windows-latest`**: installs stable MSVC Rust, runs `npx tauri build --bundles msi,nsis` (via `Start-Process` file redirection so Cargo stderr never trips PowerShell's `$ErrorActionPreference`), runs `scripts/verify-installers.mjs` (real OLE2 `.msi` header, real `MZ`+`PE\0\0` `.exe` header, >1 MB size check, exact release filenames, `SHA256SUMS.txt` generation + re-verification), checks `Get-AuthenticodeSignature`, uploads the `windows-helper-installers` artifact, and publishes a **`Windows Helper — native build & verification report`** Check Run with byte sizes, SHA-256 hashes, signature status (or compiler error tails on failure).

---

## Deploying

### Vercel (web app)

1. Import `DLinacre/My-3D-Prints` into Vercel (Framework: **Next.js**, root directory `./`, Node 22). `vercel.json` pins region `lhr1`.
2. *(Optional but recommended)* Set `NEXT_PUBLIC_SITE_URL=https://<your-domain>` so Open Graph / canonical `metadataBase` uses your public URL. Otherwise `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` are used automatically.
3. Because all project data lives in the user's browser (`localStorage` + IndexedDB), no database or secret keys are required.

### Windows Helper release (gated on reviewed `main` + native Windows build)

See [`desktop-launcher/README.md`](desktop-launcher/README.md#publishing-a-release-via-github-actions). Releases **cannot** run from a feature branch or an unmerged commit: `.github/workflows/launcher-release.yml` requires a commit already merged into `main` via PR, matching versions in `package.json` / `tauri.conf.json` / `Cargo.toml`, a green native `windows-latest` MSI + NSIS build, and approval of the protected **`production-release`** GitHub Environment before `sha256sum -c SHA256SUMS.txt` passes and assets are uploaded. No releases have been published from this working branch.

---

## Project structure

```text
src/
  app/                     # Next.js App Router pages (12 routes incl. /first-print + error/loading/404)
  components/              # AppShell, LessonPlayer, StepDiagram, OfficialVideoCard, PreArrivalChecklist,
                           # CuraCompatibilityNotice, LocalBackupReminder, ModelViewer, dialogs, providers
  data/                    # printers.ts, software.ts, curaStatus.ts, videos.ts, safety.ts, preArrival.ts,
                           # firstPrint.ts, lessons.ts, firstProject.ts
  lib/                     # db.ts (IndexedDB), backup.ts, backupExport.ts, backupReminder.ts,
                           # geometry.ts, speech.ts, format.ts, localStore.ts
desktop-launcher/          # Tauri v2 Windows 11 Helper (React + Vite frontend, Rust backend)
  src-tauri/               # Cargo.toml, tauri.conf.json, capabilities, src/lib.rs (allowlisted commands)
public/                    # manifest.webmanifest, sw.js, offline.html, icons, og-image.png
scripts/                   # generate-icons.mjs, capture-screenshots.mjs
tests/                     # Vitest unit & component tests (69 across 7 files)
e2e/                       # Playwright E2E specs + sandbox Chromium bootstrap
docs/screenshots/          # 24 real screenshots used in this README
.github/workflows/         # ci.yml (4 jobs), windows-installer.yml (reusable windows-latest MSI/NSIS),
                           # launcher-release.yml (reviewed-main gate -> native build -> production-release env)
```

## Disclaimer

Independent, unaffiliated educational software. Not affiliated with, endorsed by or sponsored by Polaroid, Environmental Business Products Ltd, Denner Group, UltiMaker, Autodesk, Blender Foundation, FreeCAD or Prusa Research. Always follow your printer's official manual, keep hands clear of hot parts and moving axes, never leave a printer unattended on its first prints, and never use ordinary FDM prints for food or inhalation contact.
