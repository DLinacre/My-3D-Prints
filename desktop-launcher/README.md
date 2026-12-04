# My 3D Prints — Windows Helper (`desktop-launcher/`)

A free, open-source **Windows 11 desktop companion** built with **Tauri v2 + Rust + React 19 + TypeScript**. It sits beside your browser and keeps verified software downloads, SHA-256 checks, step-by-step install guides and your printer readiness checklist in one calm, high-contrast window.

![Windows Helper Overview](../docs/screenshots/15-windows-helper-playsmart.png)

## What it does

1. **Printer dashboard** — pick Polaroid PlaySmart (`PL-1001-00`), Polaroid ModelSmart 250S (`PL-1000-00`), or *Not identified yet* (`NO VERIFIED INFORMATION`). Shows verified build volume, filament/nozzle sizes, heated vs unheated bed, official materials, serial-number safety and original manual link.
2. **Software downloads with explicit approval** — every download opens a review dialog showing the publisher, version, release date, last-checked date, Windows architecture (x64 EXE / x64 MSI / ARM64) and the **exact HTTPS URL** before anything leaves your PC. You then choose the destination with Windows' native **Save As** dialog.
3. **Real SHA-256 verification** — when a publisher publishes checksums (currently Blender's `.sha256` file), the Helper fetches the official checksum over HTTPS, shows you the expected hash, streams the installer to a `.part` file while hashing with `sha2`, and **deletes the file immediately if the hash does not match**. When no publisher checksum exists (Cura, FreeCAD, PrusaSlicer), it says so plainly, records the computed SHA-256 fingerprint and shows the publisher signature check to perform in `Properties → Digital Signatures`.
4. **Honest unavailable software** — Polaroid SmartPrep and Polaroid Prep are marked `DOWNLOAD UNAVAILABLE` with the April 2024 DEBP closure facts and a link to Denner UK. **No mirror sites, cracks or serial-gated workarounds are ever linked.**
5. **Install guides & readiness checklist** — the same verified `installSteps`, compatibility notes and signature guidance as the web app, plus the 5-item first-print checklist saved locally.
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

The frontend imports `@shared/software` and `@shared/printers` **directly from `../src/data/`** via Vite alias. Verified versions, URLs, release dates and compatibility notes can never drift between the website and the Windows Helper.

## Build locally on Windows 11

### Prerequisites

- **Node.js 22 LTS** (`node -v` → `v22.x`)
- **Rust stable (MSVC)** via [rustup](https://rustup.rs/) — `rustup default stable-x86_64-pc-windows-msvc`
- **Microsoft C++ Build Tools** (Visual Studio Installer → *Desktop development with C++*, including the Windows 10/11 SDK)
- **WebView2 Evergreen Runtime** — preinstalled on Windows 11; the installer also embeds Microsoft's visible bootstrapper (`silent: false`) as a fallback.

### Frontend-only check (any OS with Node 22, no Rust needed)

```bash
cd desktop-launcher
npm ci
npm run check:allowlist
npm run build       # tsc --noEmit && vite build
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

## Publishing a release via GitHub Actions

Workflow: [`.github/workflows/launcher-release.yml`](../.github/workflows/launcher-release.yml) runs on **`windows-latest`** (stable Rust + MSVC + Node 22).

1. *(Optional)* Set repository variable `MY3DPRINTS_SITE_URL` under **Settings → Secrets and variables → Actions → Variables** to your deployed web app URL (e.g. `https://my-3d-prints.vercel.app`). It is compiled into the **Open My 3D Prints** button.
2. Either push a tag `helper-v0.1.0` **or** open **Actions → Build & Release Windows Helper → Run workflow** and enter `helper-v0.1.0`.
3. The workflow:
   - validates the tag format and syncs `0.1.0` into `package.json`, `tauri.conf.json` and `Cargo.toml`;
   - runs `npm run check:allowlist`;
   - builds MSI + NSIS installers with `npx tauri build --bundles msi,nsis`;
   - renames them to `My-3D-Prints-Helper-<version>-x64.msi` and `My-3D-Prints-Helper-<version>-x64-setup.exe`;
   - generates `SHA256SUMS.txt`;
   - publishes all three files to GitHub Releases under `helper-v<version>`.

As soon as that release is published, the website's **`/launcher`** page automatically detects the `My-3D-Prints-Helper*.msi` / `.exe` assets and shows the real download button.

### Code signing note

Releases are **not signed with a paid Authenticode certificate** unless you configure one yourself. Windows SmartScreen may warn on first run — that is expected for a new open-source binary. Verify against `SHA256SUMS.txt` (`Get-FileHash .\My-3D-Prints-Helper-*.msi -Algorithm SHA256`) and only run installers downloaded from `github.com/DLinacre/My-3D-Prints/releases`. Never instruct users to disable SmartScreen or Defender.
