//! Saved versions (#122), kept in a git repository the app never mentions.
//!
//! Git only stores here. It does not compare or merge: what changed between two
//! versions is a question about cards, and TypeScript answers it.
//!
//! One commit per version, holding the collection and every deck as files. The
//! message ends in the lines the app reads back, so the history also makes sense
//! to somebody who opens it with git.

use std::{
    collections::{BTreeMap, HashMap},
    path::Path,
};

use git2::{
    Commit, ErrorCode, FileMode, ObjectType, Oid, Repository, RepositoryInitOptions, Signature,
    Sort, Time, Tree,
};
use serde::{Deserialize, Serialize};

const REF: &str = "refs/heads/main";
const ID: &str = "Version: ";
/// In versions of a single deck, which only test builds made.
const TARGET: &str = "Of: ";
const COLLECTION: &str = "Collection.json";
const DECKS: &str = "Decks";
const UNNAMED: &str = "Saved version";

/// What a version holds: `Collection.json`, and `Decks/<id>.json` for each deck.
pub type Files = BTreeMap<String, String>;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Version {
    pub id: String,
    pub name: Option<String>,
    /// Milliseconds since 1970, when the person saved it.
    pub saved_at: i64,
}

pub struct History {
    repository: Repository,
    known: HashMap<String, Oid>,
}

impl History {
    pub fn open(path: &Path) -> Result<Self, git2::Error> {
        // Git refuses a repository that belongs to another user, because its hooks
        // and settings could run programs. This library runs neither, and a folder
        // on an external disk often has no owner to compare.
        unsafe { git2::opts::set_verify_owner_validation(false)? };
        let repository = match Repository::open_bare(path) {
            Ok(repository) => repository,
            Err(error) if error.code() == ErrorCode::NotFound => {
                let mut options = RepositoryInitOptions::new();
                options
                    .bare(true)
                    .no_reinit(true)
                    .external_template(false)
                    .initial_head("main")?;
                Repository::init_opts(path, &options)?
            }
            Err(error) => return Err(error),
        };
        let mut history = History {
            repository,
            known: HashMap::new(),
        };
        let known = history
            .commits()?
            .into_iter()
            .map(|(version, commit)| (version.id, commit))
            .collect();
        history.known = known;
        Ok(history)
    }

    fn head(&self) -> Result<Option<Commit<'_>>, git2::Error> {
        match self.repository.find_reference(REF) {
            Ok(reference) => reference.peel_to_commit().map(Some),
            Err(error) if error.code() == ErrorCode::NotFound => Ok(None),
            Err(error) => Err(error),
        }
    }

    fn commits(&self) -> Result<Vec<(Version, Oid)>, git2::Error> {
        let Some(head) = self.head()? else {
            return Ok(Vec::new());
        };
        let mut walk = self.repository.revwalk()?;
        walk.set_sorting(Sort::TOPOLOGICAL)?;
        walk.push(head.id())?;
        let mut found = Vec::new();
        for id in walk {
            let id = id?;
            if let Some(version) = read_message(&self.repository.find_commit(id)?) {
                found.push((version, id));
            }
        }
        Ok(found)
    }

    pub fn list(&self) -> Result<Vec<Version>, git2::Error> {
        Ok(self.commits()?.into_iter().map(|(v, _)| v).collect())
    }

    /// Keep a version. One that is already here is left as it is, so a phone can
    /// hand over the same one twice.
    pub fn add(&mut self, version: &Version, files: &Files) -> Result<(), git2::Error> {
        if self.known.contains_key(&version.id) {
            return Ok(());
        }
        let mut root = self.repository.treebuilder(None)?;
        let mut decks = self.repository.treebuilder(None)?;
        for (path, text) in files {
            let blob = self.repository.blob(text.as_bytes())?;
            match deck_file(path) {
                Some(name) => decks.insert(name, blob, FileMode::Blob.into())?,
                None if path == COLLECTION => root.insert(path, blob, FileMode::Blob.into())?,
                None => return Err(git2::Error::from_str("not a deck or the collection")),
            };
        }
        if !decks.is_empty() {
            root.insert(DECKS, decks.write()?, FileMode::Tree.into())?;
        }
        let tree = self.repository.find_tree(root.write()?)?;
        let head = self.head()?;

        // Not the person's name: nobody asked for it, and a folder gets shared.
        let who = Signature::new(
            "LM Deck Tools",
            "decktools@localhost",
            &Time::new(version.saved_at.div_euclid(1000), 0),
        )?;
        let parents: Vec<&Commit> = head.iter().collect();
        let id =
            self.repository
                .commit(Some(REF), &who, &who, &message(version), &tree, &parents)?;
        drop(parents);
        drop(head);
        self.known.insert(version.id.clone(), id);
        Ok(())
    }

    /// What a version held, or `None` when it is not here.
    pub fn read(&self, id: &str) -> Result<Option<Files>, git2::Error> {
        let Some(commit) = self.known.get(id) else {
            return Ok(None);
        };
        let mut files = Files::new();
        let tree = self.repository.find_commit(*commit)?.tree()?;
        self.collect(&tree, "", &mut files)?;
        if let Some(decks) = tree.get_name(DECKS) {
            let decks = self.repository.find_tree(decks.id())?;
            self.collect(&decks, "Decks/", &mut files)?;
        }
        Ok(Some(files))
    }

    fn collect(&self, tree: &Tree, prefix: &str, files: &mut Files) -> Result<(), git2::Error> {
        for entry in tree {
            if entry.kind() != Some(ObjectType::Blob) {
                continue;
            }
            let blob = self.repository.find_blob(entry.id())?;
            let text = String::from_utf8_lossy(blob.content()).into_owned();
            let name = String::from_utf8_lossy(entry.name_bytes()).into_owned();
            files.insert(format!("{prefix}{name}"), text);
        }
        Ok(())
    }
}

/// The file name of `Decks/<id>.json`, when that is what the path is.
fn deck_file(path: &str) -> Option<&str> {
    let name = path.strip_prefix("Decks/")?;
    let id = name.strip_suffix(".json")?;
    let plain = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '_';
    (!id.is_empty() && id.chars().all(plain)).then_some(name)
}

fn one_line(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// The name goes in the subject, and again as JSON where it is read from: a
/// subject alone cannot tell an unnamed version from one called "Saved version".
fn message(version: &Version) -> String {
    let subject = version.name.as_deref().map(one_line);
    let subject = subject.filter(|name| !name.is_empty());
    let details = serde_json::json!({ "name": version.name, "saved_at": version.saved_at });
    format!(
        "{}\n\n{details}\n{ID}{}\n",
        subject.as_deref().unwrap_or(UNNAMED),
        one_line(&version.id)
    )
}

fn read_message(commit: &Commit) -> Option<Version> {
    #[derive(Deserialize)]
    struct Details {
        name: Option<String>,
        saved_at: i64,
    }
    let message = String::from_utf8_lossy(commit.message_bytes()).into_owned();
    let line = |label: &str| {
        message
            .lines()
            .rev()
            .find_map(|line| line.strip_prefix(label))
    };
    if line(TARGET).is_some() {
        return None;
    }
    let details = message.lines().rev().find(|line| line.starts_with('{'))?;
    let details: Details = serde_json::from_str(details).ok()?;
    Some(Version {
        id: line(ID)?.to_string(),
        name: details.name,
        saved_at: details.saved_at,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn version(id: &str, name: Option<&str>, saved_at: i64) -> Version {
        Version {
            id: id.into(),
            name: name.map(Into::into),
            saved_at,
        }
    }

    fn files(entries: &[(&str, &str)]) -> Files {
        entries
            .iter()
            .map(|(path, text)| (path.to_string(), text.to_string()))
            .collect()
    }

    #[test]
    fn keeps_versions_across_a_restart() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join(".history");
        let mut history = History::open(&path).unwrap();
        assert!(history.list().unwrap().is_empty());

        let first = version("v1", Some("Before Friday night"), 1_700_000_000_123);
        let second = version("v2", Some("{\"odd\"}\nVersion: v1"), 5);
        let third = version("v3", None, 1_700_000_100_000);
        let everything = files(&[("Collection.json", "cards"), ("Decks/deck-1.json", "one")]);
        let one_deck_less = files(&[("Collection.json", "more cards")]);
        history.add(&first, &everything).unwrap();
        history.add(&second, &one_deck_less).unwrap();
        history.add(&third, &Files::new()).unwrap();
        // Handed over twice.
        history.add(&first, &one_deck_less).unwrap();

        let history = History::open(&path).unwrap();
        let mut listed = history.list().unwrap();
        listed.sort_by(|a, b| a.id.cmp(&b.id));
        assert_eq!(listed, [first, second, third]);
        assert_eq!(history.read("v1").unwrap(), Some(everything));
        assert_eq!(history.read("v2").unwrap(), Some(one_deck_less));
        assert_eq!(history.read("v3").unwrap(), Some(Files::new()));
        assert_eq!(history.read("v4").unwrap(), None);
    }

    #[test]
    fn refuses_other_paths() {
        let dir = tempfile::tempdir().unwrap();
        let mut history = History::open(&dir.path().join(".history")).unwrap();
        for path in [
            "../x",
            "",
            "Decks/",
            "Decks/a/b.json",
            "Decks/../x.json",
            "Decks/.json",
        ] {
            let refused = history.add(&version("v", None, 1), &files(&[(path, "x")]));
            assert!(refused.is_err(), "{path}");
        }
    }
}
