//! The desktop app (#92): the web app in a window, plus what a web page cannot do.
//!
//! Kept thin on purpose. Everything that decides something about decks lives in
//! TypeScript, where the web app shares it and the tests reach it.

mod commands;
mod folder;
mod history;
mod identity;
mod pairing;
mod update;

use commands::AppState;
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;
use update::UpdateState;

/// The app is built to be served from here, on the website and in this window.
const BASE_PATH: &str = "decktools/";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // First, so a second start only brings this window forward: two apps on
        // one folder would each miss what the other holds in memory.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(AppState::default())
        .manage(UpdateState::default())
        .invoke_handler(tauri::generate_handler![
            commands::folder_open,
            commands::folder_choose,
            commands::folder_reveal,
            commands::folder_read_files,
            commands::folder_save,
            commands::folder_save_index,
            commands::folder_keep,
            commands::history_list,
            commands::history_add,
            commands::history_read,
            commands::pairing_wanted,
            commands::pairing_start,
            commands::pairing_invite,
            commands::pairing_send,
            commands::pairing_close,
            commands::pairing_forget,
            commands::computer_name,
            commands::save_as,
            update::update_check,
            update::update_download,
            update::update_install,
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_menu(mac_menu(app.handle())?)?;

            let handle = app.handle().clone();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::App(BASE_PATH.into()))
                .title("LM Deck Tools")
                .inner_size(1200.0, 820.0)
                .min_inner_size(380.0, 500.0)
                // Links that ask for a new window go to the user's own browser.
                .on_new_window(move |url, _features| {
                    if matches!(url.scheme(), "https" | "http") {
                        let _ = handle.opener().open_url(url.as_str(), None::<&str>);
                    }
                    tauri::webview::NewWindowResponse::Deny
                })
                .build()?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("the app could not start")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                app.state::<AppState>().say_goodbye();
            }
        });
}

/// The usual menu, except that quitting closes the window: the system's own Quit
/// ends the program without asking it, and the last edit may not be saved yet.
#[cfg(target_os = "macos")]
fn mac_menu(app: &tauri::AppHandle) -> tauri::Result<tauri::menu::Menu<tauri::Wry>> {
    use tauri::menu::{Menu, MenuItem, PredefinedMenuItem as Item, Submenu};

    const NAME: &str = "LM Deck Tools";
    let quit = MenuItem::with_id(app, "quit", format!("Quit {NAME}"), true, Some("Cmd+Q"))?;
    app.on_menu_event(|app, event| {
        if event.id() == "quit" {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.close();
            }
        }
    });

    let app_menu = Submenu::with_items(
        app,
        NAME,
        true,
        &[
            &Item::about(app, None, None)?,
            &Item::separator(app)?,
            &Item::hide(app, None)?,
            &Item::hide_others(app, None)?,
            &Item::show_all(app, None)?,
            &Item::separator(app)?,
            &quit,
        ],
    )?;
    let edit = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &Item::undo(app, None)?,
            &Item::redo(app, None)?,
            &Item::separator(app)?,
            &Item::cut(app, None)?,
            &Item::copy(app, None)?,
            &Item::paste(app, None)?,
            &Item::select_all(app, None)?,
        ],
    )?;
    let window = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &Item::minimize(app, None)?,
            &Item::fullscreen(app, None)?,
            &Item::close_window(app, None)?,
        ],
    )?;
    Menu::with_items(app, &[&app_menu, &edit, &window])
}
