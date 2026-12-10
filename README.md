# Living Legacies — Prompt Library Review

Standalone editorial prototype for internal teams to vote on, annotate, and suggest new story prompts for **Living Legacies** without touching the live AI Studio app.

**Live page:** https://aespositolegacy.github.io/prompt-library-review/

## What’s included by default

- **22 Core Library prompts** from `LivingLegacies/src/lib/mock-data.ts` (`Childhood`, `Love & family`, `Work & purpose`, `Values`, `Advice`)
- **28 Book-Type starter prompts** from `LivingLegacies/src/lib/starter-ideas.ts` across all 9 book types (`Parent's story`, `Grandparent's story`, `Baby book`, `Graduation book`, `Family recipes`, `My own story`, `Memorial book`, `Birthday book`, `Milestone book`)
- **One-click Upvote / Flag** with quick editorial tags and suggested rewrite notes
- **Suggest a Prompt** form for adding new ideas
- **CSV / JSON Export & Slack Summary** for editorial review meetings

## Optional: Connect a shared Google Sheet (60-second setup)

Out of the box, the page works immediately in **Local mode** (reviewers can vote, add prompts, and export their ballot). To aggregate live votes, notes, and new prompt suggestions from everyone in real time:

1. Create a blank Google Sheet (e.g., *Living Legacies Prompt Library Votes*).
2. Open **Extensions → Apps Script**, delete any starter code, and paste [`google-apps-script.gs`](./google-apps-script.gs). Save.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Authorize and copy the resulting Web App URL (ending in `/exec`).
5. Either:
   - Paste the URL into [`config.js`](./config.js) (`syncUrl: "https://script.google.com/macros/s/.../exec"`) and commit so the base GitHub Pages URL syncs automatically for everyone, **or**
   - Click **Local mode** in the top bar of the live page, paste the URL, and click **Copy link** to send a `?sync=...` link to your team.

## Updating the default prompt list later

All default prompts live in a single readable file: [`prompts-data.js`](./prompts-data.js).  
When your separate prompt library draft is ready, replace the `window.DEFAULT_PROMPTS` array in `prompts-data.js` (or test it locally first using **Export → Preview custom JSON list** on the live page).
