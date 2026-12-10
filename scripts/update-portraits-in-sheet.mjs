/**
 * Updates `profilePic` and `profileImageUrl` in the `family_tree_DB` Google Sheet
 * (`Nodes` tab) via the project's `GOOGLE_SHEETS_API_URL` Apps Script Web App
 * for all static WebP portraits in `public/images/portraits/`.
 *
 * Usage:
 *   node scripts/update-portraits-in-sheet.mjs --mode=static --dry-run
 *   node scripts/update-portraits-in-sheet.mjs --mode=static
 *
 * Expects `GOOGLE_SHEETS_API_URL` in `.env.local`, `.env`, or the shell environment.
 */

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const PORTRAITS_DIR = path.resolve(process.cwd(), "public/images/portraits");
const UPSTREAM_TIMEOUT_MS = 30_000;

async function loadLocalEnvFiles() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!existsSync(filePath)) continue;
    const raw = await readFile(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

async function discoverStaticPortraits() {
  if (!existsSync(PORTRAITS_DIR)) {
    throw new Error(`Portraits directory not found: ${PORTRAITS_DIR}`);
  }
  const files = await readdir(PORTRAITS_DIR);
  const map = new Map();
  for (const file of files.sort()) {
    if (!file.endsWith(".webp")) continue;
    const id = file.slice(0, -".webp".length);
    map.set(id, `/images/portraits/${file}`);
  }
  return map;
}

async function fetchSheetData(apiUrl) {
  const res = await fetch(apiUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Google Sheets GET failed (${res.status} ${res.statusText})`);
  }
  const rawText = await res.text();
  const data = JSON.parse(rawText);
  return { data, rawBytes: Buffer.byteLength(rawText, "utf8") };
}

async function main() {
  await loadLocalEnvFiles();

  const args = process.argv.slice(2);
  const modeArg = args.find((a) => a.startsWith("--mode=")) || "--mode=static";
  const mode = modeArg.split("=")[1];
  const dryRun = args.includes("--dry-run");

  if (mode !== "static") {
    throw new Error(`Unsupported mode "${mode}". Use --mode=static.`);
  }

  const apiUrl = process.env.GOOGLE_SHEETS_API_URL;
  if (!apiUrl) {
    throw new Error(
      "GOOGLE_SHEETS_API_URL is not set. Configure it in .env.local or your shell environment."
    );
  }

  const portraitsById = await discoverStaticPortraits();
  console.log(`Found ${portraitsById.size} static WebP portraits in public/images/portraits/.`);

  console.log("Fetching current sheet data from GOOGLE_SHEETS_API_URL...");
  const { data, rawBytes: beforeBytes } = await fetchSheetData(apiUrl);

  if (!Array.isArray(data.nodes) || !Array.isArray(data.links)) {
    throw new Error("Unexpected sheet payload: missing nodes or links arrays.");
  }

  console.log(
    `Current sheet: ${data.nodes.length} nodes, ${data.links.length} links, payload ${(beforeBytes / 1024).toFixed(1)} KB (${beforeBytes} bytes).`
  );

  let matchedCount = 0;
  let changedCount = 0;
  const matchedIds = new Set();

  const updatedNodes = data.nodes.map((node) => {
    const id = String(node.id ?? "").trim();
    const staticPath = portraitsById.get(id);
    if (!staticPath) return node;

    matchedCount += 1;
    matchedIds.add(id);

    const prevPic = String(node.profilePic ?? "");
    const prevUrl = String(node.profileImageUrl ?? "");
    const needsChange = prevPic !== staticPath || prevUrl !== staticPath;
    if (needsChange) changedCount += 1;

    const preview = (v) =>
      v.startsWith("data:") ? `data:... (${v.length} chars)` : v || "(empty)";

    console.log(
      `  [${needsChange ? "UPDATE" : "OK"}] ${id} (${node.name ?? ""}): profilePic=${preview(prevPic)}, profileImageUrl=${preview(prevUrl)} -> ${staticPath}`
    );

    return {
      ...node,
      profilePic: staticPath,
      profileImageUrl: staticPath,
    };
  });

  const missingIds = [...portraitsById.keys()].filter((id) => !matchedIds.has(id));
  if (missingIds.length > 0) {
    console.warn(`Warning: ${missingIds.length} portrait IDs not found in Nodes tab: ${missingIds.join(", ")}`);
  }

  console.log(`Matched ${matchedCount}/${portraitsById.size} portraits (${changedCount} rows need update).`);

  if (dryRun) {
    console.log("Dry run complete — no changes written to Google Sheets.");
    return;
  }

  if (changedCount === 0) {
    console.log("All matched rows already point to the static portrait paths. Nothing to update.");
    return;
  }

  console.log("Writing updated nodes back to Google Sheets...");
  const postRes = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "save_graph",
      nodes: updatedNodes,
      links: data.links,
    }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

  if (!postRes.ok) {
    throw new Error(`Google Sheets POST failed (${postRes.status} ${postRes.statusText})`);
  }

  const postText = await postRes.text();
  if (postText) {
    try {
      const parsed = JSON.parse(postText);
      if (parsed.ok === false) {
        throw new Error(parsed.error || "Google Sheets rejected the update");
      }
    } catch (err) {
      if (err instanceof Error && !err.message.includes("JSON")) {
        throw err;
      }
    }
  }

  console.log("Re-fetching Google Sheet to verify update...");
  const { data: verifiedData, rawBytes: afterBytes } = await fetchSheetData(apiUrl);
  let verifiedOk = 0;
  for (const node of verifiedData.nodes || []) {
    const id = String(node.id ?? "").trim();
    const expected = portraitsById.get(id);
    if (!expected) continue;
    if (node.profilePic === expected && node.profileImageUrl === expected) {
      verifiedOk += 1;
    } else {
      console.error(`  [MISMATCH] ${id}: profilePic=${node.profilePic}, profileImageUrl=${node.profileImageUrl}`);
    }
  }

  const savedKB = ((beforeBytes - afterBytes) / 1024).toFixed(1);
  console.log(
    `Verified ${verifiedOk}/${portraitsById.size} portraits in Google Sheet.`
  );
  console.log(
    `Payload size: ${(beforeBytes / 1024).toFixed(1)} KB -> ${(afterBytes / 1024).toFixed(1)} KB (saved ${savedKB} KB).`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
