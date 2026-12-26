# LM Deck Tools - User Stories

Status legend: **[done]** = implemented | **[built]** = in the desktop app, which is not released yet | **[planned]** = not yet implemented

---

## Database Management

- **[done]** As a user, I want to check if a local database exists on launch, so that I can continue where I left off.
- **[done]** As a user, I want to load my existing local database, so that I can access my saved collection and decks.
- **[done]** As a user, I want to create a new empty database, so that I can start fresh without affecting any existing data.
- **[done]** As a user, I want to download a full copy of my database as a `.ydelta` file from the In-browser DB section, so that I can manually back up my data. _(#42 — backup and restore sit together there, one click apart, in every browser.)_
- **[done]** As a user arriving with a backup file and no database at all, I want to restore from it without first creating an empty database I do not want, so that recovering on a new machine is the same two clicks as it is anywhere else. _(#42 — restore used to be gated behind an active database and behind Firefox, which closed the path entirely on Chromium.)_
- **[done]** As a user about to restore over a database that already holds something, I want to be asked first and told exactly what will be replaced, so that a misclick on a now-prominent button cannot silently erase my collection. _(#42 — restoring into an empty or absent database asks nothing, since there is nothing to lose.)_
- **[done]** As a user, I want the app to automatically load my local database on return visits after I connect it, so that I don't have to click "Connect" every session.

---

## Collection Management

- **[done]** As a user, I want to add cards from Scryfall search results to my collection, so that I can track which cards I own.
- **[done]** As a user, I want to increment a card's quantity with a single click (+1), so that I can quickly add copies.
- **[done]** As a user, I want to decrement a card's quantity with a single click (-1), so that I can quickly remove copies.
- **[done]** As a user, I want to edit a card's quantity to an exact number, so that I can correct counts without repeated clicking.
- **[done]** As a user, I want to see the total number of cards and unique cards in my collection, so that I know the size of my inventory.
- **[done]** As a user, I want to filter my collection by card name or set name, so that I can quickly find specific cards.
- **[done]** As a user, I want to sort my collection by name, quantity, or set, so that I can organize my view.
- **[done]** As a user, I want to see an ownership badge ("Own: N") on search results, so that I know which cards I already have.
- **[done]** As a user, I want to receive a toast notification when I add, remove, or update a card, so that I get feedback on my actions.
- **[done]** As a user, I want foil and non-foil copies of a card counted separately, so that my collection says what I really own. _(#121)_
- **[done]** As a user, I want to mark a list as physical when it is a real deck or box, so that the app knows which cards are in it, and other lists claim nothing. _(#20)_
- **[done]** As a user, I want my collection to show where each copy is, in a physical list or unsorted, so that I can find it. _(#20)_
- **[done]** As a user, I want a physical deck to say which copies are not owned, whether I play a proxy or still have to buy them, so that the deck can be complete on paper before it is in the box. _(#20)_
- **[done]** As a user adding a card whose copies are all in other decks, I want to be told which ones, so that I can move it, print a proxy or buy another. _(#20)_
- **[done]** As a user, I want to be asked which deck has a card when two devices put the same copy in different decks, so that no copy is ever counted twice. _(#20)_

---

## Card Search

- **[done]** As a user, I want to search for cards by name using the Scryfall API, so that I can find cards to add to my collection.
- **[done]** As a user, I want to toggle between unique cards and all print versions, so that I can find the exact printing I own.
- **[done]** As a user, I want to see how many cards matched my query, and to be told when only the first page is shown, so that I know whether to narrow it. _(#79)_
- **[done]** As a user, I want a mistyped query to say what is wrong with it, so that I don't take it for an empty result. _(#79)_
- **[done]** As a user, I want to search by type, rules text, colour and price without knowing Scryfall syntax, and to see the query that makes, so that I can learn it and continue by hand. _(#80)_
- **[done]** As a user, I want my recent searches offered under the search box, and to forget one or all of them, so that I can refine a query without retyping it. _(#81)_
- **[done]** As a user, I want to type in a whole deck without the mouse, with card names suggested and the quantity set from the keyboard, so that a long list goes in quickly. _(#19)_
- **[done]** As a user, I want to turn over a double-faced card, so that I can read its other side.
- **[done]** As a user, I want a link to Scryfall search syntax documentation, so that I can write advanced queries.

---

## Export (Collection Export)

- **[done]** As a user, I want to select which fields to include in my export (Count, Name, Edition, Collector #, Foil, Language, Scryfall ID) from the Export tab in the DB modal, so that I only export the data I need.
- **[done]** As a user, I want to see a live preview of my export, so that I can verify the output before downloading.
- **[done]** As a user, I want to download my collection as a CSV file that opens in a spreadsheet with one column per field, so that I can actually work with it there. _(#50 — the file is RFC 4180 CSV; it used to be space-separated text under a `.csv` name.)_
- **[done]** As a user, I want to re-import a collection file this app exported and get the same quantities back, so that "take your data anywhere" holds against our own importer. _(#50)_
- **[done]** As a user, I want to choose a plain-text export instead, so that I can paste `4 Lightning Bolt` lines into other MTG tools. _(#50)_
- **[done]** As a user, I want to copy my export to the clipboard, so that I can quickly paste it somewhere.

---

## Image Caching

- **[done]** As a user, I want card images to be cached in my browser after their first load, so that they display instantly on repeat visits without fetching from Scryfall again.
- **[done]** As a user, I want to see how much storage my image cache uses and be able to clear it, so that I can reclaim browser storage when needed.

---

## Navigation

- **[done]** As a user, I want to navigate between Home, Collection, and Card Lists pages via tabs, so that I can move through the app easily.
- **[done]** As a user, I want to see which tab is currently active, so that I know where I am in the app.
- **[done]** As a user, I want to switch between English and Italian from the footer, so that I can use the app in my language.
- **[done]** As a user, I want errors kept in a log on my device that I can read, clear, or turn into a GitHub issue, so that I can report a problem without anything being sent behind my back. _(#30)_
- **[done]** As a user, I want action buttons (Add Cards, Export) to be disabled when no database is loaded, so that I don't trigger errors.

---

## Card List Manager

- **[done]** As a user, I want to create a new named card list, so that I can start organizing cards.
- **[done]** As a user, I want to add cards to a list from Scryfall search results, so that I can build my list.
- **[done]** As a user, I want to remove cards from a list, so that I can refine its composition.
- **[done]** As a user, I want to switch between multiple saved lists, so that I can manage different card sets.
- **[done]** As a user, I want to import a card list from text, so that I can quickly load a list from the web.
- **[done]** As a user, I want to export a card list as text, so that I can share it with others.
- **[done]** As a user, I want to see a per-card owned/missing indicator, so that I know which cards I still need.
- **[done]** As a user, I want an overall "✓ Owned / ✗ Missing N" banner, so that I can see list completion at a glance.
- **[done]** As a user, I want to toggle "Card Matching" between Generic and Specific, so that I can choose whether any reprint counts or only the exact printing.
- **[done]** As a user, I want to toggle "Language Matching" between Any and Strict, so that I can decide whether language matters when checking ownership.
- **[done]** As a user, I want to delete a card list with a confirmation step, so that I can remove lists I no longer need without accidentally losing data.
- **[done]** As a user, I want to rename a card list by clicking its title and typing in place, so that I can correct or update the name without opening a separate dialog.
- **[done]** As a user, I want an "Add all to collection" button on the card list view, so that I can bulk-add every card in the list to my collection in one action, incrementing existing quantities.
- **[done]** As a user, I want each card in a deck to sit in the main deck, the sideboard or the commander slot, so that one card can be in two of them with separate counts. _(#121)_
- **[done]** As a user, I want imports and exports to keep the sideboard, commander, foil and exact printing of each card, so that a deck survives the round trip. _(#121)_
- **[done]** As a user, I want to compare two card lists to see what they have in common and what differs, so that I can identify overlap.
- **[done]** As a user, I want to pick cards while comparing two lists and make a new list from them, so that the comparison ends in something I can use.

---

## Saved Versions

- **[done]** As a user, I want to save a version of all my decks and my collection at any time, with or without a name, so that I can change it freely and still go back.
- **[done]** As a user, I want to see card by card what changed since the last version, so that I know what I would be saving or losing.
- **[done]** As a user, I want to open an old version, see how it differs from today, and restore everything, one deck or the collection, or keep a deck as a separate one, so that an experiment never costs me the deck I had.
- **[done]** As a user, I want to be offered to save unsaved changes before I restore a version or an import replaces a deck, so that going back is never a loss itself.
- **[done]** As a user, I want a quiet suggestion when my cards have changed a lot, or was left with unsaved changes, and a way to say "not now", so that I am reminded without being interrupted.
- **[done]** As a user, I want restoring a deck to leave my collection alone, and the other way round, so that the two histories never mix.

## Importing Lists from Elsewhere

- **[done]** As a user, I want to import a card list by pasting text or uploading a file (plain text, `.dec`, CSV), so that I can bring in lists exported from any other tool.
- **[done]** As a user, I want to import an Archidekt deck by pasting its URL, so that I don't have to export a file first.
- **[done]** As a user, I want to be told which third-party site the app is about to contact before a URL import runs, so that I can decide whether to make that request. _(#49 — Absolute Privacy means every outbound host is disclosed; see `project-vision.md` §5.5.)_
- **[done]** As a user pasting a Moxfield deck URL, I want a clear pointer to Moxfield's own file export, so that I can migrate without the app calling an unofficial API that is blocked anyway. _(#49 — replaced the URL fetch, which failed on CORS in practice.)_

---

## Card Prices

- **[done]** As a user, I want to choose one Scryfall price (EUR, USD, their foil prices, or tix) in the footer and see it on every card, so that I have an idea of what a card costs. _(#95 — hidden by default. The choice stays on the device. A foil price is shown for every card, foil or not.)_
- **[done]** As a user, I want prices fetched only when I press "Update prices", and only for cards whose price is a day old, so that opening a page never contacts Scryfall for them. _(#95)_

---

## Missing Cards

- **[done]** As a user, I want a view listing every card my selected list is short of, with the number of copies missing, so that I know exactly what to acquire. _(#48 — "Show only missing" on the card-lists page.)_
- **[done]** As a user, I want to copy or export the missing cards as text, so that I can take the shortfall to a shop, a proxy printer, or another tool.
- **[planned]** As a user, I want a buy link next to each missing card, so that I can acquire it in one click. _(#48 — a static affiliate deep-link; no price data, no third-party script, no request until clicked. See the carve-out under Out of Scope → Card Prices & Market.)_
- **[planned]** As a user, I want the affiliate relationship disclosed where those links appear, so that I know how the project is funded.

---

## File-Based Sync

- **[done]** As a user, I want to link a file on my local filesystem via the OS file picker (`showSaveFilePicker`), so that the app has a designated location to persist my data automatically.
- **[done]** As a user, I want every change I make (adding a card, editing a quantity, updating a list) to be saved silently to the linked file, so that my data is always up to date without any manual action.
- **[done]** As a user, I want to be asked for write permission at most once per browser session (not on every change), so that I am not interrupted by repeated permission dialogs. _(Browsers only grant file access in response to a user gesture, so the prompt cannot be raised silently: on startup the app checks the stored handle, and if the grant has lapsed it shows a "Reconnect" action. Clicking it is the gesture — the pending write is retried afterwards.)_
- **[done]** As a user, I want to see the linked file's name and the time of the last successful save displayed in the DB modal, so that I always know the current sync status. _(The File System Access API exposes only the filename to the page — the browser never reveals the file's path, by design.)_
- **[done]** As a user, I want a "Save Now" button in the DB modal, so that I can trigger a manual save whenever I want without waiting for the next automatic write.
- **[done]** As a user, I want to unlink the current file, so that auto-save stops and I return to browser-only storage without deleting any of my data.
- **[done]** As a user, I want to change the linked file (re-link to a different location), so that I can move my data file without losing the auto-save connection.
- **[done]** As a user, I want the app to detect when the linked file has been changed externally (e.g., synced from another device) and show a toast notification with "Reload" and "Ignore" options, so that I can pull in changes made elsewhere without risk of data loss.
- **[done]** As a user, I want to see a clear error state in the DB modal when the linked file can no longer be found (e.g., it was moved or deleted), so that I understand what happened and can unlink or re-link.
- **[done]** As a user, I want to see a clear error state when a write to the linked file fails mid-session (e.g., disk full, permissions revoked), so that I know my last change may not have been persisted and can act accordingly.
- **[done]** As a user on a browser without the File System Access API, I want the linking controls to be hidden rather than shown-and-broken, so that I am not offered a feature my browser cannot perform. _(#42 — the whole File DB tab is absent there, not just its buttons.)_
- **[done]** As a user, I want to see a note in the DB modal explaining which browsers support file linking, so that I understand why the feature is absent rather than assuming it is missing by mistake. _(#42 — the note sits next to Download copy, where the alternative to auto-save actually is. The note named "Safari 15.2+" until #86, which was wrong: Safari has never implemented the File System Access API on any platform. It now names desktop Chrome/Edge 86+ and Chrome Android 132+.)_
- **[done]** As a user on any browser, I want to restore my database from a previously downloaded `.ydelta` file, so that I can recover from data loss whether or not my browser supports auto-save. _(#42 — this was a Firefox-only fallback, so Chromium and Edge had no restore path at all.)_
- **[done]** As a user picking the wrong file to restore from, I want the app to refuse it and tell me why, so that an unrelated `.json` cannot wipe my collection and put nothing back. _(#52 — the file is validated before anything is cleared; an empty export is refused too, since erasing on purpose is what Create New Database is for.)_
- **[done]** As a user about to restore, I want to see which app and version wrote the file, when, and how much it holds, so that I can confirm it is the backup I meant before I overwrite everything. _(#52)_

---

## Keeping My Data Alive

_Designed in `docs/durability-convergence-transport.md` §2. The premise: no storage setting on any platform survives a cleared browser, a lost phone or a new device, so the promise the app can keep is about how many copies exist._

- **[done]** As a user, I want to see how many copies of my collection exist and how old each one is, so that I know whether my data is actually safe rather than assuming it is. _(A copy nobody has refreshed in 40 days is reported as 40 days old, not as a copy.)_
- **[done]** As a user with only one copy, I want a warning I cannot permanently silence, so that I do not discover the problem by losing everything.
- **[done]** As a user who has just imported a real amount of data for the first time, I want to be offered a second copy right away, so that safety is a step I took rather than a settings page I never opened. _(#90 — a suggestion that can be dismissed, shown from 50 different cards on.)_
- **[done]** As a user, I want the app never to tell me I am "Synced ✓", so that I am not given a confidence no serverless app can actually verify. _("Last heard from" is the honest form.)_
- **[done]** As a user, I want the app to ask the browser to keep my data persistently and show me whether that was granted and how much space I am using, so that I can see the storage situation instead of guessing.

## Installing the App

- **[done]** As a user, I want to install LM Deck Tools to my home screen or desktop, so that my data stops living under the browser's storage-eviction rules. _(On iOS this is the whole ballgame: Safari deletes all site storage after 7 days without a visit.)_
- **[done]** As a visitor opening the site in an iOS browser tab, I want to be shown how to install it before I enter any data, so that I never type a collection into a container that the installed app cannot see. _(Storage on iOS is isolated per Home Screen icon and per browser; data entered in the tab is invisible from the icon, which is indistinguishable from data loss.)_
- **[done]** As a curious visitor arriving from a link, I want to explore the whole app before installing anything, so that I can decide whether I want it — with a permanent banner telling me nothing I do here is being saved. _(Preview mode runs against an in-memory store; nothing is written to the browser's container at all, so there is no wrong place for data to be stranded in.)_
- **[done]** As a user following install instructions, I want to be told that adding a second icon for the same site creates a third, empty copy of the app, so that I do not do it by accident.
- **[done]** As a user who keeps the app open, I want a small notice when a newer version is out, so that I can refresh when it suits me instead of running an old version without knowing. _(#134 — the web app only, checked when it comes back to the screen. It never reloads by itself, and the desktop app has its own "Check for updates".)_

## Moving Data Between My Devices

- **[done]** As a user, I want each of my devices to write to its own file rather than all of them sharing one, so that my cloud provider never resolves a collision by renaming my data behind my back. _(Read every sibling file, write only your own; the CRDT resolves the data conflict, one-writer-per-file removes the file conflict.)_
- **[done]** As a user, I want to select several of these files at once and import them together, so that gathering my devices' data does not depend on a filesystem API my browser may not have.
- **[done]** As a user, I want to send my collection to another device through the normal share sheet — AirDrop, Messages, Mail, Save to Files — so that I can move data on a phone, where no silent autosave exists on any Apple platform.
- **[done]** As an Android user, I want a shared file to open directly in the app, so that receiving data is one step rather than a save-then-import round trip.
- **[done]** As a user importing any file, I want to be told plainly whether it will **merge** into my data or be **unioned** alongside it, so that I know which result I am getting — the same file can produce either depending on where it came from.

## Cross-Device Sync

- **[done]** As a user, I want to scan one code shown by the desktop app, so that my phone and my computer sync my collection and decks directly over my network, now and every later time both are open.
- **[done]** As a user, I want no STUN or TURN server configured, so that "no data passes through anyone else's infrastructure" is a property of the build and not a promise. _(Consequence: this works on a shared local network. Anywhere else it fails and says so.)_
- **[done]** As a user whose device has no usable camera, I want to paste the code or use a photo of it, so that connecting still works.
- **[done]** As a user connecting two devices that both hold decks, I want both sets kept, with a safety copy made first, so that connecting never costs me a deck.
- **[done]** As a user, I want edits from both devices combined by themselves when they do not clash, so that I can edit offline on either one.
- **[done]** As a user who changed the same card, deck name or deck on two devices, I want to be asked which one counts, with the old value and both new ones, so that nothing I typed disappears without notice. _(The rest of the sync goes on meanwhile, and one answer counts everywhere.)_
- **[done]** As a user, I want to be told when a device needs an update before it can sync, so that I know why it stopped.
- **[done]** As a user, I want every app to list the devices that hold my decks and collection, with when each was last seen and whether newer changes are missing there, so that I know where my data really is. _(A phone also learns from the computer about a device it never met.)_
- **[done]** As a user, I want to remove a device from that list on any of my devices, so that one I lost or sold can no longer connect.

## Desktop App

- **[built]** As a user, I want a desktop version that keeps my data in ordinary files in my own filesystem, so that the backup system I already run — Time Machine, File History, Backblaze, a NAS — covers my collection without my doing anything. _(IndexedDB is covered by none of them in restorable form. This is the strongest durability argument the project has and it requires no server.)_
- **[built]** As a desktop user, I want my data written continuously and silently to those files, so that I am not managing saves.
- **[built]** As a desktop user, I want each deck in its own readable file with one card per line, so that I can open, copy or edit it with any program and see the change in the app.
- **[built]** As a desktop user, I want to be told when a file cannot be read, and why, with my deck kept, so that a typing mistake never costs me a deck.
- **[built]** As a desktop user, I want to choose the folder my decks are kept in, so that it can sit where my backups or my other files are.
- **[built]** As a user, I want the desktop app to be the peer my phone syncs with whenever it is open, so that there is something to sync with that is actually there.
- **[planned]** As a user, I want to download the desktop app directly from the project's own site, so that no app store sits between me and it. _(#125 — the page is there, and offers the download once there is a release. There is no iOS app and will not be one — see `project-vision.md` §5.4.)_
- **[built]** As a desktop user, I want to be told what my system will show the first time I open the app, so that a warning does not look like something went wrong.
- **[built]** As a desktop user, I want to check for updates with a button, and see the version, the size and the reasons for the changes before anything is downloaded, so that nothing happens on my connection without my say.
- **[built]** As a desktop user, I want a copy of my data put aside before an update, and an update without the right signature refused, so that updating cannot cost me my decks.

---

## Out of Scope

Status prefix: **[out of scope]** — these features are explicitly excluded because they conflict with the project's core principles: Zero Backend, Absolute Privacy, and User-Controlled Data (see `docs/project-vision.md`).

### User Accounts & Cloud

- **[out of scope]** As a user, I want to register an account and log in, so that my data is tied to an identity — _requires a backend; violates Zero Backend._
- **[out of scope]** As a user, I want my collection and lists to sync across devices **through the app's own cloud service**, so that I always have the latest data — _requires a backend sync service; violates Zero Backend and Absolute Privacy._ **Carve-out:** direct device-to-device sync is **in scope** and works (see Cross-Device Sync above). What is excluded is a host that stores, arbitrates or relays the data — not synchronisation itself. The distinction is who holds the copy, not whether copies move.
- **[out of scope]** As a user, I want my session to persist via server-side tokens, so that I stay logged in — _requires a backend session store; violates Zero Backend._

### Social Features

- **[out of scope]** As a user, I want to share my deck or list publicly so that other users can browse it — _requires a backend and public data store; violates Zero Backend and Absolute Privacy._
- **[out of scope]** As a user, I want to follow other users and see a social feed, so that I can discover decks — _requires a backend social graph; violates Zero Backend._
- **[out of scope]** As a user, I want to comment on or rate other users' decks, so that I can give feedback — _requires a backend; violates Zero Backend._
- **[out of scope]** As a user, I want a public profile page, so that others can see my collection and decks — _conflicts with Absolute Privacy._

### Card Prices & Market

- **[out of scope]** As a user, I want price history, or live prices from a marketplace, so that I can follow what my cards are worth — _requires a priced-data backend or third-party integration; outside project scope._ **Carve-out:** showing a price that Scryfall already returns with each card is **in scope** (#95): no new host, no request until the user asks for one.
- **[out of scope]** As a user, I want to see the estimated total value of my collection, so that I can track its worth — _the prices shown on cards (#95) are per printing and ignore finish, so a total would be misleading; outside project scope._
- **[out of scope]** As a user, I want marketplace *integration* — carts, stock levels, listings, or price-driven buy decisions — so that I can trade from inside the app — _requires a priced-data feed and a third-party integration; outside project scope._ **Carve-out:** a static affiliate deep-link (a plain `<a href>` built from data the app already holds, no script, no pixel, no price lookup, no request until the user clicks) is **in scope** and is how the project funds itself — see `project-vision.md` §5.1 and the Missing Cards section above.
- **[out of scope]** As a user, I want price alerts or wish-list notifications, so that I know when a card drops in price — _requires a backend notification service; violates Zero Backend._

### Deck Legality & Competitive Analysis

- **[out of scope]** As a user, I want to check whether my deck is legal in a given format (Standard, Modern, Legacy, etc.), so that I can play competitively — _requires maintaining a live legality database; outside project scope._
- **[out of scope]** As a user, I want automated mana-curve analysis and deckbuilding suggestions, so that I can optimize my deck — _outside project scope._
- **[out of scope]** As a user, I want to see current tournament meta analysis, so that I know what decks are performing well — _requires live tournament data; outside project scope._
- **[out of scope]** As a user, I want a sideboard advisor, so that I can tune my sideboard against the meta — _depends on meta data; outside project scope._

### News & Content

- **[out of scope]** As a user, I want to see tournament results and standings, so that I can follow the competitive scene — _outside project scope._
- **[out of scope]** As a user, I want new set announcements and spoilers, so that I know what's coming — _outside project scope._
- **[out of scope]** As a user, I want a card rulings and errata feed, so that I always have the latest official rulings — _outside project scope._
- **[out of scope]** As a user, I want push notifications of any kind, so that I'm alerted to events — _requires a backend notification service; violates Zero Backend._ (The app registers a service worker, for installability and the Android share target. It handles no push and subscribes to nothing — the presence of one does not reopen this.)

### Advanced Data Features

- **[out of scope]** As a user, I want my data to sync automatically between devices **without my involvement at all** — no pairing, no scan, no file, working from anywhere — _that is a backend by another name; violates Zero Backend and User-Controlled Data._ **Carve-out:** once a device is connected to the desktop app, sync between them **is** automatic and needs no file management (see Cross-Device Sync). What cannot be delivered is sync across the internet with no user action and no server: pairing is a gesture precisely because there is no rendezvous point to replace it.
- **[out of scope]** As a user, I want my collection kept continuously in sync with an account on Moxfield, Archidekt, EDHREC or similar, so that both stay current — _requires an authenticated third-party integration; violates Zero Backend and Absolute Privacy._ One-off **deck import** from those services is a different thing and is in scope — see Importing Lists from Elsewhere.
- **[out of scope]** As a user, I want a sealed or draft simulator, so that I can practice limited formats — _outside project scope._
- **[out of scope]** As a user, I want a booster pack opening simulation, so that I can experience the excitement of opening packs — _outside project scope._
