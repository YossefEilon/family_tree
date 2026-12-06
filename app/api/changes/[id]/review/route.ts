import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasManageAccess } from "@/lib/manage-auth";
import { applyChangeRequest, revertChangeRequest, type ChangeRequest } from "@/lib/changes";
import { serializeGraphForSheet } from "@/lib/google-sheet";
import {
  fetchUpstreamSheetBundle,
  getGoogleSheetsApiUrl,
  postUpstreamSheetPayload,
} from "@/lib/google-sheet-server";

const reviewSchema = z.object({
  decision: z.enum(["approve", "reject", "revert"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "פעולת אישור אינה תקינה" }, { status: 400 });
  }

  const { id } = await context.params;
  const { decision } = parsed.data;
  const reviewer = session?.user?.email || "admin";
  const now = new Date().toISOString();

  try {
    const bundle = await fetchUpstreamSheetBundle();
    const target = bundle.changeRequests.find(item => item.id === id);
    if (!target) {
      return NextResponse.json({ error: "בקשת השינוי לא נמצאה" }, { status: 404 });
    }

    if (decision === "approve") {
      if (target.status !== "pending") {
        return NextResponse.json({ error: "ניתן לאשר רק בקשה במצב ממתין" }, { status: 409 });
      }
      const { graph: nextGraph, before } = applyChangeRequest(bundle.graph, target);
      const { nodes, links } = serializeGraphForSheet(nextGraph);
      const updatedRequest: ChangeRequest = {
        ...target,
        status: "approved",
        before,
        reviewedAt: now,
        reviewedBy: reviewer,
      };
      await postUpstreamSheetPayload({
        type: "update_change_request",
        id: target.id,
        status: "approved",
        beforeJson: JSON.stringify(before),
        reviewedAt: now,
        reviewedBy: reviewer,
        nodes,
        links,
      });
      const nextChangeRequests = bundle.changeRequests.map(item =>
        item.id === target.id ? updatedRequest : item,
      );
      return NextResponse.json({ ok: true, graph: nextGraph, changeRequests: nextChangeRequests });
    }

    if (decision === "reject") {
      if (target.status !== "pending") {
        return NextResponse.json({ error: "ניתן לדחות רק בקשה במצב ממתין" }, { status: 409 });
      }
      const updatedRequest: ChangeRequest = {
        ...target,
        status: "rejected",
        reviewedAt: now,
        reviewedBy: reviewer,
      };
      await postUpstreamSheetPayload({
        type: "update_change_request",
        id: target.id,
        status: "rejected",
        reviewedAt: now,
        reviewedBy: reviewer,
      });
      const nextChangeRequests = bundle.changeRequests.map(item =>
        item.id === target.id ? updatedRequest : item,
      );
      return NextResponse.json({ ok: true, graph: bundle.graph, changeRequests: nextChangeRequests });
    }

    // decision === "revert"
    if (target.status !== "approved") {
      return NextResponse.json({ error: "ניתן לשחזר רק שינוי שאושר" }, { status: 409 });
    }
    const nextGraph = revertChangeRequest(bundle.graph, target);
    const { nodes, links } = serializeGraphForSheet(nextGraph);
    const updatedRequest: ChangeRequest = {
      ...target,
      status: "reverted",
      reviewedAt: now,
      reviewedBy: reviewer,
    };
    await postUpstreamSheetPayload({
      type: "update_change_request",
      id: target.id,
      status: "reverted",
      reviewedAt: now,
      reviewedBy: reviewer,
      nodes,
      links,
    });
    const nextChangeRequests = bundle.changeRequests.map(item =>
      item.id === target.id ? updatedRequest : item,
    );
    return NextResponse.json({ ok: true, graph: nextGraph, changeRequests: nextChangeRequests });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "הפעולה נכשלה" },
      { status: 502 },
    );
  }
}
