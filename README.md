# Canvas Quiz Flow

Keyboard shortcuts for Canvas **New Quizzes** (one question at a time), so you can answer without moving between the options and the Next button on the trackpad.

| Key | Action |
|---|---|
| `1`–`9` | Select answer option N (top to bottom) |
| `Shift` + `1`–`9` | Select option N and go to the next question |
| `Enter` / `J` | Next question |
| `K` | Previous question |
| `U` | Jump to the next unanswered question (question list must be open) |

- **Swapping J and K:** if `J` = next feels backwards, right-click the extension's icon → **Options** (or **Details → Extension options** in `chrome://extensions`) and check **Swap J and K**. Open quiz tabs pick up the change right away.
- The keys **never submit**. On the last question, Next turns into Submit, and the extension won't press it. You click Submit yourself.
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
