import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasManageAccess } from "@/lib/manage-auth";
import { applyChangeRequest, revertChangeRequest, type ChangeBefore, type ChangeRequest } from "@/lib/changes";
import { serializeGraphForSheet } from "@/lib/google-sheet";
import {
  fetchUpstreamSheetBundle,
  getGoogleSheetsApiUrl,
  postUpstreamSheetPayload,
} from "@/lib/google-sheet-server";

const batchReviewSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        decision: z.enum(["approve", "reject", "revert"]),
      }),
    )
    .min(1)
    .max(50),
});

interface PlannedOperation {
  target: ChangeRequest;
  decision: "approve" | "reject" | "revert";
  status: "approved" | "rejected" | "reverted";
  before?: ChangeBefore;
  mutatesGraph: boolean;
}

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

  const parsed = batchReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "בקשת האישור המרוכז אינה תקינה" }, { status: 400 });
  }

  const seenIds = new Set<string>();
  for (const item of parsed.data.items) {
    if (seenIds.has(item.id)) {
      return NextResponse.json({ error: "נמצאו מזהי בקשות כפולים באצווה" }, { status: 400 });
    }
    seenIds.add(item.id);
  }

  const reviewer = session?.user?.email || "admin";
  const now = new Date().toISOString();

  try {
    const bundle = await fetchUpstreamSheetBundle();
    const requestById = new Map(bundle.changeRequests.map(item => [item.id, item]));

    // Resolve targets and sort chronologically (oldest first) so create_person
    // precedes dependent update_person / add_relationship requests.
    const resolved = parsed.data.items.map(item => {
      const target = requestById.get(item.id);
      if (!target) {
        return { errorStatus: 404 as const, errorMessage: `בקשת השינוי ${item.id} לא נמצאה` };
      }
      return { item, target };
    });

    const missing = resolved.find((entry): entry is { errorStatus: 404; errorMessage: string } => "errorStatus" in entry);
    if (missing) {
      return NextResponse.json({ error: missing.errorMessage }, { status: missing.errorStatus });
    }

    const ordered = (resolved as Array<{ item: { id: string; decision: "approve" | "reject" | "revert" }; target: ChangeRequest }>)
      .slice()
      .sort((a, b) => a.target.createdAt.localeCompare(b.target.createdAt));

    let currentGraph = bundle.graph;
    const operations: PlannedOperation[] = [];
    const updatedById = new Map<string, ChangeRequest>();

    for (const { item, target } of ordered) {
      if (item.decision === "approve") {
        if (target.status !== "pending") {
          return NextResponse.json({ error: "ניתן לאשר רק בקשות במצב ממתין" }, { status: 409 });
        }
        const { graph: nextGraph, before } = applyChangeRequest(currentGraph, target);
        currentGraph = nextGraph;
        const updatedRequest: ChangeRequest = {
          ...target,
          status: "approved",
          before,
          reviewedAt: now,
          reviewedBy: reviewer,
        };
        updatedById.set(target.id, updatedRequest);
        operations.push({
          target,
          decision: "approve",
          status: "approved",
          before,
          mutatesGraph: target.action !== "suggest_biography_note",
        });
      } else if (item.decision === "reject") {
        if (target.status !== "pending") {
          return NextResponse.json({ error: "ניתן לדחות רק בקשות במצב ממתין" }, { status: 409 });
        }
        const updatedRequest: ChangeRequest = {
          ...target,
          status: "rejected",
          reviewedAt: now,
          reviewedBy: reviewer,
        };
        updatedById.set(target.id, updatedRequest);
        operations.push({
          target,
          decision: "reject",
          status: "rejected",
          mutatesGraph: false,
        });
      } else {
        if (target.status !== "approved") {
          return NextResponse.json({ error: "ניתן לשחזר רק שינויים שאושרו" }, { status: 409 });
        }
        currentGraph = revertChangeRequest(currentGraph, target);
        const updatedRequest: ChangeRequest = {
          ...target,
          status: "reverted",
          reviewedAt: now,
          reviewedBy: reviewer,
        };
        updatedById.set(target.id, updatedRequest);
        operations.push({
          target,
          decision: "revert",
          status: "reverted",
          mutatesGraph: target.action !== "suggest_biography_note",
        });
      }
    }

    const lastGraphMutatingIndex = operations.reduce(
      (lastIdx, op, idx) => (op.mutatesGraph ? idx : lastIdx),
      -1,
    );
    const serializedGraph = lastGraphMutatingIndex >= 0 ? serializeGraphForSheet(currentGraph) : null;

    for (let idx = 0; idx < operations.length; idx++) {
      const op = operations[idx];
      const payload: Record<string, unknown> = {
        type: "update_change_request",
        id: op.target.id,
        status: op.status,
        reviewedAt: now,
        reviewedBy: reviewer,
      };
      if (op.before !== undefined) {
        payload.beforeJson = JSON.stringify(op.before);
      }
      if (idx === lastGraphMutatingIndex && serializedGraph) {
        payload.nodes = serializedGraph.nodes;
        payload.links = serializedGraph.links;
      }
      await postUpstreamSheetPayload(payload);
    }

    const nextChangeRequests = bundle.changeRequests.map(item => updatedById.get(item.id) ?? item);
    return NextResponse.json({ ok: true, graph: currentGraph, changeRequests: nextChangeRequests });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "הפעולה נכשלה" },
      { status: 502 },
    );
  }
}
