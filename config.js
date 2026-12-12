/**
 * Living Legacies — Prompt Library Review Configuration
 *
 * Once you deploy google-apps-script.gs as a Google Apps Script Web App
 * (Execute as: Me, Who has access: Anyone), paste the Web App URL into
 * `syncUrl` below and commit. Every team member visiting this page will
 * automatically sync votes, notes, and new prompts to your shared Google Sheet.
 *
 * You can also share a link with `?sync=YOUR_ENCODED_URL` or paste the URL
 * inside the "Sheet Sync" modal on the page.
 */
window.PROMPT_REVIEW_CONFIG = {
  syncUrl:
    "https://script.google.com/macros/s/AKfycby7NCstmoBCj2DCwnEh4wn3jNCvH9i8BhnxoMf7mZY1XZolm2-DSfsxXAR-P8TkEPWSxQ/exec",
  title: "Living Legacies · Prompt Library Review",
  pollIntervalMs: 30000,
};
