export declare const MIN_INSTALLER_BYTES: number;
export declare const VERSION_PATTERN: RegExp;

export interface HeaderCheckResult {
  ok: boolean;
  format: string;
  reason: string;
}

export interface VerifiedAsset {
  sourceFileName: string;
  name: string;
  bytes: number;
  format: string;
  headerCheck: string;
  hashHex: string;
}

export interface InstallerManifest {
  schemaVersion: 1;
  version: string;
  verifiedAt: string;
  nativeBuildRequired: true;
  headerChecksPassed: true;
  sha256Reverified: string[];
  assets: VerifiedAsset[];
}

export declare function validateInstallerHeader(buffer: Buffer, extension: string): HeaderCheckResult;
export declare function expectedAssetNames(version: string): {
  msiName: string;
  exeName: string;
  sumsName: string;
  manifestName: string;
};
export declare function sha256Hex(buffer: Buffer | string): string;
export declare function formatSha256Sums(entries: { name: string; hashHex: string }[]): string;
export declare function verifySha256SumsText(
  sumsText: string,
  fileBuffersByName: Record<string, Buffer>,
): string[];
export declare function collectAndVerifyInstallers(options: {
  bundleDir: string;
  outDir: string;
  version: string;
}): InstallerManifest;
