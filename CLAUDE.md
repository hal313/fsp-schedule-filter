# CLAUDE.md

Notes for Claude Code when working in this repository. The README covers the features and development in full; this is the short version.

## What this is

FSP Schedule Filter: a Manifest V3 Chrome extension that shows only, hides and highlights aircraft, instructor and resource rows on the Flight Schedule Pro schedule (app.flightschedulepro.com), which is a Bryntum Scheduler. One of four extensions kept alike: google-calendar-enhancements, pintab-chrome-extension, chrome-scheduled-poller (Scheduled Executor) and fsp-schedule-filter (this one). When changing the layout, scripts or conventions here, make the same change in the others.

## Commands

```sh
npm install
npm run lint        # ESLint (eslint.config.mjs)
npm test            # node --test test/*.test.js
npm run build:css   # rebuild src/options/options.css after changing Tailwind classes
npm run package     # lint, build the CSS, write package/fsp-schedule-filter-<version>.zip
npm run deploy      # package, then upload to the Chrome Web Store (needs .env; see the README)
```

Run `npm run lint` and `npm test` before every commit.

## Layout

- `src/`: the extension itself (what Chrome loads unpacked and what gets zipped). `src/manifest.json`, `src/scripts/` (content scripts), `src/popup/` (the rule editor), `src/options/` (options page), `src/images/` (icons).
- `ext/scripts/`: `package.js` (builds the ZIP) and `deploy.js` (Chrome Web Store API). Identical in all four extensions.
- `test/`: Node's built-in test runner, CommonJS, no dependencies.
- `store-assets/copy/description.txt`: the store listing's description. `store-assets/images/`: screenshots (1280×800) and the promotional tile (440×280).

## Conventions

- `src/scripts/page.js` runs in the page's MAIN world, so it can reach `bryntum.query('scheduler')`; it has no `chrome.*` access. `src/scripts/content.js` runs in the isolated world and bridges storage and the popup to it with `postMessage`. Keep that split.
- Everything in `src/` is a classic script, each on its own (no shared globals between files).
- The popup and the options page share one stylesheet, `src/options/options.css`, built from `src/options/tailwind.css` and committed, so `src/` loads without a build step. Rebuild it after changing classes in either page.
- The options page shows the version (`chrome.runtime.getManifest().version`) and has **Export…** / **Import…** (format `fsp-schedule-filter`). A new setting goes in `SETTINGS_DEFAULTS` in `src/options/options.js` and must be read by `parseImport()`, so it survives an export and import.
- Never use real names from a schedule in tests, docs or screenshots.
- Keep the manifest's `key`: it gives the unpacked extension a fixed ID, which settings sync relies on. `package.js` strips it from the ZIP.

## Git (gitflow)

- `main` holds releases; `develop` holds ongoing work. Work on `feature/*` or `bugfix/*` branches off `develop` and merge back with `--no-ff`.
- Each change bumps the version in `src/manifest.json`, `package.json` and `package-lock.json` together (`npm test` checks they match), and adds an entry under `## [Unreleased]` in `CHANGELOG.md`. Put the new version in the commit subject, e.g. `Fix the thing (1.3.1)`.
- Merge `develop` into `main` only when asked for a release (see "Releasing" in the README). A version bump is not a release.
- Don't push unless asked.
