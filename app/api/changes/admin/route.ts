import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasManageAccess } from "@/lib/manage-auth";
import {
  applyChangeRequest,
  directAdminChangeInputSchema,
  type ChangeRequest,
} from "@/lib/changes";
import { serializeChangeRequestForSheet, serializeGraphForSheet } from "@/lib/google-sheet";
import {
  fetchUpstreamSheetBundle,
  getGoogleSheetsApiUrl,
  postUpstreamSheetPayload,
} from "@/lib/google-sheet-server";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.role && !(await hasManageAccess())) {
    return NextResponse.json({ error: "נדרשת הרשאת ניהול" }, { status: 401 });
  }
  if (!getGoogleSheetsApiUrl()) {
    return NextResponse.json({ error: "Google Sheets integration is not configured" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "גוף הבקשה אינו תקין" }, { status: 400 });
  }

  const parsed = directAdminChangeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "נתוני העריכה אינם תקינים", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const bundle = await fetchUpstreamSheetBundle();
    const now = new Date().toISOString();
    const reviewer = session?.user?.email || "admin";

    const draftRequest: ChangeRequest = {
      id: randomUUID(),
      status: "approved",
      action: parsed.data.action,
      targetId: parsed.data.targetId,
      submittedBy: parsed.data.submittedBy,
      note: parsed.data.note || undefined,
      payload: parsed.data.payload,
      createdAt: now,
      reviewedAt: now,
      reviewedBy: reviewer,
    };

    const { graph: nextGraph, before } = applyChangeRequest(bundle.graph, draftRequest);
    const completedRequest: ChangeRequest = { ...draftRequest, before };
    const { nodes, links } = serializeGraphForSheet(nextGraph);

    await postUpstreamSheetPayload({
      type: "apply_admin_change",
      nodes,
      links,
      request: serializeChangeRequestForSheet(completedRequest),
    });

    const nextChangeRequests = [...bundle.changeRequests, completedRequest];
    return NextResponse.json({
      ok: true,
      graph: nextGraph,
      changeRequests: nextChangeRequests,
      request: completedRequest,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "שמירת השינוי נכשלה" },
      { status: 502 },
    );
  }
}
