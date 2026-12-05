# My 3D Prints — Windows Helper (`desktop-launcher/`)

A free, open-source **Windows 11 desktop companion** built with **Tauri v2 + Rust + React 19 + TypeScript**. It sits beside your browser and keeps verified software downloads, SHA-256 checks, step-by-step install guides and your printer readiness checklist in one calm, high-contrast window.

![Windows Helper Overview](../docs/screenshots/15-windows-helper-playsmart.png)

## What it does

1. **Printer dashboard** — pick Polaroid PlaySmart (`PL-1001-00`), Polaroid ModelSmart 250S (`PL-1000-00`), or *Not identified yet* (`NO VERIFIED INFORMATION`). Shows verified build volume, filament/nozzle sizes, heated vs unheated bed, official materials, serial-number safety and original manual link.
2. **Software downloads with explicit approval** — every download opens a review dialog showing the publisher, version, release date, last-checked date, Windows architecture (x64 EXE / x64 MSI / ARM64) and the **exact HTTPS URL** before anything leaves your PC. You then choose the destination with Windows' native **Save As** dialog.
3. **Real SHA-256 verification** — when a publisher publishes checksums (currently Blender's `.sha256` file), the Helper fetches the official checksum over HTTPS, shows you the expected hash, streams the installer to a `.part` file while hashing with `sha2`, and **deletes the file immediately if the hash does not match**. When no publisher checksum exists (Cura, FreeCAD, PrusaSlicer), it says so plainly, records the computed SHA-256 fingerprint and shows the publisher signature check to perform in `Properties → Digital Signatures`.
4. **Honest unavailable software** — Polaroid SmartPrep and Polaroid Prep are marked `DOWNLOAD UNAVAILABLE` with the April 2024 DEBP closure facts and a link to Denner UK. **No mirror sites, cracks or serial-gated workarounds are ever linked.**
5. **Install guides, Cura warning & readiness checklist** — the same verified `installSteps`, compatibility notes and signature guidance as the web app, plus the 5-item first-print checklist saved locally. Cura and PrusaSlicer show an amber **PlaySmart/250S compatibility unverified** callout (never "Recommended first"), and Cura shows the shared 4-fact `CURA_COMPATIBILITY` warning: 5.14.0 is current, Polaroid's guide used 4.5.0 + missing Polaroid profiles, start/end G-code is unverified, and nozzle/bed temps must come from verified Polaroid profiles and your spool label.
6. **Local JSON download log** — `%LOCALAPPDATA%\org.my3dprints.windows-helper\download-log.json` records each approved download (timestamp, publisher, source URL, final CDN/mirror URL, destination, byte count, SHA-256 and verification outcome). No personal data, emails, passwords or serial numbers are ever collected.
7. **Open My 3D Prints** — opens the web app (lessons, 3D model preview, project library and `.my3dprint` backups) in your default browser, never inside the WebView.

![Windows Helper Software](../docs/screenshots/16-windows-helper-software.png)

## Security design

| Protection | How it is enforced |
| --- | --- |
| No silent installs | The Helper **never executes** downloaded `.exe`/`.msi` files. |
| Rust download allowlist | `ALLOWED_DOWNLOAD_HOSTS` in `src-tauri/src/lib.rs` only accepts initial URLs on `github.com`, `www.blender.org` and `download.blender.org`. |
| HTTPS-only redirects | Every redirect hop (GitHub release CDN, Blender mirror) must stay on `https:` port `443` with no embedded credentials, max 10 hops. |
| Browser link allowlist | `open_external_url` validates `https:` hosts against `ALLOWED_OPEN_HOSTS` (plus `*.vercel.app` for your deployed site) before handing the URL to Windows. |
| Minimal Tauri capabilities | `capabilities/default.json` grants only `core:default`, `dialog:allow-save` and `dialog:allow-message`. Network and shell operations only exist as audited Rust commands. |
| Strict CSP | `connect-src 'none'` in WebView — the React frontend cannot make arbitrary network requests. |
| Never overwrites files | Existing destination files are preserved (`name-1.exe`, `name-2.exe`, …); partial downloads use a `.part` suffix until complete and verified. |
| Windows security untouched | Never disables SmartScreen, Defender, UAC or driver signature enforcement. |
| CI catalogue guard | `npm run check:allowlist` fails CI if any URL in `src/data/software.ts` / `src/data/printers.ts` is added without updating the matching Rust allowlist. |

## Single source of truth

The frontend imports `@shared/software`, `@shared/printers` and `@shared/curaStatus` **directly from `../src/data/`** via Vite alias. Verified versions, URLs, release dates, Cura 4.5.0 vs 5.14.0 facts and compatibility notes can never drift between the website and the Windows Helper.

## Build locally on Windows 11

### Prerequisites

- **Node.js 22 LTS** (`node -v` → `v22.x`)
- **Rust stable (MSVC)** via [rustup](https://rustup.rs/) — `rustup default stable-x86_64-pc-windows-msvc`
- **Microsoft C++ Build Tools** (Visual Studio Installer → *Desktop development with C++*, including the Windows 10/11 SDK)
- **WebView2 Evergreen Runtime** — preinstalled on Windows 11; the installer also embeds Microsoft's visible bootstrapper (`silent: false`) as a fallback.

### Frontend-only check (any OS with Node 22, no Rust needed — NOT an installer test)

```bash
cd desktop-launcher
npm ci
npm run check:allowlist
npm run build       # tsc --noEmit && vite build (React UI only — produces NO .msi, .exe or Rust binary)
```

### Run in development (Windows)

```bash
cd desktop-launcher
npm run tauri dev
```

### Build installers locally (Windows)

```bash
cd desktop-launcher
npx tauri build --bundles msi,nsis
```

Outputs:

- `src-tauri/target/release/bundle/msi/My-3D-Prints-Helper_<version>_x64_en-US.msi`
- `src-tauri/target/release/bundle/nsis/My-3D-Prints-Helper_<version>_x64-setup.exe`

Then run the same verifier CI uses (writes renamed files + `SHA256SUMS.txt` + `installer-manifest.json` into `../release-assets/`):

```bash
npm run verify:installers
```

`scripts/verify-installers.mjs` fails closed unless **exactly one** `.msi` and **exactly one** NSIS `.exe` exist, each file is **>1 MB**, the `.msi` has the real OLE2 Compound File magic bytes (`D0 CF 11 E0 A1 B1 1A E1`), the `.exe` has a real `MZ` DOS header with valid `e_lfanew` pointing at `PE\0\0`, and re-read SHA-256 hashes match `SHA256SUMS.txt` (LF endings so `sha256sum -c` works cross-platform). Its pure functions are unit-tested in `tests/windows-installer-verify.test.ts`.

## Native Windows CI on every PR

Reusable workflow [`.github/workflows/windows-installer.yml`](../.github/workflows/windows-installer.yml) runs on **`windows-latest`** (stable MSVC Rust + Node 22 + `Swatinem/rust-cache`) both on every PR (via `ci.yml` job `windows-native-installer`) and before any release. It compiles the real Rust app + WiX `.msi` + NSIS `.exe`, runs `scripts/verify-installers.mjs`, checks `Get-AuthenticodeSignature` without pretending unsigned binaries are signed, uploads `windows-helper-installers`, and publishes a **`Windows Helper — native build & verification report`** Check Run (requires `checks: write`, granted only to this build job) containing verified byte sizes, SHA-256 hashes and Authenticode status — or the compiler/bundler stdout+stderr tails on failure.

**Verified on real CI (run [`47512060075`](https://github.com/DLinacre/My-3D-Prints/actions/runs/47512060075)):** MSI `6,283,264` bytes (OLE2) + NSIS EXE `4,826,854` bytes (PE), `SHA256SUMS.txt` re-verified, Authenticode `NotSigned`; cold build 21m56s (warm cache runs are much faster). Native build caught and fixed a real cross-platform issue: Vite previously walked up to the Next.js root `postcss.config.mjs` (`@tailwindcss/postcss`), which fails on Windows CI where root `node_modules` is absent; `desktop-launcher/vite.config.ts` now sets `css.postcss = { plugins: [] }` because the Helper uses plain hand-written CSS.

## Publishing a release via GitHub Actions

Workflow: [`.github/workflows/launcher-release.yml`](../.github/workflows/launcher-release.yml) has three strictly ordered stages:

1. **`verify-main-gate`** (`contents: read`, `pull-requests: read`):
   - Manual dispatch must run from `main` with `confirm_main_reviewed: true`; tag pushes must match `helper-v<semver>`.
   - `git merge-base --is-ancestor` proves the exact commit is on `origin/main`, and the GitHub API must return **≥1 merged PR into `main`** for that commit (direct/unreviewed commits are rejected).
   - Versions **already on `main`** in `package.json`, `tauri.conf.json` and `Cargo.toml` must all equal the tag — the workflow never rewrites versions unreviewed during release. (Bump `Cargo.lock` too when changing `Cargo.toml` version.)
2. **`native-windows-build`** — calls `windows-installer.yml` on `windows-latest`; must pass header, size and SHA-256 verification before the publish stage can start.
3. **`publish-release`** — runs in the protected **`production-release`** GitHub Environment (`contents: write` granted only here):
   - re-downloads the verified artifact, re-checks manifest version, OLE2/MZ magic bytes and exactly 2 lines in `SHA256SUMS.txt`, and runs **`sha256sum -c SHA256SUMS.txt`**;
   - refuses to overwrite an existing release tag (no `--clobber`);
   - uploads only `My-3D-Prints-Helper-<version>-x64.msi`, `My-3D-Prints-Helper-<version>-x64-setup.exe` and `SHA256SUMS.txt`, with release notes stating exact build provenance and unsigned SmartScreen guidance.

### One-time repository setup before your first release

1. **Settings → Environments → New environment:** create **`production-release`**, add yourself as a **Required reviewer** (and optionally restrict deployment branches to `main` / `helper-v*` tags). Without this environment, GitHub blocks the publish stage safely.
2. *(Optional)* **Settings → Secrets and variables → Actions → Variables:** set `MY3DPRINTS_SITE_URL` to your deployed web app URL (compiled into **Open My 3D Prints**).
3. In a reviewed PR to `main`, bump the version in `desktop-launcher/package.json` (+ lockfile), `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `src-tauri/Cargo.lock`, and merge it. *(If `src-tauri/Cargo.lock` has not been committed yet, run `cargo generate-lockfile` inside `src-tauri/` on any machine with Rust installed and commit it in that PR so CI dependency resolution is fully pinned.)*
4. Run **Actions → Build & Release Windows Helper** from `main` (tick `confirm_main_reviewed`, enter e.g. `helper-v0.1.0`) **or** push tag `helper-v0.1.0` on the merged `main` commit, then approve the `production-release` deployment once the native Windows build passes.

As soon as that release is published, the website's **`/launcher`** page automatically detects the `My-3D-Prints-Helper*.msi` / `.exe` assets and shows the real download buttons plus `SHA256SUMS.txt`.

### Code signing note

Releases are **not signed with a paid Authenticode certificate** unless you configure one yourself. Windows SmartScreen may warn on first run — that is expected for a new open-source binary. Verify against `SHA256SUMS.txt` (`Get-FileHash .\My-3D-Prints-Helper-*.msi -Algorithm SHA256`) and only run installers downloaded from `github.com/DLinacre/My-3D-Prints/releases`. Never instruct users to disable SmartScreen or Defender.
