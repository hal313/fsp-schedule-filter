'use strict';

// Shared by the tests that check the extension as a whole and the scripts in ext/scripts/. (The extension's shared
// scripts export their functions with module.exports when run under Node, so the other tests require them directly.)

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const readJson = (...parts) => JSON.parse(fs.readFileSync(path.join(ROOT, ...parts), 'utf8'));

module.exports = {ROOT, readJson};
