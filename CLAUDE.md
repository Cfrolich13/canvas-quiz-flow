# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Manifest V3 Chrome extension that adds keyboard shortcuts to Canvas **New Quizzes** (one question at a time) at `canvas.illinois.edu`. Plain JS, no build step, no dependencies, no test suite. See README.md for the user-facing key table.

## Commands

- Syntax check: `node --check content.js && node --check options.js`
- Install/reload: `chrome://extensions` → Developer mode → **Load unpacked** (this folder). After edits, click the extension's reload icon, then reload the quiz tab. Adding a permission to `manifest.json` also needs that reload.

## Architecture

- `content.js` is the whole feature: one IIFE with a single capture-phase `keydown` listener on `document`. It acts only when `[data-automation="sdk-take-component"]` exists, so the broad `courses/*` match is safe.
- New Quizzes renders in the main Canvas document, not an iframe, so no `all_frames` is needed.
- Every action works by calling `.click()` on Canvas's own elements (radio inputs, nav buttons, sidebar links). Real clicks keep Canvas's React state in sync. Don't set `.checked` or call Canvas internals.
- Selectors use Canvas's `data-automation="sdk-…"` test hooks (the `SEL` map at the top of `content.js`). Never use the generated `css-xxxx` class names, which change with each Canvas build.
- The next button is `sdk-oqaat-next-or-submit-button` and turns into **Submit** on the last question. It's told apart by its text (`/next/i` vs `/submit/i`).
- Question positions come from the sidebar link's `data-automation-item-id` suffix (`"9670678_14"` → 14). Unanswered state is a `sdk-take-sidebar-item-unanswered-dot` sibling in the same row. Both exist only while the sidebar is open.

### Settings

They are stored in `chrome.storage.sync`. A new setting must be added in three places that must agree:
1. the `settings` defaults object in `content.js` (the `onChanged` listener applies changes to open tabs live);
2. `DEFAULTS` in `options.js`;
3. a checkbox in `options.html` whose `id` equals the setting key (`options.js` wires checkboxes by id).

## Safety rules (deliberate, user-requested)

- No key other than the opt-in submit shortcut may ever press Submit. `goNext()` refuses when the button says Submit.
- The opt-in `⌘Enter`/`Ctrl+Enter` submit (`trySubmit`) has these guards; don't loosen any without being asked:
  - last question only;
  - zero unanswered questions, re-checked on every press;
  - blocked when the sidebar is closed and the count is unknown;
  - needs a second press within 3 s, and any other key cancels.
- Shortcuts don't fire while a text field is focused (`isTypingTarget`). Radio and checkbox inputs don't count as text fields, so number keys still work after clicking an option. Cmd/Ctrl-modified keys are ignored except the submit combo.

## Testing

There's no automated test. To test against real markup:
1. Make a copy of the saved page `Quizzes - Take.html` with its `<script>`, `<iframe>` and `<link>` tags removed, so nothing calls Canvas.
2. Append `content.js`, plus a stub `window.chrome.storage` when testing settings. Put the copy in a scratch directory and serve it locally.
3. Add a capture-phase click logger that calls `preventDefault()` on `button[data-automation]`, then send real keypresses through the browser.

The static copy doesn't navigate between questions or save answers, so confirm behavior on a live quiz too.

`Quizzes - Take.html` and `Quizzes - Take_files/` are gitignored and contain the user's personal course data: never commit or publish them. The only markup seen so far is multiple choice, so the number-key support for other question types (checkboxes, matching, fill-in) hasn't been verified against real markup.
