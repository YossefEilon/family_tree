import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { buildTreeMetadata, type PageSearchParams } from "@/lib/og-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: PageSearchParams;
}): Promise<Metadata> {
  return buildTreeMetadata(searchParams, {
    defaultTitle: `מפת עולם — ${BRAND.he.siteName}`,
  });
}

export default function WorldPage() {
  return null;
}
