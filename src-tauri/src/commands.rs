//! What the page can ask for. Bytes travel as base64: the messages are JSON.

use std::{
    fs,
    path::{Path, PathBuf},
    sync::{mpsc, Mutex, MutexGuard},
    time::Duration,
};

use base64::{prelude::BASE64_STANDARD, Engine};
use notify::{RecommendedWatcher, RecursiveMode, Watcher};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

use crate::{
    folder::{hide, Folder, Remove, Replace, TextFile},
    history::{Files, History, Version},
    identity::Identity,
    pairing::{Pairing, PeerId},
};

const FOLDER_NAME: &str = "LM Deck Tools";
/// For running a second copy against test data.
const FOLDER_OVERRIDE: &str = "LMDECKTOOLS_FOLDER";
/// An editor saves in several steps, and a sync program in bursts.
const SETTLE: Duration = Duration::from_millis(300);

#[derive(Default)]
pub struct AppState {
    open: Mutex<Option<OpenFolder>>,
    pairing: Mutex<Option<Pairing>>,
}

struct OpenFolder {
    folder: Folder,
    /// Opened when first asked for.
    history: Option<History>,
    /// Watching stops when this is dropped.
    _watcher: Option<RecommendedWatcher>,
}

impl AppState {
    /// Tells the phones that this app is closing, so they call again soon.
    pub fn say_goodbye(&self) {
        let pairing = self.pairing().take();
        drop(pairing);
    }

    fn pairing(&self) -> MutexGuard<'_, Option<Pairing>> {
        self.pairing
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    fn with_pairing<T>(&self, task: impl FnOnce(&Pairing) -> T) -> Result<T, String> {
        let pairing = self.pairing();
        Ok(task(pairing.as_ref().ok_or("pairing has not started")?))
    }

    fn lock(&self) -> MutexGuard<'_, Option<OpenFolder>> {
        self.open
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    fn with<T>(&self, task: impl FnOnce(&Folder) -> std::io::Result<T>) -> Result<T, String> {
        let open = self.lock();
        let open = open.as_ref().ok_or("no folder is open")?;
        task(&open.folder).map_err(|error| error.to_string())
    }

    fn with_history<T>(
        &self,
        task: impl FnOnce(&mut History) -> Result<T, git2::Error>,
    ) -> Result<T, String> {
        let mut open = self.lock();
        let open = open.as_mut().ok_or("no folder is open")?;
        let history = match open.history.take() {
            Some(history) => history,
            None => {
                let path = open.folder.root().join(".history");
                let history = History::open(&path).map_err(|e| e.to_string())?;
                hide(&path);
                history
            }
        };
        task(open.history.insert(history)).map_err(|e| e.to_string())
    }
}

/// Where the folder is, remembered between starts.
#[derive(Serialize, Deserialize)]
struct Settings {
    folder: PathBuf,
}

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("settings.json"))
}

fn remembered(app: &AppHandle) -> Result<Option<PathBuf>, String> {
    let text = fs::read_to_string(settings_path(app)?).ok();
    Ok(text
        .and_then(|text| serde_json::from_str::<Settings>(&text).ok())
        .map(|settings| settings.folder))
}

fn remember(app: &AppHandle, folder: &Path) -> Result<(), String> {
    let settings = Settings {
        folder: folder.to_path_buf(),
    };
    let text = serde_json::to_string_pretty(&settings).map_err(|e| e.to_string())?;
    fs::write(settings_path(app)?, text).map_err(|e| e.to_string())
}

#[derive(Serialize)]
pub struct Opened {
    path: String,
    /// The folder used last time is not there. Nothing is open.
    missing: bool,
    document: Option<String>,
    index: Option<String>,
}

/// Open the folder: the one asked for, else the one used last, else a new one in
/// Documents.
#[tauri::command(async)]
pub fn folder_open(
    app: AppHandle,
    state: State<'_, AppState>,
    path: Option<PathBuf>,
) -> Result<Opened, String> {
    let overridden = std::env::var_os(FOLDER_OVERRIDE).map(PathBuf::from);
    let forced = overridden.is_some();
    let known = match (&path, overridden) {
        (None, None) => remembered(&app)?,
        _ => None,
    };

    let folder = if let Some(last) = known {
        match Folder::open(last.clone()) {
            Ok(folder) => folder,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                return Ok(Opened {
                    path: last.display().to_string(),
                    missing: true,
                    document: None,
                    index: None,
                })
            }
            Err(error) => return Err(error.to_string()),
        }
    } else {
        let root = match path.or_else(|| std::env::var_os(FOLDER_OVERRIDE).map(PathBuf::from)) {
            Some(root) => root,
            None => app
                .path()
                .document_dir()
                .map_err(|e| e.to_string())?
                .join(FOLDER_NAME),
        };
        Folder::create(root).map_err(|e| e.to_string())?
    };

    if !forced {
        remember(&app, folder.root())?;
    }
    let opened = Opened {
        path: folder.root().display().to_string(),
        missing: false,
        document: folder
            .document()
            .map_err(|e| e.to_string())?
            .map(|bytes| BASE64_STANDARD.encode(bytes)),
        index: folder.index().map_err(|e| e.to_string())?,
    };
    // Without a watcher, edits are still found at the next start.
    let watcher = watch(&app, folder.root()).ok();
    *state.lock() = Some(OpenFolder {
        folder,
        history: None,
        _watcher: watcher,
    });
    Ok(opened)
}

/// Tell the page once things have been quiet for a moment.
fn watch(app: &AppHandle, root: &Path) -> notify::Result<RecommendedWatcher> {
    let (sender, receiver) = mpsc::channel::<notify::Result<notify::Event>>();
    let mut watcher = notify::recommended_watcher(sender)?;
    watcher.watch(root, RecursiveMode::Recursive)?;

    let app = app.clone();
    // Ends when the watcher is dropped and its sender with it.
    std::thread::spawn(move || {
        let matters = |event: notify::Result<notify::Event>| {
            let Ok(event) = event else { return true };
            if event.kind.is_access() {
                return false;
            }
            let state = app.state::<AppState>();
            let open = state.lock();
            open.as_ref()
                .is_some_and(|open| event.paths.iter().any(|path| open.folder.concerns(path)))
        };
        while let Ok(event) = receiver.recv() {
            if !matters(event) {
                continue;
            }
            while receiver.recv_timeout(SETTLE).is_ok() {}
            let _ = app.emit("folder-changed", ());
        }
    });
    Ok(watcher)
}

/// Ask for a folder. `None` when the person closes the dialog.
#[tauri::command(async)]
pub fn folder_choose(app: AppHandle) -> Option<PathBuf> {
    app.dialog().file().blocking_pick_folder()?.into_path().ok()
}

#[tauri::command(async)]
pub fn folder_reveal(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    let root = state.with(|folder| Ok(folder.root().display().to_string()))?;
    app.opener()
        .open_path(root, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command(async)]
pub fn folder_read_files(state: State<'_, AppState>) -> Result<Vec<TextFile>, String> {
    state.with(Folder::read_files)
}

#[tauri::command(async)]
pub fn folder_save(
    state: State<'_, AppState>,
    document: Option<String>,
    removes: Vec<Remove>,
    writes: Vec<Replace>,
) -> Result<Vec<String>, String> {
    let document = document.map(|text| decode(&text)).transpose()?;
    state.with(|folder| folder.save(document.as_deref(), &removes, &writes))
}

#[tauri::command(async)]
pub fn folder_save_index(state: State<'_, AppState>, index: String) -> Result<(), String> {
    state.with(|folder| folder.save_index(&index))
}

#[tauri::command(async)]
pub fn folder_keep(
    state: State<'_, AppState>,
    name: String,
    content: String,
) -> Result<(), String> {
    let bytes = decode(&content)?;
    state.with(|folder| folder.keep(&name, &bytes))
}

#[tauri::command(async)]
pub fn history_list(state: State<'_, AppState>) -> Result<Vec<Version>, String> {
    state.with_history(|history| history.list())
}

#[tauri::command(async)]
pub fn history_add(
    state: State<'_, AppState>,
    version: Version,
    files: Files,
) -> Result<(), String> {
    state.with_history(|history| history.add(&version, &files))
}

#[tauri::command(async)]
pub fn history_read(state: State<'_, AppState>, id: String) -> Result<Option<Files>, String> {
    state.with_history(|history| history.read(&id))
}

fn pairing_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    Ok(dir.join("pairing.json"))
}

/// Whether any phone is paired. Asked before starting, because listening makes
/// the system ask the person about the local network.
#[tauri::command(async)]
pub fn pairing_wanted(app: AppHandle) -> Result<bool, String> {
    let path = pairing_path(&app)?;
    if !path.exists() {
        return Ok(false);
    }
    let identity = Identity::load(&path).map_err(|e| e.to_string())?;
    Ok(!identity.phones().is_empty())
}

/// Listen for phones. Starting again ends the connections there were: the page
/// that knew about them is gone.
#[tauri::command(async)]
pub fn pairing_start(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    let mut pairing = state.pairing();
    *pairing = None;
    let window = app.clone();
    let started = Pairing::start(&pairing_path(&app)?, computer_name(), move |notice| {
        let _ = window.emit("pairing", notice);
    });
    *pairing = Some(started.map_err(|e| e.to_string())?);
    Ok(())
}

/// What the QR code says, after the address of the web app.
#[tauri::command(async)]
pub fn pairing_invite(state: State<'_, AppState>) -> Result<String, String> {
    state.with_pairing(Pairing::invite)
}

#[tauri::command(async)]
pub fn pairing_send(state: State<'_, AppState>, id: PeerId, bytes: String) -> Result<(), String> {
    let bytes = decode(&bytes)?;
    state.with_pairing(|pairing| pairing.send(id, bytes))
}

#[tauri::command(async)]
pub fn pairing_close(state: State<'_, AppState>, id: PeerId) -> Result<(), String> {
    state.with_pairing(|pairing| pairing.close(id))
}

#[tauri::command(async)]
pub fn pairing_forget(
    app: AppHandle,
    state: State<'_, AppState>,
    key: String,
) -> Result<(), String> {
    let forgotten = match state.pairing().as_ref() {
        Some(pairing) => pairing.forget(key),
        None => Identity::load(&pairing_path(&app)?).and_then(|mut id| id.forget(&key)),
    };
    forgotten.map_err(|e| e.to_string())
}

/// What its owner calls this computer.
#[tauri::command(async)]
pub fn computer_name() -> String {
    #[cfg(target_os = "macos")]
    let name = std::process::Command::new("scutil")
        .args(["--get", "ComputerName"])
        .output()
        .ok()
        .and_then(|output| String::from_utf8(output.stdout).ok());
    #[cfg(windows)]
    let name = std::env::var("COMPUTERNAME").ok();
    #[cfg(not(any(target_os = "macos", windows)))]
    let name = fs::read_to_string("/etc/hostname").ok();
    name.map(|name| name.trim().to_owned()).unwrap_or_default()
}

/// A download, as a desktop app does it. False when the person changes their mind.
#[tauri::command(async)]
pub fn save_as(app: AppHandle, name: String, content: String) -> Result<bool, String> {
    let bytes = decode(&content)?;
    let Some(target) = app.dialog().file().set_file_name(name).blocking_save_file() else {
        return Ok(false);
    };
    let target = target.into_path().map_err(|e| e.to_string())?;
    fs::write(target, bytes).map_err(|e| e.to_string())?;
    Ok(true)
}

fn decode(text: &str) -> Result<Vec<u8>, String> {
    BASE64_STANDARD.decode(text).map_err(|e| e.to_string())
}

pub fn as_base64<S: serde::Serializer>(bytes: &[u8], to: S) -> Result<S::Ok, S::Error> {
    to.serialize_str(&BASE64_STANDARD.encode(bytes))
}
