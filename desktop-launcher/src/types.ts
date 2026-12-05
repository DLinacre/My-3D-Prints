export interface ApprovedDownloadRequest {
  softwareId: string;
  softwareName: string;
  softwareVersion: string | null;
  publisher: string;
  url: string;
  savePath: string;
  expectedSha256: string | null;
  checksumMode: "publisher-verified" | "none-published";
}

export interface DownloadProgress {
  softwareId: string;
  downloadedBytes: number;
  totalBytes: number | null;
}

export interface DownloadOutcome {
  savedPath: string;
  bytesWritten: number;
  sha256Hex: string;
  finalUrl: string;
  checksumStatus: "verified-publisher-sha256" | "no-published-checksum" | string;
}

export interface DownloadLogEntry {
  id: string;
  timestamp: string;
  softwareId: string;
  softwareName: string;
  softwareVersion: string | null;
  publisher: string;
  sourceUrl: string;
  finalUrl: string;
  savedPath: string;
  bytesWritten: number;
  sha256Hex: string;
  checksumStatus: string;
  expectedSha256: string | null;
}
