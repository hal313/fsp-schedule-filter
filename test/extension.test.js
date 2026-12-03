'use strict';

// Checks on the extension as a whole: its versions, and the files its manifest and pages refer to.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const {ROOT, readJson} = require('./helpers');

const SRC = path.join(ROOT, 'src');
const manifest = readJson('src', 'manifest.json');
const pages = [manifest.options_ui.page, manifest.action.default_popup];

test('the version is the same in the manifest, package.json and package-lock.json', () => {
    const pkg = readJson('package.json');
    const lock = readJson('package-lock.json');
    assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
    assert.equal(pkg.version, manifest.version);
    assert.equal(lock.version, manifest.version);
    assert.equal(lock.packages[''].version, manifest.version);
});

test('every file the manifest names exists', () => {
    const files = [
        ...pages,
        ...manifest.content_scripts.flatMap((script) => [...(script.js || []), ...(script.css || [])]),
        ...Object.values(manifest.icons),
        ...Object.values(manifest.action.default_icon)
    ];
    for (const file of files) {
        assert.ok(fs.existsSync(path.join(SRC, file)), file);
    }
});

test('the files the popup and the options page load exist', () => {
    for (const page of pages) {
        const html = fs.readFileSync(path.join(SRC, page), 'utf8');
        const pageDir = path.join(SRC, path.dirname(page));
        const sources = [...html.matchAll(/\s(?:src|href)="([^"#:]+)"/g)].map((match) => match[1]);
        assert.ok(sources.length > 0, page);
        for (const source of sources) {
            assert.ok(fs.existsSync(path.join(pageDir, source)), page + ': ' + source);
        }
    }
});

test('the options page shows the version', () => {
    const html = fs.readFileSync(path.join(SRC, manifest.options_ui.page), 'utf8');
    const script = fs.readFileSync(path.join(SRC, manifest.options_ui.page.replace(/\.html$/, '.js')), 'utf8');
    assert.match(html, /id="version"/);
    assert.match(script, /getElementById\('version'\)\.textContent = `Version \$\{chrome\.runtime\.getManifest\(\)\.version\}`/);
});

test('the options page can export and import settings', () => {
    const html = fs.readFileSync(path.join(SRC, manifest.options_ui.page), 'utf8');
    assert.match(html, /id="export"/);
    assert.match(html, /id="import-file"/);
});
