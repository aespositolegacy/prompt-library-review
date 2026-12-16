/**
 * Living Legacies — Prompt Library Review Backend (Google Apps Script)
 *
 * Setup (takes ~60 seconds):
 * 1. Create a new Google Sheet (e.g., "Living Legacies Prompt Library Votes").
 * 2. Open Extensions -> Apps Script.
 * 3. Delete any starter code and paste this entire file, then Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Description: Prompt Review Sync v2
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize the permissions, and copy the Web App URL
 *    (it ends in /exec).
 * 6. Paste that URL into config.js (`syncUrl`) in the GitHub repo.
 *
 * Updating an existing deployment (keeps the EXACT same URL):
 *   Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy
 */

var VOTES_SHEET_NAME = "Votes";
var PROMPTS_SHEET_NAME = "Suggested Prompts";
var REVIEWERS_SHEET_NAME = "Reviewers";

var VOTES_HEADERS = [
  "updatedAt",
  "promptId",
  "reviewerId",
  "reviewerName",
  "vote",
  "tags",
  "note",
];

var PROMPTS_HEADERS = [
  "createdAt",
  "id",
  "category",
  "bookType",
  "question",
  "hint",
  "authorName",
  "reviewerId",
];

var REVIEWERS_HEADERS = ["joinedAt", "reviewerId", "reviewerName"];

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function clampText_(value, maxLen) {
  return String(value == null ? "" : value)
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLen);
}

function upsertReviewer_(ss, reviewerId, reviewerName, now) {
  if (!reviewerId || !reviewerName) return;
  var sheet = getOrCreateSheet_(ss, REVIEWERS_SHEET_NAME, REVIEWERS_HEADERS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1] || "").trim() === reviewerId) {
      if (String(rows[i][2] || "").trim() !== reviewerName) {
        sheet.getRange(i + 1, 3).setValue(reviewerName);
      }
      return;
    }
  }
  sheet.appendRow([now, reviewerId, reviewerName]);
}

function buildState_(ss, currentReviewerId) {
  var votesSheet = getOrCreateSheet_(ss, VOTES_SHEET_NAME, VOTES_HEADERS);
  var promptsSheet = getOrCreateSheet_(ss, PROMPTS_SHEET_NAME, PROMPTS_HEADERS);
  var reviewersSheet = getOrCreateSheet_(ss, REVIEWERS_SHEET_NAME, REVIEWERS_HEADERS);

  var votesByPrompt = Object.create(null);
  var myVotes = Object.create(null);
  var reviewerMap = Object.create(null); // { [reviewerId]: { id, name, voteCount } }

  function ensureReviewer_(id, name) {
    if (!id) return null;
    if (!Object.prototype.hasOwnProperty.call(reviewerMap, id)) {
      reviewerMap[id] = {
        id: id,
        name: name || "Teammate",
        voteCount: 0,
      };
    } else if (name && name !== "Teammate") {
      reviewerMap[id].name = name;
    }
    return reviewerMap[id];
  }

  // 1. Seed from Reviewers tab
  var reviewerRows = reviewersSheet.getDataRange().getValues();
  for (var r = 1; r < reviewerRows.length; r++) {
    var rId0 = sanitizeId_(reviewerRows[r][1], 120);
    var rName0 = String(reviewerRows[r][2] || "").trim();
    if (rId0 && rName0) {
      ensureReviewer_(rId0, rName0);
    }
  }

  // 2. Aggregate Votes
  var voteRows = votesSheet.getDataRange().getValues();
  for (var i = 1; i < voteRows.length; i++) {
    var row = voteRows[i];
    var updatedAt = String(row[0] || "");
    var promptId = sanitizeId_(row[1], 120);
    var reviewerId = sanitizeId_(row[2], 120);
    var reviewerName = String(row[3] || "").trim() || "Teammate";
    var vote = String(row[4] || "").trim();
    var tagsRaw = String(row[5] || "").trim();
    var note = String(row[6] || "").trim();

    if (!promptId) continue;

    var rec = ensureReviewer_(reviewerId, reviewerName);
    if (rec && (vote === "up" || vote === "down")) {
      rec.voteCount += 1;
    }

    if (!Object.prototype.hasOwnProperty.call(votesByPrompt, promptId)) {
      votesByPrompt[promptId] = { up: 0, down: 0, notes: [] };
    }

    if (vote === "up") votesByPrompt[promptId].up += 1;
    if (vote === "down") votesByPrompt[promptId].down += 1;

    var tags = tagsRaw
      ? tagsRaw
          .split(",")
          .map(function (t) {
            return t.trim();
          })
          .filter(Boolean)
      : [];

    if (currentReviewerId && reviewerId === currentReviewerId) {
      myVotes[promptId] = {
        vote: vote || null,
        tags: tags,
        note: note,
        updatedAt: updatedAt,
      };
    }

    if (note || tags.length > 0) {
      votesByPrompt[promptId].notes.push({
        reviewerId: reviewerId,
        reviewerName: reviewerName,
        vote: vote || null,
        tags: tags,
        note: note,
        updatedAt: updatedAt,
      });
    }
  }

  // 3. Aggregate Suggested Prompts
  var customPrompts = [];
  var promptRows = promptsSheet.getDataRange().getValues();
  for (var j = 1; j < promptRows.length; j++) {
    var prow = promptRows[j];
    var pId = sanitizeId_(prow[1], 120);
    var question = String(prow[4] || "").trim();
    if (!pId || !question) continue;

    var pAuthor = String(prow[6] || "").trim() || "Teammate";
    var pReviewerId = sanitizeId_(prow[7], 120);
    if (pReviewerId) ensureReviewer_(pReviewerId, pAuthor);

    customPrompts.push({
      id: pId,
      source: "team",
      category: String(prow[2] || "childhood").trim() || "childhood",
      bookType: String(prow[3] || "core").trim() || "core",
      question: question,
      hint: String(prow[5] || "").trim(),
      authorName: pAuthor,
      reviewerId: pReviewerId,
      createdAt: String(prow[0] || ""),
    });
  }

  var reviewers = Object.keys(reviewerMap)
    .map(function (k) {
      return reviewerMap[k];
    })
    .filter(function (entry) {
      return entry.name && entry.name !== "Teammate";
    })
    .sort(function (a, b) {
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });

  return {
    ok: true,
    serverTime: new Date().toISOString(),
    reviewerCount: reviewers.length,
    reviewers: reviewers,
    votes: votesByPrompt,
    myVotes: myVotes,
    customPrompts: customPrompts,
  };
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var rawReviewerId =
      e && e.parameter && e.parameter.reviewerId
        ? sanitizeId_(e.parameter.reviewerId, 120)
        : "";
    return jsonResponse_(buildState_(ss, rawReviewerId));
  } catch (err) {
    console.error("doGet failed:", err);
    return jsonResponse_({ ok: false, error: "Unable to load review state" });
  }
}

var ALLOWED_CATEGORIES = {
  childhood: true,
  school: true,
  love: true,
  work: true,
  values: true,
  advice: true,
  photos: true,
};

var ALLOWED_BOOK_TYPES = {
  core: true,
  parent: true,
  "parent-story": true,
  grandparent: true,
  "grandparent-story": true,
  baby: true,
  "baby-book": true,
  schoolyear: true,
  "school-year": true,
  graduation: true,
  "graduation-book": true,
  recipes: true,
  "family-recipes": true,
  myself: true,
  "my-own-story": true,
  memorial: true,
  "memorial-book": true,
  birthday: true,
  "birthday-book": true,
  milestone: true,
  "milestone-book": true,
  anniversary: true,
  "photo-stories": true,
};

var MAX_PROMPTS_ROWS = 2000;
var MAX_VOTES_ROWS = 20000;
var MAX_REVIEWERS_ROWS = 500;

function sanitizeSheetCell_(value, maxLen) {
  var text = clampText_(value, maxLen);
  if (text && /^[=+\-@\t\r]/.test(text.replace(/^\s+/, ""))) {
    return "'" + text;
  }
  return text;
}

function sanitizeId_(value, maxLen) {
  var cleaned = String(value == null ? "" : value)
    .trim()
    .replace(/[^a-zA-Z0-9_.\-]/g, "")
    .replace(/^[-.]+/, "")
    .slice(0, maxLen);
  if (
    !cleaned ||
    /^(__proto__|constructor|prototype|toString|valueOf|hasOwnProperty|toLocaleString|isPrototypeOf|propertyIsEnumerable)$/i.test(
      cleaned
    )
  ) {
    return "";
  }
  return cleaned;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var lockAcquired = false;
  try {
    var rawContents = (e && e.postData && e.postData.contents) || "{}";
    if (rawContents.length > 16384) {
      return jsonResponse_({ ok: false, error: "Payload too large" });
    }
    var body;
    try {
      body = JSON.parse(rawContents);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: "Invalid JSON payload" });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse_({ ok: false, error: "Invalid request body" });
    }

    var type = String(body.type || "");
    if (type !== "register_reviewer" && type !== "vote" && type !== "add_prompt") {
      return jsonResponse_({ ok: false, error: "Unsupported action type" });
    }

    // Validate request parameters before acquiring the global script lock
    var regId = "";
    var regName = "";
    var promptId = "";
    var reviewerId = "";
    var reviewerName = "Teammate";
    var vote = "";
    var tags = "";
    var note = "";
    var addId = "";
    var addCategory = "childhood";
    var addBookType = "core";
    var addQuestion = "";
    var addHint = "";
    var addAuthorName = "Teammate";
    var addReviewerId = "";

    if (type === "register_reviewer") {
      regId = sanitizeId_(body.reviewerId, 120);
      regName = sanitizeSheetCell_(body.reviewerName, 80);
      if (!regId || !regName) {
        return jsonResponse_({ ok: false, error: "Missing reviewerId or reviewerName" });
      }
    } else if (type === "vote") {
      promptId = sanitizeId_(body.promptId, 120);
      reviewerId = sanitizeId_(body.reviewerId, 120);
      reviewerName = sanitizeSheetCell_(body.reviewerName, 80) || "Teammate";
      vote = body.vote === "up" || body.vote === "down" ? body.vote : "";
      tags = Array.isArray(body.tags)
        ? body.tags
            .map(function (t) {
              return sanitizeSheetCell_(t, 40);
            })
            .filter(Boolean)
            .slice(0, 8)
            .join(", ")
        : "";
      note = sanitizeSheetCell_(body.note, 800);
      if (!promptId || !reviewerId) {
        return jsonResponse_({ ok: false, error: "Missing promptId or reviewerId" });
      }
    } else if (type === "add_prompt") {
      var rawId = sanitizeId_(body.id, 120);
      addId = rawId && rawId.indexOf("team-") === 0 ? rawId : "team-" + new Date().getTime();
      var rawCategory = clampText_(body.category, 40);
      addCategory = Object.prototype.hasOwnProperty.call(ALLOWED_CATEGORIES, rawCategory)
        ? rawCategory
        : "childhood";
      var rawBookType = clampText_(body.bookType, 40);
      addBookType = Object.prototype.hasOwnProperty.call(ALLOWED_BOOK_TYPES, rawBookType)
        ? rawBookType
        : "core";
      addQuestion = sanitizeSheetCell_(body.question, 320);
      addHint = sanitizeSheetCell_(body.hint, 320);
      addAuthorName = sanitizeSheetCell_(body.authorName, 80) || "Teammate";
      addReviewerId = sanitizeId_(body.reviewerId, 120);
      if (!addQuestion) {
        return jsonResponse_({ ok: false, error: "Question is required" });
      }
    }

    lock.waitLock(15000);
    lockAcquired = true;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var now = new Date().toISOString();

    if (type === "register_reviewer") {
      var reviewersSheetReg = getOrCreateSheet_(ss, REVIEWERS_SHEET_NAME, REVIEWERS_HEADERS);
      if (reviewersSheetReg.getLastRow() >= MAX_REVIEWERS_ROWS) {
        return jsonResponse_({ ok: false, error: "Reviewer capacity reached" });
      }
      upsertReviewer_(ss, regId, regName, now);
      return jsonResponse_(buildState_(ss, regId));
    }

    if (type === "vote") {
      if (reviewerName && reviewerName !== "Teammate") {
        var reviewersSheetVote = getOrCreateSheet_(ss, REVIEWERS_SHEET_NAME, REVIEWERS_HEADERS);
        if (reviewersSheetVote.getLastRow() < MAX_REVIEWERS_ROWS) {
          upsertReviewer_(ss, reviewerId, reviewerName, now);
        }
      }

      var votesSheet = getOrCreateSheet_(ss, VOTES_SHEET_NAME, VOTES_HEADERS);
      var rows = votesSheet.getDataRange().getValues();
      var foundRowIndex = -1;
      for (var i = 1; i < rows.length; i++) {
        if (
          sanitizeId_(rows[i][1], 120) === promptId &&
          sanitizeId_(rows[i][2], 120) === reviewerId
        ) {
          foundRowIndex = i + 1; // 1-indexed sheet row
          break;
        }
      }

      if (!vote && !tags && !note) {
        if (foundRowIndex !== -1) {
          votesSheet.deleteRow(foundRowIndex);
        }
      } else {
        var newRow = [now, promptId, reviewerId, reviewerName, vote, tags, note];
        if (foundRowIndex !== -1) {
          votesSheet.getRange(foundRowIndex, 1, 1, newRow.length).setValues([newRow]);
        } else {
          if (votesSheet.getLastRow() >= MAX_VOTES_ROWS) {
            return jsonResponse_({ ok: false, error: "Vote capacity reached" });
          }
          votesSheet.appendRow(newRow);
        }
      }

      return jsonResponse_(buildState_(ss, reviewerId));
    }

    if (type === "add_prompt") {
      if (addReviewerId && addAuthorName && addAuthorName !== "Teammate") {
        var reviewersSheetAdd = getOrCreateSheet_(ss, REVIEWERS_SHEET_NAME, REVIEWERS_HEADERS);
        if (reviewersSheetAdd.getLastRow() < MAX_REVIEWERS_ROWS) {
          upsertReviewer_(ss, addReviewerId, addAuthorName, now);
        }
      }

      var promptsSheet = getOrCreateSheet_(ss, PROMPTS_SHEET_NAME, PROMPTS_HEADERS);
      if (promptsSheet.getLastRow() >= MAX_PROMPTS_ROWS) {
        return jsonResponse_({ ok: false, error: "Suggested prompt capacity reached" });
      }
      var existingPromptRows = promptsSheet.getDataRange().getValues();
      for (var pIdx = 1; pIdx < existingPromptRows.length; pIdx++) {
        if (sanitizeId_(existingPromptRows[pIdx][1], 120) === addId) {
          return jsonResponse_({ ok: false, error: "Duplicate prompt ID" });
        }
      }

      promptsSheet.appendRow([
        now,
        addId,
        addCategory,
        addBookType,
        addQuestion,
        addHint,
        addAuthorName,
        addReviewerId,
      ]);

      // Automatically record an initial upvote from the author if reviewerId provided
      if (addReviewerId) {
        var vSheet = getOrCreateSheet_(ss, VOTES_SHEET_NAME, VOTES_HEADERS);
        if (vSheet.getLastRow() < MAX_VOTES_ROWS) {
          vSheet.appendRow([now, addId, addReviewerId, addAuthorName, "up", "", ""]);
        }
      }

      return jsonResponse_(buildState_(ss, addReviewerId));
    }

    return jsonResponse_({ ok: false, error: "Unsupported action type" });
  } catch (err) {
    console.error("doPost failed:", err);
    return jsonResponse_({ ok: false, error: "Unable to process request" });
  } finally {
    if (lockAcquired) {
      lock.releaseLock();
    }
  }
}
