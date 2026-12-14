import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { submitChangeRequestInputSchema, type ChangeRequest } from "@/lib/changes";
import { serializeChangeRequestForSheet } from "@/lib/google-sheet";
import { getGoogleSheetsApiUrl, postUpstreamSheetPayload } from "@/lib/google-sheet-server";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 20;
const submissionsByIp = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = submissionsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    submissionsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  if (submissionsByIp.size > 2000) {
    submissionsByIp.forEach((value, key) => {
      if (value.resetAt <= now) submissionsByIp.delete(key);
    });
  }
  return entry.count > RATE_LIMIT_MAX_SUBMISSIONS;
}

export async function POST(request: Request) {
  if (!getGoogleSheetsApiUrl()) {
    return NextResponse.json({ error: "Google Sheets integration is not configured" }, { status: 503 });
  }

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json({ error: "נשלחו יותר מדי הצעות. נסו שוב בעוד מספר דקות." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "גוף הבקשה אינו תקין" }, { status: 400 });
  }

  const parsed = submitChangeRequestInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "נתוני ההצעה אינם תקינים", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Honeypot anti-bot field: silently reject bots
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ error: "הבקשה נדחתה" }, { status: 400 });
  }

  const { action, targetId, submittedBy, note, payload } = parsed.data;
  if (action === "create_person" && !payload.person) {
    return NextResponse.json({ error: "חסרים פרטי האדם החדש" }, { status: 400 });
  }
  if (action === "update_person" && (!targetId || !payload.patch || Object.keys(payload.patch).length === 0)) {
    return NextResponse.json({ error: "לא בוצעו שינויים לשמירה" }, { status: 400 });
  }
  if (action === "add_relationship" && (!payload.relationships || payload.relationships.length === 0)) {
    return NextResponse.json({ error: "חסרים פרטי הקשר המשפחתי" }, { status: 400 });
  }
  if (action === "suggest_biography_note" && (!targetId || (!note?.trim() && !payload.biographyNote?.details?.trim()))) {
    return NextResponse.json({ error: "יש להזין פרטי הצעה לביוגרפיה" }, { status: 400 });
  }
  if (action === "contact_developer" && !payload.developerMessage?.message?.trim()) {
    return NextResponse.json({ error: "יש להזין תוכן פנייה למפתח" }, { status: 400 });
  }

  const changeRequest: ChangeRequest = {
    id: randomUUID(),
    status: "pending",
    action,
    targetId,
    submittedBy,
    note: note || undefined,
    payload,
    createdAt: new Date().toISOString(),
  };

  try {
    await postUpstreamSheetPayload({
      type: "submit_change_request",
      request: serializeChangeRequestForSheet(changeRequest),
    });
    return NextResponse.json({ ok: true, request: changeRequest }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "שליחת ההצעה נכשלה" },
      { status: 502 },
    );
  }
}
