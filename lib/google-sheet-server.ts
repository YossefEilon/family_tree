import { parseGoogleSheetChangeRequests, parseGoogleSheetGraph, type GoogleSheetBundle } from "./google-sheet";

const UPSTREAM_TIMEOUT_MS = 30_000;

export function getGoogleSheetsApiUrl(): string | undefined {
  return process.env.GOOGLE_SHEETS_API_URL;
}

export async function fetchUpstreamSheetBundle(): Promise<GoogleSheetBundle> {
  const apiUrl = getGoogleSheetsApiUrl();
  if (!apiUrl) throw new Error("Google Sheets integration is not configured");
  const response = await fetch(apiUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Google Sheets fetch failed (${response.status})`);
  }
  const data = (await response.json()) as {
    nodes?: Record<string, unknown>[];
    links?: Record<string, unknown>[];
    changeRequests?: unknown[];
  };
  return {
    graph: parseGoogleSheetGraph(data),
    changeRequests: parseGoogleSheetChangeRequests(data.changeRequests),
  };
}

export async function postUpstreamSheetPayload(payload: Record<string, unknown>): Promise<void> {
  const apiUrl = getGoogleSheetsApiUrl();
  if (!apiUrl) throw new Error("Google Sheets integration is not configured");
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Google Sheets save failed (${response.status})`);
  }
  const text = await response.text();
  if (text) {
    try {
      const parsed = JSON.parse(text) as { ok?: boolean; error?: string };
      if (parsed.ok === false) {
        throw new Error(parsed.error || "Google Sheets rejected the update");
      }
    } catch (err) {
      if (err instanceof Error && err.message !== "Unexpected end of JSON input" && !err.message.includes("JSON")) {
        throw err;
      }
    }
  }
}
