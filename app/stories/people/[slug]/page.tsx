import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPersonStoryMetadata } from "@/lib/og-metadata";
import { getAllPersonStorySlugs, getPersonStoryCatalogBySlug } from "@/lib/person-stories";
import { usesPersonMonograph } from "../monograph/helpers";
import PersonMonographView from "../monograph/person-monograph-view";
import PersonStoryClient from "./person-story-client";

interface PersonStoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPersonStorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PersonStoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildPersonStoryMetadata(slug);
}

export default async function PersonStoryPage({ params }: PersonStoryPageProps) {
  const { slug } = await params;
  const catalog = getPersonStoryCatalogBySlug(slug);
  if (!catalog) {
    notFound();
  }

  return usesPersonMonograph(slug) ? (
    <PersonMonographView slug={slug} />
  ) : (
    <PersonStoryClient slug={slug} />
  );
}
