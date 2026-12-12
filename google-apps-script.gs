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

  var votesByPrompt = {};
  var myVotes = {};
  var reviewerMap = {}; // { [reviewerId]: { id, name, voteCount } }

  function ensureReviewer_(id, name) {
    if (!id) return null;
    if (!reviewerMap[id]) {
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
    var rId0 = String(reviewerRows[r][1] || "").trim();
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
    var promptId = String(row[1] || "").trim();
    var reviewerId = String(row[2] || "").trim();
    var reviewerName = String(row[3] || "").trim() || "Teammate";
    var vote = String(row[4] || "").trim();
    var tagsRaw = String(row[5] || "").trim();
    var note = String(row[6] || "").trim();

    if (!promptId) continue;

    var rec = ensureReviewer_(reviewerId, reviewerName);
    if (rec && (vote === "up" || vote === "down")) {
      rec.voteCount += 1;
    }

    if (!votesByPrompt[promptId]) {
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
    var pId = String(prow[1] || "").trim();
    var question = String(prow[4] || "").trim();
    if (!pId || !question) continue;

    var pAuthor = String(prow[6] || "").trim() || "Teammate";
    var pReviewerId = String(prow[7] || "").trim();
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
    var reviewerId =
      e && e.parameter && e.parameter.reviewerId
        ? clampText_(e.parameter.reviewerId, 120)
        : "";
    return jsonResponse_(buildState_(ss, reviewerId));
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var type = String(body.type || "");
    var now = new Date().toISOString();

    if (type === "register_reviewer") {
      var regId = clampText_(body.reviewerId, 120);
      var regName = clampText_(body.reviewerName, 80);
      if (!regId || !regName) {
        return jsonResponse_({ ok: false, error: "Missing reviewerId or reviewerName" });
      }
      upsertReviewer_(ss, regId, regName, now);
      return jsonResponse_(buildState_(ss, regId));
    }

    if (type === "vote") {
      var promptId = clampText_(body.promptId, 120);
      var reviewerId = clampText_(body.reviewerId, 120);
      var reviewerName = clampText_(body.reviewerName, 80) || "Teammate";
      var vote = body.vote === "up" || body.vote === "down" ? body.vote : "";
      var tags = Array.isArray(body.tags)
        ? body.tags
            .map(function (t) {
              return clampText_(t, 40);
            })
            .filter(Boolean)
            .slice(0, 8)
            .join(", ")
        : "";
      var note = clampText_(body.note, 800);

      if (!promptId || !reviewerId) {
        return jsonResponse_({ ok: false, error: "Missing promptId or reviewerId" });
      }

      if (reviewerName && reviewerName !== "Teammate") {
        upsertReviewer_(ss, reviewerId, reviewerName, now);
      }

      var votesSheet = getOrCreateSheet_(ss, VOTES_SHEET_NAME, VOTES_HEADERS);
      var rows = votesSheet.getDataRange().getValues();
      var foundRowIndex = -1;
      for (var i = 1; i < rows.length; i++) {
        if (
          String(rows[i][1]).trim() === promptId &&
          String(rows[i][2]).trim() === reviewerId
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
          votesSheet.appendRow(newRow);
        }
      }

      return jsonResponse_(buildState_(ss, reviewerId));
    }

    if (type === "add_prompt") {
      var id = clampText_(body.id, 120) || "team-" + new Date().getTime();
      var category = clampText_(body.category, 40) || "childhood";
      var bookType = clampText_(body.bookType, 40) || "core";
      var question = clampText_(body.question, 320);
      var hint = clampText_(body.hint, 320);
      var authorName = clampText_(body.authorName, 80) || "Teammate";
      var rId = clampText_(body.reviewerId, 120);

      if (!question) {
        return jsonResponse_({ ok: false, error: "Question is required" });
      }

      if (rId && authorName && authorName !== "Teammate") {
        upsertReviewer_(ss, rId, authorName, now);
      }

      var promptsSheet = getOrCreateSheet_(ss, PROMPTS_SHEET_NAME, PROMPTS_HEADERS);
      promptsSheet.appendRow([
        now,
        id,
        category,
        bookType,
        question,
        hint,
        authorName,
        rId,
      ]);

      // Automatically record an initial upvote from the author if reviewerId provided
      if (rId) {
        var vSheet = getOrCreateSheet_(ss, VOTES_SHEET_NAME, VOTES_HEADERS);
        vSheet.appendRow([now, id, rId, authorName, "up", "", ""]);
      }

      return jsonResponse_(buildState_(ss, rId));
    }

    return jsonResponse_({ ok: false, error: "Unsupported action type: " + type });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
