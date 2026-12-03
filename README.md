# FSP Schedule Filter

A Chrome extension that hides and highlights rows on the
[Flight Schedule Pro](https://app.flightschedulepro.com/App/Schedule) schedule.

- **Show only** aircraft, instructor or resource rows whose name contains some text (e.g. `N816`,
  `Kruger`). Each type is independent: show-only rules for aircraft leave all instructors and
  resources visible, and a type with no show-only rules shows everything. An "Any" rule restricts
  every type. A row that matches a show-only rule is always shown, even if a hide rule matches it.
- **Hide** aircraft, instructor or resource rows whose name contains some text (e.g. `N816`,
  `Ground Only`, `iPad`).
- **Highlight** aircraft, instructor or resource rows with a color of your choice (e.g. `Kruger`
  in green).

Aircraft rules match against the row name and aircraft type together, e.g.
`N904RA Cessna Skyhawk 172M`, so `N904` or `172M` both work. With regular expressions on, one
pattern can look at both parts: `^(?!.*redbird).*172` shows every 172 except a Redbird, and
`^N904RA\b` matches one tail exactly.

Rules are case-insensitive "contains" matches (or regular expressions, see [Options](#options))
and sync across your Chrome profile.

### Syncing

Rules and options are stored in `chrome.storage.sync`, so they follow you to any computer signed
in to the same Chrome profile (with **Extensions** turned on under Chrome's sync settings).
Changes show up live in open schedule tabs, the popup and the options page.

Chrome syncs an extension's settings by its ID. The `key` in `src/manifest.json` pins the ID to
`kijgakbmppbaflajdbioiaoffodaokpd`, so every computer shares the same settings no matter which
folder the extension is loaded from. Check the ID on `chrome://extensions` if settings don't
show up. The matching private key isn't needed (the extension isn't published) and isn't kept. Sync limits each list
of rules to about 8 KB; the popup says so if a save is refused.

## Options

Open the options page from the ⚙ button in the popup (or **Extension options** in
`chrome://extensions`).

- **Use regular expressions in filters** (off by default): rule text is treated as a
  case-insensitive JavaScript regular expression, e.g. `^N8\d\d` or `Kruger|Smith`. A rule with
  an invalid expression matches nothing and is outlined in red in the popup.
- **Export / Import** saves all rules and options to a JSON file, or loads them from one
  (replacing the current settings after a confirmation).

The options page also shows the extension's version.

## Install (unpacked)

1. Go to `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `src` folder.
3. Reload the Flight Schedule Pro schedule page.
4. Click the extension icon to add rules. Name fields autocomplete from the rows on the page.

Before version 1.3, the extension was the repository's own folder. If you loaded that, remove the
extension and load `src` instead. The ID stays the same, so your rules are kept.

## How it works

The schedule grid is a [Bryntum Scheduler](https://bryntum.com/products/scheduler/) (v6.3).

- `src/scripts/page.js` runs in the page's main world so it can reach the scheduler instance
  (`bryntum.query('scheduler')`).
  - **Show only** and **Hide** share one filter (`fsp-ext-hide`) to the scheduler's `resourceStore`, so rows collapse
    cleanly instead of leaving gaps, and work with the grid's row virtualization.
  - **Highlight** writes a stylesheet keyed on each row's `data-id`, which colors both the name
    column and the timeline row.
  - Row type comes from `resourceTypeId`: `1` = aircraft, `2` = instructor, anything else =
    resource (iPads, ADS-B receivers…).
  - Aircraft type is `aircraftMake` + `aircraftModel` (e.g. `Cessna Skyhawk` + `172M`).
  - A watchdog re-applies rules every 1.5 s in case the app rebuilds the scheduler or reloads
    its data (changing dates or views).
- `src/scripts/content.js` is the bridge: it reads rules from `chrome.storage.sync`, posts them to the
  page script and answers the popup.
- `src/popup/` is the rule editor.
- `src/options/` is the options page.

## Project structure

```
.
├── src/                  The extension itself: this folder is what Chrome loads and what gets zipped
│   ├── manifest.json
│   ├── images/           Icons
│   ├── scripts/
│   │   ├── page.js       MAIN world: talks to Bryntum, applies the rules
│   │   └── content.js    Isolated world: storage and messaging bridge
│   ├── popup/            The rule editor (the toolbar pop-up)
│   └── options/          The options page
│       ├── options.html
│       ├── options.js
│       ├── tailwind.css  Tailwind source for the popup and the options page
│       └── options.css   Built from tailwind.css, used by both (committed, so src/ works without a build)
├── ext/scripts/
│   ├── package.js        Builds the store ZIP (no zip command needed)
│   └── deploy.js         Uploads the ZIP to the Chrome Web Store
├── test/                 Unit tests (Node's built-in test runner)
├── store-assets/         The store listing
│   ├── copy/             description.txt: the listing's description
│   └── images/           Screenshots and promotional images
├── package/              Built ZIPs (ignored by git)
├── eslint.config.mjs     ESLint settings
├── CLAUDE.md             Notes for Claude Code
├── CHANGELOG.md
├── README.md
└── TODO.md
```

## Development

You need Node.js 20 or later.

```sh
npm install
```

### Styles

The popup and options page use [Tailwind CSS](https://tailwindcss.com/) via the CLI (extensions
can't load it from a CDN). The built `src/options/options.css` is committed, so the extension works
without a build step. After changing classes in `src/popup/` or `src/options/`, or the source in
`src/options/tailwind.css` (including the `.switch` checkbox style), rebuild it:

```sh
npm run build:css   # or: npm run watch:css
```

### Lint and test

```sh
npm run lint
npm test
```

[ESLint](https://eslint.org/) checks `src/`, `ext/scripts/` and `test/` with the settings in
`eslint.config.mjs`. The tests cover the package and deploy scripts, and checks on the extension as a
whole: matching versions, that every file the manifest, popup and options page refer to exists, and
that the options page shows the version and has export and import.

## Packaging

```sh
npm run package
```

This runs the linter, rebuilds the CSS and writes `package/fsp-schedule-filter-<version>.zip`. To see what would go in it without writing anything, run `node ext/scripts/package.js --list`.

The script writes the ZIP itself in plain Node, so it needs no `zip` command. The output is reproducible: the same source always gives a byte-for-byte identical ZIP.

Before writing, it checks that:

- the versions in `package.json` and `src/manifest.json` match, and are in a format Chrome accepts
- every file the manifest refers to will be in the package

The ZIP leaves out:

- the manifest's `key`, because the Chrome Web Store rejects uploads that include one
- the Tailwind source (`options/tailwind.css`)
- hidden files such as `.DS_Store`

## Deploying to the Chrome Web Store

The extension isn't in the Chrome Web Store yet. The API can only update an existing item, so the very first version has to be uploaded in the Developer Dashboard; see [TODO.md](TODO.md). The listing's description is in `store-assets/copy/description.txt`, and its screenshots and promotional tile in `store-assets/images/`.

`npm run deploy` packages the extension first (it runs `npm run package`, so the upload always matches the current source), then uploads the ZIP, using the [Chrome Web Store API (V2)](https://developer.chrome.com/docs/webstore/using-api).

```sh
npm run deploy                          # upload as a draft
npm run deploy -- --publish             # upload, then submit for review (published once approved)
npm run deploy -- --publish --staged    # submit for review, but publish it yourself once approved
npm run deploy -- --dry-run             # package, and check the ZIP and settings without contacting the store
```

### One-time setup

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project (or use an existing one) and enable the **Chrome Web Store API**.
2. Set up the **OAuth consent screen**, and add yourself as a test user.
3. Create an **OAuth client ID** of type *Web application*, with `https://developers.google.com/oauthplayground` as an authorized redirect URI. Note the client ID and secret.
4. Get a refresh token:
   1. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
   2. In its settings (the gear icon), choose **Use your own OAuth credentials** and enter the client ID and secret.
   3. Authorize the scope `https://www.googleapis.com/auth/chromewebstore`, signed in as the account that owns the extension.
   4. Exchange the authorization code for tokens, and copy the refresh token.
5. Find your **publisher ID** in the Chrome Web Store Developer Dashboard's account settings.
6. Create a `.env` file at the top of the repo. Git ignores it; never commit it.

   ```sh
   CWS_CLIENT_ID=...
   CWS_CLIENT_SECRET=...
   CWS_REFRESH_TOKEN=...
   CWS_PUBLISHER_ID=...
   # Optional: by default the item ID is worked out from the manifest's "key"
   # CWS_EXTENSION_ID=...
   ```

   Variables set in the environment take precedence over `.env`, so CI can use secrets instead.

## Releasing

The project uses gitflow: `main` holds released versions, `develop` holds ongoing work, and features go on `feature/*` branches. Tags are plain version numbers (`1.3.0`).

1. Bump the version in `src/manifest.json`, `package.json` and `package-lock.json`. `npm test` checks they match.
2. In `CHANGELOG.md`, turn `## [Unreleased]` into `## [X.Y.Z] - YYYY-MM-DD`.
3. Commit, merge into `main`, and tag with `git tag -a X.Y.Z -m "Release X.Y.Z"`.
4. Once the extension is in the store, run `npm run deploy -- --publish` (it packages first).
