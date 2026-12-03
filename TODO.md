# TODO

## Features

- **Turn a rule off without deleting it.** Give each rule its own on/off switch, so a rule can be paused and brought back later.
- **Presets.** Save sets of rules under a name (for example "My aircraft", "Checkride day") and switch between them from the popup.
- **Quick toggle.** A keyboard shortcut to turn all filtering on and off, so the full schedule is one key away.
- **Count of hidden rows.** Show how many rows are hidden on the page (in the popup, or as a badge on the toolbar icon), so it is clear when rules are hiding something.
- **Test a rule as you type.** List the rows on the page that a rule matches while editing it in the popup, and warn when a hide rule is overridden by a show-only rule.
- **Highlight by aircraft type.** Offer the aircraft types on the page (`Cessna Skyhawk 172M`) as quick highlight choices with a colour each, not only typed rules.
- **Filter bookings, not only rows.** Hide or highlight events on the timeline (for example by student or booking type), as well as whole rows.

## Publish to the Chrome Web Store

- [ ] **Create the Chrome Web Store extension**: upload the first version by hand in the Developer Dashboard (`npm run package`, then upload the ZIP from `package/`); the API behind `npm run deploy` can't create an item. Fill in the Store listing from `store-assets/copy/description.txt` and `store-assets/images/`, and the Privacy tab (it only needs `storage`, and runs only on app.flightschedulepro.com). Decide whether to list it publicly or unlisted, since it's for one site's users. The store gives the item its own ID: replace the manifest's `key` with the item's public key (Developer Dashboard > Package > View public key), and tell users to export their settings before switching and import them after (synced settings follow the extension ID).
- [ ] **Deploy to the Chrome Web Store**: follow "One-time setup" under "Deploying to the Chrome Web Store" in the README, try `npm run deploy -- --dry-run`, then `npm run deploy` (uploads a draft) or `npm run deploy -- --publish`.
- [ ] Screenshots of the filter working on a real schedule, taken with demo data so no real names show. `store-assets/images/` only has the popup and the options page.

## Housekeeping

- Replace the 1.5 s watchdog in `src/scripts/page.js` with events from the scheduler (store `load`/`change`, or a `MutationObserver`), and keep the timer only as a fallback.
- Pull the matching logic out of `src/scripts/page.js`, and the export/import checks out of `src/options/options.js`, into scripts of pure functions, and add unit tests for them (show-only, hide, highlight and regex cases; importing old and invalid files).
- A GitHub Actions workflow that runs `npm run lint` and `npm test` on every push.
- Detect when Flight Schedule Pro changes its Bryntum version or data fields (`resourceTypeId`, `aircraftMake`, `aircraftModel`), and say so in the popup instead of failing silently.
