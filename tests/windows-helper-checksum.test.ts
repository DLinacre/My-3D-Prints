import { describe, expect, it } from "vitest";
import {
  fileNameFromUrl,
  formatBytes,
  parseSha256ForFile,
} from "../desktop-launcher/src/lib/checksum";

const HASH_A = "a".repeat(64);
const HASH_B = "B".repeat(64);

describe("Windows Helper — publisher SHA-256 parsing", () => {
  it("parses GNU coreutils format with leading ./ path", () => {
    const text = [
      `${HASH_B}  ./blender-5.3.0-linux-x64.tar.xz`,
      `${HASH_A}  ./blender-5.3.0-windows-x64.msi`,
      `${HASH_B}  ./blender-5.3.0-macos-arm64.dmg`,
      "",
    ].join("\n");
    expect(parseSha256ForFile(text, "blender-5.3.0-windows-x64.msi")).toBe(HASH_A);
  });

  it("parses binary-indicator GNU format (*filename) and lowercases hex", () => {
    const text = `${HASH_B} *UltiMaker-Cura-5.14.0-win64-X64.exe\r\n`;
    expect(parseSha256ForFile(text, "UltiMaker-Cura-5.14.0-win64-X64.exe")).toBe(HASH_B.toLowerCase());
  });

  it("parses BSD format: SHA256 (file) = hash", () => {
    const text = `SHA256 (blender-5.3.0-windows-arm64.msi) = ${HASH_A}\n`;
    expect(parseSha256ForFile(text, "blender-5.3.0-windows-arm64.msi")).toBe(HASH_A);
  });

  it("accepts a single bare 64-hex line", () => {
    expect(parseSha256ForFile(`  ${HASH_A.toUpperCase()}  \n`, "anything.msi")).toBe(HASH_A);
  });

  it("ignores comment lines", () => {
    const text = `# SHA-256 checksums\n${HASH_A}  file.exe\n`;
    expect(parseSha256ForFile(text, "file.exe")).toBe(HASH_A);
  });

  it("returns null when the requested file is not listed among multiple entries", () => {
    const text = `${HASH_A}  linux.tar.xz\n${HASH_B}  macos.dmg\n`;
    expect(parseSha256ForFile(text, "windows.msi")).toBeNull();
  });

  it("rejects truncated, overlong or non-hex hashes", () => {
    expect(parseSha256ForFile(`${"a".repeat(63)}  file.exe`, "file.exe")).toBeNull();
    expect(parseSha256ForFile(`${"a".repeat(65)}  file.exe`, "file.exe")).toBeNull();
    expect(parseSha256ForFile(`${"g".repeat(64)}  file.exe`, "file.exe")).toBeNull();
  });

  it("extracts installer filename from publisher URLs including trailing slash mirrors", () => {
    expect(
      fileNameFromUrl("https://www.blender.org/download/release/Blender5.3/blender-5.3.0-windows-x64.msi/"),
    ).toBe("blender-5.3.0-windows-x64.msi");
    expect(
      fileNameFromUrl("https://github.com/Ultimaker/Cura/releases/download/5.14.0/UltiMaker-Cura-5.14.0-win64-X64.exe"),
    ).toBe("UltiMaker-Cura-5.14.0-win64-X64.exe");
    expect(fileNameFromUrl("not a url")).toBe("download.exe");
  });

  it("formats byte counts for the progress bar", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(56.25 * 1024 * 1024)).toBe("56.3 MB");
  });
});
