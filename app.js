/* ==========================================================================
   Living Legacies — Prompt Library Review Application
   Standalone static client with live Google Sheet sync + local fallback
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    reviewerId: "ll_pr_reviewer_id",
    reviewerName: "ll_pr_reviewer_name",
    knownReviewers: "ll_pr_known_reviewers_v1",
    myVotes: "ll_pr_my_votes_v1",
    noteDrafts: "ll_pr_note_drafts_v1",
    pendingUploads: "ll_pr_pending_uploads_v1",
    localPrompts: "ll_pr_local_prompts_v1",
    syncUrl: "ll_pr_sync_url_v1",
    customLibrary: "ll_pr_custom_library_v1",
  };

  const CATEGORIES = window.PROMPT_REVIEW_CATEGORIES || [];
  const BOOK_TYPES = window.PROMPT_REVIEW_BOOK_TYPES || [];
  const REASON_TAGS = window.PROMPT_REVIEW_REASON_TAGS || { up: [], down: [] };
  const CONFIG = window.PROMPT_REVIEW_CONFIG || {};

  const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c.label]));
  const BOOK_TYPE_MAP = new Map(BOOK_TYPES.map((b) => [b.id, b.label]));
  const TAG_LABEL_MAP = new Map(
    [...(REASON_TAGS.up || []), ...(REASON_TAGS.down || [])].map((t) => [t.id, t.label])
  );

  const initialName = loadString(STORAGE_KEYS.reviewerName, "").trim();

  const state = {
    reviewerId: loadInitialReviewerId(initialName),
    reviewerName: initialName,
    localKnownReviewers: loadJson(STORAGE_KEYS.knownReviewers, []),
    basePrompts: loadBasePrompts(),
    localPrompts: loadJson(STORAGE_KEYS.localPrompts, []),
    myVotes: loadJson(STORAGE_KEYS.myVotes, {}), // { [promptId]: { vote: "up"|"down"|null, tags: string[], note: string, updatedAt: string } }
    noteDrafts: loadJson(STORAGE_KEYS.noteDrafts, {}), // { [promptId]: string }
    pendingUploads: loadJson(STORAGE_KEYS.pendingUploads, {}), // { [promptId]: payload }
    syncUrl: resolveInitialSyncUrl(),
    syncStatus: "local", // "local" | "syncing" | "synced" | "error"
    remoteState: null, // { votes: {}, myVotes: {}, customPrompts: [], reviewers: [], reviewerCount: 0 }
    inFlightPosts: 0,
    pendingListRender: false,
    view: "all",
    category: "all",
    bookType: "all",
    search: "",
    sort: "default",
    openDrawers: new Set(),
    openFollowUps: new Set(),
    pollTimer: null,
  };

  // ========================================================================
  // Storage & Bootstrap Helpers
  // ========================================================================

  function loadString(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val != null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function saveString(key, value) {
    try {
      if (value) window.localStorage.setItem(key, value);
      else window.localStorage.removeItem(key);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function loadJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed != null ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  }

  function makePersonId(name) {
    const slug = String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    return slug ? `person-${slug}` : "";
  }

  function getInitials(name) {
    const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function loadInitialReviewerId(name) {
    const stored = loadString(STORAGE_KEYS.reviewerId, "").trim();
    if (stored) return stored;
    if (name) {
      const derived = makePersonId(name);
      if (derived) {
        saveString(STORAGE_KEYS.reviewerId, derived);
        return derived;
      }
    }
    return "";
  }

  function loadBasePrompts() {
    const custom = loadJson(STORAGE_KEYS.customLibrary, null);
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    return Array.isArray(window.DEFAULT_PROMPTS) ? window.DEFAULT_PROMPTS : [];
  }

  function resolveInitialSyncUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = (params.get("sync") || "").trim();
      if (fromQuery && isValidHttpUrl(fromQuery)) {
        saveString(STORAGE_KEYS.syncUrl, fromQuery);
        return fromQuery;
      }
    } catch {
      // Ignore URL parse issues
    }
    const fromConfig = String(CONFIG.syncUrl || "").trim();
    if (fromConfig && isValidHttpUrl(fromConfig)) {
      // Clear any stale localStorage URL override when the repo ships a configured syncUrl
      const stored = loadString(STORAGE_KEYS.syncUrl, "").trim();
      if (stored && stored !== fromConfig) {
        saveString(STORAGE_KEYS.syncUrl, "");
      }
      return fromConfig;
    }
    const stored = loadString(STORAGE_KEYS.syncUrl, "").trim();
    if (stored && isValidHttpUrl(stored)) return stored;
    return "";
  }

  function isValidHttpUrl(str) {
    try {
      const u = new URL(str);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    region.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 220ms ease";
      window.setTimeout(() => el.remove(), 240);
    }, 2600);
  }

  // ========================================================================
  // Merged Data Selectors (Zero Double-Counting)
  // ========================================================================

  function getAllPrompts() {
    const byId = new Map();
    const list = [];

    for (const p of state.basePrompts) {
      if (!byId.has(p.id)) {
        byId.set(p.id, p);
        list.push(p);
      }
    }

    const remoteCustom =
      (state.remoteState && Array.isArray(state.remoteState.customPrompts)
        ? state.remoteState.customPrompts
        : []) || [];

    for (const p of remoteCustom) {
      if (!byId.has(p.id)) {
        byId.set(p.id, p);
        list.push(p);
      }
    }

    for (const p of state.localPrompts) {
      if (!byId.has(p.id)) {
        byId.set(p.id, p);
        list.push(p);
      }
    }

    return list;
  }

  function getPromptStats(promptId) {
    const myRec = state.myVotes[promptId] || { vote: null, tags: [], note: "" };
    const remoteVote =
      state.remoteState && state.remoteState.votes
        ? state.remoteState.votes[promptId]
        : null;
    const syncedMine =
      state.remoteState && state.remoteState.myVotes
        ? state.remoteState.myVotes[promptId]
        : null;

    const serverUp = remoteVote ? Number(remoteVote.up) || 0 : 0;
    const serverDown = remoteVote ? Number(remoteVote.down) || 0 : 0;
    const syncedVote = syncedMine ? syncedMine.vote : null;

    const othersUp = Math.max(0, serverUp - (syncedVote === "up" ? 1 : 0));
    const othersDown = Math.max(0, serverDown - (syncedVote === "down" ? 1 : 0));

    const up = othersUp + (myRec.vote === "up" ? 1 : 0);
    const down = othersDown + (myRec.vote === "down" ? 1 : 0);
    const net = up - down;
    const total = up + down;

    // Build deduplicated team notes list (other reviewers from server + my current local note)
    const remoteNotes = remoteVote && Array.isArray(remoteVote.notes) ? remoteVote.notes : [];
    const notes = remoteNotes.filter((n) => n.reviewerId !== state.reviewerId);

    if (myRec.note || (Array.isArray(myRec.tags) && myRec.tags.length > 0)) {
      notes.unshift({
        reviewerId: state.reviewerId,
        reviewerName: state.reviewerName || "You",
        vote: myRec.vote,
        tags: myRec.tags || [],
        note: myRec.note || "",
        updatedAt: myRec.updatedAt || new Date().toISOString(),
        isMine: true,
      });
    }

    return {
      up,
      down,
      net,
      total,
      myVote: myRec.vote || null,
      myTags: Array.isArray(myRec.tags) ? myRec.tags : [],
      myNote: myRec.note || "",
      notes,
    };
  }

  // ========================================================================
  // Google Sheet Sync
  // ========================================================================

  function getKnownReviewers() {
    const byId = new Map();

    function addEntry(id, name, voteCount) {
      const cleanName = String(name || "").trim();
      const cleanId = String(id || "").trim() || makePersonId(cleanName);
      if (!cleanId || !cleanName) return;
      if (cleanName.toLowerCase() === "teammate" || cleanName.toLowerCase() === "anonymous") {
        return;
      }
      const existing = byId.get(cleanId);
      if (!existing) {
        byId.set(cleanId, {
          id: cleanId,
          name: cleanName,
          voteCount: Number(voteCount) || 0,
        });
      } else {
        if (cleanName && existing.name === "Teammate") existing.name = cleanName;
        if (Number(voteCount) > existing.voteCount) {
          existing.voteCount = Number(voteCount);
        }
      }
    }

    if (state.remoteState) {
      if (Array.isArray(state.remoteState.reviewers)) {
        for (const r of state.remoteState.reviewers) {
          addEntry(r.id, r.name, r.voteCount);
        }
      }
      // Fallback: derive people from notes & custom prompts even on v1 Apps Script
      const votes = state.remoteState.votes || {};
      for (const v of Object.values(votes)) {
        if (v && Array.isArray(v.notes)) {
          for (const n of v.notes) {
            addEntry(n.reviewerId, n.reviewerName, 0);
          }
        }
      }
      const customPrompts = state.remoteState.customPrompts || [];
      for (const p of customPrompts) {
        addEntry(p.reviewerId, p.authorName, 0);
      }
    }

    if (Array.isArray(state.localKnownReviewers)) {
      for (const r of state.localKnownReviewers) {
        addEntry(r.id, r.name, r.voteCount || 0);
      }
    }

    if (state.reviewerName && state.reviewerId) {
      addEntry(state.reviewerId, state.reviewerName, 0);
    }

    return Array.from(byId.values()).sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    );
  }

  function rememberLocalReviewer(id, name) {
    if (!id || !name) return;
    const list = Array.isArray(state.localKnownReviewers)
      ? [...state.localKnownReviewers]
      : [];
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) {
      list.push({ id, name });
    } else {
      list[idx].name = name;
    }
    state.localKnownReviewers = list;
    saveJson(STORAGE_KEYS.knownReviewers, list);
  }

  function isTypingInPromptList() {
    const active = document.activeElement;
    if (!active) return false;
    const listEl = document.getElementById("prompt-list");
    return Boolean(
      listEl &&
        listEl.contains(active) &&
        (active.tagName === "TEXTAREA" || active.tagName === "INPUT")
    );
  }

  function queuePendingUpload(key, payload) {
    if (!key) return;
    state.pendingUploads[key] = payload;
    saveJson(STORAGE_KEYS.pendingUploads, state.pendingUploads);
  }

  function clearPendingUpload(key) {
    if (!key || !Object.prototype.hasOwnProperty.call(state.pendingUploads, key)) return;
    delete state.pendingUploads[key];
    saveJson(STORAGE_KEYS.pendingUploads, state.pendingUploads);
  }

  async function flushPendingUploads() {
    if (!state.syncUrl || state.inFlightPosts > 0) return;
    const entries = Object.entries(state.pendingUploads);
    if (entries.length === 0) return;
    for (const [key, payload] of entries) {
      const res = await postToSheet(payload, { pendingKey: key, silentRetry: true });
      if (!res || res.ok === false) break;
    }
  }

  async function fetchRemoteState(quiet) {
    if (!state.syncUrl) {
      state.syncStatus = "local";
      updateSyncUI();
      renderReviewerPicker();
      return false;
    }

    state.syncStatus = "syncing";
    updateSyncUI();
    renderReviewerPicker();

    try {
      const sep = state.syncUrl.includes("?") ? "&" : "?";
      const url = `${state.syncUrl}${sep}reviewerId=${encodeURIComponent(state.reviewerId || "")}&t=${Date.now()}`;
      const res = await fetch(url, {
        method: "GET",
        credentials: "omit",
        redirect: "follow",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || data.ok === false) {
        throw new Error((data && data.error) || "Invalid response from Google Sheet");
      }

      applyRemoteState(data);
      state.syncStatus = "synced";
      updateSyncUI();
      renderReviewerPicker();

      // Never wipe/rebuild the prompt list DOM while the reviewer is actively typing a note
      if (quiet && isTypingInPromptList()) {
        renderStatsAndCounts();
        renderCategoryPills();
        state.pendingListRender = true;
      } else {
        renderAll();
      }

      if (!quiet) showToast("Synced latest team votes");

      // Automatically upload any locally queued changes once connected
      if (Object.keys(state.pendingUploads).length > 0) {
        void flushPendingUploads();
      }

      return true;
    } catch (err) {
      console.error("Sheet sync GET failed:", err);
      state.syncStatus = "error";
      updateSyncUI();
      renderReviewerPicker();
      if (!quiet) {
        showToast("Could not reach Google Sheet — working locally");
      }
      return false;
    }
  }

  function applyRemoteState(data) {
    state.remoteState = {
      votes: data.votes || {},
      myVotes: data.myVotes || {},
      customPrompts: Array.isArray(data.customPrompts) ? data.customPrompts : [],
      reviewers: Array.isArray(data.reviewers) ? data.reviewers : [],
      reviewerCount: Number(data.reviewerCount) || 0,
      serverTime: data.serverTime || "",
    };

    // Keep this reviewer's votes authoritatively synced across devices when no local write is in flight,
    // while preserving any locally saved entries still waiting to upload.
    if (state.reviewerId && state.inFlightPosts === 0 && data.myVotes) {
      const nextMine = {};
      for (const [promptId, rec] of Object.entries(data.myVotes)) {
        if (promptId === "__reviewer__") continue;
        if (rec && (rec.vote || rec.note || (rec.tags && rec.tags.length))) {
          nextMine[promptId] = {
            vote: rec.vote || null,
            tags: Array.isArray(rec.tags) ? rec.tags : [],
            note: rec.note || "",
            updatedAt: rec.updatedAt || "",
          };
        }
      }
      for (const promptId of Object.keys(state.pendingUploads)) {
        if (state.myVotes[promptId]) {
          nextMine[promptId] = state.myVotes[promptId];
        } else {
          delete nextMine[promptId];
        }
      }
      state.myVotes = nextMine;
      saveJson(STORAGE_KEYS.myVotes, state.myVotes);
    }

    // Prune local prompts that have already landed on the server
    const remoteIds = new Set(state.remoteState.customPrompts.map((p) => p.id));
    if (state.localPrompts.some((p) => remoteIds.has(p.id))) {
      state.localPrompts = state.localPrompts.filter((p) => !remoteIds.has(p.id));
      saveJson(STORAGE_KEYS.localPrompts, state.localPrompts);
    }
  }

  async function postToSheet(payload, options) {
    if (!state.syncUrl) return null;
    const opts = options || {};
    const pendingKey =
      opts.pendingKey ||
      (payload && payload.type === "vote" && payload.promptId && payload.promptId !== "__reviewer__"
        ? payload.promptId
        : "");

    state.inFlightPosts += 1;
    let decremented = false;
    const release = () => {
      if (!decremented) {
        decremented = true;
        state.inFlightPosts = Math.max(0, state.inFlightPosts - 1);
      }
    };
    try {
      // Use text/plain so the browser sends a CORS simple request (no preflight OPTIONS)
      const res = await fetch(state.syncUrl, {
        method: "POST",
        credentials: "omit",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.ok !== false) {
        if (pendingKey) clearPendingUpload(pendingKey);
        release();
        applyRemoteState(data);
        state.syncStatus = "synced";
        updateSyncUI();
        if (isTypingInPromptList()) {
          renderStatsAndCounts();
          renderCategoryPills();
          state.pendingListRender = true;
        } else {
          renderAll();
        }
        renderReviewerPicker();
        return data;
      }
      if (!opts.ignoreUnsupported) {
        throw new Error((data && data.error) || "Sync error");
      }
      return data;
    } catch (err) {
      if (pendingKey) queuePendingUpload(pendingKey, payload);
      if (!opts.ignoreUnsupported) {
        console.error("Sheet sync POST failed:", err);
        state.syncStatus = "error";
        updateSyncUI();
        if (!opts.silentRetry) {
          showToast("Saved locally — will upload automatically when reconnected");
        }
      }
      return null;
    } finally {
      release();
    }
  }

  async function selectReviewer(id, name, options) {
    const cleanName = String(name || "").trim();
    if (!cleanName) return;

    const existingList = getKnownReviewers();
    const matched = existingList.find(
      (r) =>
        (id && r.id === id) ||
        r.name.toLowerCase() === cleanName.toLowerCase()
    );

    const finalId = matched ? matched.id : id || makePersonId(cleanName);
    const finalName = matched ? matched.name : cleanName;
    const isSwitching = state.reviewerId !== finalId;

    state.reviewerId = finalId;
    state.reviewerName = finalName;
    saveString(STORAGE_KEYS.reviewerId, finalId);
    saveString(STORAGE_KEYS.reviewerName, finalName);
    rememberLocalReviewer(finalId, finalName);

    if (isSwitching) {
      state.myVotes = {};
      state.noteDrafts = {};
      state.pendingUploads = {};
      saveJson(STORAGE_KEYS.myVotes, {});
      saveJson(STORAGE_KEYS.noteDrafts, {});
      saveJson(STORAGE_KEYS.pendingUploads, {});
    }

    updateReviewerUI();
    closeModal("reviewer-modal", true);
    renderAll();

    const opts = options || {};
    if (state.syncUrl) {
      if (!matched && !opts.skipRegister) {
        const registered = await postToSheet(
          {
            type: "register_reviewer",
            reviewerId: finalId,
            reviewerName: finalName,
          },
          { ignoreUnsupported: true }
        );
        if (!registered || registered.ok === false) {
          // Seamless v1 Apps Script fallback: store reviewer presence in Votes under "__reviewer__"
          await postToSheet(
            {
              type: "vote",
              promptId: "__reviewer__",
              reviewerId: finalId,
              reviewerName: finalName,
              vote: "",
              tags: ["joined"],
              note: "",
            },
            { ignoreUnsupported: true }
          );
        }
      } else {
        await fetchRemoteState(true);
      }
    }

    const syncedCount = Object.values(state.myVotes).filter((v) => v && v.vote).length;
    if (matched && syncedCount > 0) {
      showToast(`Welcome back, ${finalName} — synced ${syncedCount} ${syncedCount === 1 ? "vote" : "votes"}`);
    } else {
      showToast(`Reviewing as ${finalName}`);
    }
  }

  function startPolling() {
    if (state.pollTimer) window.clearInterval(state.pollTimer);
    if (!state.syncUrl) return;
    const ms = Number(CONFIG.pollIntervalMs) || 30000;
    state.pollTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchRemoteState(true);
      }
    }, ms);
  }

  // ========================================================================
  // Actions: Voting, Notes, Adding Prompts
  // ========================================================================

  function handleVote(promptId, direction) {
    const existing = state.myVotes[promptId] || {
      vote: null,
      tags: [],
      note: "",
      updatedAt: "",
    };
    const nextVote = existing.vote === direction ? null : direction;

    const updated = {
      vote: nextVote,
      tags: existing.tags || [],
      note: existing.note || "",
      updatedAt: new Date().toISOString(),
    };

    if (!updated.vote && updated.tags.length === 0 && !updated.note) {
      delete state.myVotes[promptId];
    } else {
      state.myVotes[promptId] = updated;
    }

    saveJson(STORAGE_KEYS.myVotes, state.myVotes);
    renderAll();

    if (nextVote === "down") {
      // Gently open the notes drawer on downvote so reviewers can optionally pick a reason tag
      state.openDrawers.add(promptId);
      renderAll();
    }

    if (state.syncUrl) {
      void postToSheet({
        type: "vote",
        promptId,
        reviewerId: state.reviewerId,
        reviewerName: state.reviewerName || "Teammate",
        vote: updated.vote || "",
        tags: updated.tags,
        note: updated.note,
      });
    }
  }

  function handleToggleReasonTag(promptId, tagId) {
    const existing = state.myVotes[promptId] || {
      vote: null,
      tags: [],
      note: "",
      updatedAt: "",
    };
    const tags = new Set(Array.isArray(existing.tags) ? existing.tags : []);
    if (tags.has(tagId)) tags.delete(tagId);
    else tags.add(tagId);

    const updated = {
      vote: existing.vote || null,
      tags: Array.from(tags),
      note: existing.note || "",
      updatedAt: new Date().toISOString(),
    };

    if (!updated.vote && updated.tags.length === 0 && !updated.note) {
      delete state.myVotes[promptId];
    } else {
      state.myVotes[promptId] = updated;
    }

    saveJson(STORAGE_KEYS.myVotes, state.myVotes);
    renderAll();

    if (state.syncUrl) {
      void postToSheet({
        type: "vote",
        promptId,
        reviewerId: state.reviewerId,
        reviewerName: state.reviewerName || "Teammate",
        vote: updated.vote || "",
        tags: updated.tags,
        note: updated.note,
      });
    }
  }

  function setNoteDraft(promptId, rawText) {
    const text = String(rawText == null ? "" : rawText).slice(0, 800);
    const savedNote = (state.myVotes[promptId] && state.myVotes[promptId].note) || "";
    if (text.trim() === savedNote.trim()) {
      if (Object.prototype.hasOwnProperty.call(state.noteDrafts, promptId)) {
        delete state.noteDrafts[promptId];
        saveJson(STORAGE_KEYS.noteDrafts, state.noteDrafts);
      }
      return false;
    }
    state.noteDrafts[promptId] = text;
    saveJson(STORAGE_KEYS.noteDrafts, state.noteDrafts);
    return true;
  }

  function handleSaveNote(promptId, noteText) {
    const cleanNote = String(noteText || "").trim().slice(0, 800);
    const existing = state.myVotes[promptId] || {
      vote: null,
      tags: [],
      note: "",
      updatedAt: "",
    };

    const updated = {
      vote: existing.vote || null,
      tags: existing.tags || [],
      note: cleanNote,
      updatedAt: new Date().toISOString(),
    };

    if (!updated.vote && updated.tags.length === 0 && !updated.note) {
      delete state.myVotes[promptId];
    } else {
      state.myVotes[promptId] = updated;
    }

    if (Object.prototype.hasOwnProperty.call(state.noteDrafts, promptId)) {
      delete state.noteDrafts[promptId];
      saveJson(STORAGE_KEYS.noteDrafts, state.noteDrafts);
    }

    state.pendingListRender = false;
    saveJson(STORAGE_KEYS.myVotes, state.myVotes);
    renderAll();
    showToast(cleanNote ? "Editorial note saved" : "Note cleared");

    if (state.syncUrl) {
      void postToSheet({
        type: "vote",
        promptId,
        reviewerId: state.reviewerId,
        reviewerName: state.reviewerName || "Teammate",
        vote: updated.vote || "",
        tags: updated.tags,
        note: updated.note,
      });
    }
  }

  function handleAddPrompt(e) {
    e.preventDefault();
    const questionEl = document.getElementById("new-question");
    const hintEl = document.getElementById("new-hint");
    const categoryEl = document.getElementById("new-category");
    const bookTypeEl = document.getElementById("new-book-type");
    const authorEl = document.getElementById("new-author");

    const question = questionEl.value.trim();
    const hint = hintEl.value.trim();
    const category = categoryEl.value || "childhood";
    const bookType = bookTypeEl.value || "core";
    const authorName = authorEl.value.trim() || state.reviewerName || "Teammate";

    if (!question) {
      questionEl.focus();
      return;
    }

    if (authorEl.value.trim() && authorEl.value.trim() !== state.reviewerName) {
      state.reviewerName = authorEl.value.trim();
      saveString(STORAGE_KEYS.reviewerName, state.reviewerName);
      updateReviewerUI();
    }

    const id =
      "team-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 6);

    const newPrompt = {
      id,
      source: "team",
      category,
      bookType,
      question,
      hint,
      authorName,
      createdAt: new Date().toISOString(),
    };

    state.localPrompts.unshift(newPrompt);
    saveJson(STORAGE_KEYS.localPrompts, state.localPrompts);

    // Automatically upvote your own suggestion
    state.myVotes[id] = {
      vote: "up",
      tags: [],
      note: "",
      updatedAt: newPrompt.createdAt,
    };
    saveJson(STORAGE_KEYS.myVotes, state.myVotes);

    questionEl.value = "";
    hintEl.value = "";
    document.getElementById("question-char-count").textContent = "0";
    closeModal("add-modal");

    // Switch to Team Suggestions or keep All so user immediately sees it
    if (state.view === "core" || state.view === "archetype" || state.view === "editorial") {
      state.view = "team";
    }
    state.category = "all";
    state.bookType = "all";
    state.search = "";
    document.getElementById("search-input").value = "";
    document.getElementById("book-type-filter").value = "all";
    if (state.sort === "default") {
      state.sort = "newest";
      document.getElementById("sort-select").value = "newest";
    }

    renderAll();
    showToast("Prompt added to the board");

    if (state.syncUrl) {
      void postToSheet({
        type: "add_prompt",
        id: newPrompt.id,
        category: newPrompt.category,
        bookType: newPrompt.bookType,
        question: newPrompt.question,
        hint: newPrompt.hint,
        authorName: newPrompt.authorName,
        reviewerId: state.reviewerId,
      });
    }
  }

  // ========================================================================
  // Filtering & Sorting
  // ========================================================================

  function getFilteredPrompts() {
    const all = getAllPrompts();
    const query = state.search.trim().toLowerCase();

    const filtered = all.filter((p) => {
      const stats = getPromptStats(p.id);

      if (state.view === "core" && p.source !== "core") return false;
      if (state.view === "archetype" && p.source !== "archetype") return false;
      if (state.view === "editorial" && p.source !== "editorial") return false;
      if (state.view === "team" && p.source !== "team") return false;
      if (state.view === "top" && stats.net <= 0) return false;

      if (state.category !== "all" && p.category !== state.category) return false;
      if (state.bookType !== "all" && p.bookType !== state.bookType) return false;

      if (query) {
        const followUpText = Array.isArray(p.followUps)
          ? p.followUps.map((f) => `${f.condition} ${f.question}`).join(" ")
          : "";
        const hay = [
          p.question,
          p.hint,
          p.proposedVariant || "",
          followUpText,
          p.authorName,
          CATEGORY_MAP.get(p.category) || "",
          BOOK_TYPE_MAP.get(p.bookType) || "",
          ...stats.notes.map((n) => `${n.reviewerName} ${n.note}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }

      return true;
    });

    const sortMode = state.view === "top" && state.sort === "default" ? "top" : state.sort;

    if (sortMode === "top") {
      filtered.sort((a, b) => {
        const sa = getPromptStats(a.id);
        const sb = getPromptStats(b.id);
        if (sb.net !== sa.net) return sb.net - sa.net;
        return sb.up - sa.up;
      });
    } else if (sortMode === "most-voted") {
      filtered.sort((a, b) => {
        const sa = getPromptStats(a.id);
        const sb = getPromptStats(b.id);
        if (sb.total !== sa.total) return sb.total - sa.total;
        return sb.net - sa.net;
      });
    } else if (sortMode === "needs-work") {
      filtered.sort((a, b) => {
        const sa = getPromptStats(a.id);
        const sb = getPromptStats(b.id);
        if (sb.down !== sa.down) return sb.down - sa.down;
        return sa.net - sb.net;
      });
    } else if (sortMode === "unreviewed") {
      filtered.sort((a, b) => {
        const ma = state.myVotes[a.id]?.vote ? 1 : 0;
        const mb = state.myVotes[b.id]?.vote ? 1 : 0;
        return ma - mb;
      });
    } else if (sortMode === "newest") {
      filtered.sort((a, b) => {
        const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
        const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
        return tb - ta;
      });
    }

    return filtered;
  }

  // ========================================================================
  // Rendering
  // ========================================================================

  function updateReviewerUI() {
    const label = document.getElementById("reviewer-name-label");
    if (label) {
      label.textContent = state.reviewerName ? state.reviewerName : "Set name";
    }
    const authorInput = document.getElementById("new-author");
    if (authorInput && !authorInput.value && state.reviewerName) {
      authorInput.value = state.reviewerName;
    }
  }

  function updateSyncUI() {
    const btn = document.getElementById("sync-status-btn");
    const label = document.getElementById("sync-status-label");
    const refreshBtn = document.getElementById("refresh-sync-btn");
    const connectedBanner = document.getElementById("sync-connected-banner");
    const shareSection = document.getElementById("share-link-section");
    const shareInput = document.getElementById("share-sync-link");
    const disconnectBtn = document.getElementById("disconnect-sync-btn");

    btn.classList.remove("is-synced", "is-error");

    if (!state.syncUrl) {
      label.textContent = "Local mode";
      refreshBtn.hidden = true;
      connectedBanner.hidden = true;
      shareSection.hidden = true;
      disconnectBtn.hidden = true;
      return;
    }

    refreshBtn.hidden = false;
    disconnectBtn.hidden = false;
    shareSection.hidden = false;

    const baseUrl = window.location.origin + window.location.pathname;
    shareInput.value = `${baseUrl}?sync=${encodeURIComponent(state.syncUrl)}`;

    if (state.syncStatus === "synced") {
      btn.classList.add("is-synced");
      const count = state.remoteState ? state.remoteState.reviewerCount : 0;
      label.textContent = count > 1 ? `Synced · ${count} reviewers` : "Synced · Sheet";
      connectedBanner.hidden = false;
    } else if (state.syncStatus === "syncing") {
      label.textContent = "Syncing…";
      connectedBanner.hidden = true;
    } else {
      btn.classList.add("is-error");
      label.textContent = "Sync error";
      connectedBanner.hidden = true;
    }
  }

  function renderCategoryPills() {
    const container = document.getElementById("category-pills");
    if (!container) return;

    const pills = [{ id: "all", label: "All categories" }, ...CATEGORIES];
    container.innerHTML = pills
      .map((cat) => {
        const active = state.category === cat.id;
        const dot =
          cat.id !== "all"
            ? `<span class="cat-dot cat-dot--${escapeHtml(cat.id)}" aria-hidden="true"></span>`
            : "";
        return `
          <button
            type="button"
            class="cat-pill ${active ? "is-active" : ""}"
            data-category="${escapeHtml(cat.id)}"
            aria-pressed="${active ? "true" : "false"}"
          >
            ${dot}
            <span>${escapeHtml(cat.label)}</span>
          </button>
        `;
      })
      .join("");
  }

  function renderStatsAndCounts() {
    const all = getAllPrompts();
    let reviewed = 0;
    let totalUp = 0;
    let totalDown = 0;
    let coreCount = 0;
    let archCount = 0;
    let editorialCount = 0;
    let teamCount = 0;
    let topCount = 0;

    for (const p of all) {
      const s = getPromptStats(p.id);
      if (s.myVote) reviewed += 1;
      totalUp += s.up;
      totalDown += s.down;
      if (p.source === "core") coreCount += 1;
      else if (p.source === "archetype") archCount += 1;
      else if (p.source === "editorial") editorialCount += 1;
      else if (p.source === "team") teamCount += 1;
      if (s.net > 0) topCount += 1;
    }

    const total = all.length;
    const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0;

    document.getElementById("stat-reviewed").textContent = String(reviewed);
    document.getElementById("stat-total").textContent = String(total);
    document.getElementById("stat-up").textContent = String(totalUp);
    document.getElementById("stat-down").textContent = String(totalDown);
    document.getElementById("stat-team").textContent = String(teamCount);

    document.getElementById("progress-bar-fill").style.width = `${pct}%`;
    document.getElementById("progress-bar").setAttribute("aria-valuenow", String(pct));

    document.getElementById("count-all").textContent = String(total);
    document.getElementById("count-core").textContent = String(coreCount);
    document.getElementById("count-archetype").textContent = String(archCount);
    const editorialCountEl = document.getElementById("count-editorial");
    if (editorialCountEl) editorialCountEl.textContent = String(editorialCount);
    document.getElementById("count-team").textContent = String(teamCount);
    document.getElementById("count-top").textContent = String(topCount);

    document.querySelectorAll(".view-tab").forEach((tab) => {
      const isActive = tab.dataset.view === state.view;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  }

  function renderPromptList() {
    const container = document.getElementById("prompt-list");
    const countLabel = document.getElementById("results-count-label");
    const clearBtn = document.getElementById("clear-filters-btn");

    state.pendingListRender = false;

    // Belt-and-suspenders: if any note textarea inside the list is currently focused,
    // capture its draft and cursor selection before rebuilding the DOM so nothing is ever lost.
    let activeDraftSnapshot = null;
    const activeEl = document.activeElement;
    if (
      activeEl &&
      container.contains(activeEl) &&
      activeEl.dataset &&
      activeEl.dataset.noteInput
    ) {
      const activeId = activeEl.dataset.noteInput;
      setNoteDraft(activeId, activeEl.value);
      activeDraftSnapshot = {
        id: activeId,
        start: activeEl.selectionStart,
        end: activeEl.selectionEnd,
      };
    }

    const filtered = getFilteredPrompts();
    const hasFilters =
      state.view !== "all" ||
      state.category !== "all" ||
      state.bookType !== "all" ||
      state.search.trim() !== "";

    clearBtn.hidden = !hasFilters;
    countLabel.textContent =
      filtered.length === 1
        ? "Showing 1 prompt"
        : `Showing ${filtered.length} prompts`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No prompts match your current view</h3>
          <p>
            ${
              state.view === "team"
                ? "No new prompts have been suggested yet. Be the first to add one!"
                : state.view === "top"
                  ? "Upvote a few favorite prompts to see the top-voted shortlist here."
                  : "Try clearing a filter or searching for a different keyword."
            }
          </p>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            ${
              hasFilters
                ? `<button type="button" class="btn btn-secondary" data-action="reset-filters">Show all prompts</button>`
                : ""
            }
            <button type="button" class="btn btn-primary" data-action="open-add">Suggest a prompt</button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((p) => {
        const stats = getPromptStats(p.id);
        const catLabel = CATEGORY_MAP.get(p.category) || "General";
        const bookLabel = BOOK_TYPE_MAP.get(p.bookType) || "Core Library";
        const isDrawerOpen = state.openDrawers.has(p.id);

        const hasVariant = Boolean(p.proposedVariant);
        const followUps = Array.isArray(p.followUps) ? p.followUps : [];
        const hasEditorialCompanion = hasVariant || followUps.length > 0;
        const isFollowUpOpen = state.openFollowUps.has(p.id);
        const followUpBtnLabel = hasVariant
          ? "Alt wording & follow-ups"
          : `Follow-ups (${followUps.length})`;

        const hasDraft = Object.prototype.hasOwnProperty.call(state.noteDrafts, p.id);
        const textareaValue = hasDraft ? state.noteDrafts[p.id] : stats.myNote;
        const isPendingUpload = Object.prototype.hasOwnProperty.call(
          state.pendingUploads,
          p.id
        );

        const cardVoteClass =
          stats.myVote === "up"
            ? "is-voted-up"
            : stats.myVote === "down"
              ? "is-voted-down"
              : "";

        const scoreClass =
          stats.net > 0 ? "is-positive" : stats.net < 0 ? "is-negative" : "";
        const scoreDisplay = stats.net > 0 ? `+${stats.net}` : String(stats.net);

        const sourceBadge =
          p.source === "team"
            ? `<span class="badge badge--team">Suggested by ${escapeHtml(p.authorName || "Teammate")}</span>`
            : p.source === "editorial"
              ? `<span class="badge badge--editorial">New draft · ${escapeHtml(p.bookType === "core" ? "Memoir" : bookLabel)}</span>`
              : p.source === "archetype"
                ? `<span class="badge badge--source">${escapeHtml(bookLabel)}</span>`
                : `<span class="badge badge--source">Core library</span>`;

        const tagOptions =
          stats.myVote === "down"
            ? REASON_TAGS.down
            : stats.myVote === "up"
              ? REASON_TAGS.up
              : [...REASON_TAGS.up, ...REASON_TAGS.down];

        const noteCount = stats.notes.length;
        const noteBtnLabel = hasDraft
          ? "Unsaved draft"
          : noteCount > 0
            ? `${noteCount} ${noteCount === 1 ? "note" : "notes"} / rewrite`
            : "Add note or rewrite";

        const draftStatusClass = hasDraft || isPendingUpload
          ? "is-unsaved"
          : stats.myNote
            ? "is-synced"
            : "";
        const draftStatusText = hasDraft
          ? 'Draft saved locally · Click "Save note" (or ⌘/Ctrl+Enter) to upload'
          : isPendingUpload
            ? "Saved locally · Will upload automatically when reconnected"
            : stats.myNote
              ? state.syncUrl
                ? "Uploaded to shared sheet"
                : "Saved in this browser"
              : "";

        return `
          <article class="prompt-card ${cardVoteClass}" data-prompt-id="${escapeHtml(p.id)}">
            <div class="prompt-card-main">
              <div class="vote-rail" role="group" aria-label="Vote on this prompt">
                <button
                  type="button"
                  class="vote-btn vote-btn--up ${stats.myVote === "up" ? "is-active" : ""}"
                  data-action="vote"
                  data-vote="up"
                  data-id="${escapeHtml(p.id)}"
                  aria-pressed="${stats.myVote === "up" ? "true" : "false"}"
                  title="Upvote — keep this prompt"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="${stats.myVote === "up" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M7 10v12" />
                    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
                  </svg>
                </button>

                <span class="vote-score ${scoreClass}" title="${stats.up} upvotes, ${stats.down} flags">
                  ${escapeHtml(scoreDisplay)}
                </span>

                <button
                  type="button"
                  class="vote-btn vote-btn--down ${stats.myVote === "down" ? "is-active" : ""}"
                  data-action="vote"
                  data-vote="down"
                  data-id="${escapeHtml(p.id)}"
                  aria-pressed="${stats.myVote === "down" ? "true" : "false"}"
                  title="Flag — cut or rewrite this prompt"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="${stats.myVote === "down" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17 14V2" />
                    <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z" />
                  </svg>
                </button>

                ${
                  stats.total > 0
                    ? `<span class="vote-breakdown">${stats.up}↑ ${stats.down}↓</span>`
                    : ""
                }
              </div>

              <div class="prompt-body">
                <div class="prompt-badges">
                  <span class="badge badge--cat-${escapeHtml(p.category)}">${escapeHtml(catLabel)}</span>
                  ${sourceBadge}
                </div>

                <h2 class="prompt-question">${escapeHtml(p.question)}</h2>
                ${p.hint ? `<p class="prompt-hint">${escapeHtml(p.hint)}</p>` : ""}

                <div class="prompt-footer">
                  <div class="prompt-footer-left">
                    <button
                      type="button"
                      class="inline-action ${hasDraft ? "has-draft" : noteCount > 0 ? "has-content" : ""}"
                      data-action="toggle-drawer"
                      data-id="${escapeHtml(p.id)}"
                      aria-expanded="${isDrawerOpen ? "true" : "false"}"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      <span>${escapeHtml(noteBtnLabel)}</span>
                    </button>
                    ${
                      hasEditorialCompanion
                        ? `
                          <button
                            type="button"
                            class="inline-action ${hasVariant ? "has-variant" : ""}"
                            data-action="toggle-followups"
                            data-id="${escapeHtml(p.id)}"
                            aria-expanded="${isFollowUpOpen ? "true" : "false"}"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M12 3l1.9 4.6L19 9.5l-4.6 1.9L12 16l-1.9-4.6L5 9.5l4.6-1.9L12 3z" />
                            </svg>
                            <span>${escapeHtml(followUpBtnLabel)}</span>
                          </button>
                        `
                        : ""
                    }
                  </div>
                  <span class="prompt-id-tag">${escapeHtml(p.id)}</span>
                </div>

                ${
                  hasEditorialCompanion
                    ? `
                      <div class="editorial-panel" ${isFollowUpOpen ? "" : "hidden"}>
                        ${
                          hasVariant
                            ? `
                              <div class="variant-box">
                                <p class="drawer-label">Suggested alternate wording</p>
                                <p class="variant-question">${escapeHtml(p.proposedVariant)}</p>
                                <p class="variant-note">Compare against the current wording above — mention which you prefer in your notes.</p>
                              </div>
                            `
                            : ""
                        }
                        ${
                          followUps.length > 0
                            ? `
                              <div>
                                <p class="drawer-label">Adaptive follow-up examples</p>
                                <ul class="followup-list">
                                  ${followUps
                                    .map(
                                      (f) => `
                                        <li class="followup-item">
                                          ${f.condition ? `<span class="followup-cond">${escapeHtml(f.condition)}</span>` : ""}
                                          <span class="followup-q">${escapeHtml(f.question)}</span>
                                        </li>
                                      `
                                    )
                                    .join("")}
                                </ul>
                              </div>
                              <p class="followup-caption">Examples only — ask one at a time based on what the storyteller actually shares.</p>
                            `
                            : ""
                        }
                      </div>
                    `
                    : ""
                }

                <div class="note-drawer" ${isDrawerOpen ? "" : "hidden"}>
                  <div>
                    <p class="drawer-label">Quick feedback tags</p>
                    <div class="tag-picker">
                      ${tagOptions
                        .map((opt) => {
                          const selected = stats.myTags.includes(opt.id);
                          return `
                            <button
                              type="button"
                              class="reason-chip ${selected ? "is-selected" : ""}"
                              data-action="toggle-tag"
                              data-id="${escapeHtml(p.id)}"
                              data-tag="${escapeHtml(opt.id)}"
                              aria-pressed="${selected ? "true" : "false"}"
                            >
                              ${escapeHtml(opt.label)}
                            </button>
                          `;
                        })
                        .join("")}
                    </div>
                  </div>

                  <div>
                    <p class="drawer-label">Your note or suggested rewrite</p>
                    <div class="note-form-row">
                      <textarea
                        class="textarea-input"
                        rows="2"
                        maxlength="800"
                        data-note-input="${escapeHtml(p.id)}"
                        placeholder="Suggest tighter wording, a follow-up question, or explain why to keep/cut..."
                      >${escapeHtml(textareaValue)}</textarea>
                      <button
                        type="button"
                        class="btn btn-primary btn-sm"
                        data-action="save-note"
                        data-id="${escapeHtml(p.id)}"
                      >
                        Save note
                      </button>
                    </div>
                    <p class="note-draft-status ${draftStatusClass}" data-draft-status="${escapeHtml(p.id)}">${escapeHtml(draftStatusText)}</p>
                  </div>

                  ${
                    stats.notes.length > 0
                      ? `
                        <div class="team-notes-list">
                          <p class="drawer-label" style="margin-bottom: 2px;">Team feedback (${stats.notes.length})</p>
                          ${stats.notes
                            .map((n) => {
                              const voteBadge =
                                n.vote === "up"
                                  ? `<span class="team-note-vote-up">Upvoted</span>`
                                  : n.vote === "down"
                                    ? `<span class="team-note-vote-down">Flagged</span>`
                                    : "";
                              const tagsHtml =
                                n.tags && n.tags.length > 0
                                  ? `<div class="team-note-tags">${n.tags
                                      .map(
                                        (t) =>
                                          `<span class="mini-tag">${escapeHtml(TAG_LABEL_MAP.get(t) || t)}</span>`
                                      )
                                      .join("")}</div>`
                                  : "";
                              return `
                                <div class="team-note-item">
                                  <div class="team-note-head">
                                    <span class="team-note-author">${escapeHtml(n.reviewerName || "Teammate")}${n.isMine ? " (you)" : ""}</span>
                                    ${voteBadge}
                                  </div>
                                  ${tagsHtml}
                                  ${n.note ? `<p class="team-note-text">${escapeHtml(n.note)}</p>` : ""}
                                </div>
                              `;
                            })
                            .join("")}
                        </div>
                      `
                      : ""
                  }
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (activeDraftSnapshot) {
      const restored = container.querySelector(
        `[data-note-input="${CSS.escape(activeDraftSnapshot.id)}"]`
      );
      if (restored) {
        restored.focus({ preventScroll: true });
        try {
          restored.setSelectionRange(
            activeDraftSnapshot.start,
            activeDraftSnapshot.end
          );
        } catch {
          // Ignore selection restore issues
        }
      }
    }
  }

  function renderAll() {
    renderStatsAndCounts();
    renderCategoryPills();
    renderPromptList();
  }

  // ========================================================================
  // Export, Digest & Local Preview Import
  // ========================================================================

  function buildExportRows() {
    return getAllPrompts().map((p) => {
      const s = getPromptStats(p.id);
      const allTags = Array.from(
        new Set(s.notes.flatMap((n) => n.tags || []).map((t) => TAG_LABEL_MAP.get(t) || t))
      );
      const notesSummary = s.notes
        .filter((n) => n.note)
        .map((n) => `${n.reviewerName}: ${n.note}`)
        .join(" | ");

      return {
        id: p.id,
        source: p.source,
        bookType: BOOK_TYPE_MAP.get(p.bookType) || p.bookType,
        category: CATEGORY_MAP.get(p.category) || p.category,
        question: p.question,
        hint: p.hint || "",
        proposedVariant: p.proposedVariant || "",
        followUps: Array.isArray(p.followUps)
          ? p.followUps
              .map((f) =>
                f.condition ? `${f.condition}: ${f.question}` : f.question
              )
              .join(" | ")
          : "",
        author: p.authorName || "Default app library",
        upvotes: s.up,
        flags: s.down,
        netScore: s.net,
        myVote: s.myVote || "",
        tags: allTags.join("; "),
        notes: notesSummary,
      };
    });
  }

  function buildDigestText() {
    const rows = buildExportRows();
    const reviewer = state.reviewerName ? ` (${state.reviewerName})` : "";
    const top = rows
      .filter((r) => r.netScore > 0)
      .sort((a, b) => b.netScore - a.netScore)
      .slice(0, 12);
    const flagged = rows
      .filter((r) => r.flags > 0)
      .sort((a, b) => b.flags - a.flags);
    const suggested = rows.filter((r) => r.source === "team");

    const lines = [
      `Living Legacies — Prompt Library Editorial Summary${reviewer}`,
      `Generated: ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
      "",
      `TOP VOTED PROMPTS (${top.length}):`,
      ...(top.length
        ? top.map((r) => `- [+${r.netScore}] (${r.category}) ${r.question}`)
        : ["- None upvoted yet"]),
      "",
      `FLAGGED / NEEDS REWRITE (${flagged.length}):`,
      ...(flagged.length
        ? flagged.map(
            (r) =>
              `- [${r.flags} flag${r.flags === 1 ? "" : "s"}] ${r.question}${
                r.tags ? ` — Tags: ${r.tags}` : ""
              }${r.notes ? ` — Notes: ${r.notes}` : ""}`
          )
        : ["- None flagged yet"]),
      "",
      `NEW TEAM SUGGESTIONS (${suggested.length}):`,
      ...(suggested.length
        ? suggested.map(
            (r) =>
              `- (${r.category} · ${r.bookType}) "${r.question}"${
                r.hint ? ` [Hint: ${r.hint}]` : ""
              } — by ${r.author}`
          )
        : ["- No new prompts suggested yet"]),
    ];

    return lines.join("\n");
  }

  function csvCell(val) {
    const str = String(val == null ? "" : val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleDownloadCsv() {
    const rows = buildExportRows();
    const headers = [
      "ID",
      "Source",
      "Book Type",
      "Category",
      "Question",
      "Hint",
      "Proposed Alternate Wording",
      "Follow-up Examples",
      "Author",
      "Upvotes",
      "Flags",
      "Net Score",
      "My Vote",
      "Tags",
      "Notes & Rewrites",
    ];
    const csvLines = [
      headers.map(csvCell).join(","),
      ...rows.map((r) =>
        [
          r.id,
          r.source,
          r.bookType,
          r.category,
          r.question,
          r.hint,
          r.proposedVariant,
          r.followUps,
          r.author,
          r.upvotes,
          r.flags,
          r.netScore,
          r.myVote,
          r.tags,
          r.notes,
        ]
          .map(csvCell)
          .join(",")
      ),
    ];

    const dateTag = new Date().toISOString().slice(0, 10);
    downloadFile(
      `living-legacies-prompt-review-${dateTag}.csv`,
      csvLines.join("\r\n"),
      "text/csv;charset=utf-8;"
    );
    showToast("CSV downloaded");
  }

  function handleDownloadJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      reviewerName: state.reviewerName || null,
      syncMode: state.syncUrl ? "google-sheet" : "local",
      prompts: buildExportRows(),
    };
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadFile(
      `living-legacies-prompt-review-${dateTag}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8;"
    );
    showToast("JSON snapshot downloaded");
  }

  async function handleImportJson(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.prompts)
          ? parsed.prompts
          : null;

      if (!rawList || rawList.length === 0) {
        showToast("JSON must be an array of prompts with a 'question' field");
        return;
      }

      const normalized = rawList
        .map((item, idx) => ({
          id: String(item.id || `imported-${idx + 1}`),
          source: item.source === "archetype" ? "archetype" : "core",
          bookType: BOOK_TYPE_MAP.has(item.bookType) ? item.bookType : "core",
          category: CATEGORY_MAP.has(item.category) ? item.category : "childhood",
          question: String(item.question || "").trim(),
          hint: String(item.hint || "").trim(),
        }))
        .filter((p) => p.question.length > 0);

      if (normalized.length === 0) {
        showToast("No valid prompts found in file");
        return;
      }

      state.basePrompts = normalized;
      saveJson(STORAGE_KEYS.customLibrary, normalized);
      renderAll();
      closeModal("export-modal");
      showToast(`Loaded ${normalized.length} prompts for local preview`);
    } catch {
      showToast("Could not parse JSON file");
    }
  }

  // ========================================================================
  // Modals & Event Wiring
  // ========================================================================

  function renderReviewerPicker() {
    const loadingEl = document.getElementById("reviewer-picker-loading");
    const sectionEl = document.getElementById("existing-reviewers-section");
    const listEl = document.getElementById("reviewer-picker-list");
    const dividerEl = document.getElementById("reviewer-divider");
    const titleEl = document.getElementById("reviewer-modal-title");
    const subtitleEl = document.getElementById("reviewer-modal-subtitle");
    const inputLabelEl = document.getElementById("reviewer-input-label");
    const submitBtn = document.getElementById("reviewer-submit-btn");
    const closeBtn = document.getElementById("reviewer-close-btn");
    const cancelBtn = document.getElementById("reviewer-cancel-btn");

    if (!listEl) return;

    const isRequiredGate = !state.reviewerName;
    if (closeBtn) closeBtn.hidden = isRequiredGate;
    if (cancelBtn) cancelBtn.hidden = isRequiredGate;

    if (titleEl) {
      titleEl.textContent = isRequiredGate
        ? "Who’s reviewing today?"
        : "Switch reviewer";
    }
    if (subtitleEl) {
      subtitleEl.textContent = isRequiredGate
        ? "Choose your name or add yourself so your votes, notes, and prompt ideas stay in sync across devices."
        : "Pick another person or add a new name to sync their votes on this device.";
    }
    if (submitBtn) {
      submitBtn.textContent = isRequiredGate ? "Start reviewing" : "Switch name";
    }

    const reviewers = getKnownReviewers();
    const isInitialLoading =
      Boolean(state.syncUrl) &&
      state.syncStatus === "syncing" &&
      !state.remoteState;

    if (loadingEl) loadingEl.hidden = !isInitialLoading;

    if (reviewers.length > 0) {
      sectionEl.hidden = false;
      dividerEl.hidden = false;
      if (inputLabelEl) inputLabelEl.textContent = "Add a new name";

      listEl.innerHTML = reviewers
        .map((r) => {
          const isCurrent = r.id === state.reviewerId && Boolean(state.reviewerName);
          const sub = isCurrent
            ? "Currently selected"
            : r.voteCount > 0
              ? `${r.voteCount} ${r.voteCount === 1 ? "vote" : "votes"}`
              : "Tap to continue";
          return `
            <button
              type="button"
              class="reviewer-option ${isCurrent ? "is-current" : ""}"
              data-pick-reviewer-id="${escapeHtml(r.id)}"
              data-pick-reviewer-name="${escapeHtml(r.name)}"
            >
              <span class="reviewer-avatar" aria-hidden="true">${escapeHtml(getInitials(r.name))}</span>
              <span class="reviewer-meta">
                <span class="reviewer-option-name">${escapeHtml(r.name)}</span>
                <span class="reviewer-option-sub">${escapeHtml(sub)}</span>
              </span>
            </button>
          `;
        })
        .join("");
    } else {
      sectionEl.hidden = true;
      dividerEl.hidden = true;
      if (inputLabelEl) inputLabelEl.textContent = "Your name";
      listEl.innerHTML = "";
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";

    if (id === "export-modal") {
      document.getElementById("digest-preview").textContent = buildDigestText();
    } else if (id === "sync-modal") {
      document.getElementById("sync-url-input").value = state.syncUrl || "";
      updateSyncUI();
    } else if (id === "reviewer-modal") {
      renderReviewerPicker();
      const input = document.getElementById("reviewer-name-input");
      input.value = "";
      window.setTimeout(() => input.focus(), 40);
    } else if (id === "add-modal") {
      const authorInput = document.getElementById("new-author");
      if (state.reviewerName) {
        authorInput.value = state.reviewerName;
      }
      window.setTimeout(() => document.getElementById("new-question").focus(), 40);
    }
  }

  function closeModal(id, force) {
    // Keep the welcome identity gate open on first visit until a reviewer is chosen
    if (id === "reviewer-modal" && !state.reviewerName && !force) {
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    const anyOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some(
      (m) => !m.hidden
    );
    if (!anyOpen) document.body.style.overflow = "";
  }

  function populateSelects() {
    const bookFilter = document.getElementById("book-type-filter");
    const newBookType = document.getElementById("new-book-type");
    const newCategory = document.getElementById("new-category");

    bookFilter.innerHTML =
      `<option value="all">All book types</option>` +
      BOOK_TYPES.map(
        (b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.label)}</option>`
      ).join("");

    newBookType.innerHTML = BOOK_TYPES.map(
      (b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.label)}</option>`
    ).join("");

    newCategory.innerHTML = CATEGORIES.map(
      (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`
    ).join("");
  }

  function resetFilters() {
    state.view = "all";
    state.category = "all";
    state.bookType = "all";
    state.search = "";
    document.getElementById("search-input").value = "";
    document.getElementById("book-type-filter").value = "all";
    renderAll();
  }

  function bindEvents() {
    // Header & Hero buttons
    document
      .getElementById("open-add-btn")
      .addEventListener("click", () => openModal("add-modal"));
    const heroAddBtn = document.getElementById("hero-add-btn");
    if (heroAddBtn) {
      heroAddBtn.addEventListener("click", () => openModal("add-modal"));
    }
    document
      .getElementById("open-export-btn")
      .addEventListener("click", () => openModal("export-modal"));
    document
      .getElementById("reviewer-btn")
      .addEventListener("click", () => openModal("reviewer-modal"));
    document
      .getElementById("sync-status-btn")
      .addEventListener("click", () => openModal("sync-modal"));
    document
      .getElementById("refresh-sync-btn")
      .addEventListener("click", () => void fetchRemoteState(false));

    // View tabs
    document.querySelectorAll(".view-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.view = tab.dataset.view || "all";
        renderAll();
      });
    });

    // Category pills (delegated)
    document.getElementById("category-pills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      state.category = btn.dataset.category || "all";
      renderAll();
    });

    // Search, book type, sort
    document.getElementById("search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderPromptList();
    });

    document.getElementById("book-type-filter").addEventListener("change", (e) => {
      state.bookType = e.target.value;
      renderPromptList();
    });

    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderPromptList();
    });

    document
      .getElementById("clear-filters-btn")
      .addEventListener("click", resetFilters);

    // Prompt list delegated actions
    const promptListEl = document.getElementById("prompt-list");

    promptListEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === "vote" && id) {
        if (!state.reviewerName) {
          openModal("reviewer-modal");
          return;
        }
        handleVote(id, btn.dataset.vote);
      } else if (action === "toggle-drawer" && id) {
        if (state.openDrawers.has(id)) state.openDrawers.delete(id);
        else state.openDrawers.add(id);
        renderPromptList();
      } else if (action === "toggle-followups" && id) {
        if (state.openFollowUps.has(id)) state.openFollowUps.delete(id);
        else state.openFollowUps.add(id);
        renderPromptList();
      } else if (action === "toggle-tag" && id) {
        if (!state.reviewerName) {
          openModal("reviewer-modal");
          return;
        }
        handleToggleReasonTag(id, btn.dataset.tag);
      } else if (action === "save-note" && id) {
        if (!state.reviewerName) {
          openModal("reviewer-modal");
          return;
        }
        const input = document.querySelector(`[data-note-input="${CSS.escape(id)}"]`);
        handleSaveNote(id, input ? input.value : "");
      } else if (action === "reset-filters") {
        resetFilters();
      } else if (action === "open-add") {
        openModal("add-modal");
      }
    });

    // Save note drafts locally on every keystroke so mid-thought text is never lost
    promptListEl.addEventListener("input", (e) => {
      const textarea = e.target.closest("[data-note-input]");
      if (!textarea) return;
      const id = textarea.dataset.noteInput;
      if (!id) return;
      const hasUnsaved = setNoteDraft(id, textarea.value);
      const statusEl = promptListEl.querySelector(
        `[data-draft-status="${CSS.escape(id)}"]`
      );
      if (statusEl) {
        statusEl.className = `note-draft-status ${
          hasUnsaved
            ? "is-unsaved"
            : state.myVotes[id] && state.myVotes[id].note
              ? "is-synced"
              : ""
        }`;
        statusEl.textContent = hasUnsaved
          ? 'Draft saved locally · Click "Save note" (or ⌘/Ctrl+Enter) to upload'
          : state.myVotes[id] && state.myVotes[id].note
            ? state.syncUrl
              ? "Uploaded to shared sheet"
              : "Saved in this browser"
            : "";
      }
    });

    // Allow Cmd/Ctrl+Enter inside a note textarea to save & upload immediately
    promptListEl.addEventListener("keydown", (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key !== "Enter") return;
      const textarea = e.target.closest("[data-note-input]");
      if (!textarea) return;
      e.preventDefault();
      const id = textarea.dataset.noteInput;
      if (!id) return;
      if (!state.reviewerName) {
        openModal("reviewer-modal");
        return;
      }
      handleSaveNote(id, textarea.value);
    });

    // If a background 30s poll arrived while the reviewer was typing, apply it gently once focus leaves
    promptListEl.addEventListener("focusout", (e) => {
      if (!state.pendingListRender) return;
      if (!e.target.closest("[data-note-input]")) return;
      window.setTimeout(() => {
        if (state.pendingListRender && !isTypingInPromptList()) {
          renderPromptList();
        }
      }, 180);
    });

    // Add prompt form
    document
      .getElementById("add-prompt-form")
      .addEventListener("submit", handleAddPrompt);

    document.getElementById("new-question").addEventListener("input", (e) => {
      document.getElementById("question-char-count").textContent = String(
        e.target.value.length
      );
    });

    // Reviewer picker card click (delegated)
    document
      .getElementById("reviewer-picker-list")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pick-reviewer-id]");
        if (!btn) return;
        const pickedId = btn.dataset.pickReviewerId;
        const pickedName = btn.dataset.pickReviewerName;
        void selectReviewer(pickedId, pickedName);
      });

    // Reviewer add-new-name form
    document.getElementById("reviewer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("reviewer-name-input");
      const val = input.value.trim();
      if (!val) {
        showToast("Please enter your name or pick one from the list");
        input.focus();
        return;
      }
      void selectReviewer("", val);
    });

    // Export modal buttons
    document
      .getElementById("download-csv-btn")
      .addEventListener("click", handleDownloadCsv);
    document
      .getElementById("download-json-btn")
      .addEventListener("click", handleDownloadJson);
    document.getElementById("copy-digest-btn").addEventListener("click", async () => {
      const text = buildDigestText();
      try {
        await navigator.clipboard.writeText(text);
        showToast("Summary copied to clipboard");
      } catch {
        showToast("Select and copy the summary text below");
      }
    });

    document.getElementById("import-json-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      void handleImportJson(file);
      e.target.value = "";
    });

    document.getElementById("reset-local-btn").addEventListener("click", () => {
      if (
        !window.confirm(
          "Clear your local votes, notes, and any locally previewed prompt file from this browser?"
        )
      ) {
        return;
      }
      state.myVotes = {};
      state.noteDrafts = {};
      state.pendingUploads = {};
      state.localPrompts = [];
      state.basePrompts = Array.isArray(window.DEFAULT_PROMPTS)
        ? window.DEFAULT_PROMPTS
        : [];
      saveJson(STORAGE_KEYS.myVotes, {});
      saveJson(STORAGE_KEYS.noteDrafts, {});
      saveJson(STORAGE_KEYS.pendingUploads, {});
      saveJson(STORAGE_KEYS.localPrompts, []);
      saveString(STORAGE_KEYS.customLibrary, "");
      renderAll();
      document.getElementById("digest-preview").textContent = buildDigestText();
      showToast("Local browser state cleared");
    });

    // Sync modal actions
    document.getElementById("save-sync-url-btn").addEventListener("click", async () => {
      const raw = document.getElementById("sync-url-input").value.trim();
      if (!raw) {
        state.syncUrl = "";
        state.remoteState = null;
        state.syncStatus = "local";
        saveString(STORAGE_KEYS.syncUrl, "");
        updateSyncUI();
        renderAll();
        showToast("Switched to Local mode");
        return;
      }

      if (!isValidHttpUrl(raw)) {
        showToast("Please paste a valid https:// Google Apps Script URL");
        return;
      }

      state.syncUrl = raw;
      saveString(STORAGE_KEYS.syncUrl, raw);
      const ok = await fetchRemoteState(false);
      if (ok) startPolling();
    });

    document.getElementById("disconnect-sync-btn").addEventListener("click", () => {
      state.syncUrl = "";
      state.remoteState = null;
      state.syncStatus = "local";
      saveString(STORAGE_KEYS.syncUrl, "");
      document.getElementById("sync-url-input").value = "";
      if (state.pollTimer) window.clearInterval(state.pollTimer);
      updateSyncUI();
      renderAll();
      showToast("Disconnected Google Sheet — now in Local mode");
    });

    document
      .getElementById("copy-share-link-btn")
      .addEventListener("click", async () => {
        const val = document.getElementById("share-sync-link").value;
        try {
          await navigator.clipboard.writeText(val);
          showToast("Team share link copied");
        } catch {
          showToast("Copy the link from the box above");
        }
      });

    document
      .getElementById("copy-apps-script-btn")
      .addEventListener("click", async () => {
        try {
          const res = await fetch("google-apps-script.gs");
          if (!res.ok) throw new Error("Failed to load script");
          const code = await res.text();
          await navigator.clipboard.writeText(code);
          showToast("Google Apps Script copied — paste into Extensions → Apps Script");
        } catch {
          showToast("Open google-apps-script.gs to copy the code");
        }
      });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach((m) => {
          if (!m.hidden) closeModal(m.id);
        });
      }
    });
  }

  // ========================================================================
  // Initialize
  // ========================================================================

  populateSelects();
  updateReviewerUI();
  updateSyncUI();
  bindEvents();
  renderAll();

  if (!state.reviewerName) {
    openModal("reviewer-modal");
  }

  if (state.syncUrl) {
    void fetchRemoteState(true);
    startPolling();
  }
})();
