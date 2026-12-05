import { afterEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import yaml from "js-yaml";
import {
  collectAndVerifyInstallers,
  expectedAssetNames,
  formatSha256Sums,
  MIN_INSTALLER_BYTES,
  sha256Hex,
  validateInstallerHeader,
  verifySha256SumsText,
} from "../desktop-launcher/scripts/verify-installers.mjs";

/**
 * These tests exercise the VERIFIER LOGIC using synthetic container headers and
 * temp directories. They are NOT a native Windows build: real Rust + WiX MSI +
 * NSIS EXE compilation runs in `.github/workflows/windows-installer.yml` on
 * `windows-latest`, where the same verifier inspects real Tauri bundle output.
 */
const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    rmSync(dir, { recursive: true, force: true });
  }
});

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "my3dprints-installer-test-"));
  tempDirs.push(dir);
  return dir;
}

function makeMsiHeaderFixture(bytes = 2048): Buffer {
  const buf = Buffer.alloc(bytes, 0);
  Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]).copy(buf, 0);
  return buf;
}

function makePeHeaderFixture(bytes = 2048): Buffer {
  const buf = Buffer.alloc(bytes, 0);
  buf[0] = 0x4d; // M
  buf[1] = 0x5a; // Z
  buf.writeUInt32LE(0x80, 0x3c); // e_lfanew
  buf.write("PE\0\0", 0x80, "ascii");
  return buf;
}

describe("Windows installer binary header validation (verifier logic)", () => {
  it("accepts genuine OLE2 MSI headers and rejects non-MSI or truncated files", () => {
    expect(validateInstallerHeader(makeMsiHeaderFixture(), ".msi").ok).toBe(true);
    expect(validateInstallerHeader(makeMsiHeaderFixture(100), ".msi").ok).toBe(false);
    const zipInstead = Buffer.alloc(2048);
    zipInstead.write("PK\x03\x04", 0, "binary");
    const result = validateInstallerHeader(zipInstead, ".msi");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("OLE2");
  });

  it("accepts valid MZ + PE headers and rejects forged MZ-only or bad e_lfanew files", () => {
    expect(validateInstallerHeader(makePeHeaderFixture(), ".exe").ok).toBe(true);

    const mzOnly = Buffer.alloc(2048);
    mzOnly.write("MZ", 0, "ascii");
    mzOnly.writeUInt32LE(0x80, 0x3c);
    expect(validateInstallerHeader(mzOnly, ".exe").ok).toBe(false);

    const badOffset = makePeHeaderFixture();
    badOffset.writeUInt32LE(999999, 0x3c);
    const badResult = validateInstallerHeader(badOffset, ".exe");
    expect(badResult.ok).toBe(false);
    expect(badResult.reason).toContain("e_lfanew");

    expect(validateInstallerHeader(Buffer.from("MZ"), ".exe").ok).toBe(false);
    expect(validateInstallerHeader(makePeHeaderFixture(), ".zip").ok).toBe(false);
  });
});

describe("Release filenames & SHA256SUMS.txt generation", () => {
  it("produces the exact asset names /launcher looks for and rejects unsafe versions", () => {
    expect(expectedAssetNames("0.2.1")).toEqual({
      msiName: "My-3D-Prints-Helper-0.2.1-x64.msi",
      exeName: "My-3D-Prints-Helper-0.2.1-x64-setup.exe",
      sumsName: "SHA256SUMS.txt",
      manifestName: "installer-manifest.json",
    });
    for (const bad of ["", "v0.1.0", "../1.0.0", "1.0", "0.1.0; rm -rf /", "0.1.0\nfoo"]) {
      expect(() => expectedAssetNames(bad)).toThrow();
    }
  });

  it("round-trips SHA256SUMS.txt and detects tampering or missing assets", () => {
    const a = Buffer.from("installer-a");
    const b = Buffer.from("installer-b");
    const sums = formatSha256Sums([
      { name: "My-3D-Prints-Helper-0.1.0-x64.msi", hashHex: sha256Hex(a) },
      { name: "My-3D-Prints-Helper-0.1.0-x64-setup.exe", hashHex: sha256Hex(b) },
    ]);
    // LF endings so GNU sha256sum -c on Linux/macOS accepts the file too.
    expect(sums.endsWith("\n")).toBe(true);
    expect(sums).not.toContain("\r");

    const files = {
      "My-3D-Prints-Helper-0.1.0-x64.msi": a,
      "My-3D-Prints-Helper-0.1.0-x64-setup.exe": b,
    };
    expect(verifySha256SumsText(sums, files)).toHaveLength(2);
    expect(() =>
      verifySha256SumsText(sums, { ...files, "My-3D-Prints-Helper-0.1.0-x64.msi": Buffer.from("tampered") }),
    ).toThrow(/mismatch/i);
    expect(() => verifySha256SumsText(sums, {})).toThrow(/missing file/i);
    expect(() => verifySha256SumsText("", files)).toThrow(/empty/i);
  });

  it("collects, renames, hashes and re-verifies bundle outputs, and rejects stubs or duplicates", () => {
    const root = makeTempDir();
    const bundleDir = join(root, "bundle");
    const outDir = join(root, "release-assets");
    mkdirSync(join(bundleDir, "msi"), { recursive: true });
    mkdirSync(join(bundleDir, "nsis"), { recursive: true });

    // Too-small stub (< 1 MB) must fail before header checks can be bypassed.
    writeFileSync(join(bundleDir, "msi", "helper.msi"), makeMsiHeaderFixture(4096));
    writeFileSync(join(bundleDir, "nsis", "helper-setup.exe"), makePeHeaderFixture(4096));
    expect(() => collectAndVerifyInstallers({ bundleDir, outDir, version: "0.1.0" })).toThrow(/only 4096 bytes/);
    rmSync(join(bundleDir, "msi", "helper.msi"));
    rmSync(join(bundleDir, "nsis", "helper-setup.exe"));

    const msiBytes = makeMsiHeaderFixture(MIN_INSTALLER_BYTES + 123);
    const exeBytes = makePeHeaderFixture(MIN_INSTALLER_BYTES + 456);
    writeFileSync(join(bundleDir, "msi", "My-3D-Prints-Helper_0.1.0_x64_en-US.msi"), msiBytes);
    writeFileSync(join(bundleDir, "nsis", "My-3D-Prints-Helper_0.1.0_x64-setup.exe"), exeBytes);

    const manifest = collectAndVerifyInstallers({ bundleDir, outDir, version: "0.1.0" });
    expect(manifest.version).toBe("0.1.0");
    expect(manifest.headerChecksPassed).toBe(true);
    expect(manifest.assets.map((a) => a.name)).toEqual([
      "My-3D-Prints-Helper-0.1.0-x64.msi",
      "My-3D-Prints-Helper-0.1.0-x64-setup.exe",
    ]);
    expect(manifest.assets[0]!.hashHex).toBe(sha256Hex(msiBytes));
    expect(manifest.assets[1]!.hashHex).toBe(sha256Hex(exeBytes));

    const writtenSums = readFileSync(join(outDir, "SHA256SUMS.txt"), "ascii");
    expect(
      verifySha256SumsText(writtenSums, {
        "My-3D-Prints-Helper-0.1.0-x64.msi": readFileSync(
          join(outDir, "My-3D-Prints-Helper-0.1.0-x64.msi"),
        ),
        "My-3D-Prints-Helper-0.1.0-x64-setup.exe": readFileSync(
          join(outDir, "My-3D-Prints-Helper-0.1.0-x64-setup.exe"),
        ),
      }),
    ).toHaveLength(2);

    // Duplicate MSI outputs (e.g. stale previous version in bundle dir) must fail closed.
    writeFileSync(join(bundleDir, "msi", "old_0.0.9_x64.msi"), msiBytes);
    expect(() => collectAndVerifyInstallers({ bundleDir, outDir, version: "0.1.0" })).toThrow(
      /Expected exactly 1 WiX \.msi installer/,
    );
  });
});

interface WorkflowStep {
  name?: string;
  run?: string;
  shell?: string;
}

interface WorkflowJob {
  name?: string;
  "runs-on"?: string;
  uses?: string;
  needs?: string | string[];
  environment?: string;
  permissions?: Record<string, string>;
  steps?: WorkflowStep[];
}

describe("GitHub Actions workflow safety gates (static contract)", () => {
  const loadWorkflow = (name: string) =>
    yaml.load(readFileSync(join(process.cwd(), ".github", "workflows", name), "utf8"), {
      schema: yaml.JSON_SCHEMA,
    }) as { jobs: Record<string, WorkflowJob> };
  const stepScripts = (job: WorkflowJob): string =>
    (job.steps ?? []).map((s) => s.run ?? "").join("\n");

  it("CI runs native windows-latest Tauri builds and never calls frontend-only check an installer test", () => {
    const ci = loadWorkflow("ci.yml");
    expect(ci.jobs["desktop-frontend"].name).toContain("NOT an installer test");
    expect(ci.jobs["windows-native-installer"].uses).toBe("./.github/workflows/windows-installer.yml");

    const native = loadWorkflow("windows-installer.yml");
    const build = native.jobs.build;
    expect(build["runs-on"]).toBe("windows-latest");
    const commands = stepScripts(build);
    expect(commands).toContain('"--bundles", "msi,nsis"');
    expect(commands).toContain("verify-installers.mjs");
    expect(commands).toContain("check-runs");
        expect(commands).toContain("Get-AuthenticodeSignature");
  });

  it("release publishes ONLY after reviewed main gate + native Windows build + SHA-256 re-verification", () => {
    const release = loadWorkflow("launcher-release.yml");
    expect(Object.keys(release.jobs)).toEqual([
      "verify-main-gate",
      "native-windows-build",
      "publish-release",
    ]);
    const gateJob = release.jobs["verify-main-gate"]!;
    const nativeJob = release.jobs["native-windows-build"]!;
    const publishJob = release.jobs["publish-release"]!;
    expect(nativeJob.needs).toBe("verify-main-gate");
    expect(nativeJob.uses).toBe("./.github/workflows/windows-installer.yml");
    expect(publishJob.needs).toEqual(["verify-main-gate", "native-windows-build"]);
    expect(publishJob.environment).toBe("production-release");
    expect(publishJob.permissions?.contents).toBe("write");
    expect(gateJob.permissions?.contents).toBe("read");
    expect(nativeJob.permissions?.contents).toBe("read");

    const gateScript = stepScripts(gateJob);
    expect(gateScript).toContain('github.ref_name }}" != "main"');
    expect(gateScript).toContain("DISPATCH_CONFIRM");
    expect(gateScript).toContain("git merge-base --is-ancestor");
    expect(gateScript).toContain("merged_at != null and .base.ref == \"main\"");
    expect(gateScript).toContain("PKG_VERSION");
    expect(gateScript).toContain("TAURI_VERSION");
    expect(gateScript).toContain("CARGO_VERSION");

    const publishScript = stepScripts(release.jobs["publish-release"]);
    expect(publishScript).toContain("sha256sum -c SHA256SUMS.txt");
    expect(publishScript).toContain("d0cf11e0a1b11ae1");
    expect(publishScript).toContain("release-assets/SHA256SUMS.txt");
    // Never silently overwrite an existing published release.
    expect(publishScript).not.toContain("--clobber");
  });
});
