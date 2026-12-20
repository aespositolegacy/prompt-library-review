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
    addModalAuthorId: "",
    addModalAuthorName: "",
    deck: {
      open: false,
      mode: "unreviewed",
      queue: [],
      index: 0,
      skippedIds: [],
      history: [],
      sessionReviewed: 0,
      sessionKept: 0,
      sessionFlagged: 0,
      sessionNoted: 0,
      feedbackOpen: false,
      followUpsOpen: false,
      pendingTags: [],
      animating: false,
    },
    book: {
      open: false,
      page: 1,
      thumbsBuilt: false,
      lastDir: null,
      lastSingleMode: null,
    },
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

  const RESERVED_OBJECT_KEYS = new Set([
    "__proto__",
    "constructor",
    "prototype",
    "toString",
    "valueOf",
    "hasOwnProperty",
  ]);

  function isSafeKey(key) {
    return typeof key === "string" && key.length > 0 && !RESERVED_OBJECT_KEYS.has(key);
  }

  function loadJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (parsed == null) return fallback;
      if (Array.isArray(fallback)) {
        if (!Array.isArray(parsed)) return fallback;
        return parsed.filter((item) => item && typeof item === "object" && !Array.isArray(item));
      }
      if (typeof fallback === "object" && fallback !== null) {
        if (typeof parsed !== "object" || Array.isArray(parsed)) return fallback;
        const clean = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (isSafeKey(k)) clean[k] = v;
        }
        return clean;
      }
      return parsed;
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

  function normalizeReviewerName(name) {
    return String(name || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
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
    const custom = loadJson(STORAGE_KEYS.customLibrary, []);
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    return Array.isArray(window.DEFAULT_PROMPTS) ? window.DEFAULT_PROMPTS : [];
  }

  function isValidGoogleAppsScriptUrl(str) {
    try {
      const u = new URL(str);
      if (u.protocol !== "https:") return false;
      const host = u.hostname.toLowerCase();
      return (
        host === "script.google.com" &&
        /^\/macros\/(?:u\/\d+\/)?s\/[A-Za-z0-9_-]+\/exec$/i.test(u.pathname)
      );
    } catch {
      return false;
    }
  }

  function resolveInitialSyncUrl() {
    const fromConfig = String(CONFIG.syncUrl || "").trim();
    if (fromConfig && isValidGoogleAppsScriptUrl(fromConfig)) {
      // Clear any stale localStorage URL override when the repo ships a configured syncUrl
      const stored = loadString(STORAGE_KEYS.syncUrl, "").trim();
      if (stored && stored !== fromConfig) {
        saveString(STORAGE_KEYS.syncUrl, "");
      }
      return fromConfig;
    }
    const stored = loadString(STORAGE_KEYS.syncUrl, "").trim();
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = (params.get("sync") || "").trim();
      if (fromQuery && isValidGoogleAppsScriptUrl(fromQuery)) {
        if (fromQuery === stored) return fromQuery;
        const confirmed =
          typeof window.confirm === "function" &&
          window.confirm(
            `Connect this board to the shared Google Sheet sync endpoint?\n\n${fromQuery}`
          );
        if (confirmed) {
          saveString(STORAGE_KEYS.syncUrl, fromQuery);
          return fromQuery;
        }
      }
    } catch {
      // Ignore URL parse issues
    }
    if (stored && isValidGoogleAppsScriptUrl(stored)) return stored;
    return "";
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
    const byName = new Map();

    function addEntry(id, name, voteCount, priority) {
      const cleanName = String(name || "")
        .trim()
        .replace(/\s+/g, " ");
      const nameKey = normalizeReviewerName(cleanName);
      if (!nameKey || nameKey === "teammate" || nameKey === "anonymous") {
        return;
      }
      const explicitId = String(id || "").trim();
      const cleanId = explicitId || makePersonId(cleanName);
      if (!cleanId) return;

      const prio = Number(priority) || 1;
      const votes = Number(voteCount) || 0;
      const existing = byName.get(nameKey);

      if (!existing) {
        byName.set(nameKey, {
          id: cleanId,
          name: cleanName,
          voteCount: votes,
          _priority: prio,
        });
      } else {
        // Keep the canonical server ID (e.g., an active vote ID) over synthesized fallback IDs
        if (prio > existing._priority && explicitId) {
          existing.id = explicitId;
          existing._priority = prio;
        }
        if (votes > existing.voteCount) {
          existing.voteCount = votes;
        }
      }
    }

    if (state.remoteState) {
      if (Array.isArray(state.remoteState.reviewers)) {
        for (const r of state.remoteState.reviewers) {
          addEntry(r.id, r.name, r.voteCount, 3);
        }
      }
      // Fallback: derive people from notes & custom prompts even on v1 Apps Script
      const votes = state.remoteState.votes || {};
      for (const v of Object.values(votes)) {
        if (v && Array.isArray(v.notes)) {
          for (const n of v.notes) {
            addEntry(n.reviewerId, n.reviewerName, 0, n.reviewerId ? 3 : 1);
          }
        }
      }
      const customPrompts = state.remoteState.customPrompts || [];
      for (const p of customPrompts) {
        addEntry(p.reviewerId, p.authorName, 0, p.reviewerId ? 2 : 1);
      }
    }

    if (state.reviewerName && state.reviewerId) {
      addEntry(state.reviewerId, state.reviewerName, 0, 2);
    }

    if (Array.isArray(state.localKnownReviewers)) {
      for (const r of state.localKnownReviewers) {
        addEntry(r.id, r.name, r.voteCount || 0, 1);
      }
    }

    return Array.from(byName.values())
      .map(({ id, name, voteCount }) => ({ id, name, voteCount }))
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  }

  function findReviewerMatches(rawInput) {
    const q = normalizeReviewerName(rawInput);
    if (!q) return { exact: null, partial: [] };
    const reviewers = getKnownReviewers();
    const exact =
      reviewers.find((r) => normalizeReviewerName(r.name) === q) || null;
    if (exact) return { exact, partial: [exact] };
    if (q.length < 2) return { exact: null, partial: [] };
    const partial = reviewers.filter((r) => {
      const rn = normalizeReviewerName(r.name);
      return rn.includes(q) || q.includes(rn);
    });
    return { exact: null, partial };
  }

  function rememberLocalReviewer(id, name) {
    const cleanName = String(name || "")
      .trim()
      .replace(/\s+/g, " ");
    const nameKey = normalizeReviewerName(cleanName);
    if (!id || !nameKey) return;
    const list = Array.isArray(state.localKnownReviewers)
      ? [...state.localKnownReviewers]
      : [];
    const idx = list.findIndex(
      (r) => r.id === id || normalizeReviewerName(r.name) === nameKey
    );
    if (idx === -1) {
      list.push({ id, name: cleanName });
    } else {
      list[idx].id = id;
      list[idx].name = cleanName;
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
      renderAddAuthorPicker();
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
      renderAddAuthorPicker();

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
      renderAddAuthorPicker();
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
    if (state.reviewerId && state.inFlightPosts === 0 && data.myVotes && typeof data.myVotes === "object") {
      const nextMine = {};
      for (const [promptId, rec] of Object.entries(data.myVotes)) {
        if (promptId === "__reviewer__" || !isSafeKey(promptId)) continue;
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
        if (!isSafeKey(promptId)) continue;
        if (Object.prototype.hasOwnProperty.call(state.myVotes, promptId) && state.myVotes[promptId]) {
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
        renderAddAuthorPicker();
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
    const cleanName = String(name || "")
      .trim()
      .replace(/\s+/g, " ");
    const normName = normalizeReviewerName(cleanName);
    if (!normName) return;

    const existingList = getKnownReviewers();
    const matched = existingList.find(
      (r) =>
        (id && r.id === id) ||
        normalizeReviewerName(r.name) === normName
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

    const opts = options || {};
    updateReviewerUI();
    if (!opts.skipClose) {
      closeModal("reviewer-modal", true);
    }
    renderAll();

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

    if (!opts.quietToast) {
      const syncedCount = Object.values(state.myVotes).filter((v) => v && v.vote).length;
      if (matched && syncedCount > 0) {
        showToast(`Welcome back, ${finalName} — synced ${syncedCount} ${syncedCount === 1 ? "vote" : "votes"}`);
      } else {
        showToast(`Reviewing as ${finalName}`);
      }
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
    const typedAuthor = authorEl.value.trim().replace(/\s+/g, " ");

    if (!question) {
      questionEl.focus();
      return;
    }

    // Resolve author against existing profiles first so we never create a duplicate profile
    let chosenId = "";
    let chosenName = "";
    if (typedAuthor) {
      const { exact } = findReviewerMatches(typedAuthor);
      if (exact) {
        chosenId = exact.id;
        chosenName = exact.name;
      } else {
        chosenId = makePersonId(typedAuthor);
        chosenName = typedAuthor;
      }
    } else if (state.addModalAuthorId && state.addModalAuthorName) {
      chosenId = state.addModalAuthorId;
      chosenName = state.addModalAuthorName;
    } else if (state.reviewerId && state.reviewerName) {
      chosenId = state.reviewerId;
      chosenName = state.reviewerName;
    }

    if (!chosenName || !chosenId) {
      showToast("Please choose your existing name or enter a new one");
      authorEl.focus();
      return;
    }

    const switchingProfile = chosenId !== state.reviewerId;
    if (switchingProfile || chosenName !== state.reviewerName) {
      state.reviewerId = chosenId;
      state.reviewerName = chosenName;
      saveString(STORAGE_KEYS.reviewerId, chosenId);
      saveString(STORAGE_KEYS.reviewerName, chosenName);
      rememberLocalReviewer(chosenId, chosenName);
      if (switchingProfile) {
        state.myVotes = {};
        state.noteDrafts = {};
        state.pendingUploads = {};
        saveJson(STORAGE_KEYS.myVotes, {});
        saveJson(STORAGE_KEYS.noteDrafts, {});
        saveJson(STORAGE_KEYS.pendingUploads, {});
      }
      updateReviewerUI();
    }

    const authorName = chosenName;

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
      reviewerId: chosenId,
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
    authorEl.value = "";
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
    showToast(`Prompt added as ${authorName}`);

    if (state.syncUrl) {
      void postToSheet({
        type: "add_prompt",
        id: newPrompt.id,
        category: newPrompt.category,
        bookType: newPrompt.bookType,
        question: newPrompt.question,
        hint: newPrompt.hint,
        authorName: newPrompt.authorName,
        reviewerId: chosenId,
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
        const appRewriteText = Array.isArray(p.appRewrites)
          ? p.appRewrites
              .map((r) => `${r.label || ""} ${r.question || ""} ${r.hint || ""} ${r.note || ""}`)
              .join(" ")
          : "";
        const hay = [
          p.question,
          p.hint,
          p.proposedVariant || "",
          appRewriteText,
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
    const unreviewed = Math.max(0, total - reviewed);
    const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0;

    document.getElementById("stat-reviewed").textContent = String(reviewed);
    document.getElementById("stat-total").textContent = String(total);
    document.getElementById("stat-up").textContent = String(totalUp);
    document.getElementById("stat-down").textContent = String(totalDown);
    document.getElementById("stat-team").textContent = String(teamCount);

    const heroBadge = document.getElementById("hero-review-badge");
    if (heroBadge) {
      heroBadge.textContent = unreviewed > 0 ? `${unreviewed} left` : "All caught up!";
    }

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
        const appRewrites = Array.isArray(p.appRewrites) ? p.appRewrites : [];
        const hasAppRewrites = appRewrites.length > 0;
        const followUps = Array.isArray(p.followUps) ? p.followUps : [];
        const hasEditorialCompanion = hasVariant || hasAppRewrites || followUps.length > 0;
        const isFollowUpOpen = state.openFollowUps.has(p.id);
        const followUpBtnLabel = hasVariant || hasAppRewrites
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
                          hasAppRewrites
                            ? appRewrites
                                .map(
                                  (rw) => `
                                    <div class="variant-box">
                                      <p class="drawer-label">${escapeHtml(rw.label || "LivingLegacies app variant")}</p>
                                      <p class="variant-question">${escapeHtml(rw.question || "")}</p>
                                      ${rw.hint ? `<p class="variant-note">Hint: ${escapeHtml(rw.hint)}</p>` : ""}
                                      ${rw.note ? `<p class="variant-note">${escapeHtml(rw.note)}</p>` : ""}
                                    </div>
                                  `
                                )
                                .join("")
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
    let str = String(val == null ? "" : val);
    if (/^[=+\-@\t\r]/.test(str.replace(/^\s+/, ""))) {
      str = "'" + str;
    }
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
    if (typeof file.size === "number" && file.size > 2 * 1024 * 1024) {
      showToast("JSON file is too large (max 2 MB)");
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object" && Array.isArray(parsed.prompts)
          ? parsed.prompts
          : null;

      if (!rawList || rawList.length === 0) {
        showToast("JSON must be an array of prompts with a 'question' field");
        return;
      }

      const normalized = rawList
        .filter((item) => item && typeof item === "object" && !Array.isArray(item))
        .slice(0, 1000)
        .map((item, idx) => ({
          id:
            String(item.id || `imported-${idx + 1}`)
              .replace(/[^a-zA-Z0-9_.-]/g, "")
              .replace(/^[-.]+/, "")
              .slice(0, 120) || `imported-${idx + 1}`,
          source: item.source === "archetype" ? "archetype" : "core",
          bookType: BOOK_TYPE_MAP.has(item.bookType) ? item.bookType : "core",
          category: CATEGORY_MAP.has(item.category) ? item.category : "childhood",
          question: String(item.question || "").trim().slice(0, 300),
          hint: String(item.hint || "").trim().slice(0, 240),
        }))
        .filter((p) => p.question.length > 0 && isSafeKey(p.id));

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

  function updateReviewerMatchFeedback() {
    const input = document.getElementById("reviewer-name-input");
    const listEl = document.getElementById("reviewer-picker-list");
    const hintEl = document.getElementById("reviewer-match-hint");
    if (!input || !listEl || !hintEl) return;

    const typed = input.value.trim();
    const { exact, partial } = findReviewerMatches(typed);
    const matchIds = new Set(partial.map((r) => r.id));
    const hasFilterQuery = normalizeReviewerName(typed).length >= 2;

    listEl.querySelectorAll("[data-pick-reviewer-id]").forEach((btn) => {
      const id = btn.dataset.pickReviewerId;
      const isMatch = matchIds.has(id);
      btn.classList.toggle("is-match", isMatch);
      btn.classList.toggle("is-dimmed", hasFilterQuery && matchIds.size > 0 && !isMatch);
    });

    if (exact) {
      hintEl.hidden = false;
      hintEl.innerHTML = `
        <span><strong>${escapeHtml(exact.name)}</strong> already has a profile — use it so we don’t create a duplicate.</span>
        <button
          type="button"
          class="duplicate-hint-btn"
          data-use-reviewer-id="${escapeHtml(exact.id)}"
          data-use-reviewer-name="${escapeHtml(exact.name)}"
        >
          Use ${escapeHtml(exact.name)}
        </button>
      `;
    } else if (partial.length > 0) {
      const first = partial[0];
      hintEl.hidden = false;
      hintEl.innerHTML = `
        <span>Already listed? Choose <strong>${escapeHtml(first.name)}</strong> instead of creating a second profile.</span>
        <button
          type="button"
          class="duplicate-hint-btn"
          data-use-reviewer-id="${escapeHtml(first.id)}"
          data-use-reviewer-name="${escapeHtml(first.name)}"
        >
          Use ${escapeHtml(first.name)}
        </button>
      `;
    } else {
      hintEl.hidden = true;
      hintEl.innerHTML = "";
    }
  }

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
        ? "Choose your existing name below so your votes, notes, and prompt ideas stay in sync across devices without creating duplicate profiles."
        : "Pick an existing profile below—or only add a new name if you’re not listed yet.";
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
          const isCurrent =
            Boolean(state.reviewerName) &&
            (r.id === state.reviewerId ||
              normalizeReviewerName(r.name) === normalizeReviewerName(state.reviewerName));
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

    updateReviewerMatchFeedback();
  }

  function updateAddAuthorMatchFeedback() {
    const input = document.getElementById("new-author");
    const listEl = document.getElementById("add-author-picker-list");
    const hintEl = document.getElementById("add-author-match-hint");
    if (!input || !listEl || !hintEl) return;

    const typed = input.value.trim();
    const { exact, partial } = findReviewerMatches(typed);
    const matchIds = new Set(partial.map((r) => r.id));
    const hasFilterQuery = normalizeReviewerName(typed).length >= 2;

    listEl.querySelectorAll("[data-pick-author-id]").forEach((btn) => {
      const id = btn.dataset.pickAuthorId;
      const isMatch = matchIds.has(id);
      const isSelected = !typed && id === state.addModalAuthorId;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.classList.toggle("is-match", isMatch);
      btn.classList.toggle("is-dimmed", hasFilterQuery && matchIds.size > 0 && !isMatch);
    });

    if (exact) {
      hintEl.hidden = false;
      hintEl.innerHTML = `
        <span><strong>${escapeHtml(exact.name)}</strong> is already on the list — we’ll use their existing profile.</span>
        <button
          type="button"
          class="duplicate-hint-btn"
          data-use-author-id="${escapeHtml(exact.id)}"
          data-use-author-name="${escapeHtml(exact.name)}"
        >
          Select ${escapeHtml(exact.name)}
        </button>
      `;
    } else if (partial.length > 0) {
      const first = partial[0];
      hintEl.hidden = false;
      hintEl.innerHTML = `
        <span>Already listed? Pick <strong>${escapeHtml(first.name)}</strong> above to avoid creating a duplicate profile.</span>
        <button
          type="button"
          class="duplicate-hint-btn"
          data-use-author-id="${escapeHtml(first.id)}"
          data-use-author-name="${escapeHtml(first.name)}"
        >
          Select ${escapeHtml(first.name)}
        </button>
      `;
    } else {
      hintEl.hidden = true;
      hintEl.innerHTML = "";
    }
  }

  function renderAddAuthorPicker() {
    const wrapEl = document.getElementById("add-author-existing-wrap");
    const listEl = document.getElementById("add-author-picker-list");
    const input = document.getElementById("new-author");
    if (!wrapEl || !listEl || !input) return;

    const reviewers = getKnownReviewers();
    if (reviewers.length === 0) {
      wrapEl.hidden = true;
      listEl.innerHTML = "";
      input.placeholder = "e.g. Antonio, Sarah, Jordan";
      updateAddAuthorMatchFeedback();
      return;
    }

    // Ensure selected author aligns with a known profile when possible
    if (!state.addModalAuthorId && state.reviewerName) {
      const current = reviewers.find(
        (r) =>
          r.id === state.reviewerId ||
          normalizeReviewerName(r.name) === normalizeReviewerName(state.reviewerName)
      );
      if (current) {
        state.addModalAuthorId = current.id;
        state.addModalAuthorName = current.name;
      }
    }

    wrapEl.hidden = false;
    input.placeholder = "Not listed above? Enter a new name...";

    const typed = input.value.trim();
    listEl.innerHTML = reviewers
      .map((r) => {
        const isSelected = !typed && r.id === state.addModalAuthorId;
        return `
          <button
            type="button"
            class="author-chip ${isSelected ? "is-selected" : ""}"
            data-pick-author-id="${escapeHtml(r.id)}"
            data-pick-author-name="${escapeHtml(r.name)}"
            aria-pressed="${isSelected ? "true" : "false"}"
          >
            <span class="author-chip-avatar" aria-hidden="true">${escapeHtml(getInitials(r.name))}</span>
            <span>${escapeHtml(r.name)}</span>
          </button>
        `;
      })
      .join("");

    updateAddAuthorMatchFeedback();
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
      const input = document.getElementById("reviewer-name-input");
      input.value = "";
      renderReviewerPicker();
      window.setTimeout(() => input.focus(), 40);
    } else if (id === "add-modal") {
      const authorInput = document.getElementById("new-author");
      authorInput.value = "";
      const reviewers = getKnownReviewers();
      const matched = state.reviewerName
        ? reviewers.find(
            (r) =>
              r.id === state.reviewerId ||
              normalizeReviewerName(r.name) === normalizeReviewerName(state.reviewerName)
          )
        : null;
      state.addModalAuthorId = matched ? matched.id : state.reviewerId || "";
      state.addModalAuthorName = matched ? matched.name : state.reviewerName || "";
      renderAddAuthorPicker();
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

    // Add prompt modal: existing profile chip click
    document
      .getElementById("add-author-picker-list")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pick-author-id]");
        if (!btn) return;
        state.addModalAuthorId = btn.dataset.pickAuthorId || "";
        state.addModalAuthorName = btn.dataset.pickAuthorName || "";
        const authorInput = document.getElementById("new-author");
        if (authorInput) authorInput.value = "";
        renderAddAuthorPicker();
      });

    // Add prompt modal: live duplicate-profile detection while typing a new name
    document
      .getElementById("new-author")
      .addEventListener("input", updateAddAuthorMatchFeedback);

    // Add prompt modal: quick-select button inside duplicate hint
    document
      .getElementById("add-author-match-hint")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("[data-use-author-id]");
        if (!btn) return;
        state.addModalAuthorId = btn.dataset.useAuthorId || "";
        state.addModalAuthorName = btn.dataset.useAuthorName || "";
        const authorInput = document.getElementById("new-author");
        if (authorInput) authorInput.value = "";
        renderAddAuthorPicker();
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

    // Reviewer modal: live duplicate-profile detection while typing
    document
      .getElementById("reviewer-name-input")
      .addEventListener("input", updateReviewerMatchFeedback);

    // Reviewer modal: quick-select button inside duplicate hint
    document
      .getElementById("reviewer-match-hint")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("[data-use-reviewer-id]");
        if (!btn) return;
        const pickedId = btn.dataset.useReviewerId;
        const pickedName = btn.dataset.useReviewerName;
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

      if (!isValidGoogleAppsScriptUrl(raw)) {
        showToast("Please paste a valid https://script.google.com/macros/... Google Apps Script URL");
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

    // Quick Review (Swipe Deck) triggers & controls
    const openDeckHeaderBtn = document.getElementById("open-deck-header-btn");
    if (openDeckHeaderBtn) {
      openDeckHeaderBtn.addEventListener("click", () => openReviewDeck());
    }
    const heroReviewBtn = document.getElementById("hero-review-btn");
    if (heroReviewBtn) {
      heroReviewBtn.addEventListener("click", () => openReviewDeck());
    }
    const deckCloseBtn = document.getElementById("deck-close-btn");
    if (deckCloseBtn) {
      deckCloseBtn.addEventListener("click", closeReviewDeck);
    }
    const deckQueueSelect = document.getElementById("deck-queue-select");
    if (deckQueueSelect) {
      deckQueueSelect.addEventListener("change", (e) => {
        setDeckQueue(e.target.value || "unreviewed");
      });
    }
    const deckKeepBtn = document.getElementById("deck-keep-btn");
    if (deckKeepBtn) {
      deckKeepBtn.addEventListener("click", () => commitDeckDecision("up"));
    }
    const deckFlagBtn = document.getElementById("deck-flag-btn");
    if (deckFlagBtn) {
      deckFlagBtn.addEventListener("click", () => commitDeckDecision("down"));
    }
    const deckSkipBtn = document.getElementById("deck-skip-btn");
    if (deckSkipBtn) {
      deckSkipBtn.addEventListener("click", () => commitDeckDecision("skip"));
    }
    const deckUndoBtn = document.getElementById("deck-undo-btn");
    if (deckUndoBtn) {
      deckUndoBtn.addEventListener("click", undoDeckDecision);
    }
    const deckNoteBtn = document.getElementById("deck-note-btn");
    if (deckNoteBtn) {
      deckNoteBtn.addEventListener("click", () => toggleDeckFeedbackTray());
    }
    const deckFeedbackDone = document.getElementById("deck-feedback-done");
    if (deckFeedbackDone) {
      deckFeedbackDone.addEventListener("click", () => toggleDeckFeedbackTray(false));
    }
    const deckTagPicker = document.getElementById("deck-tag-picker");
    if (deckTagPicker) {
      deckTagPicker.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-deck-tag]");
        if (!btn) return;
        const tag = btn.dataset.deckTag;
        if (!tag) return;
        const idx = state.deck.pendingTags.indexOf(tag);
        if (idx === -1) state.deck.pendingTags.push(tag);
        else state.deck.pendingTags.splice(idx, 1);
        renderDeckFeedbackTray();
      });
    }
    const deckNoteInput = document.getElementById("deck-note-input");
    if (deckNoteInput) {
      deckNoteInput.addEventListener("input", (e) => {
        const prompt = getCurrentDeckPrompt();
        if (!prompt) return;
        setNoteDraft(prompt.id, e.target.value);
        updateDeckNoteButton();
      });
    }
    const deckStage = document.getElementById("deck-stage");
    if (deckStage) {
      deckStage.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-deck-action]");
        if (!btn) return;
        const act = btn.dataset.deckAction;
        if (act === "toggle-followups") {
          state.deck.followUpsOpen = !state.deck.followUpsOpen;
          renderDeck();
        } else if (act === "review-skipped") {
          const skipped = [...state.deck.skippedIds];
          state.deck.skippedIds = [];
          state.deck.queue = skipped;
          state.deck.index = 0;
          state.deck.feedbackOpen = false;
          state.deck.followUpsOpen = false;
          renderDeck();
        } else if (act === "review-all") {
          setDeckQueue("all");
        } else if (act === "close-deck") {
          closeReviewDeck();
        }
      });
    }

    // Sample Book Flipbook triggers & controls
    ["open-book-header-btn", "open-book-teaser-btn", "open-book-cover-btn"].forEach(
      (btnId) => {
        const el = document.getElementById(btnId);
        if (el) {
          el.addEventListener("click", () => openSampleBook(1));
        }
      }
    );
    const bookCloseBtn = document.getElementById("book-close-btn");
    if (bookCloseBtn) {
      bookCloseBtn.addEventListener("click", closeSampleBook);
    }
    const bookBackdrop = document.getElementById("sample-book-modal");
    if (bookBackdrop) {
      bookBackdrop.addEventListener("click", (e) => {
        if (e.target === bookBackdrop) closeSampleBook();
      });
    }
    ["book-prev-btn", "book-prev-side"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => stepBook(-1));
    });
    ["book-next-btn", "book-next-side"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => stepBook(1));
    });
    const bookChapterSelect = document.getElementById("book-chapter-select");
    if (bookChapterSelect) {
      bookChapterSelect.addEventListener("change", (e) => {
        const targetPage = Number(e.target.value) || 1;
        goToBookPage(targetPage, null);
      });
    }
    const bookThumbs = document.getElementById("book-thumbs");
    if (bookThumbs) {
      bookThumbs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-book-page]");
        if (!btn) return;
        const targetPage = Number(btn.dataset.bookPage) || 1;
        goToBookPage(targetPage, null);
      });
    }
    const bookPromptsPanel = document.getElementById("book-prompts-panel");
    if (bookPromptsPanel) {
      bookPromptsPanel.addEventListener("click", (e) => {
        const reviewBtn = e.target.closest("[data-book-review-cat]");
        if (reviewBtn) {
          const cat = reviewBtn.dataset.bookReviewCat;
          closeSampleBook();
          openReviewDeck(cat ? `cat:${cat}` : "unreviewed");
          return;
        }
        const filterBtn = e.target.closest("[data-book-filter-cat]");
        if (filterBtn) {
          const cat = filterBtn.dataset.bookFilterCat || "all";
          closeSampleBook();
          state.view = "all";
          state.category = cat;
          state.bookType = "all";
          state.search = "";
          const searchInput = document.getElementById("search-input");
          if (searchInput) searchInput.value = "";
          const bookTypeSelect = document.getElementById("book-type-select");
          if (bookTypeSelect) bookTypeSelect.value = "all";
          renderAll();
          const listEl = document.getElementById("prompt-list");
          if (listEl) listEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        const promptChip = e.target.closest("[data-book-prompt-id]");
        if (promptChip) {
          const pid = promptChip.dataset.bookPromptId;
          closeSampleBook();
          state.view = "all";
          state.category = "all";
          state.bookType = "all";
          state.search = "";
          const searchInput = document.getElementById("search-input");
          if (searchInput) searchInput.value = "";
          const bookTypeSelect = document.getElementById("book-type-select");
          if (bookTypeSelect) bookTypeSelect.value = "all";
          renderAll();
          const card = document.querySelector(`[data-prompt-id="${CSS.escape(pid)}"]`);
          if (card) {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            card.classList.add("is-highlighted");
            setTimeout(() => card.classList.remove("is-highlighted"), 1800);
          }
        }
      });
    }
    window.addEventListener("resize", () => {
      if (!state.book.open) return;
      const single = isBookSinglePageMode();
      if (single !== state.book.lastSingleMode) {
        state.book.lastDir = null;
        renderBook();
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
      if (state.book.open) {
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        const inField = tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT";
        if (e.key === "Escape") {
          e.preventDefault();
          closeSampleBook();
          return;
        }
        if (inField) return;
        if (e.key === "ArrowRight" || e.key === "PageDown") {
          e.preventDefault();
          stepBook(1);
        } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          stepBook(-1);
        } else if (e.key === "Home") {
          e.preventDefault();
          goToBookPage(1, "prev");
        } else if (e.key === "End") {
          e.preventDefault();
          goToBookPage(SAMPLE_BOOK.totalPages, "next");
        }
        return;
      }

      if (state.deck.open) {
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        const inField = tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT";
        if (e.key === "Escape") {
          if (state.deck.feedbackOpen) {
            toggleDeckFeedbackTray(false);
          } else {
            closeReviewDeck();
          }
          return;
        }
        if (inField) return;
        if (e.key === "ArrowRight" || e.key === "k" || e.key === "K") {
          e.preventDefault();
          commitDeckDecision("up");
        } else if (e.key === "ArrowLeft" || e.key === "f" || e.key === "F") {
          e.preventDefault();
          commitDeckDecision("down");
        } else if (e.key === " " || e.key === "s" || e.key === "S") {
          e.preventDefault();
          commitDeckDecision("skip");
        } else if (e.key === "n" || e.key === "N") {
          e.preventDefault();
          toggleDeckFeedbackTray();
        } else if (e.key === "z" || e.key === "Z" || e.key === "Backspace") {
          e.preventDefault();
          undoDeckDecision();
        }
        return;
      }

      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach((m) => {
          if (!m.hidden) closeModal(m.id);
        });
      }
    });
  }

  // ========================================================================
  // Quick Review (Mobile-Friendly Swipe Deck)
  // ========================================================================

  function getPromptById(promptId) {
    return getAllPrompts().find((p) => p.id === promptId) || null;
  }

  function getCurrentDeckPrompt() {
    if (state.deck.index < 0 || state.deck.index >= state.deck.queue.length) {
      return null;
    }
    return getPromptById(state.deck.queue[state.deck.index]);
  }

  function buildDeckQueueForMode(mode) {
    const all = getAllPrompts();
    if (mode === "unreviewed") {
      return all.filter((p) => !getPromptStats(p.id).myVote).map((p) => p.id);
    }
    if (mode === "editorial") {
      return all.filter((p) => p.source === "editorial").map((p) => p.id);
    }
    if (mode === "team") {
      return all.filter((p) => p.source === "team").map((p) => p.id);
    }
    if (mode && mode.startsWith("cat:")) {
      const catId = mode.slice(4);
      const inCat = all.filter((p) => p.category === catId);
      const unrev = inCat.filter((p) => !getPromptStats(p.id).myVote);
      return (unrev.length > 0 ? unrev : inCat).map((p) => p.id);
    }
    return all.map((p) => p.id);
  }

  function populateDeckQueueSelect() {
    const select = document.getElementById("deck-queue-select");
    if (!select) return;
    const all = getAllPrompts();
    const unrevCount = all.filter((p) => !getPromptStats(p.id).myVote).length;
    const edCount = all.filter((p) => p.source === "editorial").length;
    const teamCount = all.filter((p) => p.source === "team").length;

    const options = [
      { value: "unreviewed", label: `Unreviewed by me (${unrevCount})` },
      { value: "all", label: `All prompts (${all.length})` },
      { value: "editorial", label: `New journey drafts (${edCount})` },
      { value: "team", label: `Team suggestions (${teamCount})` },
      ...CATEGORIES.map((c) => {
        const count = all.filter((p) => p.category === c.id).length;
        return { value: `cat:${c.id}`, label: `${c.label} (${count})` };
      }),
    ];

    select.innerHTML = options
      .map(
        (o) =>
          `<option value="${escapeHtml(o.value)}" ${
            o.value === state.deck.mode ? "selected" : ""
          }>${escapeHtml(o.label)}</option>`
      )
      .join("");
  }

  function setDeckQueue(mode) {
    state.deck.mode = mode;
    state.deck.queue = buildDeckQueueForMode(mode);
    state.deck.index = 0;
    state.deck.skippedIds = [];
    state.deck.history = [];
    state.deck.feedbackOpen = false;
    state.deck.followUpsOpen = false;
    state.deck.loadedPromptId = "";
    state.deck.animating = false;
    populateDeckQueueSelect();
    renderDeck();
  }

  function openReviewDeck(initialMode) {
    if (!state.reviewerName) {
      openModal("reviewer-modal");
      showToast("Pick your name first so your votes sync to your profile");
      return;
    }

    const modal = document.getElementById("review-deck-modal");
    if (!modal) return;

    const defaultMode =
      initialMode ||
      (state.category !== "all"
        ? `cat:${state.category}`
        : buildDeckQueueForMode("unreviewed").length > 0
          ? "unreviewed"
          : "all");

    state.deck.open = true;
    state.deck.sessionReviewed = 0;
    state.deck.sessionKept = 0;
    state.deck.sessionFlagged = 0;
    state.deck.sessionNoted = 0;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setDeckQueue(defaultMode);
  }

  function closeReviewDeck() {
    const modal = document.getElementById("review-deck-modal");
    if (!modal) return;
    state.deck.open = false;
    state.deck.feedbackOpen = false;
    state.deck.animating = false;
    modal.hidden = true;
    const anyOtherOpen = Array.from(
      document.querySelectorAll(".modal-backdrop")
    ).some((m) => !m.hidden);
    if (!anyOtherOpen) document.body.style.overflow = "";
    renderAll();
  }

  function updateDeckNoteButton() {
    const noteBtn = document.getElementById("deck-note-btn");
    const labelEl = document.getElementById("deck-note-btn-label");
    const noteInput = document.getElementById("deck-note-input");
    if (!noteBtn || !labelEl) return;

    const tagCount = state.deck.pendingTags.length;
    const hasNote = Boolean(noteInput && noteInput.value.trim());
    const total = tagCount + (hasNote ? 1 : 0);

    noteBtn.classList.toggle("is-open", state.deck.feedbackOpen);
    noteBtn.classList.toggle("has-feedback", total > 0);
    noteBtn.setAttribute("aria-expanded", state.deck.feedbackOpen ? "true" : "false");
    labelEl.textContent = total > 0 ? `Feedback (${total})` : "Feedback";
  }

  function renderDeckFeedbackTray() {
    const tray = document.getElementById("deck-feedback-tray");
    const tagPicker = document.getElementById("deck-tag-picker");
    if (!tray || !tagPicker) return;

    tray.hidden = !state.deck.feedbackOpen;
    const allTags = [...(REASON_TAGS.up || []), ...(REASON_TAGS.down || [])];
    tagPicker.innerHTML = allTags
      .map((opt) => {
        const selected = state.deck.pendingTags.includes(opt.id);
        return `
          <button
            type="button"
            class="reason-chip ${selected ? "is-selected" : ""}"
            data-deck-tag="${escapeHtml(opt.id)}"
            aria-pressed="${selected ? "true" : "false"}"
          >
            ${escapeHtml(opt.label)}
          </button>
        `;
      })
      .join("");

    updateDeckNoteButton();
  }

  function toggleDeckFeedbackTray(forceOpen) {
    if (!getCurrentDeckPrompt()) return;
    const next =
      typeof forceOpen === "boolean" ? forceOpen : !state.deck.feedbackOpen;
    state.deck.feedbackOpen = next;
    renderDeckFeedbackTray();
    if (next) {
      const noteInput = document.getElementById("deck-note-input");
      if (noteInput) window.setTimeout(() => noteInput.focus(), 40);
    }
  }

  function bindDeckCardDrag(cardEl) {
    if (!cardEl) return;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dx = 0;
    let dy = 0;
    let isDragging = false;
    let lockedVertical = false;

    const keepStamp = cardEl.querySelector(".deck-stamp--keep");
    const flagStamp = cardEl.querySelector(".deck-stamp--flag");

    const resetTransform = () => {
      cardEl.classList.remove("is-dragging");
      cardEl.style.transform = "";
      if (keepStamp) keepStamp.style.opacity = "0";
      if (flagStamp) flagStamp.style.opacity = "0";
    };

    cardEl.addEventListener("pointerdown", (e) => {
      if (state.deck.animating) return;
      if (e.button && e.button !== 0) return;
      if (e.target.closest("button, textarea, input, select, a, label")) return;

      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = Date.now();
      dx = 0;
      dy = 0;
      isDragging = false;
      lockedVertical = false;
    });

    cardEl.addEventListener("pointermove", (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;

      if (!isDragging && !lockedVertical) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          isDragging = true;
          cardEl.classList.add("is-dragging");
          try {
            cardEl.setPointerCapture(pointerId);
          } catch {
            // Ignore capture failures
          }
        } else if (Math.abs(dy) > 12) {
          lockedVertical = true;
          return;
        } else {
          return;
        }
      }

      if (!isDragging) return;
      e.preventDefault();

      const rot = Math.max(-18, Math.min(18, dx * 0.048));
      cardEl.style.transform = `translate3d(${dx}px, ${dy * 0.16}px, 0) rotate(${rot}deg)`;

      const keepAlpha = Math.min(1, Math.max(0, (dx - 18) / 85));
      const flagAlpha = Math.min(1, Math.max(0, (-dx - 18) / 85));
      if (keepStamp) keepStamp.style.opacity = String(keepAlpha);
      if (flagStamp) flagStamp.style.opacity = String(flagAlpha);
    });

    const finishDrag = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const wasDragging = isDragging;
      const finalDx = dx;
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(finalDx) / elapsed;
      pointerId = null;
      isDragging = false;
      lockedVertical = false;

      if (!wasDragging) return;
      cardEl.classList.remove("is-dragging");

      if (finalDx > 88 || (finalDx > 40 && velocity > 0.5)) {
        commitDeckDecision("up", true);
      } else if (finalDx < -88 || (finalDx < -40 && velocity > 0.5)) {
        commitDeckDecision("down", true);
      } else {
        resetTransform();
      }
    };

    cardEl.addEventListener("pointerup", finishDrag);
    cardEl.addEventListener("pointercancel", (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      pointerId = null;
      isDragging = false;
      lockedVertical = false;
      resetTransform();
    });
  }

  function renderDeck() {
    const stage = document.getElementById("deck-stage");
    const dock = document.getElementById("deck-dock");
    const gestureHint = document.getElementById("deck-gesture-hint");
    const counterEl = document.getElementById("deck-counter");
    const fillEl = document.getElementById("deck-progress-fill");
    const streakEl = document.getElementById("deck-streak-pill");
    const undoBtn = document.getElementById("deck-undo-btn");
    const noteInput = document.getElementById("deck-note-input");
    if (!stage || !dock) return;

    const total = state.deck.queue.length;
    const idx = state.deck.index;
    const doneCount = Math.min(idx, total);
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 100;

    if (fillEl) fillEl.style.width = `${pct}%`;
    if (streakEl) {
      if (state.deck.sessionReviewed > 0) {
        streakEl.hidden = false;
        streakEl.textContent = `${state.deck.sessionReviewed} reviewed`;
      } else {
        streakEl.hidden = true;
      }
    }
    if (undoBtn) {
      undoBtn.disabled = state.deck.history.length === 0;
    }

    const prompt = getCurrentDeckPrompt();
    if (!prompt) {
      if (counterEl) {
        counterEl.textContent = total === 0 ? "All caught up" : `${total} of ${total} done`;
      }
      dock.hidden = true;
      if (gestureHint) gestureHint.hidden = true;
      state.deck.feedbackOpen = false;
      renderDeckFeedbackTray();

      const skippedCount = state.deck.skippedIds.length;
      const headline =
        state.deck.sessionReviewed > 0
          ? "Nice work — deck complete!"
          : state.deck.mode === "unreviewed"
            ? "You’re all caught up!"
            : "No prompts in this deck";
      const subcopy =
        state.deck.sessionReviewed > 0
          ? "Every vote and note you just made is synced to the shared board."
          : "You’ve already reviewed every prompt in this set. Pick another category above or review all prompts again.";

      stage.innerHTML = `
        <div class="deck-complete">
          <div class="deck-complete-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3>${escapeHtml(headline)}</h3>
          <p>${escapeHtml(subcopy)}</p>
          ${
            state.deck.sessionReviewed > 0
              ? `
                <div class="deck-summary-grid">
                  <div class="deck-summary-stat">
                    <strong>${state.deck.sessionKept}</strong>
                    <span>Kept</span>
                  </div>
                  <div class="deck-summary-stat">
                    <strong>${state.deck.sessionFlagged}</strong>
                    <span>Flagged</span>
                  </div>
                  <div class="deck-summary-stat">
                    <strong>${state.deck.sessionNoted}</strong>
                    <span>Notes</span>
                  </div>
                </div>
              `
              : ""
          }
          <div class="deck-complete-actions">
            ${
              skippedCount > 0
                ? `<button type="button" class="btn btn-secondary" data-deck-action="review-skipped">Review ${skippedCount} skipped</button>`
                : ""
            }
            <button type="button" class="btn btn-secondary" data-deck-action="review-all">Review all prompts</button>
            <button type="button" class="btn btn-primary" data-deck-action="close-deck">Back to library</button>
          </div>
        </div>
      `;
      return;
    }

    dock.hidden = false;
    if (gestureHint) gestureHint.hidden = false;
    if (counterEl) {
      counterEl.textContent = `${idx + 1} of ${total}`;
    }

    const stats = getPromptStats(prompt.id);
    const catLabel = CATEGORY_MAP.get(prompt.category) || "General";
    const bookLabel = BOOK_TYPE_MAP.get(prompt.bookType) || "Core Library";
    const hasVariant = Boolean(prompt.proposedVariant);
    const appRewrites = Array.isArray(prompt.appRewrites) ? prompt.appRewrites : [];
    const hasAppRewrites = appRewrites.length > 0;
    const followUps = Array.isArray(prompt.followUps) ? prompt.followUps : [];
    const hasEditorialCompanion = hasVariant || hasAppRewrites || followUps.length > 0;
    const followUpBtnLabel = hasVariant || hasAppRewrites
      ? "Alt wording & follow-ups"
      : `Follow-ups (${followUps.length})`;

    // Sync pending tags & note input only when switching to a new card (preserve unsaved tags on same-card re-render)
    const isNewCard = state.deck.loadedPromptId !== prompt.id;
    if (isNewCard) {
      state.deck.loadedPromptId = prompt.id;
      state.deck.pendingTags = Array.isArray(stats.myTags) ? [...stats.myTags] : [];
      const hasDraft = Object.prototype.hasOwnProperty.call(state.noteDrafts, prompt.id);
      if (noteInput) {
        noteInput.value = hasDraft ? state.noteDrafts[prompt.id] : stats.myNote || "";
      }
    }

    const sourceBadge =
      prompt.source === "team"
        ? `<span class="badge badge--team">Suggested by ${escapeHtml(prompt.authorName || "Teammate")}</span>`
        : prompt.source === "editorial"
          ? `<span class="badge badge--editorial">New draft · ${escapeHtml(prompt.bookType === "core" ? "Memoir" : bookLabel)}</span>`
          : prompt.source === "archetype"
            ? `<span class="badge badge--source">${escapeHtml(bookLabel)}</span>`
            : `<span class="badge badge--source">Core library</span>`;

    const myVotePill =
      stats.myVote === "up"
        ? `<span class="deck-my-vote-pill deck-my-vote-pill--up">You kept this</span>`
        : stats.myVote === "down"
          ? `<span class="deck-my-vote-pill deck-my-vote-pill--down">You flagged this</span>`
          : "";

    const remainingAfter = total - idx - 1;
    const peekHtml =
      (remainingAfter >= 2 ? `<div class="deck-peek-card deck-peek-card--back" aria-hidden="true"></div>` : "") +
      (remainingAfter >= 1 ? `<div class="deck-peek-card" aria-hidden="true"></div>` : "");

    stage.innerHTML = `
      <div class="deck-card-stack">
        ${peekHtml}
        <article class="deck-card" id="active-deck-card" data-prompt-id="${escapeHtml(prompt.id)}"${isNewCard ? "" : ' style="animation:none;"'}>
        <div class="deck-stamp deck-stamp--keep" aria-hidden="true">KEEP</div>
        <div class="deck-stamp deck-stamp--flag" aria-hidden="true">FLAG</div>

        <div class="deck-card-top">
          <div class="deck-card-badges">
            <span class="badge badge--cat-${escapeHtml(prompt.category)}">${escapeHtml(catLabel)}</span>
            ${sourceBadge}
          </div>
          ${
            stats.total > 0
              ? `<span class="deck-team-score" title="Current team votes">${stats.up}↑ ${stats.down}↓</span>`
              : ""
          }
        </div>

        <h3 class="deck-question">${escapeHtml(prompt.question)}</h3>
        ${prompt.hint ? `<p class="deck-hint">${escapeHtml(prompt.hint)}</p>` : ""}

        <div class="deck-card-extras">
          <div class="deck-card-meta-row">
            ${
              hasEditorialCompanion
                ? `
                  <button
                    type="button"
                    class="inline-action ${hasVariant ? "has-variant" : ""}"
                    data-deck-action="toggle-followups"
                    aria-expanded="${state.deck.followUpsOpen ? "true" : "false"}"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 3l1.9 4.6L19 9.5l-4.6 1.9L12 16l-1.9-4.6L5 9.5l4.6-1.9L12 3z" />
                    </svg>
                    <span>${escapeHtml(followUpBtnLabel)}</span>
                  </button>
                `
                : "<span></span>"
            }
            <div style="display:flex; align-items:center; gap:8px;">
              ${myVotePill}
              <span class="prompt-id-tag">${escapeHtml(prompt.id)}</span>
            </div>
          </div>

          ${
            hasEditorialCompanion && state.deck.followUpsOpen
              ? `
                <div class="editorial-panel" style="margin-top:0;">
                  ${
                    hasVariant
                      ? `
                        <div class="variant-box">
                          <p class="drawer-label">Suggested alternate wording</p>
                          <p class="variant-question">${escapeHtml(prompt.proposedVariant)}</p>
                          <p class="variant-note">Compare against the current wording above — mention which you prefer in Feedback.</p>
                        </div>
                      `
                      : ""
                  }
                  ${
                    hasAppRewrites
                      ? appRewrites
                          .map(
                            (rw) => `
                              <div class="variant-box">
                                <p class="drawer-label">${escapeHtml(rw.label || "LivingLegacies app variant")}</p>
                                <p class="variant-question">${escapeHtml(rw.question || "")}</p>
                                ${rw.hint ? `<p class="variant-note">Hint: ${escapeHtml(rw.hint)}</p>` : ""}
                                ${rw.note ? `<p class="variant-note">${escapeHtml(rw.note)}</p>` : ""}
                              </div>
                            `
                          )
                          .join("")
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
                      `
                      : ""
                  }
                </div>
              `
              : ""
          }
        </div>
        </article>
      </div>
    `;

    renderDeckFeedbackTray();
    bindDeckCardDrag(document.getElementById("active-deck-card"));
  }

  function commitDeckDecision(action, fromSwipe) {
    if (state.deck.animating) return;
    const prompt = getCurrentDeckPrompt();
    if (!prompt) return;

    state.deck.animating = true;
    const cardEl = document.getElementById("active-deck-card");
    const noteInput = document.getElementById("deck-note-input");
    const typedNote = noteInput ? noteInput.value.trim().slice(0, 800) : "";
    const chosenTags = [...state.deck.pendingTags];

    if (cardEl) {
      if (action === "up") {
        const keepStamp = cardEl.querySelector(".deck-stamp--keep");
        if (keepStamp) keepStamp.style.opacity = "1";
        cardEl.classList.add("is-exiting-right");
      } else if (action === "down") {
        const flagStamp = cardEl.querySelector(".deck-stamp--flag");
        if (flagStamp) flagStamp.style.opacity = "1";
        cardEl.classList.add("is-exiting-left");
      } else {
        cardEl.classList.add("is-exiting-skip");
      }
    }

    const delay = fromSwipe ? 185 : 215;
    window.setTimeout(() => {
      const prevRec = state.myVotes[prompt.id]
        ? {
            vote: state.myVotes[prompt.id].vote || null,
            tags: Array.isArray(state.myVotes[prompt.id].tags)
              ? [...state.myVotes[prompt.id].tags]
              : [],
            note: state.myVotes[prompt.id].note || "",
            updatedAt: state.myVotes[prompt.id].updatedAt || "",
          }
        : null;

      state.deck.history.push({
        promptId: prompt.id,
        prevVoteRec: prevRec,
        prevIndex: state.deck.index,
        action,
        hadNewNote: Boolean(typedNote && typedNote !== ((prevRec && prevRec.note) || "")),
      });

      if (action === "up" || action === "down") {
        const updated = {
          vote: action,
          tags: chosenTags,
          note: typedNote,
          updatedAt: new Date().toISOString(),
        };
        state.myVotes[prompt.id] = updated;
        if (Object.prototype.hasOwnProperty.call(state.noteDrafts, prompt.id)) {
          delete state.noteDrafts[prompt.id];
          saveJson(STORAGE_KEYS.noteDrafts, state.noteDrafts);
        }
        saveJson(STORAGE_KEYS.myVotes, state.myVotes);

        state.deck.sessionReviewed += 1;
        if (action === "up") state.deck.sessionKept += 1;
        else state.deck.sessionFlagged += 1;
        if (typedNote && typedNote !== ((prevRec && prevRec.note) || "")) {
          state.deck.sessionNoted += 1;
        }

        if (state.deck.sessionReviewed > 0 && state.deck.sessionReviewed % 10 === 0) {
          showToast(`Nice pace — ${state.deck.sessionReviewed} prompts reviewed!`);
        }

        if (state.syncUrl) {
          void postToSheet({
            type: "vote",
            promptId: prompt.id,
            reviewerId: state.reviewerId,
            reviewerName: state.reviewerName || "Teammate",
            vote: updated.vote,
            tags: updated.tags,
            note: updated.note,
          });
        }
      } else if (action === "skip") {
        state.deck.skippedIds.push(prompt.id);
      }

      state.deck.index += 1;
      state.deck.feedbackOpen = false;
      state.deck.followUpsOpen = false;
      state.deck.animating = false;

      renderStatsAndCounts();
      renderDeck();
    }, delay);
  }

  function undoDeckDecision() {
    if (state.deck.animating || state.deck.history.length === 0) return;
    const last = state.deck.history.pop();
    if (!last) return;

    state.deck.index = last.prevIndex;
    state.deck.feedbackOpen = false;
    state.deck.followUpsOpen = false;
    state.deck.loadedPromptId = "";

    if (last.action === "skip") {
      const skipIdx = state.deck.skippedIds.lastIndexOf(last.promptId);
      if (skipIdx !== -1) state.deck.skippedIds.splice(skipIdx, 1);
    } else if (last.action === "up" || last.action === "down") {
      if (last.prevVoteRec) {
        state.myVotes[last.promptId] = last.prevVoteRec;
      } else {
        delete state.myVotes[last.promptId];
      }
      saveJson(STORAGE_KEYS.myVotes, state.myVotes);

      state.deck.sessionReviewed = Math.max(0, state.deck.sessionReviewed - 1);
      if (last.action === "up") {
        state.deck.sessionKept = Math.max(0, state.deck.sessionKept - 1);
      } else {
        state.deck.sessionFlagged = Math.max(0, state.deck.sessionFlagged - 1);
      }
      if (last.hadNewNote) {
        state.deck.sessionNoted = Math.max(0, state.deck.sessionNoted - 1);
      }

      if (state.syncUrl) {
        const restored = last.prevVoteRec || { vote: "", tags: [], note: "" };
        void postToSheet({
          type: "vote",
          promptId: last.promptId,
          reviewerId: state.reviewerId,
          reviewerName: state.reviewerName || "Teammate",
          vote: restored.vote || "",
          tags: restored.tags || [],
          note: restored.note || "",
        });
      }
    }

    renderStatsAndCounts();
    renderDeck();
    showToast("Undid last card");
  }

  // ========================================================================
  // Sample Book Flipbook Viewer
  // ========================================================================

  const SAMPLE_BOOK = {
    title: "The Life We’ve Made",
    author: "Margaret “Maggie” Bennett",
    totalPages: 36,
    pageSrc(pageNum) {
      return `sample-book/page-${String(pageNum).padStart(2, "0")}.webp`;
    },
    chapters: [
      {
        startPage: 1,
        endPage: 5,
        label: "Cover & Introduction",
        title: "Cover, Maggie’s note & Table of Contents",
        category: "childhood",
        promptIds: ["LL-CEO-005", "LL-V3-002", "p-child-1"],
      },
      {
        startPage: 6,
        endPage: 7,
        label: "Ch 01 · Maple Street (p. 6)",
        title: "01 · The little house on Maple Street (1952–1964)",
        category: "childhood",
        promptIds: ["p-child-1", "LL-CEO-008", "LL-CEO-004"],
      },
      {
        startPage: 8,
        endPage: 9,
        label: "Ch 02 · Lake Michigan (p. 8)",
        title: "02 · The road to Lake Michigan (1961–1967)",
        category: "childhood",
        promptIds: ["p-child-3", "p-values-4", "LL-FAMILY-004"],
      },
      {
        startPage: 10,
        endPage: 11,
        label: "Ch 03 · School & summer wages (p. 10)",
        title: "03 · School bells and summer wages (1958–1970)",
        category: "school",
        promptIds: ["LL-CAND-007", "p-work-1", "LL-V3-002"],
      },
      {
        startPage: 12,
        endPage: 13,
        label: "Ch 04 · Broken umbrella (p. 12)",
        title: "04 · The boy with the broken umbrella (1973–1976)",
        category: "love",
        promptIds: ["p-love-1", "LL-ANN-001", "LL-CEO-001"],
      },
      {
        startPage: 14,
        endPage: 15,
        label: "Ch 05 · The day you were born (p. 14)",
        title: "05 · The day you were born (1979 & 1983)",
        category: "childhood",
        promptIds: ["arch-baby-1", "LL-V3-009", "p-love-2"],
      },
      {
        startPage: 16,
        endPage: 17,
        label: "Ch 06 · House full of noise (p. 16)",
        title: "06 · A house full of noise (1979–1993)",
        category: "love",
        promptIds: ["p-love-2", "LL-FAMILY-004", "LL-AGE-005"],
      },
      {
        startPage: 18,
        endPage: 19,
        label: "Ch 07 · Bakery on Main St (p. 18)",
        title: "07 · The bakery on Main Street (1994–2017)",
        category: "work",
        promptIds: ["p-work-2", "LL-ANN-004", "LL-CAND-010"],
      },
      {
        startPage: 20,
        endPage: 21,
        label: "Ch 08 · Two graduations (p. 20)",
        title: "08 · The summer of two graduations (2001)",
        category: "school",
        promptIds: ["p-child-8", "arch-grad-1", "arch-grad-3"],
      },
      {
        startPage: 22,
        endPage: 23,
        label: "Ch 09 · Around our table (p. 22)",
        title: "09 · These days, around our table (2018–2026)",
        category: "advice",
        promptIds: ["p-advice-2", "arch-recipe-2", "LL-AGE-005"],
      },
      {
        startPage: 24,
        endPage: 26,
        label: "Family Recipes (p. 24)",
        title: "Family Recipes · Chicken soup, cinnamon rolls & lemon bars",
        category: "love",
        promptIds: ["arch-recipe-1", "p-love-4", "arch-recipe-2"],
      },
      {
        startPage: 27,
        endPage: 35,
        label: "Your pages (p. 27)",
        title: "Your pages · Keepsake space for family notes & memories",
        category: "values",
        promptIds: ["p-advice-2", "LL-V2-021", "LL-V2-023"],
      },
      {
        startPage: 36,
        endPage: 36,
        label: "Back cover (p. 36)",
        title: "Back cover · Living Legacies",
        category: "advice",
        promptIds: ["p-advice-2", "p-child-1"],
      },
    ],
  };

  const preloadedBookPages = new Set();

  function isBookSinglePageMode() {
    return window.innerWidth <= 760;
  }

  function normalizeBookPage(page) {
    const clamped = Math.max(1, Math.min(SAMPLE_BOOK.totalPages, Number(page) || 1));
    if (isBookSinglePageMode()) return clamped;
    if (clamped === 1 || clamped === SAMPLE_BOOK.totalPages) return clamped;
    // Desktop spreads always pair even (left) + odd (right): [2,3], [4,5], ..., [34,35]
    return clamped % 2 === 0 ? clamped : clamped - 1;
  }

  function getBookSpreadPages(page) {
    const p = normalizeBookPage(page);
    if (isBookSinglePageMode() || p === 1 || p === SAMPLE_BOOK.totalPages) {
      return [p];
    }
    return [p, Math.min(SAMPLE_BOOK.totalPages, p + 1)];
  }

  function getBookChapterForPage(page) {
    return (
      SAMPLE_BOOK.chapters.find((c) => page >= c.startPage && page <= c.endPage) ||
      SAMPLE_BOOK.chapters[0]
    );
  }

  function preloadBookPages(pageNums) {
    pageNums.forEach((n) => {
      if (n < 1 || n > SAMPLE_BOOK.totalPages || preloadedBookPages.has(n)) return;
      preloadedBookPages.add(n);
      const img = new Image();
      img.src = SAMPLE_BOOK.pageSrc(n);
    });
  }

  function populateBookChapterSelect() {
    const select = document.getElementById("book-chapter-select");
    if (!select) return;
    select.innerHTML = SAMPLE_BOOK.chapters
      .map(
        (c) =>
          `<option value="${c.startPage}">${escapeHtml(c.label)}</option>`
      )
      .join("");
  }

  function ensureBookThumbs() {
    if (state.book.thumbsBuilt) return;
    const container = document.getElementById("book-thumbs");
    if (!container) return;
    state.book.thumbsBuilt = true;

    const parts = [];
    for (let i = 1; i <= SAMPLE_BOOK.totalPages; i++) {
      const label = i === 1 ? "Cover" : i === SAMPLE_BOOK.totalPages ? "Back" : `Page ${i}`;
      parts.push(`
        <button
          type="button"
          class="book-thumb"
          data-book-page="${i}"
          role="listitem"
          aria-label="Go to ${label}"
          title="${label}"
        >
          <img src="${SAMPLE_BOOK.pageSrc(i)}" alt="" loading="lazy" />
          <span class="book-thumb-num">${i}</span>
        </button>
      `);
    }
    container.innerHTML = parts.join("");
  }

  function openSampleBook(startPage) {
    const modal = document.getElementById("sample-book-modal");
    if (!modal) return;
    populateBookChapterSelect();
    ensureBookThumbs();
    state.book.open = true;
    state.book.page = normalizeBookPage(startPage || 1);
    state.book.lastDir = null;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    renderBook();
  }

  function closeSampleBook() {
    const modal = document.getElementById("sample-book-modal");
    if (!modal) return;
    state.book.open = false;
    modal.hidden = true;
    const anyOtherOpen =
      state.deck.open ||
      Array.from(document.querySelectorAll(".modal-backdrop")).some((m) => !m.hidden);
    if (!anyOtherOpen) document.body.style.overflow = "";
  }

  function goToBookPage(page, dir) {
    const next = normalizeBookPage(page);
    if (next === state.book.page && dir !== null) return;
    state.book.lastDir =
      dir || (next > state.book.page ? "next" : next < state.book.page ? "prev" : null);
    state.book.page = next;
    renderBook();
  }

  function stepBook(delta) {
    const single = isBookSinglePageMode();
    const cur = normalizeBookPage(state.book.page);
    let target = cur;

    if (single) {
      target = cur + delta;
    } else if (delta > 0) {
      if (cur === 1) target = 2;
      else if (cur >= SAMPLE_BOOK.totalPages - 2) target = SAMPLE_BOOK.totalPages;
      else target = cur + 2;
    } else if (delta < 0) {
      if (cur === SAMPLE_BOOK.totalPages) target = SAMPLE_BOOK.totalPages - 2;
      else if (cur <= 2) target = 1;
      else target = cur - 2;
    }

    target = Math.max(1, Math.min(SAMPLE_BOOK.totalPages, target));
    if (target === cur) return;
    goToBookPage(target, delta > 0 ? "next" : "prev");
  }

  function bindBookStageDrag(spreadEl) {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dragging = false;
    let pointerId = null;

    spreadEl.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dragging = true;
      spreadEl.style.transition = "none";
      try {
        spreadEl.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
    });

    spreadEl.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        dragging = false;
        spreadEl.style.transition = "";
        spreadEl.style.transform = "";
        return;
      }
      if (Math.abs(dx) > 6) {
        const clamped = Math.max(-90, Math.min(90, dx * 0.45));
        spreadEl.style.transform = `translateX(${clamped}px)`;
      }
    });

    function finishDrag(e, cancelled) {
      if (!dragging) return;
      dragging = false;
      spreadEl.style.transition = "";
      spreadEl.style.transform = "";

      if (cancelled) return;
      if (dx < -48) {
        stepBook(1);
        return;
      }
      if (dx > 48) {
        stepBook(-1);
        return;
      }

      // Short tap/click on a page turns forward (right/single) or backward (left)
      if (Math.abs(dx) < 10 && e && e.target) {
        const pageEl = e.target.closest("[data-book-turn]");
        if (pageEl) {
          const dir = Number(pageEl.dataset.bookTurn);
          if (dir) stepBook(dir);
        }
      }
    }

    spreadEl.addEventListener("pointerup", (e) => finishDrag(e, false));
    spreadEl.addEventListener("pointercancel", (e) => finishDrag(e, true));
  }

  function renderBook() {
    const stageEl = document.getElementById("book-stage");
    const labelEl = document.getElementById("book-page-label");
    const chapterSelect = document.getElementById("book-chapter-select");
    const promptsPanel = document.getElementById("book-prompts-panel");
    if (!stageEl) return;

    const single = isBookSinglePageMode();
    state.book.lastSingleMode = single;
    const pages = getBookSpreadPages(state.book.page);
    const firstPage = pages[0];
    const lastPage = pages[pages.length - 1];

    // Preload adjacent pages for instant turns
    preloadBookPages([
      firstPage - 2,
      firstPage - 1,
      lastPage + 1,
      lastPage + 2,
    ]);

    // Render book spread
    const isSpread = pages.length === 2;
    const turnClass =
      state.book.lastDir === "next"
        ? "is-turning-next"
        : state.book.lastDir === "prev"
          ? "is-turning-prev"
          : "";

    const pageMarkup = pages
      .map((p, idx) => {
        const sideClass = isSpread
          ? idx === 0
            ? "book-page--left"
            : "book-page--right"
          : "book-page--single";
        const turnDir = isSpread
          ? idx === 0
            ? -1
            : 1
          : p < SAMPLE_BOOK.totalPages
            ? 1
            : -1;
        const alt =
          p === 1
            ? "The Life We've Made — Front cover"
            : p === SAMPLE_BOOK.totalPages
              ? "The Life We've Made — Back cover"
              : `The Life We've Made — Page ${p} of ${SAMPLE_BOOK.totalPages}`;
        return `
          <div class="book-page ${sideClass}" data-book-turn="${turnDir}">
            <img src="${SAMPLE_BOOK.pageSrc(p)}" alt="${escapeHtml(alt)}" draggable="false" />
          </div>
        `;
      })
      .join("");

    stageEl.innerHTML = `
      <div class="book-spread ${isSpread ? "is-spread" : "is-single"} ${turnClass}" id="book-spread">
        ${pageMarkup}
      </div>
    `;

    const spreadEl = document.getElementById("book-spread");
    if (spreadEl) bindBookStageDrag(spreadEl);

    // Update page label
    if (labelEl) {
      if (firstPage === 1 && !isSpread) {
        labelEl.textContent = `Front cover · 1 of ${SAMPLE_BOOK.totalPages}`;
      } else if (firstPage === SAMPLE_BOOK.totalPages) {
        labelEl.textContent = `Back cover · ${SAMPLE_BOOK.totalPages} of ${SAMPLE_BOOK.totalPages}`;
      } else if (isSpread) {
        labelEl.textContent = `Pages ${firstPage}–${lastPage} of ${SAMPLE_BOOK.totalPages}`;
      } else {
        labelEl.textContent = `Page ${firstPage} of ${SAMPLE_BOOK.totalPages}`;
      }
    }

    // Update prev/next disabled state
    const atStart = firstPage <= 1;
    const atEnd = lastPage >= SAMPLE_BOOK.totalPages;
    ["book-prev-btn", "book-prev-side"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = atStart;
    });
    ["book-next-btn", "book-next-side"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = atEnd;
    });

    // Update chapter select & contextual prompts panel
    const chapter = getBookChapterForPage(lastPage);
    if (chapterSelect && chapter) {
      chapterSelect.value = String(chapter.startPage);
    }

    if (promptsPanel && chapter) {
      const catLabel = CATEGORY_MAP.get(chapter.category) || chapter.category;
      const relatedPrompts = chapter.promptIds
        .map((id) => getPromptById(id))
        .filter(Boolean);

      promptsPanel.innerHTML = `
        <div class="book-prompts-top">
          <div class="book-prompts-heading">
            <span class="book-prompts-eyebrow">Prompts behind these pages</span>
            <span class="book-prompts-chapter">${escapeHtml(chapter.title)}</span>
          </div>
          <div class="book-prompts-actions">
            <button type="button" class="btn btn-book-review-cat" data-book-review-cat="${escapeHtml(chapter.category)}">
              Review ${escapeHtml(catLabel)} prompts
            </button>
            <button type="button" class="btn btn-book-filter-cat" data-book-filter-cat="${escapeHtml(chapter.category)}">
              Filter library
            </button>
          </div>
        </div>
        <div class="book-prompt-chips">
          ${relatedPrompts
            .map((p) => {
              const pCat = CATEGORY_MAP.get(p.category) || p.category;
              return `
                <button type="button" class="book-prompt-chip" data-book-prompt-id="${escapeHtml(p.id)}" title="Jump to this prompt in the library">
                  <span class="book-prompt-chip-cat">${escapeHtml(pCat)}</span>
                  <span class="book-prompt-chip-q">“${escapeHtml(p.question)}”</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
    }

    // Highlight active thumbnail(s) & scroll into view
    const activeSet = new Set(pages);
    let firstActiveThumb = null;
    document.querySelectorAll("#book-thumbs .book-thumb").forEach((thumb) => {
      const num = Number(thumb.dataset.bookPage);
      const isAct = activeSet.has(num);
      thumb.classList.toggle("is-active", isAct);
      thumb.setAttribute("aria-current", isAct ? "page" : "false");
      if (isAct && !firstActiveThumb) firstActiveThumb = thumb;
    });
    if (firstActiveThumb && firstActiveThumb.scrollIntoView) {
      firstActiveThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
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
