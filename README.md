# Flight Strike & 3X Business Engine

A Chrome extension (Manifest V3) that looks for cheaper business class fares by adding a third "strike" leg to a multi-city itinerary and comparing the final price with the normal round trip. Everything runs inside your browser. No paid APIs, no keys, no servers.

Arabic (Egyptian) documentation: [`extension/README.md`](extension/README.md) and [`docs/guide-ar.pdf`](docs/guide-ar.pdf).

## Install (load unpacked)

Chrome does not allow one-click installs from a website or GitHub, so you load the extension from source:

1. Download [`downloads/flight-strike-engine-v2.0.0.zip`](downloads/flight-strike-engine-v2.0.0.zip) and unzip it. You get a folder named `flight-strike-engine`. (Or clone this repo and use the `extension/` folder.)
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the `flight-strike-engine` folder.
5. Click the extension icon to open the dashboard in a full tab.

## Versions

Releases are listed on the project page and in [`releases.json`](releases.json). Old zips stay in `downloads/`.

To publish a new version:
1. Put the zip in `downloads/` as `flight-strike-engine-vX.Y.Z.zip`.
2. Add an entry at the top of `releases.json` (version, date, file, size, notes in `en` and `ar`) and set `latest`.
3. Update `extension/` and the version in `extension/manifest.json`. Commit and push. The page updates by itself.

## How it works

1. **Fetching Baseline.** Reads the normal round-trip business fare from Kayak, Momondo and Google Flights. Records the lowest overall price and the lowest per airline.
2. **Testing 3X Sectors.** Tries each route in the route database as a third leg, two days after the return (three if none exist).
3. **Verified Deals.** Deals that pass the quality checks appear as cards with the saving, the alliance and a button that opens the same itinerary on the provider so you can book it yourself.

## Project layout

```
index.html        Landing page (GitHub Pages)
assets/           Page styles, script, favicon
extension/        The extension source (13 files)
downloads/        Ready-to-download source archive
docs/             Arabic guide (PDF)
```

## Limitations

- Booking sites change often. Page reading can break until the selectors are updated.
- Google Flights links are less reliable than Kayak and Momondo.
- Expect captchas and temporary blocks. The engine pauses and asks you to solve them. Searches are slow on purpose (3 to 6 seconds apart).
- Fuel-dump / throwaway ticketing usually breaks airline fare rules. Airlines can cancel the ticket or penalise loyalty accounts. Use this tool to explore and compare. Book at your own risk.
- No discount is guaranteed. The starter routes were successful before, not promised today.

## Privacy

All data stays in `chrome.storage.local`. Nothing is sent to any server of mine or anyone else's.

## Disclaimer

Not affiliated with Google, Kayak, Momondo, Skyscanner or any airline. Provided as is, under the MIT license.
