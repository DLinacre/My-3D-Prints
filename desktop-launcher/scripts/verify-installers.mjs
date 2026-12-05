#!/usr/bin/env node
/**
 * Verifies REAL Tauri Windows bundle outputs (WiX .msi + NSIS .exe) after a
 * native `tauri build` on windows-latest, renames them to release names,
 * writes SHA256SUMS.txt + installer-manifest.json, and re-verifies the hashes.
 *
 * Pure functions are exported so Vitest can test header/hash validation on any OS.
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const MIN_INSTALLER_BYTES = 1_000_000; // 1 MB — real Tauri bundles are several MB.
export const VERSION_PATTERN = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

const MSI_OLE2_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

/**
 * Checks genuine binary container headers:
 * - .msi must be an OLE2 Compound File Binary (D0 CF 11 E0 A1 B1 1A E1).
 * - .exe must start with "MZ" and have a valid e_lfanew pointing at "PE\0\0".
 */
export function validateInstallerHeader(buffer, extension) {
  const ext = extension.toLowerCase();
  if (ext === ".msi") {
    if (buffer.length < 512) {
      return { ok: false, format: "MSI (OLE2)", reason: "File is smaller than a 512-byte OLE2 header sector." };
    }
    if (!buffer.subarray(0, 8).equals(MSI_OLE2_MAGIC)) {
      return {
        ok: false,
        format: "MSI (OLE2)",
        reason: "Missing OLE2 Compound File magic bytes (D0 CF 11 E0 A1 B1 1A E1) — not a real MSI database.",
      };
    }
    return { ok: true, format: "MSI (OLE2 Compound File)", reason: "Valid OLE2 header." };
  }

  if (ext === ".exe") {
    if (buffer.length < 256) {
      return { ok: false, format: "Windows PE", reason: "File is too small to contain DOS and PE headers." };
    }
    if (buffer[0] !== 0x4d || buffer[1] !== 0x5a) {
      return { ok: false, format: "Windows PE", reason: "Missing 'MZ' DOS header signature." };
    }
    const peOffset = buffer.readUInt32LE(0x3c);
    if (peOffset < 64 || peOffset + 4 > buffer.length) {
      return {
        ok: false,
        format: "Windows PE",
        reason: `Invalid e_lfanew PE header offset (${peOffset}).`,
      };
    }
    if (
      buffer[peOffset] !== 0x50 ||
      buffer[peOffset + 1] !== 0x45 ||
      buffer[peOffset + 2] !== 0x00 ||
      buffer[peOffset + 3] !== 0x00
    ) {
      return { ok: false, format: "Windows PE", reason: "Missing 'PE\\0\\0' signature at e_lfanew." };
    }
    return { ok: true, format: "Windows PE executable", reason: `Valid MZ header and PE signature at 0x${peOffset.toString(16)}.` };
  }

  return { ok: false, format: "unknown", reason: `Unsupported installer extension: ${extension}` };
}

export function expectedAssetNames(version) {
  if (!VERSION_PATTERN.test(version)) {
    throw new Error(`Invalid semantic version "${version}" — expected e.g. 0.1.0 or 0.2.0-rc.1.`);
  }
  return {
    msiName: `My-3D-Prints-Helper-${version}-x64.msi`,
    exeName: `My-3D-Prints-Helper-${version}-x64-setup.exe`,
    sumsName: "SHA256SUMS.txt",
    manifestName: "installer-manifest.json",
  };
}

export function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

/** LF endings so GNU `sha256sum -c` works on Linux/macOS as well as Windows parsers. */
export function formatSha256Sums(entries) {
  return entries
    .map(({ name, hashHex }) => {
      if (!/^[0-9a-f]{64}$/i.test(hashHex)) throw new Error(`Invalid SHA-256 hex for ${name}`);
      if (/[\r\n]/.test(name) || !name.trim()) throw new Error("Unsafe filename in SHA256SUMS.");
      return `${hashHex.toLowerCase()}  ${name}`;
    })
    .join("\n") + "\n";
}

export function verifySha256SumsText(sumsText, fileBuffersByName) {
  const lines = sumsText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) throw new Error("SHA256SUMS.txt is empty.");
  const seen = new Set();
  for (const line of lines) {
    const match = /^([0-9a-fA-F]{64}) [ *](.+)$/.exec(line);
    if (!match) throw new Error(`Malformed SHA256SUMS line: ${line}`);
    const [, expected, name] = match;
    const buffer = fileBuffersByName[name];
    if (!buffer) throw new Error(`SHA256SUMS lists missing file: ${name}`);
    const actual = sha256Hex(buffer);
    if (actual !== expected.toLowerCase()) {
      throw new Error(`SHA-256 mismatch for ${name}: expected ${expected}, got ${actual}`);
    }
    seen.add(name);
  }
  return [...seen];
}

function findSingle(dir, predicate, label) {
  if (!existsSync(dir)) {
    throw new Error(`Bundle directory not found: ${dir} (${label}). Did 'tauri build' produce ${label}?`);
  }
  const matches = readdirSync(dir)
    .filter((name) => predicate(name))
    .map((name) => join(dir, name));
  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly 1 ${label} in ${dir}, found ${matches.length}: ${matches.map((m) => basename(m)).join(", ") || "none"}`,
    );
  }
  return matches[0];
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!key?.startsWith("--") || value === undefined) {
      throw new Error(`Unexpected argument: ${key ?? "(none)"}`);
    }
    args[key.slice(2)] = value;
  }
  return args;
}

export function collectAndVerifyInstallers({ bundleDir, outDir, version }) {
  const names = expectedAssetNames(version);
  const msiSrc = findSingle(join(bundleDir, "msi"), (n) => n.toLowerCase().endsWith(".msi"), "WiX .msi installer");
  const exeSrc = findSingle(
    join(bundleDir, "nsis"),
    (n) => n.toLowerCase().endsWith(".exe") && !n.toLowerCase().endsWith(".sig.exe"),
    "NSIS .exe installer",
  );

  mkdirSync(outDir, { recursive: true });
  const verified = [];

  for (const [src, destName, ext] of [
    [msiSrc, names.msiName, ".msi"],
    [exeSrc, names.exeName, ".exe"],
  ]) {
    const size = statSync(src).size;
    if (size < MIN_INSTALLER_BYTES) {
      throw new Error(
        `${basename(src)} is only ${size} bytes (< ${MIN_INSTALLER_BYTES} bytes). Refusing to treat a stub as an installer.`,
      );
    }
    const header = validateInstallerHeader(readFileSync(src), ext);
    if (!header.ok) {
      throw new Error(`${basename(src)} failed binary header verification: ${header.reason}`);
    }
    const dest = join(outDir, destName);
    copyFileSync(src, dest);
    const copiedBuffer = readFileSync(dest);
    verified.push({
      sourceFileName: basename(src),
      name: destName,
      bytes: copiedBuffer.length,
      format: header.format,
      headerCheck: header.reason,
      hashHex: sha256Hex(copiedBuffer),
    });
  }

  const sumsText = formatSha256Sums(verified);
  const sumsPath = join(outDir, names.sumsName);
  writeFileSync(sumsPath, sumsText, "ascii");

  // Independent re-read verification of the finished release directory.
  const fileBuffersByName = Object.fromEntries(
    verified.map((v) => [v.name, readFileSync(join(outDir, v.name))]),
  );
  const checkedNames = verifySha256SumsText(readFileSync(sumsPath, "ascii"), fileBuffersByName);

  const manifest = {
    schemaVersion: 1,
    version,
    verifiedAt: new Date().toISOString(),
    nativeBuildRequired: true,
    headerChecksPassed: true,
    sha256Reverified: checkedNames,
    assets: verified,
  };
  writeFileSync(join(outDir, names.manifestName), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return manifest;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const scriptDir = fileURLToPath(new URL(".", import.meta.url));
    const launcherRoot = resolve(scriptDir, "..");
    const tauriConf = JSON.parse(readFileSync(join(launcherRoot, "src-tauri", "tauri.conf.json"), "utf8"));
    const version = args.version ?? tauriConf.version;
    if (args.version && args.version !== tauriConf.version) {
      throw new Error(
        `Version mismatch: --version ${args.version} does not match tauri.conf.json version ${tauriConf.version}.`,
      );
    }
    const bundleDir = resolve(args["bundle-dir"] ?? join(launcherRoot, "src-tauri", "target", "release", "bundle"));
    const outDir = resolve(args["out-dir"] ?? join(launcherRoot, "..", "release-assets"));
    const manifest = collectAndVerifyInstallers({ bundleDir, outDir, version });
    console.log(`Verified native Windows installers for version ${manifest.version}:`);
    for (const asset of manifest.assets) {
      console.log(`  ✓ ${asset.name} — ${asset.bytes.toLocaleString("en-US")} bytes — ${asset.format}`);
      console.log(`    SHA-256: ${asset.hashHex}`);
    }
    console.log(`  ✓ SHA256SUMS.txt written and re-verified (${manifest.sha256Reverified.join(", ")})`);
  } catch (err) {
    console.error(`Installer verification FAILED: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
