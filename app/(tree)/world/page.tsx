import type { Metadata } from "next";
import { buildTreeMetadata, type PageSearchParams } from "@/lib/og-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: PageSearchParams;
}): Promise<Metadata> {
  return buildTreeMetadata(searchParams, {
    defaultTitle: "מפת עולם - עץ משפחה אילון",
  });
}

export default function WorldPage() {
  return null;
}
