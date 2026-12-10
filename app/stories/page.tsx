import type { Metadata } from "next";
import { buildStoriesMetadata, type PageSearchParams } from "@/lib/og-metadata";
import StoriesClient from "./stories-client";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: PageSearchParams;
}): Promise<Metadata> {
  return buildStoriesMetadata(searchParams);
}

export default function StoriesPage() {
  return <StoriesClient />;
}
