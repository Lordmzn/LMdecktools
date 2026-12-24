# Pairing test: iPhone with desktop (#11)

Throwaway. It answers two questions on real devices before the desktop app (#92) is
built on the answers:

1. Can Safari, and a Home Screen web app, on a real iPhone connect to a program on a
   desktop over the same Wi-Fi, with no server in between?
2. Does one QR scan last after both sides restart?

| Half    | Where                          | What it is                                                                                                            |
| ------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Phone   | `static/pairing-test/`         | One page, served at `/decktools/pairing-test/`. Loads no app code and opens only its own database, `lm-pairing-test`. |
| Desktop | `spikes/pairing-test/desktop/` | A small Go program that shows the QR code and records the results.                                                    |

The phone page has to be on the real site: the scanner and the key storage need
HTTPS, and Safari's behaviour on that address is what the app will meet. The site
turns the camera off for every page, so the page's folder has its own `.htaccess`
that turns it back on there.

## How one scan can last

A web page cannot listen for connections, but a desktop program can. The desktop
keeps a fixed UDP port, certificate and ICE password, and the QR code carries them
with its addresses. The phone writes the desktop's WebRTC answer itself, so nothing
has to travel back, and does the same on every later visit.

- **The phone checks the desktop** by the certificate fingerprint from the QR code.
- **The desktop checks the phone** by a signature. The phone's key is
  non-extractable, lives in IndexedDB, and is remembered at the first scan.
- **The QR code admits one phone.** Its token is replaced as soon as it is used.

Unlike libp2p's version of this technique, the phone's own offer is never edited.
The desktop runs ICE-lite: it only answers checks, so it never needs the phone's
password.

## Running the desktop half

    cd spikes/pairing-test/desktop
    go run .

It opens a results page on `localhost:47901`. The identity and the results are in
`~/Library/Application Support/lmdecktools-pairing-test/state.json` on a Mac;
deleting that folder starts over. That file holds the desktop's private key.

## What gets checked

Each is ticked by itself, separately for the browser tab and the Home Screen:

- paired by a scan
- 428 KB, the measured size of a 2,000-card collection, sent both ways undamaged
- recognised after the phone page was reopened
- recognised after the desktop restarted
- connected by the computer's `.local` name alone, which would survive a changed
  address
- a phone that was never paired is refused

## Results

| Devices                         | Result                                                                 |
| ------------------------------- | ---------------------------------------------------------------------- |
| Chromium and Linux, one machine | All pass except the `.local` name, which that machine does not publish |
| iPhone and Mac                  | Not run yet                                                            |

## Removing it

Delete `static/pairing-test/`, `spikes/pairing-test/` and the `pairing-test\/` part
of the filter in `svelte.config.js`.
