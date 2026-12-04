// CI guard: every installer / checksum URL in src/data/software.ts and support link in
// src/data/printers.ts must be covered by the Rust allowlists in src-tauri/src/lib.rs.
// Zero dependencies — validates the actual audited Rust source.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");

const rustSource = readFileSync(path.join(root, "desktop-launcher/src-tauri/src/lib.rs"), "utf8");
const softwareSource = readFileSync(path.join(root, "src/data/software.ts"), "utf8");
const printersSource = readFileSync(path.join(root, "src/data/printers.ts"), "utf8");

function parseRustList(name) {
  const re = new RegExp(`const\\s+${name}[^=]*=\\s*&\\[([\\s\\S]*?)\\];`);
  const match = re.exec(rustSource);
  if (!match) throw new Error(`Could not find ${name} in lib.rs`);
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1].toLowerCase());
}

const downloadHosts = new Set(parseRustList("ALLOWED_DOWNLOAD_HOSTS"));
const openHosts = new Set([...downloadHosts, ...parseRustList("ALLOWED_OPEN_HOSTS")]);

const problems = [];
let checkedDownloads = 0;
let checkedOpen = 0;

function checkUrls(source, label, fields, allowedSet, counterType) {
  const re = new RegExp(`(${fields.join("|")})\\s*:\\s*"([^"]+)"`, "g");
  for (const match of source.matchAll(re)) {
    const [, field, raw] = match;
    const url = new URL(raw);
    if (url.protocol !== "https:") {
      problems.push(`${label}: ${field} uses non-HTTPS URL ${raw}`);
      continue;
    }
    if (!allowedSet.has(url.hostname.toLowerCase())) {
      problems.push(
        `${label}: ${field} host "${url.hostname}" (${raw}) is NOT in the matching Rust allowlist in lib.rs`,
      );
    } else if (counterType === "download") {
      checkedDownloads += 1;
    } else {
      checkedOpen += 1;
    }
  }
}

checkUrls(
  softwareSource,
  "src/data/software.ts",
  ["directWindowsX64Url", "directWindowsX64MsiUrl", "directWindowsArm64Url", "checksumUrl"],
  downloadHosts,
  "download",
);
checkUrls(
  softwareSource,
  "src/data/software.ts",
  ["officialPageUrl"],
  openHosts,
  "open",
);
checkUrls(printersSource, "src/data/printers.ts", ["referenceUrl"], openHosts, "open");

if (problems.length > 0) {
  console.error("Rust allowlist check FAILED:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}

console.log(
  `Rust allowlist check passed: ${checkedDownloads} installer/checksum URLs and ${checkedOpen} publisher/manual URLs verified.`,
);
