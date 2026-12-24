//! The folder on disk (#92): reading it, and writing to it without ever landing
//! on something the app has not seen.
//!
//! What the files mean is decided in TypeScript (`src/lib/desktop/`). This module
//! knows only which files are ours and how to replace one safely.

use std::{
    fs, io,
    io::Write,
    path::{Path, PathBuf},
};

use serde::{Deserialize, Serialize};

/// The owned cards that are in no physical list (#20).
const UNSORTED: &str = "Unsorted.json";
/// What that file was called before, read once and then removed.
const COLLECTION: &str = "Collection.json";
const DECKS: &str = "Decks";
/// Hidden: the sync data and the app's notes about the files.
const DATA: &str = ".data";
const DOCUMENT: &str = "document.ydelta";
const INDEX: &str = "files.json";

#[derive(Serialize, Debug, PartialEq)]
pub struct TextFile {
    pub path: String,
    /// `None` when it is not UTF-8 text.
    pub text: Option<String>,
}

#[derive(Deserialize)]
pub struct Remove {
    pub path: String,
    pub expected: String,
}

#[derive(Deserialize)]
pub struct Replace {
    pub path: String,
    pub text: String,
    /// `None` when there must be no such file yet.
    pub expected: Option<String>,
}

pub struct Folder {
    root: PathBuf,
}

impl Folder {
    /// Set a folder up, creating what is missing of it.
    pub fn create(root: PathBuf) -> io::Result<Self> {
        fs::create_dir_all(&root)?;
        Self::open(root)
    }

    /// Open a folder that has to be there. One that has vanished may be on a disk
    /// that is not plugged in, and must not be replaced by an empty one.
    pub fn open(root: PathBuf) -> io::Result<Self> {
        if !root.is_dir() {
            return Err(io::Error::new(io::ErrorKind::NotFound, "folder missing"));
        }
        let folder = Folder { root };
        fs::create_dir_all(folder.root.join(DECKS))?;
        fs::create_dir_all(folder.data())?;
        hide(&folder.data());
        Ok(folder)
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    fn data(&self) -> PathBuf {
        self.root.join(DATA)
    }

    pub fn document(&self) -> io::Result<Option<Vec<u8>>> {
        optional(fs::read(self.data().join(DOCUMENT)))
    }

    pub fn index(&self) -> io::Result<Option<String>> {
        optional(fs::read_to_string(self.data().join(INDEX)))
    }

    pub fn save_index(&self, index: &str) -> io::Result<()> {
        self.replace(&self.data().join(INDEX), index.as_bytes())
    }

    /// Put bytes aside in the hidden folder, under a name of the app's choosing.
    pub fn keep(&self, name: &str, bytes: &[u8]) -> io::Result<()> {
        let plain = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '.';
        if name.starts_with('.') || name == DOCUMENT || name == INDEX || !name.chars().all(plain) {
            return Err(refused(name));
        }
        self.replace(&self.data().join(name), bytes)
    }

    /// The unsorted cards and every deck file.
    pub fn read_files(&self) -> io::Result<Vec<TextFile>> {
        let mut paths = Vec::new();
        for name in [UNSORTED, COLLECTION] {
            if self.root.join(name).is_file() {
                paths.push(name.to_string());
            }
        }
        for entry in optional(fs::read_dir(self.root.join(DECKS)))?
            .into_iter()
            .flatten()
        {
            let entry = entry?;
            let Ok(name) = entry.file_name().into_string() else {
                continue;
            };
            let ours = !name.starts_with('.') && name.to_lowercase().ends_with(".json");
            if ours && entry.path().is_file() {
                paths.push(format!("{DECKS}/{name}"));
            }
        }
        paths.sort();

        let mut files = Vec::new();
        for path in paths {
            // Gone since the listing: it will be in the next one, or not.
            if let Some(bytes) = optional(fs::read(self.resolve(&path)?))? {
                files.push(TextFile {
                    path,
                    text: String::from_utf8(bytes).ok(),
                });
            }
        }
        Ok(files)
    }

    /// Document first, then removes, then writes. Returns the paths left alone
    /// because the disk held something other than expected.
    pub fn save(
        &self,
        document: Option<&[u8]>,
        removes: &[Remove],
        writes: &[Replace],
    ) -> io::Result<Vec<String>> {
        if !self.root.is_dir() {
            return Err(io::Error::new(io::ErrorKind::NotFound, "folder missing"));
        }
        if let Some(bytes) = document {
            fs::create_dir_all(self.data())?;
            self.replace(&self.data().join(DOCUMENT), bytes)?;
        }

        let mut stale = Vec::new();
        for Remove { path, expected } in removes {
            let target = self.resolve(path)?;
            match optional(fs::read(&target))? {
                None => {}
                Some(now) if now == expected.as_bytes() => fs::remove_file(&target)?,
                Some(_) => stale.push(path.clone()),
            }
        }
        for Replace {
            path,
            text,
            expected,
        } in writes
        {
            let target = self.resolve(path)?;
            let now = optional(fs::read(&target))?;
            if now.as_deref() != expected.as_deref().map(str::as_bytes) {
                stale.push(path.clone());
                continue;
            }
            fs::create_dir_all(target.parent().unwrap_or(&self.root))?;
            self.replace(&target, text.as_bytes())?;
        }
        Ok(stale)
    }

    /// Only the unsorted cards and files directly in `Decks` can be named from outside.
    fn resolve(&self, path: &str) -> io::Result<PathBuf> {
        if path == UNSORTED || path == COLLECTION {
            return Ok(self.root.join(path));
        }
        let name = path
            .strip_prefix("Decks/")
            .filter(|name| !name.starts_with('.') && !name.contains(['/', '\\', ':']))
            .filter(|name| name.to_lowercase().ends_with(".json"))
            .ok_or_else(|| refused(path))?;
        Ok(self.root.join(DECKS).join(name))
    }

    /// Write next to the target and move into place, so a crash or a full disk
    /// leaves the old file or the new one, never half of either.
    fn replace(&self, target: &Path, bytes: &[u8]) -> io::Result<()> {
        let half = self.data().join(".writing");
        let mut file = fs::File::create(&half)?;
        file.write_all(bytes)?;
        file.sync_all()?;
        drop(file);
        fs::rename(&half, target)
    }

    /// Whether a change at `path` is one to look at, rather than our own notes.
    pub fn concerns(&self, path: &Path) -> bool {
        !path.starts_with(self.data()) && !path.starts_with(self.root.join(".history"))
    }
}

fn optional<T>(result: io::Result<T>) -> io::Result<Option<T>> {
    match result {
        Ok(value) => Ok(Some(value)),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error),
    }
}

fn refused(path: &str) -> io::Error {
    io::Error::new(
        io::ErrorKind::InvalidInput,
        format!("not one of our files: {path}"),
    )
}

/// A leading dot hides a folder everywhere but on Windows.
#[cfg(windows)]
pub fn hide(path: &Path) {
    use std::os::windows::process::CommandExt;
    const NO_WINDOW: u32 = 0x0800_0000;
    // Cosmetic, so a failure changes nothing.
    let _ = std::process::Command::new("attrib")
        .arg("+h")
        .arg(path)
        .creation_flags(NO_WINDOW)
        .status();
}

#[cfg(not(windows))]
pub fn hide(_path: &Path) {}

#[cfg(test)]
mod tests {
    use super::*;

    fn folder() -> (tempfile::TempDir, Folder) {
        let dir = tempfile::tempdir().unwrap();
        let folder = Folder::create(dir.path().join("LM Deck Tools")).unwrap();
        (dir, folder)
    }

    fn write(path: &str, text: &str, expected: Option<&str>) -> Replace {
        Replace {
            path: path.into(),
            text: text.into(),
            expected: expected.map(Into::into),
        }
    }

    #[test]
    fn writes_what_it_reads_back() {
        let (_dir, folder) = folder();
        let writes = [
            write("Unsorted.json", "a", None),
            write("Decks/Ünï (2).json", "b", None),
        ];
        assert!(folder.save(Some(b"doc"), &[], &writes).unwrap().is_empty());
        assert_eq!(folder.document().unwrap().unwrap(), b"doc");
        let files = folder.read_files().unwrap();
        assert_eq!(files.len(), 2);
        assert_eq!(files[0].path, "Decks/Ünï (2).json");
        assert_eq!(files[0].text.as_deref(), Some("b"));
        assert_eq!(files[1].path, "Unsorted.json");
    }

    #[test]
    fn reads_and_removes_the_file_unsorted_cards_were_in_before() {
        let (_dir, folder) = folder();
        let old = folder.root().join("Collection.json");
        fs::write(&old, "a").unwrap();
        assert_eq!(folder.read_files().unwrap()[0].path, "Collection.json");
        let remove = [Remove {
            path: "Collection.json".into(),
            expected: "a".into(),
        }];
        assert!(folder.save(None, &remove, &[]).unwrap().is_empty());
        assert!(!old.exists());
    }

    #[test]
    fn leaves_alone_what_somebody_else_wrote() {
        let (_dir, folder) = folder();
        let deck = "Decks/Burn.json";
        folder
            .save(None, &[], &[write(deck, "mine", None)])
            .unwrap();
        fs::write(folder.root().join(deck), "theirs").unwrap();

        let stale = folder
            .save(None, &[], &[write(deck, "mine again", Some("mine"))])
            .unwrap();
        assert_eq!(stale, [deck]);
        assert_eq!(
            folder.save(None, &[], &[write(deck, "x", None)]).unwrap(),
            [deck]
        );
        let remove = [Remove {
            path: deck.into(),
            expected: "mine".into(),
        }];
        assert_eq!(folder.save(None, &remove, &[]).unwrap(), [deck]);
        assert_eq!(
            fs::read_to_string(folder.root().join(deck)).unwrap(),
            "theirs"
        );
    }

    #[test]
    fn refuses_a_path_outside_its_own_files() {
        let (_dir, folder) = folder();
        for path in [
            "../x.json",
            "Decks/../../x.json",
            "/etc/x.json",
            ".data/x.json",
            "Decks/x.txt",
            "Decks/a/b.json",
            "Decks/C:x.json",
        ] {
            assert!(
                folder.save(None, &[], &[write(path, "x", None)]).is_err(),
                "{path}"
            );
        }
        assert!(folder.keep("../x", b"").is_err());
        assert!(folder.keep("document.ydelta", b"").is_err());
        folder.keep("format-2.ydelta", b"x").unwrap();
    }

    #[test]
    fn does_not_recreate_a_folder_that_vanished() {
        let (_dir, folder) = folder();
        fs::remove_dir_all(folder.root()).unwrap();
        assert!(folder.save(Some(b"x"), &[], &[]).is_err());
        assert!(Folder::open(folder.root().to_path_buf()).is_err());
        assert!(!folder.root().exists());
    }

    #[test]
    fn reports_a_file_that_is_not_text() {
        let (_dir, folder) = folder();
        fs::write(folder.root().join("Collection.json"), [0xff, 0xfe, 0x00]).unwrap();
        assert_eq!(folder.read_files().unwrap()[0].text, None);
    }
}
