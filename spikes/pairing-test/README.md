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
keeps a fixed UDP port, certificate, ICE password and local name, and the QR code
carries them with its addresses. The phone writes the desktop's WebRTC answer itself, so nothing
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
- connected by a `.local` name alone, which would survive a changed address
- a phone that was never paired is refused

## Results

24 December 2026, an iPhone and a Mac on one home Wi-Fi, no server in between:

| Check                                    | Safari tab             | Chrome tab             | Home Screen |
| ---------------------------------------- | ---------------------- | ---------------------- | ----------- |
| Paired with one scan                     | pass                   | pass                   | pass        |
| 428 KB each way undamaged                | pass, 0.4 s            | pass, 0.4 s            | pass, 0.4 s |
| Recognised after the page was reopened   | pass                   | pass                   | pass        |
| Recognised after the desktop restarted   | pass                   | pass                   | pass        |
| A phone that was never paired is refused | pass                   | pass                   | pass        |
| Connected by the `.local` name alone     | not tried with the fix | not tried with the fix | pass, 2.2 s |

So one scan is enough, and issue #11's scan per session isn't needed when one side is a
desktop program.

**The name has to be a random UUID.** The Mac's own name (`something.local`) failed in both
browsers. WebKit looks up a `.local` name for WebRTC only if it is a version 4 UUID
(`canStart` in `LibWebRTCResolver.cpp`), so the desktop makes one, keeps it, and answers for
it over mDNS (`desktop/mdns.go`).

Not tried: the Mac's address actually changing, a Windows desktop, Android, any other
network, or a pairing left alone for days.

## Removing it

Delete `static/pairing-test/`, `spikes/pairing-test/` and the `pairing-test\/` part
of the filter in `svelte.config.js`.
