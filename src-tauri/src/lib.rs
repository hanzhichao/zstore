use serde::{Deserialize, Serialize};
use tauri_plugin_sql::{Migration, MigrationKind};
use tokio::process::Command;

// ──────────────────────────────────────────
// Shared helpers
// ──────────────────────────────────────────

/// Locate the brew executable. Tauri apps don't inherit the full shell PATH,
/// so we probe the two standard Homebrew prefixes before falling back to PATH.
fn brew_bin() -> &'static str {
    if std::path::Path::new("/opt/homebrew/bin/brew").exists() {
        "/opt/homebrew/bin/brew"   // Apple Silicon
    } else if std::path::Path::new("/usr/local/bin/brew").exists() {
        "/usr/local/bin/brew"      // Intel
    } else {
        "brew"                     // hope it's on PATH
    }
}

/// Run an arbitrary brew command and return stdout on success or stderr on failure.
async fn brew_run(args: &[&str]) -> Result<String, String> {
    let output = Command::new(brew_bin())
        .args(args)
        .output()
        .await
        .map_err(|e| format!("Failed to run brew: {e}"))?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();

    if output.status.success() {
        Ok(stdout)
    } else {
        Err(if stderr.is_empty() { stdout } else { stderr })
    }
}

// ──────────────────────────────────────────
// Install / Upgrade / Uninstall
// ──────────────────────────────────────────

#[tauri::command]
async fn brew_install(token: String, is_cask: bool) -> Result<String, String> {
    if is_cask {
        brew_run(&["install", "--cask", &token]).await
    } else {
        brew_run(&["install", &token]).await
    }
}

#[tauri::command]
async fn brew_upgrade(token: String, is_cask: bool) -> Result<String, String> {
    if is_cask {
        brew_run(&["upgrade", "--cask", &token]).await
    } else {
        brew_run(&["upgrade", &token]).await
    }
}

#[tauri::command]
async fn brew_uninstall(token: String, is_cask: bool) -> Result<String, String> {
    if is_cask {
        brew_run(&["uninstall", "--cask", &token]).await
    } else {
        brew_run(&["uninstall", &token]).await
    }
}

// ──────────────────────────────────────────
// Installed Apps
// ──────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)]
pub struct InstalledApp {
    pub token: String,
    pub is_cask: bool,
    pub version: Option<String>,
}

/// Returns installed casks via `brew list --cask --versions`
#[tauri::command]
async fn brew_list_installed() -> Result<Vec<InstalledApp>, String> {
    let mut result: Vec<InstalledApp> = Vec::new();

    // Casks
    if let Ok(out) = brew_run(&["list", "--cask", "--versions"]).await {
        for line in out.lines() {
            let mut parts = line.splitn(2, ' ');
            let token = parts.next().unwrap_or("").trim().to_string();
            let version = parts.next().map(|v| v.trim().to_string());
            if !token.is_empty() {
                result.push(InstalledApp { token, is_cask: true, version });
            }
        }
    }

    // Formulas
    if let Ok(out) = brew_run(&["list", "--formula", "--versions"]).await {
        for line in out.lines() {
            let mut parts = line.splitn(2, ' ');
            let token = parts.next().unwrap_or("").trim().to_string();
            let version = parts.next().map(|v| v.trim().split_whitespace().last().unwrap_or("").to_string());
            if !token.is_empty() {
                result.push(InstalledApp { token, is_cask: false, version });
            }
        }
    }

    Ok(result)
}

// ──────────────────────────────────────────
// Brew Info (current version from registry)
// ──────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)]
pub struct BrewInfo {
    pub token: String,
    pub installed_version: Option<String>,
    pub latest_version: Option<String>,
    pub outdated: bool,
}

#[tauri::command]
async fn brew_info(token: String, is_cask: bool) -> Result<BrewInfo, String> {
    let type_flag = if is_cask { "--cask" } else { "--formula" };
    let out = brew_run(&["info", type_flag, "--json=v2", &token]).await?;

    // Parse JSON to get versions
    let json: serde_json::Value =
        serde_json::from_str(&out).map_err(|e| e.to_string())?;

    let (installed_version, latest_version, outdated) = if is_cask {
        let casks = json["casks"].as_array();
        let cask = casks.and_then(|c| c.first());
        let installed = cask
            .and_then(|c| c["installed"].as_str())
            .map(str::to_string);
        let latest = cask
            .and_then(|c| c["version"].as_str())
            .map(str::to_string);
        let out = installed.as_deref() != latest.as_deref() && installed.is_some();
        (installed, latest, out)
    } else {
        let formulas = json["formulae"].as_array();
        let formula = formulas.and_then(|f| f.first());
        let installed = formula
            .and_then(|f| f["installed"].as_array())
            .and_then(|arr| arr.last())
            .and_then(|i| i["version"].as_str())
            .map(str::to_string);
        let latest = formula
            .and_then(|f| f["versions"]["stable"].as_str())
            .map(str::to_string);
        let out = installed.as_deref() != latest.as_deref() && installed.is_some();
        (installed, latest, out)
    };

    Ok(BrewInfo { token, installed_version, latest_version, outdated })
}

// ──────────────────────────────────────────
// Brew Services
// ──────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)]
pub struct BrewService {
    pub name: String,
    pub status: String,  // "started" | "stopped" | "error" | "unknown"
    pub user: Option<String>,
    pub file: Option<String>,
}

#[tauri::command]
async fn brew_services_list() -> Result<Vec<BrewService>, String> {
    let out = brew_run(&["services", "list"]).await?;
    let mut services: Vec<BrewService> = Vec::new();

    for line in out.lines().skip(1) {
        // Format: "name  status  user  file"
        let cols: Vec<&str> = line.split_whitespace().collect();
        if cols.is_empty() { continue; }
        let name = cols[0].to_string();
        let status = cols.get(1).unwrap_or(&"unknown").to_string();
        let user = cols.get(2).map(|s| s.to_string());
        let file = cols.get(3).map(|s| s.to_string());
        services.push(BrewService { name, status, user, file });
    }

    Ok(services)
}

#[tauri::command]
async fn brew_service_action(name: String, action: String) -> Result<String, String> {
    match action.as_str() {
        "start" | "stop" | "restart" => brew_run(&["services", &action, &name]).await,
        _ => Err(format!("Unknown action: {action}")),
    }
}

// ──────────────────────────────────────────
// Outdated packages
// ──────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)]
pub struct OutdatedPackage {
    pub name: String,
    pub installed_versions: Vec<String>,
    pub current_version: String,
    pub is_cask: bool,
}

#[tauri::command]
async fn brew_list_outdated() -> Result<Vec<OutdatedPackage>, String> {
    let out = brew_run(&["outdated", "--json=v2"]).await?;
    let json: serde_json::Value = serde_json::from_str(&out).map_err(|e| e.to_string())?;
    let mut result = Vec::new();

    if let Some(formulas) = json["formulae"].as_array() {
        for f in formulas {
            let name = f["name"].as_str().unwrap_or("").to_string();
            let current = f["current_version"].as_str().unwrap_or("").to_string();
            let installed: Vec<String> = f["installed_versions"]
                .as_array()
                .unwrap_or(&vec![])
                .iter()
                .filter_map(|v| v.as_str().map(str::to_string))
                .collect();
            if !name.is_empty() {
                result.push(OutdatedPackage { name, installed_versions: installed, current_version: current, is_cask: false });
            }
        }
    }

    if let Some(casks) = json["casks"].as_array() {
        for c in casks {
            let name = c["name"].as_str().unwrap_or("").to_string();
            let current = c["current_version"].as_str().unwrap_or("").to_string();
            let installed: Vec<String> = c["installed_versions"]
                .as_array()
                .unwrap_or(&vec![])
                .iter()
                .filter_map(|v| v.as_str().map(str::to_string))
                .collect();
            if !name.is_empty() {
                result.push(OutdatedPackage { name, installed_versions: installed, current_version: current, is_cask: true });
            }
        }
    }

    Ok(result)
}

// ──────────────────────────────────────────
// Entry point
// ──────────────────────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Database migrations — run once at startup; idempotent (IF NOT EXISTS).
    let migrations = vec![Migration {
        version: 1,
        description: "create_kv_cache_and_app_detail",
        sql: r#"
            CREATE TABLE IF NOT EXISTS kv_cache (
                key        TEXT    PRIMARY KEY,
                value      TEXT    NOT NULL,
                updated_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS app_detail (
                id       TEXT    PRIMARY KEY,
                data     TEXT    NOT NULL,
                saved_at INTEGER NOT NULL
            );
        "#,
        kind: MigrationKind::Up,
    }];

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:zstore.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            brew_install,
            brew_upgrade,
            brew_uninstall,
            brew_list_installed,
            brew_info,
            brew_services_list,
            brew_service_action,
            brew_list_outdated,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
