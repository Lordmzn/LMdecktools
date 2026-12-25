# Desktop app, saved versions and phone sync

**Status: built, not released yet.** Decided and built on 24 December 2026. The web app
with its half is live. [What real devices showed](#what-real-devices-showed) lists what
has been tried and what has not. Tracked in
[#126](https://github.com/Lordmzn/LMdecktools/issues/126), with one issue per
piece of work.

This document wins where it differs from the older ones. See
[What this changes](#what-this-changes-in-the-older-documents).

A desktop app keeps decks in readable files, and the user decides when to
save a version of them. The phone stays a web app and syncs over
Wi-Fi after a single QR scan. The app settles everything it safely can and asks
about real clashes.

## How the parts fit

| Part | Job |
| --- | --- |
| Yjs, the current sync engine | Holds the current decks and collection on both devices, and carries changes between them |
| Files on the desktop | A readable copy of the current state, updated on every edit |
| Hidden git on the desktop | Keeps the saved versions, and nothing else |
| Phone web app | Views and edits everything, saves versions, and syncs when it meets the desktop |

The first release will be for two people, one on a Mac and one on Windows. Each has a
separate collection. Sync connects one person's own devices; anything another
person sends is imported, never synced.

## Versions (#122)

**A version is created on purpose, with an optional name, and holds everything:**
the collection and every deck. "Save a version" is always there, on the decks and
on the collection, whether or not the app suggests it. Editing never creates one.
Edits are still saved as they are made, so closing the app loses nothing.

Until 24 December 2026 each deck had versions of its own, and so did the
collection. Trying the app showed that one version of everything is what was
wanted.

- **Unsaved changes stay visible.** The app shows what changed since the last
  version, deck by deck and card by card, however long ago. This is what
  `git status` and `git diff` do, without the git words.
- **Going back:** open an old version, compare it with today, and restore all of
  it, only one deck, or only the collection. A deck can also be kept as a separate
  one. If there are unsaved changes, the app first offers to save them.
- **Restoring everything** also brings back deleted decks and earlier names, and
  removes the decks made since. The app lists all of that first.
- **On the phone:** a version can be saved there too. It joins the history at the
  next sync, with the date it was saved.
- **What the phone shows:** the name and date of every version. It can open and
  restore the latest, and any it saved that have not reached the desktop. The
  contents of the others stay on the desktop.
- **Without a desktop,** the web app keeps every version itself. Each one is a
  whole copy, so many versions of a large collection make its file larger.

### When the app suggests a version

The suggestion is a line above the cards, never a pop-up that blocks. For example:
"14 cards changed since 'Before Friday night'. Last edit 9 days ago. Save a
version?"

| Trigger | Starting point |
| --- | --- |
| The last edit is old | Unsaved changes, and no edit for 7 days |
| Many edits | 30 or more cards changed since the last version |
| A big change is about to happen | Before an import replaces a deck or the collection |
| Another device changed something | After a sync brings in changes from the phone |

"Not now" keeps it quiet until as many cards change again, or another week
passes. The numbers are guesses, to adjust with use.

## Clashes (#123)

**The app settles everything that is not a clash, and asks about the rest.** To
tell them apart, it compares both devices with the state they last shared.

| What happened | Result |
| --- | --- |
| Only one device changed a card | Settled |
| Both made the same change | Settled |
| Both changed the same count differently | Asks |
| One removed a card, the other changed its count | Asks |
| Both renamed a deck differently | Asks |
| One deleted a deck, the other edited it | Asks |

A clash shows the last shared count and both new ones, for example "was 2,
desktop 3, phone 4". The answer can be 3, 4, or 5 if both changes were real.

Nobody has to compare whole copies for this. Every change in the document knows
which changes its author had already seen, so two edits clash exactly when neither
device had seen the other's. That holds with three devices too, and an edit made
after seeing the other one is settled without a question.

An open clash does not hold up the rest of the sync. Both counts stay visible on
both devices until it is answered on either one. The card cases were tested on
the current sync engine, 100 runs each:

- Real clashes stayed open while the other changes went through.
- A later answer on the phone reached the desktop and closed the clash.
- Two different answers given while apart became a new question.

Deck renames and deletions follow the same rules, and a deck that comes back is
rebuilt with the cards it had. The automatic tests repeat all of this with random
edits on two devices. A hand edit of a file that clashes with one made in the app
asks the same question, with "the file" as one of the answers.

The open questions are records in the document (`clashes`), so they travel with
each sync. An answered one stays as a small record, because that is what lets two
different answers given while apart be noticed.

## Pairing with one scan (#11)

**One QR scan exchanges long-lived keys.** The code gives the phone the desktop's
key and address, plus a one-time secret. The phone sends back its own key. After
that, each recognises the other without a scan. It works because the desktop app
can listen for connections, which a web page cannot. The technique is
[known from libp2p](https://blog.libp2p.io/libp2p-webrtc-browser-to-server).

Tested on 24 December 2026 with a real iPhone and Mac over home Wi-Fi, with no
server in between, before the app was built on it. The finished app has since synced
the same two devices ([results](#what-real-devices-showed)).

| Check | Result |
| --- | --- |
| Paired with one scan | Passed in a Safari tab, a Chrome tab and a Home Screen icon |
| Recognised after the phone page was reopened | Passed in all three |
| Recognised after the desktop program restarted | Passed in all three |
| 428 KB sent each way, the size of a 2,000-card collection | Undamaged, in 0.4 seconds |
| A phone that was never paired | Refused |
| Found the Mac by a fixed local name, without its address | Passed from the Home Screen icon. Not tried from the tabs. |

How it works:

- **The desktop keeps** a UDP port, a certificate, a connection password and a local
  name for good. The code carries them with the current addresses, so nothing has
  to travel back to the desktop before the two can connect.
- **The phone checks the desktop** by the certificate's fingerprint, which is in
  the code. **The desktop checks the phone** by a signature. The phone's key cannot
  be copied out of its browser.
- **The code admits one device, once.** It stops working when the app closes.
- **The local name is a random identifier.** The Mac's ordinary name failed, because
  Safari looks up a `.local` name for a direct connection only if it is one.
- **The code opens the web app.** Scanned with the camera app it opens the Devices
  tab and connects. On an iPhone that opens the browser, not the Home
  Screen icon, so the app has its own scanner and accepts a photo or pasted text.
- **At the first sync** the older of the two databases is kept as the shared one and
  the other's decks and collection are added to it, after a safety copy. Two decks
  with the same name become one with the higher count of each card, and nothing is
  removed.

What remains:

- **Not tried yet:** a Windows desktop, an Android phone, other networks, or a
  pairing left alone for days. If pairing fails somewhere, the fallback is a quick
  scan at each sync.
- **The desktop's address can change.** The fixed local name should make a new
  scan unnecessary, but an actual change was not tried. The name has to be a random
  identifier, because the iPhone refused the Mac's ordinary name.
- **Sync needs both apps open** on the same network. Clearing the phone's data
  also removes its key.

Having the desktop serve the app to the phone is ruled out: it would be a second
app with its own empty storage, and without HTTPS.

## List of synced devices (#124)

**Every app, on phone and desktop, lists the devices that hold the decks and
collection.** A device joins the list when it completes a sync. Exports, imports
and loose files are not on it.

| Device | What the list says |
| --- | --- |
| Mac | This device |
| iPhone | Last seen 3 days ago. Changes made here since then are not on it. |

- **"Last seen" means the last completed sync.** The app cannot know what happened
  to a device after that, so it never says a copy is safe now.
- **The list travels with each sync.** With three devices, the phone can learn from
  the Mac when a second computer was last seen.
  Whether newer changes reached that computer is something only the Mac knows, so
  the phone says they may not have.
- **A lost or sold device** can be removed from the list, on any device. That
  ends its pairing, and it needs a new code to come back.

**The count in the header follows the list.** Once another device has synced it
counts devices, and saved files no longer. Before that it counts files as it did
(#90), because somebody who only uses the website has no other way to make a second
copy. The desktop app shows no count until a device has synced: its files are
ordinary ones that the computer's backups cover.

## Files on the desktop (#92)

Everything sits in one ordinary folder, for example in Documents:

```
LM Deck Tools/
  Decks/
    Burn.json
    Atraxa.json
  Collection.json
  .history/          hidden, holds the saved versions
  .data/             hidden, holds the sync data
```

Each card takes one line, so a file reads like a decklist. Lines in a deck file
also name the section:

```json
{"count": 4, "name": "Lightning Bolt", "set": "lea", "number": "161", "foil": false, "lang": "en", "section": "main", "id": "…"}
```

The `id` is Scryfall's, and the app fills it in.

In a physical list a line also says `"owned"`, and the file starts with
`"physical": true` (#20). `Collection.json` has every owned card, wherever it is.

- **Opening and copying** the files works with any program, and normal backups
  cover the whole folder.
- **Editing by hand** also works. The app notices the change, shows it like any
  other edit, and asks if it clashes with one made in the app.
- **A broken file** is left alone. The app says what is wrong and keeps its own
  copy of the deck.
- **Renaming a file** renames the deck. **Copying one** makes a second deck. The copy
  is not physical and has no owned cards, because copying a file does not copy cards.
- **Deleting a file does not delete the deck.** The app writes it again, because a
  missing file is more often an accident. Decks are deleted in the app.
- **A typed line needs only a name.** The app looks up the rest, then rewrites the
  line in full. A card it cannot find is reported, and nothing in that file is
  applied until it is fixed.
- **Without the hidden folder**, everything is rebuilt from the readable files. The
  only thing lost is the link to paired devices.
- **File names:** Windows does not allow some characters, such as `:` and `?`, and
  ignores upper and lower case. The app adjusts the file name and keeps the real
  deck name inside the file.
- **Git comes built into the app,** since it may not be installed.

## Installing and updating (#125)

Plain downloads built by GitHub, without paying for an Apple account or a Windows
certificate.

| | Mac | Windows |
| --- | --- | --- |
| First opening | [Has to be allowed in Privacy & Security settings](https://v2.tauri.app/distribute/sign/macos/) | [Warns that the app is not trusted](https://v2.tauri.app/distribute/sign/windows/), which has to be accepted |
| Can it be blocked entirely? | Not found in the sources checked | Yes, on Windows 11 with Smart App Control on. Assumed off for the first release. |
| Effect on phone sync | macOS [recognises apps by their signature](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy), so it may ask for local network access again after an update | The firewall may ask about incoming connections. Not tested. |

The first trial installers were built on 24 December 2026: 15 MB for the Mac, 6 MB for
Windows. Neither has been opened on a real computer yet.

Every release needs a check on a real Windows computer.

**Updating starts with a button, and nothing large downloads until the user
confirms.**

1. The user presses "Check for updates". The app fetches a small release file and
   nothing else.
2. It shows the new version, the download size, and a link to the changelog, which
   gives the reason for each change.
3. The user confirms, and the app downloads the update.
4. The app checks the update's signature, saves a safety copy of the data, and
   installs it. On Windows
   [the app closes itself to install](https://v2.tauri.app/plugin/updater/).

[Tauri's updater](https://v2.tauri.app/reference/javascript/updater/) reports a
size only once the download has started, so each release file has to state it. It
also requires its own signature on every update, separate from the Apple and
Windows ones.

This fits the rule against background requests in `project-vision.md` §5.5. Its
table of contacted hosts has an entry for it. That host sees an internet address, but
no deck data. How a release is made is in `deployment.md`.

## Data format (#121)

Breaking the format was cheap before a second person had data in it. Two changes went
in for that reason, as format 3:

| Before | Now | Why then |
| --- | --- | --- |
| A printing has one entry in the collection, with one foil mark | Foil and non-foil copies are separate entries | It changes how every collection entry is identified |
| A deck is one flat list, and importing drops the sideboard label | Each card in a deck belongs to a section: main, sideboard or commander | It changes how every deck entry is identified, and lost labels cannot be recovered later |

Five rules keep later changes safe:

1. Every file, saved version and sync message states its format number.
2. An app that meets a newer format changes nothing and asks for an update. The
   phone web app updates when it is opened or refreshed and the desktop waits for
   the button, so the two will differ at times. Sync pauses until they match.
3. An app that meets an older format makes a safety copy first, then converts it.
4. Later formats add fields. They never reuse an old name for a new meaning.
5. Sample files from every released format stay in the automatic tests, so a
   release that cannot read them fails before it ships.

Format 4 (#20) says which copies sit in which list. It only added fields: a list can
be `physical`, and an entry in it has `owned`. The rest is under
[Physical lists](#physical-lists-20).

## Physical lists (#20)

A list is physical or it is not. A physical one is a real deck or box, and only
physical lists hold owned cards.

| Decision | Why |
| --- | --- |
| The collection stores how many copies there are in all. A physical list says how many of them it has. Whatever no list has is "Unsorted", which is worked out. | Moving a card then never changes the total, on any device. |
| A copy that is not owned is an exception inside the deck, and counts as missing. A separate wanted list was the alternative. | The deck stays one list, and what is missing can be exported from it. |
| A proxy is such an exception. The app does not track which ones are proxies. | Knowing that the real card is not there is enough. |
| A list takes only free copies. If they are all in other decks, the card is missing and the app names those decks. | One copy cannot be in two decks. |

**Two devices that are apart can put the same copy in two lists.** After the sync the
lists hold more copies than there are. The collection still counts the copy once, and
both devices show the card with three kinds of answer: it is not in this list, it is
not in that one, or there really are that many copies. Nothing is chosen silently.
The same happens when one device removes a card that the other put in a deck.

The question is worked out from the counts instead of being stored, so an answer
given on one device closes it on all of them. The first version of the design stored the
unsorted copies instead of the total. That was dropped because the double count above
could then not be noticed.

## Still open

- Does one-scan pairing also work with a Windows computer?
- Do the suggestion triggers feel right: 7 days, or 30 changed cards?

## What real devices showed

First tried by the maintainer on 24 December 2026, with the desktop app started from the
source code on a Mac and the live web app on an iPhone's Home Screen.

| Finding | What came of it |
| --- | --- |
| The iPhone and the Mac paired and synced. The iPhone showed the Mac as connected and holding everything. | Pairing works in the finished app, not only in the test program |
| Right after that first sync the iPhone said "One copy so far" | The cards arrive a moment before the computer is counted. The notice now shows only while it is true, and stays away once a device is paired. |
| The quantity buttons on a card did nothing with a mouse | An invisible layer for the hover buttons covered them, on the website too. A browser test had hidden it by clicking from a script. |
| The red X removed one copy, not the card | It removes the card. The minus button removes one copy. |
| A version could only be saved when the app suggested it, and covered one deck | A version can be saved at any time and covers the collection and every deck |
| A file that was only imported was listed as a second copy | Imported files are no longer counted, because nothing keeps them up to date |
| Nothing on screen led to the QR code | The header has "Connect a phone" until a device has synced |

**Not tried on real devices:**

- a Windows computer or an Android phone
- either installer, and an update from one version to the next
- reconnecting after days apart, or after the computer's address changed
- a clash between the iPhone and the Mac

## What this changes in the older documents

These have shipped. The older documents keep their reasoning, with a note at each
place that changed.

| Older design | Now | Where the older text is |
| --- | --- | --- |
| One device's count wins without notice | Clashes are asked about | `persistent-ydoc.md`, Decision 1 |
| A scan every session | Pairing is remembered | `durability-convergence-transport.md` T1 and M4, `project-vision.md` §4.3 |
| A single Yjs file on the desktop | Readable JSON files next to the sync data | `durability-convergence-transport.md` S1 and M5 |
| Exports, linked files and files read from other devices count as copies | Once a device has synced, only devices count. A file that was imported never does | `durability-convergence-transport.md` D1 |
| Breaking changes are free while nobody else uses the app | The format has to survive every update | `durability-convergence-transport.md`, governing constraint |
| Not covered | Saved versions and the update button are new | |

## Why git keeps versions but does not merge

Git compares lines of text, so it asks about edits that do not clash. These are
results from its real merge on small deck files, next to a merge that compares
each card's count:

| What happened on the two devices | Git, cards in the order added | Git, one sorted card per line | Card-aware merge |
| --- | --- | --- | --- |
| Changed two unrelated cards | Merges | Merges | Merges |
| Changed two neighbouring cards | Merges | False conflict | Merges |
| Each added a different new card | False conflict | Merges | Merges |
| Both added the same new card | **Card silently listed twice** | Merges | Merges |
| Same card, two different counts | Conflict | Conflict | Asks once |
| One removed it, the other changed its count | Conflict | Conflict | Asks once |

The gap grows with time apart. With 2,000 made-up cards and 100 random edits on
each device, every one of 20 git merges hit a conflict, averaging 2.6 to 8.6
blocks depending on the file layout. The card-aware merge found 0.3 real clashes
per merge. Real use would clash more than random edits do, because people return
to the same decks.

## Why Wi-Fi and not Bluetooth

Speed does not decide it: a first sync of 5,000 cards packed to about 195 KB.
Reach does. [No iPhone browser supports Web Bluetooth](https://caniuse.com/web-bluetooth),
and the libraries for connecting two desktops are uneven, especially on Windows.
Bluetooth's real advantage is working without a shared network. The merge does not
care how the data arrives, so it can be added later without touching it.

## How this was tested

This is how the design was tested, before anything was built. The tests used made-up cards with git 2.43, Yjs 13.6.33 and Chromium, in short
throwaway scripts. Reading every version of one deck took 0.8 seconds with one
file per deck, in a test with 300 saved versions across 20 decks. Only the pairing
test used a real phone. Its desktop side was a small test program written in Go,
not the planned app.
