import js from '@eslint/js';
import globals from 'globals';

export default [
    {
        ignores: ['node_modules/**', 'package/**', 'src/options/options.css']
    },
    js.configs.recommended,
    {
        rules: {
            curly: ['error', 'multi-line'],
            eqeqeq: ['error', 'always', {null: 'ignore'}],
            'no-unused-vars': ['error', {args: 'none', caughtErrors: 'none'}]
        }
    },
    {
        // The content scripts, the popup and the options page are classic scripts, each on its own
        files: ['src/**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'script',
            globals: {
                ...globals.browser,
                ...globals.webextensions
            }
        }
    },
    {
        // Runs in the page's own world, next to Flight Schedule Pro's Bryntum Scheduler
        files: ['src/scripts/page.js'],
        languageOptions: {
            globals: {bryntum: 'readonly'}
        }
    },
    {
        files: ['ext/scripts/**/*.js', 'test/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.node
        }
    }
];
