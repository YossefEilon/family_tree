import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { graphSchema, type Person } from "../lib/domain";
import { fetchUpstreamSheetBundle } from "../lib/google-sheet-server";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com";
const DEFAULT_MODEL = process.env.GEMINI_PORTRAIT_MODEL || "gemini-nano-banana-3";
const PORTRAITS_DIR = path.resolve(process.cwd(), "public/assets/portraits");
const MANIFEST_PATH = path.resolve(process.cwd(), "lib/unified-portraits.json");
const REVIEW_HTML_PATH = path.resolve(process.cwd(), "tmp/portraits-review.html");
const TARGET_SIZE = 400;
const WEBP_QUALITY = 85;

const RESTORATION_PROMPT = [
  "Restore clarity, natural lighting, and facial sharpness of this family portrait photograph",
  "without altering the person's real facial identity, age, expression, or likeness.",
  "Isolate the subject cleanly (head and shoulders editorial framing) and place them on a subtle,",
  "uniform soft-lavender studio portrait backdrop (smooth gradient from #EEF2FF to #E0E7FF)",
  "with gentle, balanced studio lighting so the portrait harmonizes with classic cameo ancestor avatars.",
  "Do not add frames, text, watermarks, or extra props.",
].join(" ");

type CliOptions = {
  dryRun: boolean;
  force: boolean;
  batch: boolean;
  batchResume?: string;
  limit?: number;
  personId?: string;
  model: string;
  inputPath?: string;
};

type ReviewEntry = {
  personId: string;
  name: string;
  beforeSrc: string;
  afterSrc: string;
  bytes: number;
  status: "processed" | "skipped" | "failed";
  error?: string;
};

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    dryRun: false,
    force: false,
    batch: false,
    model: DEFAULT_MODEL,
  };

  for (const arg of argv) {
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--force") opts.force = true;
    else if (arg === "--batch") opts.batch = true;
    else if (arg.startsWith("--batch-resume=")) opts.batchResume = arg.slice("--batch-resume=".length).trim();
    else if (arg.startsWith("--limit=")) {
      const n = Number(arg.slice("--limit=".length));
      if (!Number.isFinite(n) || n <= 0) throw new Error(`Invalid --limit value: ${arg}`);
      opts.limit = Math.floor(n);
    } else if (arg.startsWith("--person-id=")) {
      opts.personId = arg.slice("--person-id=".length).trim();
    } else if (arg.startsWith("--model=")) {
      opts.model = arg.slice("--model=".length).trim();
    } else if (arg.startsWith("--input=")) {
      opts.inputPath = arg.slice("--input=".length).trim();
    } else if (arg === "--help" || arg === "-h") {
      printUsageAndExit(0);
    } else {
      throw new Error(`Unknown CLI flag: ${arg}`);
    }
  }
  return opts;
}

function printUsageAndExit(code: number): never {
  console.log(`Usage: npx tsx scripts/unify-portraits.ts [options]

Options:
  --dry-run                Discover photos and preview plan without API calls or writes
  --limit=N                Process at most N portraits
  --person-id=<id>         Process only a single person by ID
  --force                  Re-process even if public/assets/portraits/<id>.webp exists
  --batch                  Use Gemini Batch API (50% cost reduction, async polling)
  --batch-resume=<job>     Resume polling and saving an existing Gemini batch job
  --model=<model-id>       Override Gemini model (default: ${DEFAULT_MODEL})
  --input=<file.json>      Read family graph from a local JSON file instead of Google Sheets
`);
  process.exit(code);
}

async function loadLocalEnvFiles(): Promise<void> {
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
      if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

async function loadFamilyPeople(inputPath?: string): Promise<Person[]> {
  if (inputPath) {
    const resolved = path.resolve(process.cwd(), inputPath);
    const raw = JSON.parse(await readFile(resolved, "utf8")) as unknown;
    const parsed = graphSchema.parse(raw);
    return parsed.people;
  }
  const bundle = await fetchUpstreamSheetBundle();
  return bundle.graph.people;
}

function sanitizeIdForFilename(id: string): string {
  return id.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function portraitOutputPath(personId: string): string {
  return path.join(PORTRAITS_DIR, `${sanitizeIdForFilename(personId)}.webp`);
}

async function resolveImageBytes(url: string): Promise<{ data: string; mimeType: string }> {
  if (url.startsWith("data:image/")) {
    const match = url.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) throw new Error("Malformed data:image URI");
    return { mimeType: match[1], data: match[2] };
  }

  const res = await fetch(url, { signal: AbortSignal.timeout(25_000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch source photo (${res.status} ${res.statusText})`);
  }
  const contentType = res.headers.get("content-type")?.split(";")[0].trim() || "image/jpeg";
  const mimeType = contentType.startsWith("image/") ? contentType : "image/jpeg";
  const buf = Buffer.from(await res.arrayBuffer());
  return { mimeType, data: buf.toString("base64") };
}

async function fetchWithRetry(url: string, init: RequestInit, retries = 3): Promise<Response> {
  let attempt = 0;
  while (true) {
    const res = await fetch(url, init);
    if (res.ok || (res.status !== 429 && res.status < 500) || attempt >= retries) {
      return res;
    }
    const waitMs = 1500 * Math.pow(2, attempt);
    console.warn(`  Retrying after HTTP ${res.status} in ${waitMs}ms...`);
    await new Promise(resolve => setTimeout(resolve, waitMs));
    attempt += 1;
  }
}

async function unifyViaInteractionsApi(
  apiKey: string,
  model: string,
  sourceImage: { data: string; mimeType: string }
): Promise<Buffer> {
  const endpoint = `${GEMINI_API_BASE}/v1beta/interactions`;
  const payload = {
    model,
    input: [
      { type: "text", text: RESTORATION_PROMPT },
      { type: "image", mime_type: sourceImage.mimeType, data: sourceImage.data },
    ],
    response_modalities: ["IMAGE"],
    generation_config: {
      image_config: {
        aspect_ratio: "1:1",
      },
    },
  };

  const res = await fetchWithRetry(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Interactions API error (${res.status}): ${errText.slice(0, 400)}`);
  }

  const json = (await res.json()) as {
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; mime_type?: string }>;
    }>;
    outputs?: Array<{ type?: string; data?: string; mime_type?: string }>;
  };

  for (const step of json.steps ?? []) {
    for (const block of step.content ?? []) {
      if (block.type === "image" && block.data) {
        return Buffer.from(block.data, "base64");
      }
    }
  }
  for (const out of json.outputs ?? []) {
    if (out.type === "image" && out.data) {
      return Buffer.from(out.data, "base64");
    }
  }

  throw new Error("Interactions API response did not include an output image");
}

async function submitAndPollBatch(
  apiKey: string,
  model: string,
  items: Array<{ person: Person; image: { data: string; mimeType: string } }>
): Promise<Map<string, Buffer>> {
  const modelPath = model.startsWith("models/") ? model : `models/${model}`;
  const requests = items.map(item => ({
    metadata: { key: item.person.id },
    request: {
      contents: [
        {
          parts: [
            { text: RESTORATION_PROMPT },
            { inline_data: { mime_type: item.image.mimeType, data: item.image.data } },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE"],
      },
    },
  }));

  const body = JSON.stringify({
    batch: {
      display_name: `eilon-portraits-${Date.now()}`,
      input_config: {
        requests: { requests },
      },
    },
  });

  const createRes = await fetchWithRetry(
    `${GEMINI_API_BASE}/v1beta/${modelPath}:batchGenerateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body,
      signal: AbortSignal.timeout(120_000),
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Batch API create failed (${createRes.status}): ${errText.slice(0, 400)}`);
  }

  const job = (await createRes.json()) as { name?: string };
  if (!job.name) throw new Error("Batch API response missing job name");
  console.log(`Batch job created: ${job.name}`);
  console.log(`You can resume polling later with: --batch-resume=${job.name}`);

  return pollBatchJob(apiKey, job.name);
}

async function pollBatchJob(apiKey: string, jobName: string): Promise<Map<string, Buffer>> {
  const normalizedName = jobName.startsWith("batches/") ? jobName : `batches/${jobName}`;
  while (true) {
    const res = await fetchWithRetry(`${GEMINI_API_BASE}/v1beta/${normalizedName}`, {
      headers: { "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Batch status check failed (${res.status}): ${errText.slice(0, 300)}`);
    }

    const status = (await res.json()) as {
      metadata?: { state?: string };
      done?: boolean;
      error?: { message?: string };
      response?: {
        inlinedResponses?: Array<{
          metadata?: { key?: string };
          response?: {
            candidates?: Array<{
              content?: { parts?: Array<{ inlineData?: { data?: string }; inline_data?: { data?: string } }> };
            }>;
          };
        }>;
      };
    };

    const state = status.metadata?.state ?? (status.done ? "JOB_STATE_SUCCEEDED" : "JOB_STATE_RUNNING");
    console.log(`Batch state: ${state}`);

    if (status.error) {
      throw new Error(`Batch job failed: ${status.error.message ?? JSON.stringify(status.error)}`);
    }

    if (status.done || state === "JOB_STATE_SUCCEEDED") {
      const results = new Map<string, Buffer>();
      for (const entry of status.response?.inlinedResponses ?? []) {
        const key = entry.metadata?.key;
        const parts = entry.response?.candidates?.[0]?.content?.parts ?? [];
        const imgPart = parts.find(p => p.inlineData?.data || p.inline_data?.data);
        const b64 = imgPart?.inlineData?.data ?? imgPart?.inline_data?.data;
        if (key && b64) {
          results.set(key, Buffer.from(b64, "base64"));
        }
      }
      return results;
    }

    if (state === "JOB_STATE_FAILED" || state === "JOB_STATE_CANCELLED") {
      throw new Error(`Batch job ended with state ${state}`);
    }

    await new Promise(resolve => setTimeout(resolve, 15_000));
  }
}

async function saveOptimizedWebp(rawBuffer: Buffer, outPath: string): Promise<number> {
  await mkdir(path.dirname(outPath), { recursive: true });
  const webpBuffer = await sharp(rawBuffer)
    .resize(TARGET_SIZE, TARGET_SIZE, { fit: "cover", position: "top" })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  await writeFile(outPath, webpBuffer);
  return webpBuffer.byteLength;
}

async function updatePortraitsManifest(): Promise<string[]> {
  if (!existsSync(PORTRAITS_DIR)) {
    await writeFile(MANIFEST_PATH, "[]\n", "utf8");
    return [];
  }
  const files = await readdir(PORTRAITS_DIR);
  const ids = files
    .filter(f => f.endsWith(".webp"))
    .map(f => f.slice(0, -".webp".length))
    .sort();
  await writeFile(MANIFEST_PATH, `${JSON.stringify(ids, null, 2)}\n`, "utf8");
  return ids;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

async function writeReviewHtml(entries: ReviewEntry[]): Promise<void> {
  await mkdir(path.dirname(REVIEW_HTML_PATH), { recursive: true });
  const cards = entries
    .map(entry => {
      const badgeColor =
        entry.status === "processed" ? "#4F46E5" : entry.status === "skipped" ? "#64748B" : "#DC2626";
      return `
      <article class="card">
        <header>
          <div>
            <strong>${escapeHtml(entry.name)}</strong>
            <code>${escapeHtml(entry.personId)}</code>
          </div>
          <span class="badge" style="background:${badgeColor}">${entry.status}</span>
        </header>
        <div class="compare">
          <figure>
            <figcaption>Before (Original)</figcaption>
            <img src="${escapeHtml(entry.beforeSrc)}" alt="Before" loading="lazy" />
          </figure>
          <figure>
            <figcaption>After (${entry.bytes > 0 ? `${Math.round(entry.bytes / 1024)} KB WebP` : "—"})</figcaption>
            ${
              entry.afterSrc
                ? `<img src="${escapeHtml(entry.afterSrc)}" alt="After" class="after-img" loading="lazy" />`
                : `<div class="placeholder">${escapeHtml(entry.error ?? "Not generated")}</div>`
            }
          </figure>
        </div>
      </article>`;
    })
    .join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Eilon Family Portraits Review (${entries.length})</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 24px; background: #F5F3FF; color: #1E1B4B; }
    h1 { margin: 0 0 8px; }
    p.meta { margin: 0 0 24px; color: #4338CA; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 18px; }
    .card { background: #fff; border: 1px solid #C7D2FE; border-radius: 16px; padding: 14px; box-shadow: 0 6px 18px rgba(49,46,129,0.08); }
    .card header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px; }
    .card code { display: block; font-size: 12px; color: #64748B; }
    .badge { color: #fff; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; text-transform: uppercase; }
    .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    figure { margin: 0; text-align: center; }
    figcaption { font-size: 12px; font-weight: 600; color: #4F46E5; margin-bottom: 6px; }
    img, .placeholder { width: 100%; aspect-ratio: 1; object-fit: cover; object-position: top; border-radius: 12px; border: 2px solid #C7D2FE; background: #EEF2FF; }
    .after-img { border-color: #F59E0B; }
    .placeholder { display: grid; place-items: center; font-size: 12px; color: #64748B; padding: 12px; box-sizing: border-box; }
  </style>
</head>
<body>
  <h1>Portrait Unification Review</h1>
  <p class="meta">Generated ${new Date().toISOString()} · ${entries.length} entries</p>
  <div class="grid">${cards}</div>
</body>
</html>`;

  await writeFile(REVIEW_HTML_PATH, html, "utf8");
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const opts = parseArgs(process.argv.slice(2));
  const apiKey = process.env.GEMINI_API_KEY;

  if (opts.batchResume) {
    if (!apiKey) throw new Error("GEMINI_API_KEY is required to resume a batch job");
    const buffers = await pollBatchJob(apiKey, opts.batchResume);
    let savedCount = 0;
    for (const [personId, buf] of buffers.entries()) {
      const outPath = portraitOutputPath(personId);
      await saveOptimizedWebp(buf, outPath);
      savedCount += 1;
    }
    const manifest = await updatePortraitsManifest();
    console.log(`Saved ${savedCount} portraits from batch job. Manifest now tracks ${manifest.length} portraits.`);
    return;
  }

  console.log(`Discovering family photos${opts.inputPath ? ` from ${opts.inputPath}` : " from Google Sheets"}...`);
  const people = await loadFamilyPeople(opts.inputPath);
  let candidates = people.filter(p => Boolean(p.profileImageUrl?.trim()));

  if (opts.personId) {
    candidates = candidates.filter(p => p.id === opts.personId);
  }

  const toProcess: Person[] = [];
  const skipped: Person[] = [];
  for (const person of candidates) {
    const outPath = portraitOutputPath(person.id);
    if (!opts.force && existsSync(outPath)) {
      skipped.push(person);
    } else {
      toProcess.push(person);
    }
  }

  const limited = opts.limit ? toProcess.slice(0, opts.limit) : toProcess;

  console.log(`Found ${candidates.length} members with profile photos across ${people.length} total members.`);
  console.log(`Already unified (skipped): ${skipped.length} | Queued for processing: ${limited.length}`);
  console.log(`Model: ${opts.model} | Mode: ${opts.batch ? "Gemini Batch API" : "Interactions API (v1beta/interactions)"}`);

  if (opts.dryRun) {
    for (const person of limited.slice(0, 25)) {
      console.log(`  [WOULD PROCESS] ${person.id} — ${person.name}`);
    }
    if (limited.length > 25) {
      console.log(`  ...and ${limited.length - 25} more.`);
    }
    return;
  }

  if (limited.length === 0) {
    console.log("Nothing to process. Pass --force to regenerate existing portraits.");
    await updatePortraitsManifest();
    return;
  }

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required (set it in .env.local or shell).");
  }

  const reviewEntries: ReviewEntry[] = [];

  if (opts.batch) {
    const batchInputs: Array<{ person: Person; image: { data: string; mimeType: string } }> = [];
    for (const person of limited) {
      try {
        const image = await resolveImageBytes(person.profileImageUrl!);
        batchInputs.push({ person, image });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`  [SKIP/FETCH ERROR] ${person.id} (${person.name}): ${message}`);
        reviewEntries.push({
          personId: person.id,
          name: person.name,
          beforeSrc: person.profileImageUrl!,
          afterSrc: "",
          bytes: 0,
          status: "failed",
          error: message,
        });
      }
    }

    if (batchInputs.length > 0) {
      const outputBuffers = await submitAndPollBatch(apiKey, opts.model, batchInputs);
      for (const { person } of batchInputs) {
        const rawBuf = outputBuffers.get(person.id);
        const outPath = portraitOutputPath(person.id);
        if (!rawBuf) {
          reviewEntries.push({
            personId: person.id,
            name: person.name,
            beforeSrc: person.profileImageUrl!,
            afterSrc: "",
            bytes: 0,
            status: "failed",
            error: "No image returned in batch output",
          });
          continue;
        }
        const bytes = await saveOptimizedWebp(rawBuf, outPath);
        reviewEntries.push({
          personId: person.id,
          name: person.name,
          beforeSrc: person.profileImageUrl!,
          afterSrc: path.relative(path.dirname(REVIEW_HTML_PATH), outPath).replaceAll("\\", "/"),
          bytes,
          status: "processed",
        });
      }
    }
  } else {
    for (let i = 0; i < limited.length; i += 1) {
      const person = limited[i];
      const outPath = portraitOutputPath(person.id);
      console.log(`[${i + 1}/${limited.length}] Processing ${person.id} (${person.name})...`);
      try {
        const sourceImage = await resolveImageBytes(person.profileImageUrl!);
        const restoredBuf = await unifyViaInteractionsApi(apiKey, opts.model, sourceImage);
        const bytes = await saveOptimizedWebp(restoredBuf, outPath);
        console.log(`  Saved ${path.relative(process.cwd(), outPath)} (${Math.round(bytes / 1024)} KB)`);
        reviewEntries.push({
          personId: person.id,
          name: person.name,
          beforeSrc: person.profileImageUrl!,
          afterSrc: path.relative(path.dirname(REVIEW_HTML_PATH), outPath).replaceAll("\\", "/"),
          bytes,
          status: "processed",
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`  [ERROR] ${person.id}: ${message}`);
        reviewEntries.push({
          personId: person.id,
          name: person.name,
          beforeSrc: person.profileImageUrl!,
          afterSrc: "",
          bytes: 0,
          status: "failed",
          error: message,
        });
      }
    }
  }

  const manifest = await updatePortraitsManifest();
  await writeReviewHtml(reviewEntries);
  console.log(`\nDone! Unified portraits manifest: ${manifest.length} total.`);
  console.log(`Review gallery written to: ${path.relative(process.cwd(), REVIEW_HTML_PATH)}`);
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
