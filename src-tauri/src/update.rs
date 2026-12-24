//! "Check for updates" (#125). Nothing here runs until the button is pressed, and
//! the app itself is downloaded only once the person has seen its size.
//!
//! Every update is signed with a key of ours. The signature also names the
//! version, so an old release cannot be passed off as a new one.

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Emitter, State};
use tauri_plugin_updater::{Error, Update, UpdaterExt};

use crate::commands::AppState;

#[derive(Default)]
pub struct UpdateState(Mutex<Option<Found>>);

struct Found {
    update: Update,
    /// Downloaded, and its signature checked.
    app: Option<Vec<u8>>,
}

#[derive(Serialize)]
pub struct Check {
    current: String,
    update: Option<Offer>,
}

#[derive(Serialize)]
pub struct Offer {
    version: String,
    /// In bytes, as the release file says. The server only tells once asked for the app.
    size: Option<u64>,
}

/// What the page explains in the person's language, and the details for the journal.
#[derive(Debug, Serialize)]
pub struct UpdateError {
    kind: &'static str,
    message: String,
}

impl From<Error> for UpdateError {
    fn from(error: Error) -> Self {
        let kind = match &error {
            // Also the answer while there is no release yet.
            Error::ReleaseNotFound => "no-release",
            Error::Reqwest(_) | Error::Network(_) => "offline",
            Error::Minisign(_)
            | Error::Base64(_)
            | Error::SignatureUtf8(_)
            | Error::SignedVersionMismatch { .. } => "signature",
            _ => "failed",
        };
        Self {
            kind,
            message: error.to_string(),
        }
    }
}

fn nothing_found() -> UpdateError {
    UpdateError {
        kind: "failed",
        message: "no update was found before".to_owned(),
    }
}

fn found<T>(state: &UpdateState, task: impl FnOnce(&mut Option<Found>) -> T) -> T {
    task(
        &mut state
            .0
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner()),
    )
}

fn stated_size(update: &Update) -> Option<u64> {
    let platforms = update.raw_json.get("platforms")?.as_object()?;
    let ours = |platform: &&serde_json::Value| {
        platform.get("url").and_then(|url| url.as_str()) == Some(update.download_url.as_str())
    };
    platforms.values().find(ours)?.get("size")?.as_u64()
}

#[tauri::command]
pub async fn update_check(
    app: AppHandle,
    state: State<'_, UpdateState>,
) -> Result<Check, UpdateError> {
    let goodbye = app.clone();
    let updater = app
        .updater_builder()
        // On Windows the installer takes over from here and nothing else runs.
        .on_before_exit(move || {
            use tauri::Manager;
            goodbye.state::<AppState>().say_goodbye();
        })
        .build()?;
    let update = updater.check().await?;
    let offer = update.as_ref().map(|update| Offer {
        version: update.version.clone(),
        size: stated_size(update),
    });
    found(&state, |found| {
        *found = update.map(|update| Found { update, app: None });
    });
    Ok(Check {
        current: app.package_info().version.to_string(),
        update: offer,
    })
}

/// Reports the bytes received so far as `update-progress`.
#[tauri::command]
pub async fn update_download(
    app: AppHandle,
    state: State<'_, UpdateState>,
) -> Result<(), UpdateError> {
    let update = found(&state, |found| found.as_ref().map(|f| f.update.clone()))
        .ok_or_else(nothing_found)?;
    let mut received = 0;
    let mut told = 0;
    let bytes = update
        .download(
            |length, _| {
                received += length;
                // Not for every little piece of a download of many megabytes.
                if received - told > 250_000 {
                    told = received;
                    let _ = app.emit("update-progress", received);
                }
            },
            || {},
        )
        .await?;
    found(&state, |found| {
        if let Some(found) = found {
            found.app = Some(bytes);
        }
    });
    Ok(())
}

/// Replaces the app and starts the new one, so this does not come back unless it fails.
#[tauri::command(async)]
pub fn update_install(app: AppHandle, state: State<'_, UpdateState>) -> Result<(), UpdateError> {
    let Some(Found {
        update,
        app: Some(bytes),
    }) = found(&state, Option::take)
    else {
        return Err(nothing_found());
    };
    update.install(bytes)?;
    app.request_restart();
    Ok(())
}
