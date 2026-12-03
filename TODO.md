# TODO

## Features

- **Turn a rule off without deleting it.** Give each rule its own on/off switch, so a rule can be paused and brought back later.
- **Presets.** Save sets of rules under a name (for example "My aircraft", "Checkride day") and switch between them from the popup.
- **Quick toggle.** A keyboard shortcut to turn all filtering on and off, so the full schedule is one key away.
- **Count of hidden rows.** Show how many rows are hidden on the page (in the popup, or as a badge on the toolbar icon), so it is clear when rules are hiding something.
- **Test a rule as you type.** List the rows on the page that a rule matches while editing it in the popup, and warn when a hide rule is overridden by a show-only rule.
- **Highlight by aircraft type.** Offer the aircraft types on the page (`Cessna Skyhawk 172M`) as quick highlight choices with a colour each, not only typed rules.
- **Filter bookings, not only rows.** Hide or highlight events on the timeline (for example by student or booking type), as well as whole rows.

## Housekeeping

- Replace the 1.5 s watchdog in `src/page.js` with events from the scheduler (store `load`/`change`, or a `MutationObserver`), and keep the timer only as a fallback.
- Pull the matching logic out of `src/page.js` into a module of pure functions, and add `node --test` unit tests for it (show-only, hide, highlight and regex cases).
- Add a `version`, a `test` script and a lint setup (ESLint) to `package.json`.
- A GitHub Actions workflow that runs the lint and tests on every push.
- Detect when Flight Schedule Pro changes its Bryntum version or data fields (`resourceTypeId`, `aircraftMake`, `aircraftModel`), and say so in the popup instead of failing silently.
- Toolbar icons: `manifest.json` has none, so Chrome shows a letter.
