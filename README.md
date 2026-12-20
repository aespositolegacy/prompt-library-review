# Living Legacies — Prompt Library Review

Standalone editorial prototype for internal teams to vote on, annotate, and suggest new story prompts for **Living Legacies** without touching the live AI Studio app.

**Live page:** https://aespositolegacy.github.io/prompt-library-review/

## What’s included by default

- **167 Default Prompts** organized across **7 categories** (`Early childhood`, `School years`, `Love & family`, `Work & purpose`, `Values`, `Advice`, and `Photo stories`):
  - **22 Core Library prompts** from `LivingLegacies/src/lib/mock-data.ts` (each paired with its `PERSONAL_MEMOIR_PROMPTS` rewrite from `project-voice-registry.ts` inside the expandable drawer)
  - **36 Book-Type starter & Baby Book prompts** (`28` archetype prompts from `LivingLegacies/src/lib/starter-ideas.ts` across all 9 book types + `8` dedicated `p-baby-1`–`p-baby-8` prompts from `BABY_EXTRA_PROMPTS` in `project-voice-registry.ts`; updated `arch-baby-1`–`4` wording appears as an expandable rewrite while preserving original text for live Sheet vote links)
  - **109 Curated Journey Draft & Candidate prompts** under the **New journey drafts** tab (including `School year`, `Anniversary`, and `Photo stories`)
- **Alternate Wording, App Rewrites & Adaptive Follow-Up Examples** expandable directly on each prompt card (27 proposed editorial alternate wordings + 26 `LivingLegacies` app rewrites/variants + 2 conditional follow-up examples on every default prompt)
- **One-click Upvote / Flag** with quick editorial tags, local-first note drafts, and suggested rewrite notes
- **Add a Story Prompt** form for adding new ideas
- **CSV / JSON Export & Slack Summary** (including alternate wordings and follow-ups) for editorial review meetings

## Editorial Prompt Curation Rules

When adding or curating prompts in this review board, follow these rules:

1. **Same broad topic ≠ duplicate.** Only skip a prompt when it elicits essentially the *same* memory in the *same* way (near-verbatim duplicates such as *"What was your first job?"* vs. *"What was your very first job?"*).
2. **Respect differences in ease of recall and emotional framing.** A concrete, approachable question (e.g., *"What would your family say is very typical of you?"* or *"What do you remember doing with your first paycheck?"*) should **not** be treated as equivalent to a harder, more self-conscious, or broader prompt (e.g., *"What's a little quirk of yours?"*). Keep both so the editorial team can vote on which wording sparks better stories.
3. **Different life stages and perspectives are distinct.** Childhood allowance/spending-money memories, young-adult first-paycheck stories, and career-pivot stories each unlock different memories and belong as separate candidates.
4. **Never delete or overwrite existing prompts, votes, notes, or teammate suggestions.** Keep existing prompt IDs stable so all feedback in the shared Google Sheet remains linked.

## Shared Google Sheet Sync

Votes, notes, and team-suggested prompts sync live to the configured Google Apps Script Web App URL in [`config.js`](./config.js) (backed by [`google-apps-script.gs`](./google-apps-script.gs)).

## Updating the default prompt list later

All default prompts live in [`prompts-data.js`](./prompts-data.js). Keep existing IDs intact when adding new candidates, or test an alternate list locally using **Export → Preview custom JSON list** on the live page.
