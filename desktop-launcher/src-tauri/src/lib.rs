use chrono::{DateTime, Utc};
use futures_util::StreamExt;
use reqwest::redirect::Policy;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_opener::OpenerExt;
use tokio::io::AsyncWriteExt;
use url::Url;

/// Exact hosts that publish the installers / checksum files in `src/data/software.ts`.
/// Redirects (e.g. GitHub release asset CDN, Blender mirrors) must remain on HTTPS :443.
const ALLOWED_DOWNLOAD_HOSTS: &[&str] = &["github.com", "www.blender.org", "download.blender.org"];

/// Exact hosts the Helper will open in the user's default browser (never inside the WebView).
const ALLOWED_OPEN_HOSTS: &[&str] = &[
    "github.com",
    "ultimaker.com",
    "www.ultimaker.com",
    "tinkercad.com",
    "www.tinkercad.com",
    "blender.org",
    "www.blender.org",
    "download.blender.org",
    "denner.group",
    "www.denner.group",
    "freecad.org",
    "www.freecad.org",
    "prusa3d.com",
    "www.prusa3d.com",
    "help.prusa3d.com",
    "manualslib.com",
    "www.manualslib.com",
];

const MAX_CHECKSUM_BYTES: usize = 64 * 1024;
const MAX_LOG_ENTRIES: usize = 500;
const PROGRESS_STEP_BYTES: u64 = 256 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ApprovedDownloadRequest {
    pub software_id: String,
    pub software_name: String,
    pub software_version: Option<String>,
    pub publisher: String,
    pub url: String,
    pub save_path: String,
    pub expected_sha256: Option<String>,
    pub checksum_mode: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadProgress {
    pub software_id: String,
    pub downloaded_bytes: u64,
    pub total_bytes: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadLogEntry {
    pub id: String,
    pub timestamp: DateTime<Utc>,
    pub software_id: String,
    pub software_name: String,
    pub software_version: Option<String>,
    pub publisher: String,
    pub source_url: String,
    pub final_url: String,
    pub saved_path: String,
    pub bytes_written: u64,
    pub sha256_hex: String,
    pub checksum_status: String,
    pub expected_sha256: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadOutcome {
    pub saved_path: String,
    pub bytes_written: u64,
    pub sha256_hex: String,
    pub final_url: String,
    pub checksum_status: String,
}

fn build_client(timeout: Duration) -> Result<Client, String> {
    let policy = Policy::custom(|attempt| {
        let url = attempt.url();
        if attempt.previous().len() >= 10 {
            attempt.error("Too many redirects (limit 10).")
        } else if url.scheme() != "https"
            || url.port_or_known_default() != Some(443)
            || !url.username().is_empty()
            || url.password().is_some()
        {
            attempt.error("Refusing redirect to a non-HTTPS or non-standard-port URL.")
        } else {
            attempt.follow()
        }
    });

    Client::builder()
        .user_agent(concat!("My-3D-Prints-Helper/", env!("CARGO_PKG_VERSION")))
        .redirect(policy)
        .connect_timeout(Duration::from_secs(15))
        .timeout(timeout)
        .build()
        .map_err(|e| format!("Could not create HTTPS client: {e}"))
}

fn validate_https_url(raw: &str) -> Result<Url, String> {
    let parsed = Url::parse(raw.trim()).map_err(|_| "Invalid URL.".to_string())?;
    if parsed.scheme() != "https" {
        return Err("Only https:// URLs are allowed.".to_string());
    }
    if parsed.port_or_known_default() != Some(443) {
        return Err("Only standard HTTPS port 443 is allowed.".to_string());
    }
    if !parsed.username().is_empty() || parsed.password().is_some() {
        return Err("URLs containing credentials are not allowed.".to_string());
    }
    if parsed.host_str().is_none() {
        return Err("URL has no host.".to_string());
    }
    Ok(parsed)
}

fn host_matches(host: &str, allowed: &str) -> bool {
    host.eq_ignore_ascii_case(allowed)
}

fn normalise_sha256(raw: &str) -> Result<String, String> {
    let trimmed = raw.trim().to_ascii_lowercase();
    if trimmed.len() == 64 && trimmed.chars().all(|c| c.is_ascii_hexdigit()) {
        Ok(trimmed)
    } else {
        Err("Expected SHA-256 must be exactly 64 hexadecimal characters.".to_string())
    }
}

fn log_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_local_data_dir()
        .map_err(|e| format!("Could not resolve local app data folder: {e}"))?;
    Ok(dir.join("download-log.json"))
}

async fn read_log_entries(app: &AppHandle) -> Result<Vec<DownloadLogEntry>, String> {
    let path = log_file_path(app)?;
    match tokio::fs::read_to_string(&path).await {
        Ok(text) => serde_json::from_str::<Vec<DownloadLogEntry>>(&text)
            .map_err(|e| format!("Local download log is unreadable: {e}")),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Vec::new()),
        Err(e) => Err(format!("Could not read local download log: {e}")),
    }
}

async fn write_log_entries(app: &AppHandle, entries: &[DownloadLogEntry]) -> Result<(), String> {
    let path = log_file_path(app)?;
    if let Some(parent) = path.parent() {
        tokio::fs::create_dir_all(parent)
            .await
            .map_err(|e| format!("Could not create local app data folder: {e}"))?;
    }
    let json = serde_json::to_string_pretty(entries)
        .map_err(|e| format!("Could not serialise download log: {e}"))?;
    let tmp_path = path.with_extension("json.tmp");
    tokio::fs::write(&tmp_path, json)
        .await
        .map_err(|e| format!("Could not write temporary log: {e}"))?;
    // Windows rename fails if the destination exists; remove it first.
    if tokio::fs::metadata(&path).await.is_ok() {
        tokio::fs::remove_file(&path)
            .await
            .map_err(|e| format!("Could not replace previous log: {e}"))?;
    }
    tokio::fs::rename(&tmp_path, &path)
        .await
        .map_err(|e| format!("Could not finalise download log: {e}"))
}

/// Choose a non-clobbering destination: never overwrite an existing installer silently.
fn non_clobbering_path(requested: &Path) -> Result<PathBuf, String> {
    if !requested.is_absolute() {
        return Err("Save location must be an absolute path.".to_string());
    }
    let ext = requested
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    if ext != "exe" && ext != "msi" {
        return Err("Only Windows installer files (.exe or .msi) can be downloaded.".to_string());
    }
    let stem = requested
        .file_stem()
        .and_then(|s| s.to_str())
        .ok_or_else(|| "Invalid file name.".to_string())?;
    if stem.chars().any(|c| matches!(c, '<' | '>' | ':' | '"' | '|' | '?' | '*')) {
        return Err("File name contains characters Windows does not allow.".to_string());
    }
    let parent = requested
        .parent()
        .ok_or_else(|| "Save location has no parent folder.".to_string())?;
    if !requested.exists() {
        return Ok(requested.to_path_buf());
    }
    for n in 1..=100 {
        let candidate = parent.join(format!("{stem}-{n}.{ext}"));
        if !candidate.exists() {
            return Ok(candidate);
        }
    }
    Err("Could not find a free file name in that folder.".to_string())
}

#[tauri::command]
async fn fetch_checksum_text(url: String) -> Result<String, String> {
    let parsed = validate_https_url(&url)?;
    let host = parsed.host_str().unwrap_or_default();
    if !ALLOWED_DOWNLOAD_HOSTS.iter().any(|h| host_matches(host, h)) {
        return Err(format!("Host '{host}' is not on the verified publisher allowlist."));
    }

    let client = build_client(Duration::from_secs(25))?;
    let response = client
        .get(parsed)
        .send()
        .await
        .map_err(|e| format!("Could not reach publisher checksum file: {e}"))?;
    if !response.status().is_success() {
        return Err(format!(
            "Publisher returned HTTP {} for checksum file.",
            response.status()
        ));
    }
    if let Some(len) = response.content_length() {
        if len > MAX_CHECKSUM_BYTES as u64 {
            return Err("Checksum file is unexpectedly large; aborted.".to_string());
        }
    }

    let mut stream = response.bytes_stream();
    let mut buf = Vec::with_capacity(1024);
    while let Some(chunk) = stream.next().await {
        let bytes = chunk.map_err(|e| format!("Error reading checksum file: {e}"))?;
        if buf.len() + bytes.len() > MAX_CHECKSUM_BYTES {
            return Err("Checksum file exceeded 64 KB limit; aborted.".to_string());
        }
        buf.extend_from_slice(&bytes);
    }
    String::from_utf8(buf).map_err(|_| "Checksum file was not valid UTF-8 text.".to_string())
}

#[tauri::command]
async fn download_installer(
    app: AppHandle,
    request: ApprovedDownloadRequest,
) -> Result<DownloadOutcome, String> {
    let parsed = validate_https_url(&request.url)?;
    let host = parsed.host_str().unwrap_or_default();
    if !ALLOWED_DOWNLOAD_HOSTS.iter().any(|h| host_matches(host, h)) {
        return Err(format!("Host '{host}' is not on the verified publisher allowlist."));
    }

    let expected = match request.expected_sha256.as_deref() {
        Some(raw) if !raw.trim().is_empty() => Some(normalise_sha256(raw)?),
        _ => None,
    };

    let requested_path = PathBuf::from(request.save_path.trim());
    let target_path = non_clobbering_path(&requested_path)?;
    let parent = target_path
        .parent()
        .ok_or_else(|| "Invalid destination folder.".to_string())?;
    if !parent.is_dir() {
        return Err("The chosen destination folder does not exist.".to_string());
    }

    let file_name = target_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or_else(|| "Invalid destination file name.".to_string())?;
    let part_path = parent.join(format!(".{file_name}.{}.part", std::process::id()));

    let client = build_client(Duration::from_secs(60 * 30))?;
    let response = client
        .get(parsed)
        .send()
        .await
        .map_err(|e| format!("Download failed to start: {e}"))?;
    if !response.status().is_success() {
        return Err(format!(
            "Publisher returned HTTP {} while downloading.",
            response.status()
        ));
    }

    let final_url = response.url().to_string();
    let total_bytes = response.content_length();

    let emit_progress = |downloaded: u64| {
        let _ = app.emit(
            "download-progress",
            DownloadProgress {
                software_id: request.software_id.clone(),
                downloaded_bytes: downloaded,
                total_bytes,
            },
        );
    };
    emit_progress(0);

    let mut file = tokio::fs::File::create(&part_path)
        .await
        .map_err(|e| format!("Could not create temporary download file: {e}"))?;
    let mut hasher = Sha256::new();
    let mut downloaded: u64 = 0;
    let mut last_emitted: u64 = 0;
    let mut stream = response.bytes_stream();

    while let Some(chunk) = stream.next().await {
        let bytes = match chunk {
            Ok(b) => b,
            Err(e) => {
                drop(file);
                let _ = tokio::fs::remove_file(&part_path).await;
                return Err(format!("Connection interrupted during download: {e}"));
            }
        };
        if let Err(e) = file.write_all(&bytes).await {
            drop(file);
            let _ = tokio::fs::remove_file(&part_path).await;
            return Err(format!("Could not write download to disk: {e}"));
        }
        hasher.update(&bytes);
        downloaded += bytes.len() as u64;
        if downloaded - last_emitted >= PROGRESS_STEP_BYTES {
            emit_progress(downloaded);
            last_emitted = downloaded;
        }
    }

    if let Err(e) = file.flush().await {
        drop(file);
        let _ = tokio::fs::remove_file(&part_path).await;
        return Err(format!("Could not flush download to disk: {e}"));
    }
    drop(file);
    emit_progress(downloaded);

    if downloaded == 0 {
        let _ = tokio::fs::remove_file(&part_path).await;
        return Err("Publisher returned an empty file (0 bytes); deleted.".to_string());
    }

    let sha256_hex = hex::encode(hasher.finalize());

    let checksum_status = if let Some(expected_hash) = &expected {
        if &sha256_hex != expected_hash {
            let _ = tokio::fs::remove_file(&part_path).await;
            return Err(format!(
                "SHA-256 MISMATCH — file deleted for your safety. Expected {expected_hash}, got {sha256_hex}. Do not retry from unofficial mirrors."
            ));
        }
        "verified-publisher-sha256".to_string()
    } else {
        "no-published-checksum".to_string()
    };

    if let Err(e) = tokio::fs::rename(&part_path, &target_path).await {
        let _ = tokio::fs::remove_file(&part_path).await;
        return Err(format!("Could not move completed download into place: {e}"));
    }

    let saved_path = target_path.to_string_lossy().to_string();
    let entry = DownloadLogEntry {
        id: format!("{}-{}", Utc::now().timestamp_millis(), std::process::id()),
        timestamp: Utc::now(),
        software_id: request.software_id,
        software_name: request.software_name,
        software_version: request.software_version,
        publisher: request.publisher,
        source_url: request.url,
        final_url: final_url.clone(),
        saved_path: saved_path.clone(),
        bytes_written: downloaded,
        sha256_hex: sha256_hex.clone(),
        checksum_status: checksum_status.clone(),
        expected_sha256: expected,
    };

    // Log failure should be reported honestly, but never delete a verified file.
    let mut entries = read_log_entries(&app).await.unwrap_or_default();
    entries.insert(0, entry);
    entries.truncate(MAX_LOG_ENTRIES);
    write_log_entries(&app, &entries).await?;

    Ok(DownloadOutcome {
        saved_path,
        bytes_written: downloaded,
        sha256_hex,
        final_url,
        checksum_status,
    })
}

#[tauri::command]
async fn get_download_log(app: AppHandle) -> Result<Vec<DownloadLogEntry>, String> {
    read_log_entries(&app).await
}

#[tauri::command]
async fn clear_download_log(app: AppHandle) -> Result<(), String> {
    let path = log_file_path(&app)?;
    match tokio::fs::remove_file(&path).await {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(e) => Err(format!("Could not delete download log: {e}")),
    }
}

#[tauri::command]
fn get_log_file_path(app: AppHandle) -> Result<String, String> {
    Ok(log_file_path(&app)?.to_string_lossy().to_string())
}

#[tauri::command]
fn open_external_url(app: AppHandle, url: String) -> Result<(), String> {
    let raw = url.trim();
    if cfg!(debug_assertions) && (raw.starts_with("http://127.0.0.1:") || raw.starts_with("http://localhost:")) {
        // Local Next.js dev server is allowed only in debug builds.
    } else {
        let parsed = validate_https_url(raw)?;
        let host = parsed.host_str().unwrap_or_default();
        let allowed = ALLOWED_OPEN_HOSTS.iter().any(|h| host_matches(host, h))
            || host.to_ascii_lowercase().ends_with(".vercel.app");
        if !allowed {
            return Err(format!(
                "'{host}' is not on the Helper's trusted link list. Copy the address manually if you trust it."
            ));
        }
    }
    // Handled via tauri-plugin-opener on the Rust side; never navigates the WebView.
    app.opener()
        .open_url(raw, None::<&str>)
        .map_err(|e| format!("Could not open browser: {e}"))
}

#[tauri::command]
async fn reveal_downloaded_file(app: AppHandle, path: String) -> Result<(), String> {
    let entries = read_log_entries(&app).await?;
    if !entries.iter().any(|e| e.saved_path == path) {
        return Err("This path is not recorded in the Helper's download log.".to_string());
    }
    let target = Path::new(&path);
    if !target.exists() {
        return Err("That file no longer exists at the saved location (moved or deleted).".to_string());
    }
    app.opener()
        .reveal_item_in_dir(target)
        .map_err(|e| format!("Could not open folder: {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            fetch_checksum_text,
            download_installer,
            get_download_log,
            clear_download_log,
            get_log_file_path,
            open_external_url,
            reveal_downloaded_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running My 3D Prints Windows Helper");
}
