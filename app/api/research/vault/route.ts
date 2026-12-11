import { NextResponse } from "next/server";
import { hasManageAccess } from "@/lib/manage-auth";
import { loadResearchVault } from "@/lib/research/vault-loader";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await hasManageAccess())) {
    return NextResponse.json(
      { error: "נדרשת הרשאת מנהל לצפייה בכספת המחקר" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const vault = await loadResearchVault();
    return NextResponse.json(vault, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "טעינת כספת המחקר נכשלה",
      },
      { status: 500, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
