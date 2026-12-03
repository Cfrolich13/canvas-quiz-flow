# Canvas Quiz Flow

Keyboard shortcuts for Canvas **New Quizzes** (one question at a time), so you can answer without moving between the options and the Next button on the trackpad.

| Key | Action |
|---|---|
| `1`–`9` | Select answer option N (top to bottom) |
| `Shift` + `1`–`9` | Select option N and go to the next question |
| `Enter` / `J` | Next question |
| `K` | Previous question |
| `U` | Jump to the next unanswered question (question list must be open) |
| `⌘Enter` (Mac) / `Ctrl+Enter`, twice | Submit, on the last question with everything answered. Off by default (see below) |

- **Options:** right-click the extension's icon → **Options** (or **Details → Extension options** in `chrome://extensions`). Open quiz tabs pick up changes right away.
  - **Swap J and K**, if `J` = next feels backwards.
  - **Submit with ⌘Enter.** Works only on the last question, only when every question is answered, and only while the question list (sidebar) is open, since that's where it reads which questions are unanswered. The first press asks for confirmation, and a second press within 3 seconds submits. Any other key cancels. If anything is unanswered, it tells you how many and won't submit; press `U` to jump to one.
- No other key ever submits. On the last question, Next turns into Submit; `Enter`, `J`, `K` and `Shift`+number won't press it.
- Shortcuts turn off while you're typing in a text box, and don't fire alongside Cmd/Ctrl/Alt.

## Install

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose this folder.
3. Reload any open quiz tab.

After editing `content.js`, click the reload icon on the extension's card, then reload the quiz tab.

## Other Canvas sites

`manifest.json` matches `https://canvas.illinois.edu/courses/*`. For a different school, add its Canvas domain to `matches`.

## How it finds things

It uses Canvas's `data-automation` test attributes (`sdk-oqaat-next-or-submit-button`, `sdk-take-item-question`, …) rather than the generated `css-…` class names, which change with every Canvas build. If a shortcut stops working, check these first.
