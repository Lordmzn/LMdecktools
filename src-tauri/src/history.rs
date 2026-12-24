//! Saved versions (#122), kept in a git repository the app never mentions.
//!
//! Git only stores here. It does not compare or merge: what changed between two
//! versions is a question about cards, and TypeScript answers it.
//!
//! One commit per version, holding every thing's latest version as a file. The
//! message ends in the lines the app reads back, so the history also makes sense
//! to somebody who opens it with git.

use std::{collections::HashMap, path::Path};

use git2::{
    Commit, ErrorCode, FileMode, Oid, Repository, RepositoryInitOptions, Signature, Sort, Time,
};
use serde::{Deserialize, Serialize};

const REF: &str = "refs/heads/main";
const ID: &str = "Version: ";
const TARGET: &str = "Of: ";
const UNNAMED: &str = "Saved version";

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Version {
    pub id: String,
    /// A deck's id, or `collection`.
    pub target: String,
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
    pub fn add(&mut self, version: &Version, text: &str) -> Result<(), git2::Error> {
        if self.known.contains_key(&version.id) {
            return Ok(());
        }
        let path = file_for(&version.target)?;
        let blob = self.repository.blob(text.as_bytes())?;
        let head = self.head()?;
        let before = head.as_ref().map(Commit::tree).transpose()?;

        let mut root = self.repository.treebuilder(before.as_ref())?;
        match path.split_once('/') {
            None => {
                root.insert(&path, blob, FileMode::Blob.into())?;
            }
            Some((dir, name)) => {
                let inside = match before.as_ref().and_then(|tree| tree.get_name(dir)) {
                    Some(entry) => Some(self.repository.find_tree(entry.id())?),
                    None => None,
                };
                let mut decks = self.repository.treebuilder(inside.as_ref())?;
                decks.insert(name, blob, FileMode::Blob.into())?;
                root.insert(dir, decks.write()?, FileMode::Tree.into())?;
            }
        }
        let tree = self.repository.find_tree(root.write()?)?;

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
        drop(before);
        drop(head);
        self.known.insert(version.id.clone(), id);
        Ok(())
    }

    /// What a version held, or `None` when it is not here.
    pub fn read(&self, id: &str) -> Result<Option<String>, git2::Error> {
        let Some(commit) = self.known.get(id) else {
            return Ok(None);
        };
        let commit = self.repository.find_commit(*commit)?;
        let Some(version) = read_message(&commit) else {
            return Ok(None);
        };
        let entry = commit
            .tree()?
            .get_path(Path::new(&file_for(&version.target)?))?;
        let blob = self.repository.find_blob(entry.id())?;
        Ok(String::from_utf8(blob.content().to_vec()).ok())
    }
}

/// By id rather than by name, so that renaming a deck does not split its history.
fn file_for(target: &str) -> Result<String, git2::Error> {
    if target == "collection" {
        return Ok("Collection.json".into());
    }
    let plain = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '_';
    if target.is_empty() || !target.chars().all(plain) {
        return Err(git2::Error::from_str("not a deck id"));
    }
    Ok(format!("Decks/{target}.json"))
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
        "{}\n\n{details}\n{TARGET}{}\n{ID}{}\n",
        subject.as_deref().unwrap_or(UNNAMED),
        one_line(&version.target),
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
    let details = message.lines().rev().find(|line| line.starts_with('{'))?;
    let details: Details = serde_json::from_str(details).ok()?;
    Some(Version {
        id: line(ID)?.to_string(),
        target: line(TARGET)?.to_string(),
        name: details.name,
        saved_at: details.saved_at,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn version(id: &str, target: &str, name: Option<&str>, saved_at: i64) -> Version {
        Version {
            id: id.into(),
            target: target.into(),
            name: name.map(Into::into),
            saved_at,
        }
    }

    #[test]
    fn keeps_versions_across_a_restart() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join(".history");
        let mut history = History::open(&path).unwrap();
        assert!(history.list().unwrap().is_empty());

        let first = version(
            "v1",
            "deck-1",
            Some("Before Friday night"),
            1_700_000_000_123,
        );
        let second = version("v2", "deck-1", None, 1_700_000_100_000);
        let owned = version("v3", "collection", Some("{\"odd\"}\nVersion: v1"), 5);
        history.add(&first, "one").unwrap();
        history.add(&second, "two").unwrap();
        history.add(&owned, "cards").unwrap();
        // Handed over twice.
        history.add(&first, "changed").unwrap();

        let history = History::open(&path).unwrap();
        let mut listed = history.list().unwrap();
        listed.sort_by(|a, b| a.id.cmp(&b.id));
        assert_eq!(listed, [first, second, owned]);
        assert_eq!(history.read("v1").unwrap().as_deref(), Some("one"));
        assert_eq!(history.read("v2").unwrap().as_deref(), Some("two"));
        assert_eq!(history.read("v3").unwrap().as_deref(), Some("cards"));
        assert_eq!(history.read("v4").unwrap(), None);
    }

    #[test]
    fn refuses_a_target_that_is_a_path() {
        let dir = tempfile::tempdir().unwrap();
        let mut history = History::open(&dir.path().join(".history")).unwrap();
        for target in ["../x", "", "a/b", ".git"] {
            assert!(history.add(&version("v", target, None, 1), "x").is_err());
        }
    }
}
