# Test Matrix

This page answers two questions for every story in [`user-stories.md`](user-stories.md): **does a test check it by itself**, and **has anybody tried it on a real device**. Last checked against the code on 28 December 2026.

| | Stories |
| --- | --- |
| ✅ **Yes**: automated tests check the main path and the failures that matter | 75 |
| 🟡 **Partly**: tests check some of it, and the last column says what they leave out | 64 |
| ❌ **No**: no automated test | 14 |
| 🐞 **Broken**: a condition of the story was tried and does not hold today | 3 |
| – **Not built** yet, or not released | 3 |
| **All stories** | **159** |
| Of these, something was tried on a real device | 33 |

## The biggest gaps

1. **Two bugs can lose or damage data.** LNK-7 and LNK-8 (#145): the linked file can be overwritten without a word. COL-4 (#146): saving an empty quantity breaks a card's count.
2. **Nothing was ever tried on Android or on Windows**, neither the web app nor the desktop app.
3. **Fixes made after the last trial were not tried again.** On the Mac: the quantity buttons, the red X, saving a version. On the iPhone: the badge over the tab and the copy warning.
4. **Syncing after the first time.** One first sync between the iPhone and the Mac worked. Connecting again on another day, a clash and a deletion were never tried on real devices.
5. **No automated test runs in Safari or Firefox** (USE-4). The tests called `mobile` and `ios-browser` are Chrome that presents itself as a phone.
6. **Installers and updates** (DSK-7 to DSK-10) were never run.
7. **The collection page's filter, sort and "Own: N"** (COL-6 to COL-8) have no test at all.

## How to read it

- **Which tests** gives the short name of the file. `e2e/search` is `tests/e2e/search.spec.ts`: it opens the app in a real browser and clicks like a person. `rust/folder` is `src-tauri/src/folder.rs`. Any other name, such as `format`, is a `.test.ts` file in a `__tests__` folder under `src/lib/`: it checks the rules without opening the app.
- **Tried on a real device** counts only trials that were written down in an issue or a thread. "–" means that none was, not that it fails. "Fixed, not retried" means that the trial found a bug, the bug was fixed, and nobody has looked at it on that device since.
- **iPhone** is an iPhone 12 with the app on its Home Screen, last used on 24 December 2026. **Mac app** is the desktop app built from source, tried on 24 December 2026. Physical lists were added to the format afterwards, so that app has to be rebuilt before it can sync again.
- The answers of Scryfall and Archidekt are always simulated in the tests, so a change on their side goes unnoticed.
- The tests run after each merge to `master`. The Rust tests are the exception: they run only when the desktop installers are built.

## Keeping it up to date

- A new story gets a row in the same pull request.
- A new test changes the row of the story it checks, and a trial on a device goes in with its result, good or bad.
- A row says ✅ only when the last column holds nothing that a test could have checked, apart from other browsers, devices and the real outside sites.

## Database Management

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **DB-1** Check for a database on launch | 🟡 Partly | `db`, `store-guards` | iPhone | Nothing checks the first screen a returning visitor sees |
| **DB-2** Open the database I have | 🟡 Partly | `store-guards`, `ydoc`, `e2e/deck-builder` | iPhone (data intact after 118 days) | The "Connect" button itself |
| **DB-3** Create an empty database | ✅ Yes | `e2e/db-init`, `store-guards` | – | – |
| **DB-4** Download a full copy | ✅ Yes | `e2e/copies`, `e2e/db-import` | – | Safari and Firefox |
| **DB-5** Restore with no database | ✅ Yes | `e2e/db-import`, `store.test` | – | Safari and Firefox |
| **DB-6** Be asked before a restore replaces data | ✅ Yes | `e2e/db-import` | – | – |
| **DB-7** Load by itself on return | 🟡 Partly | `e2e/deck-builder`, `e2e/two-tabs` | iPhone | Only reloading a page is tested, not a first "Connect" followed by a later visit |
| **DB-8** Rescue a database from an old version | ✅ Yes | `db-migration`, `format` | – | – |
| **DB-9** Refuse data from a newer version | 🟡 Partly | `format` | – | The message on the screen |
| **DB-10** Erase everything on purpose | 🟡 Partly | `e2e/db-init`, `search-history`, `card-facts` | – | Reading the collection back after erasing it |
| **DB-11** See how much my database holds | ✅ Yes | `e2e/deck-builder`, `store-guards` | iPhone | – |

## Collection Management

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **COL-1** Add a card from a search | ✅ Yes | `e2e/install-wall`, `store-card-facts` | – | – |
| **COL-2** Add one copy with a click | ✅ Yes | `e2e/mobile`, `e2e/two-tabs` | Mac app: the mouse did nothing (fixed, not retried) | A retry on the Mac |
| **COL-3** Take away one copy with a click | 🟡 Partly | `e2e/mobile`, `store.physical` | Mac app: the mouse did nothing (fixed, not retried) | Going from one copy to none on the collection page |
| **COL-4** Type an exact quantity | 🐞 Broken | – | – | The whole "Edit quantity" window |
| **COL-5** See the size of my collection | 🟡 Partly | `e2e/deck-builder`, `store-guards` | iPhone | The numbers on the collection page after a change |
| **COL-6** Filter my collection | ❌ No | – | – | All of it |
| **COL-7** Sort my collection | ❌ No | – | – | All of it |
| **COL-8** See "Own: N" in search results | ❌ No | – | – | All of it |
| **COL-9** Get a message after each change | 🟡 Partly | `e2e/deck-builder`, `e2e/two-tabs` | – | Messages on the collection page |
| **COL-10** Count foils separately | ✅ Yes | `format`, `e2e/deck-builder`, `holdings` | – | – |
| **COL-11** Mark a list as physical | ✅ Yes | `e2e/physical-lists`, `holdings`, `store.physical` | – | iPhone, and the Mac app after a rebuild |
| **COL-12** See where each copy is | ✅ Yes | `e2e/physical-lists`, `holdings` | – | iPhone and Mac app |
| **COL-13** Show which copies are not owned | ✅ Yes | `e2e/physical-lists`, `store.physical` | – | iPhone and Mac app |
| **COL-14** Be told which deck has the card | 🟡 Partly | `e2e/physical-lists`, `store.physical` | – | The message when several decks hold it |
| **COL-15** Settle a copy that is in two decks | 🟡 Partly | `holdings`, `store.physical`, `session` | – | The questions on the screen, and two real devices |
| **COL-16** Correct a card to foil or back | 🟡 Partly | `holdings` | – | The switch in the "Edit quantity" window |
| **COL-17** Remove a card completely | 🟡 Partly | `store.versions`, `e2e/two-tabs` | Mac app: the red X took one copy (fixed, not retried) | A retry on the Mac, and the button on the collection page |
| **COL-18** Recognise a card without its picture | ✅ Yes | `store-card-facts`, `e2e/deck-builder` | – | – |
| **COL-19** Browse a large collection | 🟡 Partly | `e2e/card-grid`, `db-modal-export` | iPhone | How fast it is with 1,000 or more different cards |

## Card Search

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **SRC-1** Search by name | ✅ Yes | `scryfall`, `e2e/search` | – | The real Scryfall |
| **SRC-2** Switch between unique cards and all printings | 🟡 Partly | `scryfall` | – | The switch on the page |
| **SRC-3** See how many cards matched | ✅ Yes | `scryfall`, `e2e/search` | – | – |
| **SRC-4** Be told what is wrong with a query | ✅ Yes | `scryfall`, `e2e/search` | – | – |
| **SRC-5** Search without knowing the syntax | ✅ Yes | `scryfall`, `e2e/search`, `e2e/mobile` | – | – |
| **SRC-6** Reuse recent searches | ✅ Yes | `search-history`, `e2e/search` | – | – |
| **SRC-7** Type in a deck with the keyboard | ✅ Yes | `quick-add`, `scryfall`, `e2e/quick-add` | – | The real Scryfall, and a phone keyboard |
| **SRC-8** Turn over a double-faced card | ✅ Yes | `e2e/card-grid` | – | – |
| **SRC-9** Open the Scryfall syntax guide | ❌ No | – | – | That the link is there and correct |
| **SRC-10** Search without a connection | ✅ Yes | `scryfall`, `e2e/import-failure` | – | A phone in flight mode |

## Export (Collection Export)

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **EXP-1** Choose the fields | 🟡 Partly | `export-format`, `store.test` | – | The checkboxes on the screen |
| **EXP-2** Preview the export | ✅ Yes | `export-format`, `db-modal-export` | – | – |
| **EXP-3** Download as a spreadsheet file | 🟡 Partly | `export-format` | – | The download button, and opening the file in Excel or Numbers |
| **EXP-4** Import my own export again | ✅ Yes | `export-format`, `store.test` | – | – |
| **EXP-5** Download as plain text | 🟡 Partly | `export-format`, `store.test` | – | The download button, and pasting it into another tool |
| **EXP-6** Copy the export | 🟡 Partly | `db-modal-export` | – | A browser that refuses to copy |
| **EXP-7** Be told there is nothing to export | ✅ Yes | `db-modal-export` | – | – |

## Image Caching

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **IMG-1** Keep pictures after the first load | ✅ Yes | `image-cache`, `e2e/pwa` | – | – |
| **IMG-2** See and clear the picture storage | ✅ Yes | `image-cache`, `db-modal-image-cache`, `e2e/db-init` | – | – |

## Navigation

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **NAV-1** Move between the pages | ✅ Yes | `e2e/mobile`, `e2e/deck-builder` | iPhone | – |
| **NAV-2** See which page I am on | ❌ No | – | iPhone | That the right tab is highlighted, in both languages |
| **NAV-3** Switch between English and Italian | ✅ Yes | `e2e/i18n`, `messages` | Mac app | – |
| **NAV-4** Keep and report errors | ✅ Yes | `error-journal`, `e2e/diagnostics` | – | – |
| **NAV-5** Buttons are off without a database | 🟡 Partly | `store-guards`, `e2e/linked-file` | – | The buttons on the collection and list pages |
| **NAV-6** Land on a page that does not exist | ❌ No | – | – | All of it |
| **NAV-7** Know what the app is on the first visit | 🟡 Partly | `e2e/db-init` | – | That each link on the home page leads somewhere |

## Card List Manager

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **LST-1** Create a list | ✅ Yes | `e2e/deck-builder`, `store-collection` | – | – |
| **LST-2** Add cards to a list | ✅ Yes | `e2e/deck-builder`, `store.test` | – | – |
| **LST-3** Remove cards from a list | ✅ Yes | `e2e/deck-builder`, `store.test` | Mac app: the red X took one copy (fixed, not retried) | A retry on the Mac |
| **LST-4** Switch between lists | ✅ Yes | `e2e/deck-builder`, `store-guards` | iPhone | – |
| **LST-5** Import a list from text | ✅ Yes | `e2e/deck-builder`, `store-import-text`, `import-parser` | – | – |
| **LST-6** Export a list as text | 🟡 Partly | `e2e/deck-builder`, `export-format` | – | A browser that refuses to copy |
| **LST-7** See owned or missing on each card | ✅ Yes | `e2e/deck-builder`, `store-collection` | iPhone | – |
| **LST-8** See the total owned or missing | ✅ Yes | `e2e/deck-builder`, `store-collection` | iPhone | – |
| **LST-9** Choose if any reprint counts | ✅ Yes | `store-collection`, `e2e/compare` | – | – |
| **LST-10** Choose if the language counts | 🟡 Partly | `store-collection`, `compare`, `e2e/compare` | – | The result on the page, not only how the switch looks |
| **LST-11** Delete a list after a question | 🟡 Partly | `store-guards`, `e2e/physical-lists` | – | The question for an ordinary list, and Cancel |
| **LST-12** Rename a list by clicking its title | 🟡 Partly | `ydoc`, `session` | – | Clicking and typing on the page |
| **LST-13** Add a whole list to the collection | 🟡 Partly | `store-collection` | – | The button on the page |
| **LST-14** Use main deck, sideboard and commander | ✅ Yes | `format`, `e2e/deck-builder` | – | – |
| **LST-15** Keep sections, foils and printings | ✅ Yes | `export-format`, `import-parser`, `store-import-text`, `e2e/deck-builder` | – | – |
| **LST-16** Compare two lists | ✅ Yes | `compare`, `e2e/compare` | – | – |
| **LST-17** Make a list from a comparison | ✅ Yes | `compare`, `e2e/compare` | – | – |
| **LST-18** Sort and filter a list | 🟡 Partly | `e2e/card-grid` | – | That the order and the matches are right |
| **LST-19** Move a card between sections | 🟡 Partly | `store.physical`, `e2e/deck-builder` | – | Moving a card that is already in the other section |
| **LST-20** Work with a very long list | ✅ Yes | `e2e/card-grid` | – | – |

## Saved Versions

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **VER-1** Save a version at any time | ✅ Yes | `store.versions`, `e2e/versions` | Mac app: could only save when suggested (fixed, not retried) | A retry on the Mac |
| **VER-2** See what changed | ✅ Yes | `versions`, `store.versions`, `e2e/versions` | – | – |
| **VER-3** Go back to an old version | 🟡 Partly | `store.versions`, `e2e/versions` | – | The buttons for only one deck, only the collection, and a separate deck |
| **VER-4** Be offered to save first | 🟡 Partly | `e2e/versions` | – | The offer before an import replaces a deck |
| **VER-5** Get a quiet suggestion | 🟡 Partly | `versions`, `store.versions` | – | The suggestion and "Not now" on the page |
| **VER-6** Restore a deck or the collection alone | ✅ Yes | `store.versions` | – | – |
| **VER-7** Keep old versions on the computer | 🟡 Partly | `store.desktop`, `rust/history` | – | Many versions over a long time, on a real computer |

## Importing Lists from Elsewhere

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **IMP-1** Import from text or a file | 🟡 Partly | `import-parser`, `store-import-text`, `e2e/deck-builder` | – | Uploading a file, and the Import tab on the page |
| **IMP-2** Import from an Archidekt address | 🟡 Partly | `import-url` | – | The page, and the real Archidekt |
| **IMP-3** Know which site is contacted | ❌ No | – | – | That the text is shown before anything is sent |
| **IMP-4** Be pointed to Moxfield's own export | ✅ Yes | `import-url`, `import-parser` | – | – |
| **IMP-5** Import into the collection | 🟡 Partly | `store-import-text` | – | The Import tab on the page |
| **IMP-6** Keep my deck when an import fails | ✅ Yes | `store-import-text`, `e2e/import-failure` | – | – |
| **IMP-7** Learn which cards were not found | ✅ Yes | `store-import-text`, `e2e/import-failure` | – | – |

## Card Prices

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **PRC-1** Choose a price to show | ✅ Yes | `price`, `e2e/prices` | – | – |
| **PRC-2** Fetch prices only when I ask | ✅ Yes | `price`, `e2e/prices` | – | The real Scryfall |
| **PRC-3** Keep prices out of my files | ✅ Yes | `price` | – | – |

## Missing Cards

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **MIS-1** See what a list is short of | ✅ Yes | `store-collection`, `e2e/missing-cards` | – | – |
| **MIS-2** Copy or export the missing cards | ✅ Yes | `store-collection`, `e2e/missing-cards` | – | – |
| **MIS-3** Buy a missing card | – Not built | – | – | Not built yet |
| **MIS-4** Know how the project is funded | – Not built | – | – | Not built yet |

## File-Based Sync

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **LNK-1** Link a file | 🟡 Partly | `linked-file`, `store-linked-file`, `e2e/linked-file` | – | Picking a real file: the tests stop before the file window |
| **LNK-2** Save every change to the file | 🟡 Partly | `linked-file`, `store-linked-file` | – | A real file |
| **LNK-3** Be asked for permission once | 🟡 Partly | `store-linked-file` | – | The browser's own question, and "Reconnect" |
| **LNK-4** See the file's name and last save | ❌ No | – | – | All of it |
| **LNK-5** Save now | 🟡 Partly | `store-linked-file` | – | The button |
| **LNK-6** Unlink the file | 🟡 Partly | `linked-file` | – | The button, and that the file is left as it is |
| **LNK-7** Change to another file | 🐞 Broken | – | – | All of it |
| **LNK-8** Notice a change made elsewhere | 🐞 Broken | `store-merge`, `linked-file` | – | The notice on the page, and changes made while the app was closed |
| **LNK-9** See that the file is gone | 🟡 Partly | `store-linked-file`, `linked-file` | – | The message on the page |
| **LNK-10** See that a save failed | 🟡 Partly | `store-linked-file`, `linked-file` | – | The message on the page |
| **LNK-11** No linking where it cannot work | 🟡 Partly | `linked-file` | – | The page in Safari or Firefox |
| **LNK-12** Know which browsers can link a file | ❌ No | – | – | That the note is shown |
| **LNK-13** Restore from a downloaded file | ✅ Yes | `e2e/db-import`, `import-guard` | – | Safari and Firefox |
| **LNK-14** Refuse a wrong file on restore | ✅ Yes | `import-guard`, `store.test`, `e2e/db-import` | – | – |
| **LNK-15** See what a backup holds | ✅ Yes | `import-guard`, `e2e/db-import` | – | – |

## Keeping My Data Alive

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **SAFE-1** See my copies and their age | ✅ Yes | `copy-counter`, `copy-registry`, `e2e/copies` | iPhone | – |
| **SAFE-2** Be warned about a single copy | ✅ Yes | `copy-counter`, `e2e/copies` | iPhone: the badge covered a tab (fixed, not retried) | A retry on the iPhone |
| **SAFE-3** Be offered a second copy early | ✅ Yes | `first-run-copy-nudge` | iPhone: shown by mistake after a sync (fixed, not retried) | A retry on the iPhone |
| **SAFE-4** Never read "Synced ✓" | ❌ No | – | iPhone, Mac app | A test that no text makes this promise |
| **SAFE-5** Ask the browser to keep my data | ✅ Yes | `storage-persistence`, `db-modal-storage`, `store-storage-request` | iPhone (granted) | Firefox, which asks me a question |
| **SAFE-6** Keep data through a long pause | ❌ No | – | iPhone (over a month untouched) | It cannot be tested automatically. Android is not tried |
| **SAFE-7** Get back after losing a device | 🟡 Partly | `e2e/db-import`, `links` | – | One real run: lose the phone's data and get it back from the computer |

## Installing the App

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **INS-1** Install to the Home Screen or desktop | ✅ Yes | `manifest`, `install-context`, `e2e/pwa` | iPhone | Android and computers |
| **INS-2** Be shown how to install first | ✅ Yes | `install-context`, `e2e/install-wall` | – | A real iPhone or iPad tab |
| **INS-3** Look around before installing | ✅ Yes | `store-preview`, `e2e/install-wall` | – | A real iPhone or iPad tab |
| **INS-4** Be warned about a second icon | ✅ Yes | `e2e/install-wall` | – | – |
| **INS-5** Be told about a new version | ✅ Yes | `new-version-notice`, `e2e/pwa` | – | An installed app on the iPhone after a release |
| **INS-6** Use the app offline | ✅ Yes | `e2e/pwa` | – | A phone in flight mode |

## Moving Data Between My Devices

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **MOV-1** One file for each device | 🟡 Partly | `linked-file`, `copy-registry` | – | Two real devices with one shared folder |
| **MOV-2** Import several files at once | 🟡 Partly | `db-modal-siblings`, `store-sibling-import` | – | One bad file among good ones |
| **MOV-3** Send my data with the share sheet | 🟡 Partly | `db-modal-share`, `share-envelope`, `store-share-envelope` | – | A real phone: AirDrop, Messages, Mail |
| **MOV-4** Open a shared file on Android | 🟡 Partly | `share-target-stash`, `e2e/pwa` | – | The page that opens after sharing, and a real Android phone |
| **MOV-5** Know what an import will do | ✅ Yes | `merge-preview-modal`, `store-merge`, `store-share-envelope` | – | – |

## Cross-Device Sync

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **SYN-1** Pair with one code | 🟡 Partly | `links`, `session`, `invite`, `rust/identity`, `e2e/devices` | iPhone + Mac app (first sync worked) | Later connections: after days, a new address, or a restart of both. Android and Windows |
| **SYN-2** No outside server | ❌ No | – | iPhone + Mac app (same network) | A test that no outside server is set up |
| **SYN-3** Pair without a camera | 🟡 Partly | `invite`, `e2e/devices` | – | Pasting the code and using a photo |
| **SYN-4** Keep both sets of decks | ✅ Yes | `session` | – | Two real devices that both hold decks |
| **SYN-5** Combine edits by themselves | ✅ Yes | `session`, `links`, `ydoc` | iPhone + Mac app (first sync only) | Edits made apart on two real devices, and a deleted card |
| **SYN-6** Be asked about a clash | ✅ Yes | `session`, `three-way`, `e2e/devices` | – | Two real devices |
| **SYN-7** Be told a device needs an update | 🟡 Partly | `session`, `format` | – | The message on both screens |
| **SYN-8** See my devices | 🟡 Partly | `links`, `copy-counter` | iPhone | The Devices tab with two or more devices |
| **SYN-9** Remove a device | 🟡 Partly | `links` | – | The button, and a real phone |
| **SYN-10** Lose the connection halfway | 🟡 Partly | `links`, `session` | – | Closing the app or losing Wi-Fi during a sync on real devices |

## Desktop App

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **DSK-1** Keep my data in ordinary files | ✅ Yes | `store.desktop`, `folder-sync`, `rust/folder` | Mac app | Windows, and restoring from a backup program |
| **DSK-2** Save without asking | 🟡 Partly | `folder-sync`, `store.desktop` | Mac app | Quitting right after an edit, on a Mac and on Windows |
| **DSK-3** Edit a deck file by hand | ✅ Yes | `deck-files`, `folder-sync` | – | A Mac and Windows (tried on Linux) |
| **DSK-4** Be told a file cannot be read | 🟡 Partly | `deck-files`, `folder-sync` | – | The message on the screen (tried on Linux) |
| **DSK-5** Choose the folder | 🟡 Partly | `store.desktop` | – | The folder window |
| **DSK-6** Be there for my phone | 🟡 Partly | `links`, `session`, `rust/identity` | iPhone + Mac app | The connection part in Rust has no test of its own |
| **DSK-7** Download it from the site | – Not built | – | – | There is no release yet. Neither installer was ever run |
| **DSK-8** Know what the system will show | ❌ No | – | – | The page, and both installers |
| **DSK-9** Check for updates | 🟡 Partly | `update-modal`, `desktop-release` | – | A real update from one version to the next |
| **DSK-10** Update safely | 🟡 Partly | `update-modal` | – | The safety copy, and a real file with a wrong signature |
| **DSK-11** Notice a missing folder | 🟡 Partly | `store.desktop`, `rust/folder` | – | The message on the screen |
| **DSK-12** Take the folder to another computer | 🟡 Partly | `store.desktop` | – | A real copy from one computer to another |

## Several Tabs

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **TAB-1** See my edits in every tab | ✅ Yes | `tab-sync`, `e2e/two-tabs` | – | – |
| **TAB-2** Let only one tab write the file | ✅ Yes | `leader`, `e2e/two-tabs` | – | – |
| **TAB-3** Update one tab and not the other | 🟡 Partly | `format` | – | The message on the screen |

## Easy to Use

| Story | Automated test? | Which tests | Tried on a real device | Still missing |
| --- | --- | --- | --- | --- |
| **USE-1** Use everything on a phone | ✅ Yes | `e2e/mobile` | iPhone: a badge covered a tab (fixed, not retried) | A real Android phone, and a small tablet |
| **USE-2** Use the windows with the keyboard | 🟡 Partly | `modal`, `e2e/quick-add` | – | Going through a whole page with the Tab key |
| **USE-3** Use it with a screen reader | 🟡 Partly | `e2e/mobile`, `modal` | – | A real screen reader, such as VoiceOver |
| **USE-4** Use it in Safari and Firefox | ❌ No | – | iPhone (Safari's engine) | All browser tests run in Chrome's engine only |
