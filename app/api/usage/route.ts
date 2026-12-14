import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  fetchUpstreamUsageVisits,
  getGoogleSheetsApiUrl,
  postUpstreamUsageVisits,
} from "@/lib/google-sheet-server";
import { hasManageAccess } from "@/lib/manage-auth";
import {
  buildUsageVisitRecords,
  isLikelyBotUserAgent,
  parseUsageRangeDays,
  summarizeUsageVisits,
  usageBatchInputSchema,
} from "@/lib/usage";
import { resolveRequestGeo } from "@/lib/usage-geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const requestsByIp = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = requestsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    requestsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  if (requestsByIp.size > 2000) {
    requestsByIp.forEach((value, key) => {
      if (value.resetAt <= now) requestsByIp.delete(key);
    });
  }
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

async function isAdminAuthorized(): Promise<boolean> {
  if (await hasManageAccess()) return true;
  const session = await auth();
  return Boolean(session?.user?.role);
}

export async function POST(request: Request) {
  if (isLikelyBotUserAgent(request.headers.get("user-agent"))) {
    return NextResponse.json({ ok: true, skipped: "bot" }, { status: 202 });
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json({ error: "Too many usage requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    body = rawText ? JSON.parse(rawText) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = usageBatchInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid usage payload" }, { status: 400 });
  }

  const geo = await resolveRequestGeo(request, clientIp);
  const records = buildUsageVisitRecords(parsed.data.visits, randomUUID, new Date(), geo);
  if (records.length === 0) {
    return NextResponse.json({ ok: true, count: 0 }, { status: 202 });
  }

  if (!getGoogleSheetsApiUrl()) {
    return NextResponse.json({ ok: true, skipped: "unconfigured" }, { status: 202 });
  }

  try {
    await postUpstreamUsageVisits(records);
    return NextResponse.json({ ok: true, count: records.length }, { status: 202 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to record usage visits" },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json(
      { error: "נדרשת הרשאת מנהל לצפייה בנתוני השימוש" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (!getGoogleSheetsApiUrl()) {
    return NextResponse.json(
      { error: "Google Sheets integration is not configured" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const url = new URL(request.url);
    const days = parseUsageRangeDays(url.searchParams.get("days"));
    const visits = await fetchUpstreamUsageVisits();
    const summary = summarizeUsageVisits(visits, days);
    const recentVisits = visits
      .slice()
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 40);

    return NextResponse.json(
      {
        summary,
        totalStored: visits.length,
        recentVisits,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "טעינת נתוני השימוש נכשלה" },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
