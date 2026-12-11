import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { hasManageAccess } from "@/lib/manage-auth";
import { resolveResearchFilePath } from "@/lib/research/vault-loader";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path?: string[] }> },
) {
  if (!(await hasManageAccess())) {
    return NextResponse.json(
      { error: "נדרשת הרשאת מנהל לצפייה בקובצי המחקר" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return NextResponse.json(
      { error: "נתיב קובץ חסר" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const relativePath = segments.join("/");
  const resolved = resolveResearchFilePath(relativePath);
  if (!resolved) {
    return NextResponse.json(
      { error: "נתיב קובץ אינו תקין או שאינו מותר" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const data = await readFile(resolved.absolutePath);
    const encodedName = encodeURIComponent(resolved.fileName);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": resolved.mimeType,
        "Content-Disposition": `inline; filename*=UTF-8''${encodedName}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "הקובץ לא נמצא" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
