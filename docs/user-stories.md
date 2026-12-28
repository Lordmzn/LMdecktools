# LM Deck Tools - User Stories

A **user story** says in one sentence who wants something and why. The lines under it are its **conditions**: what must be true before the story counts as done, including what happens when something goes wrong.

Each story has a short number, such as **COL-4**. The number never changes and is never given to another story, so an issue, a test or a message can point to it. [`test-matrix.md`](test-matrix.md) has one row per number and says what is tested, on which devices it was tried, and what is still missing.

**When something changes**

- A new feature starts with a story and its conditions here, and a row in the matrix.
- A bug usually means that a condition was missing. It is added here together with the test that would have caught it.

Status legend: **[done]** = implemented | **[built]** = in the desktop app, which is not released yet | **[planned]** = not yet implemented | **[idea]** = nobody has decided to build it

"**Not true yet**" marks a condition that the app does not meet today.

---

## Database Management

- **DB-1** **[done]** As a user, I want to check if a local database exists on launch, so that I can continue where I left off.
  - With no database, the app says so and offers to create one or restore one.
  - Looking never creates a database.
- **DB-2** **[done]** As a user, I want to load my existing local database, so that I can access my saved collection and decks.
  - Every deck, quantity and setting is as I left it.
- **DB-3** **[done]** As a user, I want to create a new empty database, so that I can start fresh without affecting any existing data.
  - The dialog closes and the app is ready to use.
  - If a database already exists, I am asked before it is replaced.
- **DB-4** **[done]** As a user, I want to download a full copy of my database as a `.ydelta` file from the In-browser DB section, so that I can manually back up my data. _(#42 — backup and restore sit together there, one click apart, in every browser.)_
  - The file holds the collection, every deck and the saved versions.
  - The number of copies goes up.
- **DB-5** **[done]** As a user arriving with a backup file and no database at all, I want to restore from it without first creating an empty database I do not want, so that recovering on a new machine is the same two clicks as it is anywhere else. _(#42 — restore used to be gated behind an active database and behind Firefox, which closed the path entirely on Chromium.)_
  - I do not have to create a database first.
  - The restored app syncs with the devices the backup came from.
- **DB-6** **[done]** As a user about to restore over a database that already holds something, I want to be asked first and told exactly what will be replaced, so that a misclick on a now-prominent button cannot silently erase my collection. _(#42 — restoring into an empty or absent database asks nothing, since there is nothing to lose.)_
  - The question says what I have now.
  - Cancel changes nothing.
- **DB-7** **[done]** As a user, I want the app to automatically load my local database on return visits after I connect it, so that I don't have to click "Connect" every session.
  - No click is needed on the next visit.
- **DB-8** **[done]** As a returning user whose data was written by an older version, I want it converted when I open the app, so that an update never costs me my collection.
  - The old data is copied aside before it is converted.
  - Two devices that convert the same data end up with the same thing.
- **DB-9** **[done]** As a user who opens newer data in an older version, I want the app to stop and say it needs an update, so that the old version cannot damage what it does not understand.
  - Nothing is written.
  - The message says the app needs the update, not the file.
- **DB-10** **[done]** As a user, I want to delete my data and start again, so that I can leave nothing behind.
  - I am asked first.
  - My recent searches go too.
- **DB-11** **[done]** As a user, I want to see how many cards and lists my database holds, so that I can tell at a glance that it is the right one.
  - It counts every list, not only the open one.

---

## Collection Management

- **COL-1** **[done]** As a user, I want to add cards from Scryfall search results to my collection, so that I can track which cards I own.
  - The card shows at once with its count.
  - Adding it again adds one copy, not a second row.
- **COL-2** **[done]** As a user, I want to increment a card's quantity with a single click (+1), so that I can quickly add copies.
  - It works with a mouse and with a finger.
- **COL-3** **[done]** As a user, I want to decrement a card's quantity with a single click (-1), so that I can quickly remove copies.
  - At zero, the card leaves the collection.
  - The count cannot go below the copies that sit in physical lists.
- **COL-4** **[done]** As a user, I want to edit a card's quantity to an exact number, so that I can correct counts without repeated clicking.
  - Zero removes the card.
  - An empty box or a word changes nothing. **Not true yet:** emptying the box and saving breaks the count (#146).
- **COL-5** **[done]** As a user, I want to see the total number of cards and unique cards in my collection, so that I know the size of my inventory.
  - Total copies and different cards are two numbers.
- **COL-6** **[done]** As a user, I want to filter my collection by card name or set name, so that I can quickly find specific cards.
  - Name and set name both match, whatever the capitals.
  - When nothing matches, the page says so and does not look empty.
- **COL-7** **[done]** As a user, I want to sort my collection by name, quantity, or set, so that I can organize my view.
  - Name, quantity and set each give the right order.
- **COL-8** **[done]** As a user, I want to see an ownership badge ("Own: N") on search results, so that I know which cards I already have.
  - The number changes when I add a copy.
- **COL-9** **[done]** As a user, I want to receive a toast notification when I add, remove, or update a card, so that I get feedback on my actions.
  - The message goes away by itself.
  - When a change fails, the message says so.
- **COL-10** **[done]** As a user, I want foil and non-foil copies of a card counted separately, so that my collection says what I really own. _(#121)_
  - Foil and plain copies of one printing are two rows.
- **COL-11** **[done]** As a user, I want to mark a list as physical when it is a real deck or box, so that the app knows which cards are in it, and other lists claim nothing. _(#20)_
  - Its cards are taken from the copies not yet in any list.
  - Cards I do not have stay in the list as missing.
- **COL-12** **[done]** As a user, I want my collection to show where each copy is, in a physical list or unsorted, so that I can find it. _(#20)_
  - Copies in no physical list show as "Unsorted".
  - The places always add up to the total.
- **COL-13** **[done]** As a user, I want a physical deck to say which copies are not owned, whether I play a proxy or still have to buy them, so that the deck can be complete on paper before it is in the box. _(#20)_
  - Marking a card as bought raises the total of the collection.
- **COL-14** **[done]** As a user adding a card whose copies are all in other decks, I want to be told which ones, so that I can move it, print a proxy or buy another. _(#20)_
  - The message names every deck that has a copy.
- **COL-15** **[done]** As a user, I want to be asked which deck has a card when two devices put the same copy in different decks, so that no copy is ever counted twice. _(#20)_
  - The app never picks an answer for me.
  - "I have both" is a possible answer.
- **COL-16** **[done]** As a user who added the wrong finish, I want to switch a card between foil and plain, so that I don't have to remove it and add it again.
  - The count goes with it.
  - Copies in a physical list stay in that list.
- **COL-17** **[done]** As a user, I want to remove a card with all its copies at once, so that I don't have to count down to zero.
  - All copies go, not one.
  - Copies that sit in a physical list are not lost by accident.
- **COL-18** **[done]** As a user, I want a card whose picture cannot be loaded to show its name, set and number, so that I still know which card it is.
  - Pictures come back by themselves once Scryfall answers.
- **COL-19** **[done]** As a user with a large collection, I want the page to stay quick, so that size never makes the app unusable.
  - Cards appear in parts as I scroll.
  - A filter looks through all of them, not only those on the screen.

---

## Card Search

- **SRC-1** **[done]** As a user, I want to search for cards by name using the Scryfall API, so that I can find cards to add to my collection.
  - No result, a refused query and no connection read as three different things.
- **SRC-2** **[done]** As a user, I want to toggle between unique cards and all print versions, so that I can find the exact printing I own.
  - All printings shows each one with its set.
- **SRC-3** **[done]** As a user, I want to see how many cards matched my query, and to be told when only the first page is shown, so that I know whether to narrow it. _(#79)_
  - A long result says that only the first page is shown.
- **SRC-4** **[done]** As a user, I want a mistyped query to say what is wrong with it, so that I don't take it for an empty result. _(#79)_
  - The reason comes from Scryfall itself.
- **SRC-5** **[done]** As a user, I want to search by type, rules text, colour and price without knowing Scryfall syntax, and to see the query that makes, so that I can learn it and continue by hand. _(#80)_
  - I can see the query and go on by hand.
- **SRC-6** **[done]** As a user, I want my recent searches offered under the search box, and to forget one or all of them, so that I can refine a query without retyping it. _(#81)_
  - A repeated search moves to the top instead of showing twice.
  - I can forget one or all of them, and they are in no backup.
- **SRC-7** **[done]** As a user, I want to type in a whole deck without the mouse, with card names suggested and the quantity set from the keyboard, so that a long list goes in quickly. _(#19)_
  - `4 bolt (2xm)` adds four copies from that set.
  - I can type the next card while the last one is still being looked up.
  - A card that is not found is named, with what I typed.
- **SRC-8** **[done]** As a user, I want to turn over a double-faced card, so that I can read its other side.
  - It works in the search results and in a list.
- **SRC-9** **[done]** As a user, I want a link to Scryfall search syntax documentation, so that I can write advanced queries.
  - It opens in a new tab.
- **SRC-10** **[done]** As a user without a connection, I want a search to say that Scryfall could not be reached, so that I don't think the card does not exist.
  - My decks and collection still work.

---

## Export (Collection Export)

- **EXP-1** **[done]** As a user, I want to select which fields to include in my export (Count, Name, Edition, Collector #, Foil, Language, Scryfall ID) from the Export tab in the DB modal, so that I only export the data I need.
  - With no field chosen, the app does not produce an empty file.
- **EXP-2** **[done]** As a user, I want to see a live preview of my export, so that I can verify the output before downloading.
  - A large collection shows its first rows and says so.
- **EXP-3** **[done]** As a user, I want to download my collection as a CSV file that opens in a spreadsheet with one column per field, so that I can actually work with it there. _(#50 — the file is RFC 4180 CSV; it used to be space-separated text under a `.csv` name.)_
  - A card name with a comma stays in one column.
- **EXP-4** **[done]** As a user, I want to re-import a collection file this app exported and get the same quantities back, so that "take your data anywhere" holds against our own importer. _(#50)_
  - Quantities, sets and foils come back the same.
- **EXP-5** **[done]** As a user, I want to choose a plain-text export instead, so that I can paste `4 Lightning Bolt` lines into other MTG tools. _(#50)_
  - Each line reads like `4 Lightning Bolt`.
- **EXP-6** **[done]** As a user, I want to copy my export to the clipboard, so that I can quickly paste it somewhere.
  - The whole collection is copied, not only the preview.
  - If the browser refuses, the app says so. **Not true yet:** it says nothing (#147).
- **EXP-7** **[done]** As a user with an empty collection, I want the export to say there is nothing in it, so that I don't download an empty file and take it for a backup.

---

## Image Caching

- **IMG-1** **[done]** As a user, I want card images to be cached in my browser after their first load, so that they display instantly on repeat visits without fetching from Scryfall again.
  - Without this browser feature, pictures still load from Scryfall.
- **IMG-2** **[done]** As a user, I want to see how much storage my image cache uses and be able to clear it, so that I can reclaim browser storage when needed.
  - Clearing it touches no card and no deck.

---

## Navigation

- **NAV-1** **[done]** As a user, I want to navigate between Home, Collection, and Card Lists pages via tabs, so that I can move through the app easily.
  - It works on a phone and on a computer.
- **NAV-2** **[done]** As a user, I want to see which tab is currently active, so that I know where I am in the app.
  - The highlight is right in Italian too.
- **NAV-3** **[done]** As a user, I want to switch between English and Italian from the footer, so that I can use the app in my language.
  - I stay on the page I was reading.
  - No text is left in the other language.
- **NAV-4** **[done]** As a user, I want errors kept in a log on my device that I can read, clear, or turn into a GitHub issue, so that I can report a problem without anything being sent behind my back. _(#30)_
  - I see everything that would be sent before GitHub opens.
  - Old entries go away by themselves.
- **NAV-5** **[done]** As a user, I want action buttons (Add Cards, Export) to be disabled when no database is loaded, so that I don't trigger errors.
  - A button that is off gives no error.
- **NAV-6** **[done]** As a visitor with a wrong address, I want a page that says so and leads back, so that I am not stuck.
  - It is a different message from the one for a fault in the app.
- **NAV-7** **[done]** As a new visitor, I want the home page to say what the app does and where my data is kept, so that I can decide whether to use it.

---

## Card List Manager

- **LST-1** **[done]** As a user, I want to create a new named card list, so that I can start organizing cards.
  - It is open and ready for cards right away.
- **LST-2** **[done]** As a user, I want to add cards to a list from Scryfall search results, so that I can build my list.
  - Adding to a list does not change what I own.
- **LST-3** **[done]** As a user, I want to remove cards from a list, so that I can refine its composition.
  - One click takes one copy, another control takes the whole card.
- **LST-4** **[done]** As a user, I want to switch between multiple saved lists, so that I can manage different card sets.
  - Deleting the open list opens another one.
- **LST-5** **[done]** As a user, I want to import a card list from text, so that I can quickly load a list from the web.
  - Unknown cards are named, and the rest are imported.
  - If Scryfall cannot be reached, my list stays as it was.
- **LST-6** **[done]** As a user, I want to export a card list as text, so that I can share it with others.
  - If the browser refuses to copy, the app says so. **Not true yet:** it says nothing (#147).
- **LST-7** **[done]** As a user, I want to see a per-card owned/missing indicator, so that I know which cards I still need.
  - One copy is never counted for two rows.
- **LST-8** **[done]** As a user, I want an overall "✓ Owned / ✗ Missing N" banner, so that I can see list completion at a glance.
  - An empty list does not say that cards are missing.
- **LST-9** **[done]** As a user, I want to toggle "Card Matching" between Generic and Specific, so that I can choose whether any reprint counts or only the exact printing.
  - The choice is kept for each list.
- **LST-10** **[done]** As a user, I want to toggle "Language Matching" between Any and Strict, so that I can decide whether language matters when checking ownership.
  - A card without a language is not taken for every language.
- **LST-11** **[done]** As a user, I want to delete a card list with a confirmation step, so that I can remove lists I no longer need without accidentally losing data.
  - Cancel changes nothing.
  - Deleting a physical list leaves its cards in the collection.
- **LST-12** **[done]** As a user, I want to rename a card list by clicking its title and typing in place, so that I can correct or update the name without opening a separate dialog.
  - An empty name is not accepted.
  - The list stays the same list on my other devices.
- **LST-13** **[done]** As a user, I want an "Add all to collection" button on the card list view, so that I can bulk-add every card in the list to my collection in one action, incrementing existing quantities.
  - It adds to what I own and replaces nothing.
  - Either all cards are added or none.
- **LST-14** **[done]** As a user, I want each card in a deck to sit in the main deck, the sideboard or the commander slot, so that one card can be in two of them with separate counts. _(#121)_
  - One card can be in two of them with separate counts.
- **LST-15** **[done]** As a user, I want imports and exports to keep the sideboard, commander, foil and exact printing of each card, so that a deck survives the round trip. _(#121)_
  - Exporting a deck and importing it again gives the same deck.
- **LST-16** **[done]** As a user, I want to compare two card lists to see what they have in common and what differs, so that I can identify overlap.
  - Cards in both, and only in one, are three groups.
- **LST-17** **[done]** As a user, I want to pick cards while comparing two lists and make a new list from them, so that the comparison ends in something I can use.
  - The two lists I compared do not change.
- **LST-18** **[done]** As a user, I want to sort and filter the cards of a list, so that I can find one in a long deck.
  - A filter hides cards, it never removes them.
- **LST-19** **[done]** As a user, I want to move a card from the main deck to the sideboard and back, so that I can adjust a deck without retyping it.
  - Copies I own stay owned.
- **LST-20** **[done]** As a user with a long list, I want cards to appear as I scroll, so that the page opens quickly.

---

## Saved Versions

- **VER-1** **[done]** As a user, I want to save a version of all my decks and my collection at any time, with or without a name, so that I can change it freely and still go back.
  - It can have a name or none.
  - I can save even when nothing changed.
- **VER-2** **[done]** As a user, I want to see card by card what changed since the last version, so that I know what I would be saving or losing.
  - Foils and sections count as changes too.
- **VER-3** **[done]** As a user, I want to open an old version, see how it differs from today, and restore everything, one deck or the collection, or keep a deck as a separate one, so that an experiment never costs me the deck I had.
  - Decks I deleted since come back.
  - Physical lists take only copies that are free.
- **VER-4** **[done]** As a user, I want to be offered to save unsaved changes before I restore a version or an import replaces a deck, so that going back is never a loss itself.
  - I can go on without saving.
- **VER-5** **[done]** As a user, I want a quiet suggestion when my cards have changed a lot, or was left with unsaved changes, and a way to say "not now", so that I am reminded without being interrupted.
  - "Not now" is remembered after I close the app.
  - It never blocks what I am doing.
- **VER-6** **[done]** As a user, I want restoring a deck to leave my collection alone, and the other way round, so that the two histories never mix.
  - What I did not choose stays exactly as it is.
- **VER-7** **[built]** As a user with the desktop app, I want old versions kept on the computer, so that my phone stays light and I can still go far back.
  - They can still be found when only the files are left.

---

## Importing Lists from Elsewhere

- **IMP-1** **[done]** As a user, I want to import a card list by pasting text or uploading a file (plain text, `.dec`, CSV), so that I can bring in lists exported from any other tool.
  - The kind of file is recognised by itself.
  - A line that cannot be read is named, and the rest goes in.
- **IMP-2** **[done]** As a user, I want to import an Archidekt deck by pasting its URL, so that I don't have to export a file first.
  - A wrong address or a private deck says so.
- **IMP-3** **[done]** As a user, I want to be told which third-party site the app is about to contact before a URL import runs, so that I can decide whether to make that request. _(#49 — Absolute Privacy means every outbound host is disclosed; see `project-vision.md` §5.5.)_
  - Nothing is sent before I press the button.
- **IMP-4** **[done]** As a user pasting a Moxfield deck URL, I want a clear pointer to Moxfield's own file export, so that I can migrate without the app calling an unofficial API that is blocked anyway. _(#49 — replaced the URL fetch, which failed on CORS in practice.)_
  - The app never contacts Moxfield.
- **IMP-5** **[done]** As a user with a collection in another tool, I want to import it, so that I don't have to enter it by hand.
  - Two lines of the same card are added up.
  - For the cards in the file, the count in the file replaces mine.
- **IMP-6** **[done]** As a user importing without a connection, I want my deck left as it was, so that a failed import never empties it.
  - Nothing is half imported.
  - A card that got no answer is not called unknown.
- **IMP-7** **[done]** As a user, I want an import to name the cards it could not find, so that I can correct them.

---

## Card Prices

- **PRC-1** **[done]** As a user, I want to choose one Scryfall price (EUR, USD, their foil prices, or tix) in the footer and see it on every card, so that I have an idea of what a card costs. _(#95 — hidden by default. The choice stays on the device. A foil price is shown for every card, foil or not.)_
  - A card without a price shows none, not zero.
  - Prices are hidden until I choose one.
- **PRC-2** **[done]** As a user, I want prices fetched only when I press "Update prices", and only for cards whose price is a day old, so that opening a page never contacts Scryfall for them. _(#95)_
  - A price from today is not fetched again.
  - Cards that could not be priced are reported.
- **PRC-3** **[done]** As a user, I want prices kept out of my backup and my synced data, so that an old file never shows old prices as today's.

---

## Missing Cards

- **MIS-1** **[done]** As a user, I want a view listing every card my selected list is short of, with the number of copies missing, so that I know exactly what to acquire. _(#48 — "Show only missing" on the card-lists page.)_
  - Two rows of the same card ask for the sum.
  - When nothing is missing, the page says so.
- **MIS-2** **[done]** As a user, I want to copy or export the missing cards as text, so that I can take the shortfall to a shop, a proxy printer, or another tool.
  - The text can be imported again.
- **MIS-3** **[planned]** As a user, I want a buy link next to each missing card, so that I can acquire it in one click. _(#48 — a static affiliate deep-link; no price data, no third-party script, no request until clicked. See the carve-out under Out of Scope → Card Prices & Market.)_
  - Nothing is contacted until I click.
- **MIS-4** **[planned]** As a user, I want the affiliate relationship disclosed where those links appear, so that I know how the project is funded.
  - The text stands next to the links.

---

## File-Based Sync

- **LNK-1** **[done]** As a user, I want to link a file on my local filesystem via the OS file picker (`showSaveFilePicker`), so that the app has a designated location to persist my data automatically.
  - Closing the file window without choosing changes nothing.
  - The current data is written to the file at once.
- **LNK-2** **[done]** As a user, I want every change I make (adding a card, editing a quantity, updating a list) to be saved silently to the linked file, so that my data is always up to date without any manual action.
  - Many quick changes make one save, and none is lost.
  - A file that is busy is tried again.
- **LNK-3** **[done]** As a user, I want to be asked for write permission at most once per browser session (not on every change), so that I am not interrupted by repeated permission dialogs. _(Browsers only grant file access in response to a user gesture, so the prompt cannot be raised silently: on startup the app checks the stored handle, and if the grant has lapsed it shows a "Reconnect" action. Clicking it is the gesture — the pending write is retried afterwards.)_
  - After I allow it, the waiting change is saved.
- **LNK-4** **[done]** As a user, I want to see the linked file's name and the time of the last successful save displayed in the DB modal, so that I always know the current sync status. _(The File System Access API exposes only the filename to the page — the browser never reveals the file's path, by design.)_
  - The time changes only after a save that worked.
- **LNK-5** **[done]** As a user, I want a "Save Now" button in the DB modal, so that I can trigger a manual save whenever I want without waiting for the next automatic write.
  - If it fails, I see why.
- **LNK-6** **[done]** As a user, I want to unlink the current file, so that auto-save stops and I return to browser-only storage without deleting any of my data.
  - My data stays in the browser.
- **LNK-7** **[done]** As a user, I want to change the linked file (re-link to a different location), so that I can move my data file without losing the auto-save connection.
  - A file that is not from this app is refused. **Not true yet:** the wrong file is accepted, and the next save writes over it (#145).
- **LNK-8** **[done]** As a user, I want the app to detect when the linked file has been changed externally (e.g., synced from another device) and show a toast notification with "Reload" and "Ignore" options, so that I can pull in changes made elsewhere without risk of data loss.
  - I can take the change in or ignore it.
  - A change made while the app was closed is noticed too. **Not true yet:** it is missed, and the next save writes over it (#145).
- **LNK-9** **[done]** As a user, I want to see a clear error state in the DB modal when the linked file can no longer be found (e.g., it was moved or deleted), so that I understand what happened and can unlink or re-link.
  - I can link it again or unlink it.
- **LNK-10** **[done]** As a user, I want to see a clear error state when a write to the linked file fails mid-session (e.g., disk full, permissions revoked), so that I know my last change may not have been persisted and can act accordingly.
  - The reason is given, and a later save clears it.
- **LNK-11** **[done]** As a user on a browser without the File System Access API, I want the linking controls to be hidden rather than shown-and-broken, so that I am not offered a feature my browser cannot perform. _(#42 — the whole File DB tab is absent there, not just its buttons.)_
  - The tab is not there at all.
- **LNK-12** **[done]** As a user, I want to see a note in the DB modal explaining which browsers support file linking, so that I understand why the feature is absent rather than assuming it is missing by mistake. _(#42 — the note sits next to Download copy, where the alternative to auto-save actually is. The note named "Safari 15.2+" until #86, which was wrong: Safari has never implemented the File System Access API on any platform. It now names desktop Chrome/Edge 86+ and Chrome Android 132+.)_
  - The note stands next to "Download copy".
- **LNK-13** **[done]** As a user on any browser, I want to restore my database from a previously downloaded `.ydelta` file, so that I can recover from data loss whether or not my browser supports auto-save. _(#42 — this was a Firefox-only fallback, so Chromium and Edge had no restore path at all.)_
  - It works in every browser.
- **LNK-14** **[done]** As a user picking the wrong file to restore from, I want the app to refuse it and tell me why, so that an unrelated `.json` cannot wipe my collection and put nothing back. _(#52 — the file is validated before anything is cleared; an empty export is refused too, since erasing on purpose is what Create New Database is for.)_
  - The reason is given, and nothing changes.
  - An empty backup and a cut-off file are refused too.
- **LNK-15** **[done]** As a user about to restore, I want to see which app and version wrote the file, when, and how much it holds, so that I can confirm it is the backup I meant before I overwrite everything. _(#52)_
  - App, version, date and counts are shown before I confirm.

---

## Keeping My Data Alive

_Designed in `docs/durability-convergence-transport.md` §2. The premise: no storage setting on any platform survives a cleared browser, a lost phone or a new device, so the promise the app can keep is about how many copies exist._

- **SAFE-1** **[done]** As a user, I want to see how many copies of my collection exist and how old each one is, so that I know whether my data is actually safe rather than assuming it is. _(A copy nobody has refreshed in 40 days is reported as 40 days old, not as a copy.)_
  - A copy that is 40 days old is shown as 40 days old.
- **SAFE-2** **[done]** As a user with only one copy, I want a warning I cannot permanently silence, so that I do not discover the problem by losing everything.
  - The warning cannot be turned off for good.
  - It does not cover any other control.
- **SAFE-3** **[done]** As a user who has just imported a real amount of data for the first time, I want to be offered a second copy right away, so that safety is a step I took rather than a settings page I never opened. _(#90 — a suggestion that can be dismissed, shown from 50 different cards on.)_
  - It does not show when the cards came from another device.
- **SAFE-4** **[done]** As a user, I want the app never to tell me I am "Synced ✓", so that I am not given a confidence no serverless app can actually verify. _("Last heard from" is the honest form.)_
  - No text says that my data is safe.
- **SAFE-5** **[done]** As a user, I want the app to ask the browser to keep my data persistently and show me whether that was granted and how much space I am using, so that I can see the storage situation instead of guessing.
  - "Unknown" and "not granted" are two different answers.
  - A refusal changes nothing else in the app.
- **SAFE-6** **[done]** As a user who plays now and then, I want my data to be there after weeks without opening the app, so that a pause costs me nothing.
  - The installed app keeps it after more than 7 days without use.
  - The app never says that this is certain.
- **SAFE-7** **[done]** As a user who lost or replaced a device, I want to get everything back from another copy, so that one device is never all I have.
  - It works from a file and from a paired computer.
  - Decks, collection and saved versions all come back.

---

## Installing the App

- **INS-1** **[done]** As a user, I want to install LM Deck Tools to my home screen or desktop, so that my data stops living under the browser's storage-eviction rules. _(On iOS this is the whole ballgame: Safari deletes all site storage after 7 days without a visit.)_
  - The icon opens the app without the browser's bars.
- **INS-2** **[done]** As a visitor opening the site in an iOS browser tab, I want to be shown how to install it before I enter any data, so that I never type a collection into a container that the installed app cannot see. _(Storage on iOS is isolated per Home Screen icon and per browser; data entered in the tab is invisible from the icon, which is indistinguishable from data loss.)_
  - Chrome on an iPhone is sent to Safari first when that is needed.
- **INS-3** **[done]** As a curious visitor arriving from a link, I want to explore the whole app before installing anything, so that I can decide whether I want it — with a permanent banner telling me nothing I do here is being saved. _(Preview mode runs against an in-memory store; nothing is written to the browser's container at all, so there is no wrong place for data to be stranded in.)_
  - The banner is always there.
  - Nothing is written to the browser.
- **INS-4** **[done]** As a user following install instructions, I want to be told that adding a second icon for the same site creates a third, empty copy of the app, so that I do not do it by accident.
  - The warning stands in the instructions, before I install.
- **INS-5** **[done]** As a user who keeps the app open, I want a small notice when a newer version is out, so that I can refresh when it suits me instead of running an old version without knowing. _(#134 — the web app only, checked when it comes back to the screen. It never reloads by itself, and the desktop app has its own "Check for updates".)_
  - It never reloads by itself.
  - What I just changed is saved before it reloads.
- **INS-6** **[done]** As a user without a connection, I want the installed app to open with my decks, so that I can use it at a tournament or a shop.
  - Pages I never opened work too.
  - New searches say that there is no connection.

---

## Moving Data Between My Devices

- **MOV-1** **[done]** As a user, I want each of my devices to write to its own file rather than all of them sharing one, so that my cloud provider never resolves a collision by renaming my data behind my back. _(Read every sibling file, write only your own; the CRDT resolves the data conflict, one-writer-per-file removes the file conflict.)_
  - No device writes to another device's file.
- **MOV-2** **[done]** As a user, I want to select several of these files at once and import them together, so that gathering my devices' data does not depend on a filesystem API my browser may not have.
  - Each file is shown before it is taken in.
- **MOV-3** **[done]** As a user, I want to send my collection to another device through the normal share sheet — AirDrop, Messages, Mail, Save to Files — so that I can move data on a phone, where no silent autosave exists on any Apple platform.
  - Without a share sheet, the button is not shown.
  - Closing the share sheet is not an error.
- **MOV-4** **[done]** As an Android user, I want a shared file to open directly in the app, so that receiving data is one step rather than a save-then-import round trip.
  - A file from another app is refused.
  - A refresh does not import it twice.
- **MOV-5** **[done]** As a user importing any file, I want to be told plainly whether it will **merge** into my data or be **unioned** alongside it, so that I know which result I am getting — the same file can produce either depending on where it came from.
  - The preview says whether anything can be removed.
  - Nothing changes until I confirm.

---

## Cross-Device Sync

- **SYN-1** **[done]** As a user, I want to scan one code shown by the desktop app, so that my phone and my computer sync my collection and decks directly over my network, now and every later time both are open.
  - Later connections need no code.
  - A code works once, and an old one says so.
- **SYN-2** **[done]** As a user, I want no STUN or TURN server configured, so that "no data passes through anyone else's infrastructure" is a property of the build and not a promise. _(Consequence: this works on a shared local network. Anywhere else it fails and says so.)_
  - On another network it fails and says so.
- **SYN-3** **[done]** As a user whose device has no usable camera, I want to paste the code or use a photo of it, so that connecting still works.
  - A photo without a code says so.
- **SYN-4** **[done]** As a user connecting two devices that both hold decks, I want both sets kept, with a safety copy made first, so that connecting never costs me a deck.
  - A safety copy is made first.
  - Two decks with the same name both stay.
- **SYN-5** **[done]** As a user, I want edits from both devices combined by themselves when they do not clash, so that I can edit offline on either one.
  - A deletion on one device reaches the other.
- **SYN-6** **[done]** As a user who changed the same card, deck name or deck on two devices, I want to be asked which one counts, with the old value and both new ones, so that nothing I typed disappears without notice. _(The rest of the sync goes on meanwhile, and one answer counts everywhere.)_
  - I see the old value and both new ones.
  - One answer counts on every device.
- **SYN-7** **[done]** As a user, I want to be told when a device needs an update before it can sync, so that I know why it stopped.
  - Both devices keep their data.
- **SYN-8** **[done]** As a user, I want every app to list the devices that hold my decks and collection, with when each was last seen and whether newer changes are missing there, so that I know where my data really is. _(A phone also learns from the computer about a device it never met.)_
  - It says when each was last seen, not that it is safe.
- **SYN-9** **[done]** As a user, I want to remove a device from that list on any of my devices, so that one I lost or sold can no longer connect.
  - The removed device can no longer connect.
  - It keeps the data it already has.
- **SYN-10** **[done]** As a user whose connection breaks during a sync, I want it to go on later from where it was, so that nothing is lost or doubled.
  - It connects again by itself when both are open.

---

## Desktop App

- **DSK-1** **[built]** As a user, I want a desktop version that keeps my data in ordinary files in my own filesystem, so that the backup system I already run — Time Machine, File History, Backblaze, a NAS — covers my collection without my doing anything. _(IndexedDB is covered by none of them in restorable form. This is the strongest durability argument the project has and it requires no server.)_
  - The app opens again from the files alone.
- **DSK-2** **[built]** As a desktop user, I want my data written continuously and silently to those files, so that I am not managing saves.
  - The last edit is saved when I quit.
  - A file changed by somebody else is read before it is written.
- **DSK-3** **[built]** As a desktop user, I want each deck in its own readable file with one card per line, so that I can open, copy or edit it with any program and see the change in the app.
  - A changed count, a new line and a removed line all come in.
  - An edit in the app at the same time is kept too.
- **DSK-4** **[built]** As a desktop user, I want to be told when a file cannot be read, and why, with my deck kept, so that a typing mistake never costs me a deck.
  - The message says which file and which line.
  - The file is not touched, and the app keeps the deck.
- **DSK-5** **[built]** As a desktop user, I want to choose the folder my decks are kept in, so that it can sit where my backups or my other files are.
  - The old folder is left as it was.
  - A folder that already holds decks is opened, not replaced.
- **DSK-6** **[built]** As a user, I want the desktop app to be the peer my phone syncs with whenever it is open, so that there is something to sync with that is actually there.
  - It says goodbye when I close it.
- **DSK-7** **[planned]** As a user, I want to download the desktop app directly from the project's own site, so that no app store sits between me and it. _(#125 — the page is there, and offers the download once there is a release. There is no iOS app and will not be one — see `project-vision.md` §5.4.)_
  - Before a release, the page says so.
- **DSK-8** **[built]** As a desktop user, I want to be told what my system will show the first time I open the app, so that a warning does not look like something went wrong.
  - The steps are given for Mac and for Windows.
- **DSK-9** **[built]** As a desktop user, I want to check for updates with a button, and see the version, the size and the reasons for the changes before anything is downloaded, so that nothing happens on my connection without my say.
  - Nothing is downloaded before I agree.
  - Without a connection, it says so.
- **DSK-10** **[built]** As a desktop user, I want a copy of my data put aside before an update, and an update without the right signature refused, so that updating cannot cost me my decks.
  - With a wrong signature, the version I have goes on working.
- **DSK-11** **[built]** As a desktop user whose folder is gone, for example on a disk that is not connected, I want the app to say so and write nothing, so that it does not start an empty collection in its place.
  - It does not make a new folder on its own.
  - It goes on when the folder is back.
- **DSK-12** **[built]** As a desktop user with a new computer, I want to copy the folder and go on, so that moving needs no export.

---

## Several Tabs

_Added to the list in December 2026. The behaviour was built with #47, without a story of its own._

- **TAB-1** **[done]** As a user with the app open in two tabs, I want a change in one to show in the other, so that I never work on old numbers.
  - A removed card goes away in both.
  - The later edit counts.
- **TAB-2** **[done]** As a user with two tabs and a linked file, I want only one tab to write it, so that they don't undo each other's saves.
  - When I close that tab, the other takes over.
- **TAB-3** **[done]** As a user with an old tab still open after an update, I want that tab to stop and say so, so that it cannot write old data over new.

---

## Easy to Use

_Added to the list in December 2026. The behaviour was built with #86 and later fixes, without a story of its own._

- **USE-1** **[done]** As a phone user, I want every button to be on the screen and big enough to tap, so that I can do everything I do on a computer.
  - No page scrolls sideways.
  - Nothing is shown only when a mouse is over it.
- **USE-2** **[done]** As a keyboard user, I want every window to take the focus, close with Escape and give the focus back, so that I don't need a mouse.
  - A window that is busy cannot be closed by accident.
- **USE-3** **[done]** As a user who cannot see the screen, I want buttons and windows to have names, so that a screen reader can tell me what they do.
- **USE-4** **[done]** As a user, I want the app to work in the browser I already have, so that I don't have to install another one.
  - What a browser cannot do is explained, not broken.

---

## Ideas

_Written down so they are not forgotten. None is agreed, none has an issue, and they have no row in the test matrix._

- **IDEA-1** **[idea]** As a user, I want to undo my last change, so that a wrong click costs nothing. _(Today the way back is a saved version.)_
- **IDEA-2** **[idea]** As a user, I want to duplicate a deck, so that I can try a variant without touching the first one.
- **IDEA-3** **[idea]** As a user, I want to open a card and see every deck it is in, physical or not, so that I know what a change would affect.
- **IDEA-4** **[idea]** As a user, I want to download all my decks as text files at once, so that I can move to another tool in one step.
- **IDEA-5** **[idea]** As a user, I want to select several cards and move, remove or add them together, so that I can sort a pile in one go.
- **IDEA-6** **[idea]** As a user, I want to write a note on a deck, so that I remember what it is for and what to try next.
- **IDEA-7** **[idea]** As a user, I want to sort my lists by name or last change, so that I find a deck among many.
- **IDEA-8** **[idea]** As a user, I want to add a card by pointing the phone's camera at it, so that entering a collection is quick. _(Needs a design first: recognising a card must not send the photo anywhere.)_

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
