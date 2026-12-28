# LM Deck Tools

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

A Magic: The Gathering deck builder and collection manager. Build decks, track your card collection, and see at a glance which cards you still need. For the browser, the phone and the desktop, in English and Italian.

## Objective

LM Deck Tools gives MTG players a single place to manage their decks and physical card collection. Instead of juggling spreadsheets and separate apps, you can build decks, log what you own, and instantly see which cards are missing, with no account required.

It runs as a website at [www.lordmzn.it/decktools](https://www.lordmzn.it/decktools/), which can be installed on a phone or a computer. There is also a desktop app for Mac and Windows, which is built but [not released yet](#desktop-app).

## Project Vision

LM Deck Tools is built around three non-negotiable principles that deliberately set it apart from mainstream MTG platforms:

1. **Zero Backend, Zero Cost** — There is no server that holds your data. The app runs on your own device and uses the Scryfall API for card data. No hosting costs beyond a static site, no backend maintenance, sustainable indefinitely. A phone and the desktop app sync directly with each other.
2. **Absolute Privacy** — No accounts, no tracking, no data collection. Your collection and lists stay on your own devices unless you explicitly export or share them. Scryfall is asked about cards by name or ID. Every outside host is listed in [`docs/project-vision.md`](docs/project-vision.md) §5.5.
3. **User-Controlled Data** — Your data is a CRDT document you own: write it to a file, copy it, move it between computers, hand it to another device. No lock-in, no dependence on any external service. **Durability is a copy count** — the app tells you how many copies of your collection exist and how old each one is, and it will never show you a "Synced ✓" it cannot actually verify.

Features that conflict with these principles (cloud sync, social feeds, price history and marketplace data, format legality, push notifications) are explicitly out of scope. See [`docs/project-vision.md`](docs/project-vision.md) and the Out of Scope section in [`docs/user-stories.md`](docs/user-stories.md) for details.

## Key Features

### Card Search

- Search the full MTG card database via Scryfall, with filters or with Scryfall's own query syntax
- See the query the filters make, and pick up recent searches again
- Search results show ownership badges so you know what you already have

### Collection Tracking

- Log owned cards with quantities; increment, decrement, or set exact counts
- Foil and non-foil copies are counted separately
- See which deck or box each copy is in, and which are unsorted
- Filter and sort by name, set, or quantity
- Export your collection as CSV or text with selectable fields, or copy it to the clipboard

### Card Lists

- Create, rename, and manage multiple named card lists, with commander, main deck and sideboard
- Import pasted text, files (text, `.dec`, CSV) and Archidekt links; export as text (`4 Lightning Bolt`)
- Per-card owned/missing indicators, and a view of only the missing cards that can be copied as text
- Mark a list as physical when it is a real deck or box, so no copy is counted in two places
- Toggle card matching (generic vs. exact printing) and language matching (any vs. strict)
- Compare two card lists side-by-side, and make a new list from the result
- "Add all to collection" to bulk-add every card in a list

### Saved Versions

- Save a version of the collection and every deck at any time, and see card by card what changed since
- Go back to all of it, one deck, or only the collection

### Card Prices

- Show one of Scryfall's prices on each card. Hidden by default, and updated only when you press the button

### Data Management

- Stored locally, in IndexedDB on the web and in ordinary files in the desktop app
- Card images cached via the browser Cache API — instant repeat loads, no Scryfall round-trip
- A counter in the header says how many copies of your data exist, and warns at one
- Link a file on your local filesystem (desktop Chrome/Edge 86+, Chrome Android 132+): every change writes silently to your chosen location — place it in a cloud-synced folder for "Bring Your Own Cloud" multi-device access, with no backend. **Safari has never supported this API**, on macOS or iOS, and neither has Firefox; those browsers get download-and-restore instead
- Save a full copy as a file, share it through the system's share sheet, and restore it or add it to what is already there
- On an iPhone or iPad the browser tab is a preview that saves nothing; installing it to the Home Screen gives the real app

### Sync

- A phone, or any other browser, syncs with the desktop app over your own network after one scan of a code, with no server. It takes the desktop app, so it arrives with [its first release](#desktop-app)
- Asks which edit counts when two devices changed the same card
- Lists the devices that hold your decks, and when each was last seen

### Desktop App

- A window for Mac and Windows that keeps each deck as a readable file in an ordinary folder
- Edits made to those files with another program show up in the app
- Looks for updates only when you press the button

It is built but not released yet. The design, and what has been tried on real devices, is in [`docs/desktop-app.md`](docs/desktop-app.md).

## Tech Stack

| Layer       | Technology                                     |
| ----------- | ---------------------------------------------- |
| Framework   | SvelteKit 2 / Svelte 5                         |
| Styling     | Tailwind CSS 4                                 |
| Language    | TypeScript 5                                   |
| Storage     | IndexedDB (web), readable files (desktop)      |
| Data model  | Yjs CRDT document                              |
| Sync        | WebRTC over the local network, no STUN or TURN |
| Desktop app | Tauri 2 / Rust                                 |
| Card Data   | Scryfall API                                   |
| Image Cache | Browser Cache API                              |
| i18n        | Paraglide (EN, IT)                             |
| Testing     | Vitest, Playwright                             |
| Build       | Vite 6, pnpm                                   |
| CI          | GitHub Actions                                 |

## Getting Started

Requires **Node 22** and **pnpm 11**, both pinned in `.tool-versions`.

```bash
# With asdf: install the pinned toolchain
asdf install

# Or with nvm (Node only, from .nvmrc) + corepack
nvm use && corepack enable

# Install dependencies
pnpm install

# Start dev server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview

# Run tests
pnpm test             # Unit/component tests
pnpm test:e2e         # E2E tests (Playwright)

# Desktop app (needs Rust; Linux also needs WebKitGTK)
pnpm run desktop       # Run it in development
pnpm run desktop:build # Build installers for this system
pnpm run desktop:test  # Rust tests
```

## Project Structure

```
src/
  lib/
    ydoc.ts           # The document that holds lists and collection (Yjs)
    store.svelte.ts   # Central state management
    db.ts             # IndexedDB, for what stays on this device
    components/       # Reusable UI components
    desktop/          # Readable files and the folder of the desktop app
    sync/             # Pairing, sync and clashes between devices
    paraglide/        # Compiled translations (generated)
    __tests__/        # Unit tests
  routes/
    +page.svelte      # Home / landing page
    collection/       # Collection management page
    card-lists/       # Card list manager and comparison
    desktop/          # Download page of the desktop app
    diagnostics/      # Local error journal
    share-target/     # Receives files shared on Android
  service-worker.ts   # Installability and offline use
  app.css             # Global styles
src-tauri/            # Desktop app (Rust) and its changelog
scripts/              # Desktop release script
static/               # Icons, .htaccess, robots.txt
tests/e2e/            # Playwright E2E tests
messages/             # English and Italian translations
docs/                 # Vision, user stories, test matrix, wireframes, designs, deployment
```

## Routes

| Path                  | Description                                               |
| --------------------- | --------------------------------------------------------- |
| `/`                   | Home / landing page                                       |
| `/collection`         | Collection management                                     |
| `/card-lists`         | Card list manager                                         |
| `/card-lists/compare` | Side-by-side card list comparison                         |
| `/desktop`            | Download page of the desktop app (linked from the footer) |
| `/diagnostics`        | Local error journal (linked from the footer)              |
| `/share-target`       | Receives a file from Android's share sheet                |

Each route is prerendered to real HTML in both English (`/`) and Italian (`/it-it/`).

## Deployment

The build is a folder of static files — any file server will do. It is deployed
to `https://www.lordmzn.it/decktools/`, EU-hosted, with no CDN or third-party
edge in the serving path.

Note that this means the app is served from a **base path**, which `pnpm run dev`
and `pnpm run preview` reproduce — the local app lives at `/decktools/` too, and
internal links must be written `href="{base}/..."`. See
[`docs/deployment.md`](docs/deployment.md).

## Built With

Developed with substantial assistance from [Claude Code](https://claude.ai/claude-code) by Anthropic — used for architecture design, feature implementation, code review, and documentation.

## Project Board

Active development is tracked on the [GitHub Project board](https://github.com/users/Lordmzn/projects/2).

## Support

LM Deck Tools is free and open-source. If you find it useful, consider supporting development:

- [GitHub Sponsors](https://github.com/sponsors/Lordmzn) — zero fees, directly supports the developer
- [Ko-fi](https://ko-fi.com/lordmzn) — one-time or recurring support

## License

This project is licensed under the [GNU Affero General Public License v3.0](LICENSE).
