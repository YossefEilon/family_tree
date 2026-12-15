/**
 * Google Apps Script Web App for Dynamic Family Graph
 *
 * Setup instructions:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Replace the script contents with this file.
 * 3. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: "New version" -> Deploy.
 *    (Keep access set to "Anyone" so the Next.js server can call GOOGLE_SHEETS_API_URL.)
 *
 * Tabs used:
 * - Nodes          (existing)
 * - Links          (existing)
 * - ChangeRequests (auto-created on first request)
 * - UsageVisits    (auto-created on first page-visit batch)
 */

const NODES_SHEET_NAME = "Nodes";
const LINKS_SHEET_NAME = "Links";
const CHANGES_SHEET_NAME = "ChangeRequests";
const USAGE_SHEET_NAME = "UsageVisits";

const CHANGE_HEADERS = [
  "id",
  "status",
  "action",
  "targetId",
  "submittedBy",
  "note",
  "payloadJson",
  "beforeJson",
  "createdAt",
  "reviewedAt",
  "reviewedBy",
];

const USAGE_HEADERS = [
  "id",
  "timestamp",
  "date",
  "path",
  "locale",
  "device",
  "country",
  "city",
  "referrerHost",
  "sessionHash",
  "visitorName",
];

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function getOrCreateSheet(ss, name, defaultHeaders) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (defaultHeaders && defaultHeaders.length > 0) {
      sheet.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]);
    }
  } else if (sheet.getLastRow() === 0 && defaultHeaders && defaultHeaders.length > 0) {
    sheet.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]);
  }
  return sheet;
}

function readSheetObjects(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = values[0].map(function (h) {
    return String(h || "").trim();
  });
  const rows = [];
  for (let r = 1; r < values.length; r++) {
    const row = {};
    let hasAnyValue = false;
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      const val = values[r][c];
      if (val !== "" && val !== null && val !== undefined) hasAnyValue = true;
      row[key] = val;
    }
    if (hasAnyValue) rows.push(row);
  }
  return rows;
}

function writeSheetObjects(sheet, items, fallbackHeaders) {
  const existingLastCol = sheet.getLastColumn();
  let headers =
    existingLastCol > 0 && sheet.getLastRow() > 0
      ? sheet
          .getRange(1, 1, 1, existingLastCol)
          .getValues()[0]
          .map(function (h) {
            return String(h || "").trim();
          })
          .filter(Boolean)
      : (fallbackHeaders || []).slice();

  // Ensure every key present in items has a column
  for (let i = 0; i < items.length; i++) {
    const keys = Object.keys(items[i]);
    for (let k = 0; k < keys.length; k++) {
      if (headers.indexOf(keys[k]) === -1) {
        headers.push(keys[k]);
      }
    }
  }

  sheet.clearContents();
  if (headers.length === 0) return;

  const matrix = [headers];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const row = headers.map(function (h) {
      const val = item[h];
      if (val === undefined || val === null) return "";
      if (typeof val === "object") return JSON.stringify(val);
      return val;
    });
    matrix.push(row);
  }
  sheet.getRange(1, 1, matrix.length, headers.length).setValues(matrix);
}

function appendChangeRequestRow(sheet, request) {
  const row = CHANGE_HEADERS.map(function (h) {
    const val = request[h];
    if (val === undefined || val === null) return "";
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  });
  sheet.appendRow(row);
}

function updateChangeRequestRow(sheet, update) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) {
    throw new Error("ChangeRequests sheet has no rows");
  }
  const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = values[0].map(function (h) {
    return String(h || "").trim();
  });
  const idCol = headers.indexOf("id");
  if (idCol === -1) throw new Error("Missing id column in ChangeRequests");

  for (let r = 1; r < values.length; r++) {
    if (String(values[r][idCol]).trim() === String(update.id).trim()) {
      const rowValues = values[r].slice();
      const fields = ["status", "beforeJson", "payloadJson", "reviewedAt", "reviewedBy"];
      for (let f = 0; f < fields.length; f++) {
        const key = fields[f];
        if (update[key] !== undefined) {
          const colIdx = headers.indexOf(key);
          if (colIdx !== -1) {
            rowValues[colIdx] =
              update[key] === null
                ? ""
                : typeof update[key] === "object"
                  ? JSON.stringify(update[key])
                  : String(update[key]);
          }
        }
      }
      sheet.getRange(r + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return true;
    }
  }
  throw new Error("Change request not found: " + update.id);
}

function appendUsageVisitRows(sheet, visits) {
  if (!Array.isArray(visits) || visits.length === 0) return;
  let headers = USAGE_HEADERS.slice();
  const lastCol = sheet.getLastColumn();
  if (lastCol > 0 && sheet.getLastRow() > 0) {
    headers = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(function (h) {
        return String(h || "").trim();
      })
      .filter(Boolean);
    let added = false;
    for (let i = 0; i < USAGE_HEADERS.length; i++) {
      if (headers.indexOf(USAGE_HEADERS[i]) === -1) {
        headers.push(USAGE_HEADERS[i]);
        added = true;
      }
    }
    if (added) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }
  const rows = visits.map(function (visit) {
    return headers.map(function (h) {
      const val = visit && visit[h];
      if (val === undefined || val === null) return "";
      return String(val);
    });
  });
  const startRow = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(startRow, 1, rows.length, headers.length).setValues(rows);
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (e && e.parameter && e.parameter.view === "usage") {
    const usageSheet = getOrCreateSheet(ss, USAGE_SHEET_NAME, USAGE_HEADERS);
    return jsonOut({
      usageVisits: readSheetObjects(usageSheet),
    });
  }

  const nodesSheet = ss.getSheetByName(NODES_SHEET_NAME);
  const linksSheet = ss.getSheetByName(LINKS_SHEET_NAME);
  const changesSheet = getOrCreateSheet(ss, CHANGES_SHEET_NAME, CHANGE_HEADERS);

  return jsonOut({
    nodes: readSheetObjects(nodesSheet),
    links: readSheetObjects(linksSheet),
    changeRequests: readSheetObjects(changesSheet),
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const type = body.type || "save_graph";

    if (type === "submit_change_request") {
      const changesSheet = getOrCreateSheet(ss, CHANGES_SHEET_NAME, CHANGE_HEADERS);
      appendChangeRequestRow(changesSheet, body.request);
      return jsonOut({ ok: true, id: body.request.id });
    }

    if (type === "record_usage_visits") {
      const usageSheet = getOrCreateSheet(ss, USAGE_SHEET_NAME, USAGE_HEADERS);
      appendUsageVisitRows(usageSheet, body.visits);
      return jsonOut({ ok: true, count: Array.isArray(body.visits) ? body.visits.length : 0 });
    }

    if (type === "apply_admin_change") {
      const nodesSheet = getOrCreateSheet(ss, NODES_SHEET_NAME, ["id", "name"]);
      const linksSheet = getOrCreateSheet(ss, LINKS_SHEET_NAME, ["source", "target", "type", "hebrewMarriageDate"]);
      const changesSheet = getOrCreateSheet(ss, CHANGES_SHEET_NAME, CHANGE_HEADERS);
      if (Array.isArray(body.nodes)) writeSheetObjects(nodesSheet, body.nodes, ["id", "name"]);
      if (Array.isArray(body.links)) writeSheetObjects(linksSheet, body.links, ["source", "target", "type", "hebrewMarriageDate"]);
      if (body.request) appendChangeRequestRow(changesSheet, body.request);
      return jsonOut({ ok: true, id: body.request ? body.request.id : null });
    }

    if (type === "update_change_request") {
      const changesSheet = getOrCreateSheet(ss, CHANGES_SHEET_NAME, CHANGE_HEADERS);
      if (Array.isArray(body.nodes) && Array.isArray(body.links)) {
        const nodesSheet = getOrCreateSheet(ss, NODES_SHEET_NAME, ["id", "name"]);
        const linksSheet = getOrCreateSheet(ss, LINKS_SHEET_NAME, ["source", "target", "type", "hebrewMarriageDate"]);
        writeSheetObjects(nodesSheet, body.nodes, ["id", "name"]);
        writeSheetObjects(linksSheet, body.links, ["source", "target", "type", "hebrewMarriageDate"]);
      }
      updateChangeRequestRow(changesSheet, body);
      return jsonOut({ ok: true, id: body.id });
    }

    // Legacy / direct full-graph save
    if (Array.isArray(body.nodes) && Array.isArray(body.links)) {
      const nodesSheet = getOrCreateSheet(ss, NODES_SHEET_NAME, ["id", "name"]);
      const linksSheet = getOrCreateSheet(ss, LINKS_SHEET_NAME, ["source", "target", "type", "hebrewMarriageDate"]);
      writeSheetObjects(nodesSheet, body.nodes, ["id", "name"]);
      writeSheetObjects(linksSheet, body.links, ["source", "target", "type", "hebrewMarriageDate"]);
      return jsonOut({ ok: true });
    }

    return jsonOut({ ok: false, error: "Unsupported request payload" });
  } finally {
    lock.releaseLock();
  }
}
