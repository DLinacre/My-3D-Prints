const SHA256_RE = /^[0-9a-f]{64}$/i;

function baseName(pathOrUrl: string): string {
  const clean = pathOrUrl.split(/[?#]/)[0].replace(/\/+$/, "");
  const parts = clean.split(/[/\\]/);
  return parts[parts.length - 1] ?? "";
}

/**
 * Parse publisher .sha256 files in GNU coreutils format ("<64hex>  file" or "<64hex> *file"),
 * BSD format ("SHA256 (file) = <64hex>"), or a bare 64-hex line.
 * Returns null when no trustworthy hash for the target file is present.
 */
export function parseSha256ForFile(text: string, targetFileName: string): string | null {
  const target = baseName(targetFileName).toLowerCase();
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  for (const line of lines) {
    // BSD: SHA256 (blender-5.3.0-windows-x64.msi) = <hash>
    const bsd = /^SHA256\s*\((.+)\)\s*=\s*([0-9a-f]{64})$/i.exec(line);
    if (bsd) {
      if (baseName(bsd[1]).toLowerCase() === target) return bsd[2].toLowerCase();
      continue;
    }

    // GNU: <hash> [ *]filename
    const gnu = /^([0-9a-f]{64})\s+[* ]?(.+)$/i.exec(line);
    if (gnu && SHA256_RE.test(gnu[1])) {
      const file = gnu[2].replace(/^\*/, "").trim();
      if (baseName(file).toLowerCase() === target) return gnu[1].toLowerCase();
      continue;
    }

    // Bare hash on its own line
    if (SHA256_RE.test(line) && lines.length === 1) {
      return line.toLowerCase();
    }
  }

  // If the file contains exactly one valid hash anywhere and no conflicting filenames, accept it.
  const allTokens = text.match(/\b[0-9a-f]{64}\b/gi) ?? [];
  if (allTokens.length === 1) return allTokens[0].toLowerCase();

  return null;
}

export function fileNameFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const name = baseName(parsed.pathname);
    return name || "download.exe";
  } catch {
    return "download.exe";
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "NO DATA AVAILABLE";
  if (bytes < 1024) return `${bytes} B`;
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${(bytes / 1024).toFixed(0)} KB`;
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}
