import type { Metadata } from "next";
import { buildPersonStoriesIndexMetadata } from "@/lib/og-metadata";
import PersonStoriesIndexClient from "./person-stories-index-client";

export function generateMetadata(): Metadata {
  return buildPersonStoriesIndexMetadata();
}

export default function PersonStoriesIndexPage() {
  return <PersonStoriesIndexClient />;
}
