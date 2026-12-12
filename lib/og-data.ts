import { unstable_cache } from "next/cache";
import { demoGraph, type FamilyGraph, type Person } from "./domain";
import { fetchUpstreamSheetBundle, getGoogleSheetsApiUrl } from "./google-sheet-server";
import { calculateFamilyLayout } from "./layout";
import { STORIES_CATALOG, type StoryCatalogEntry, type StoryId } from "./stories-catalog";

export const DEFAULT_SITE_URL = "https://family-tree-kappa-wine.vercel.app";

export function getAppBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "");

  if (!raw) return DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

const getCachedUpstreamGraph = unstable_cache(
  async (): Promise<FamilyGraph> => {
    const bundle = await fetchUpstreamSheetBundle();
    return bundle.graph;
  },
  ["og-family-graph"],
  { revalidate: 3600 }
);

export async function getOgGraph(): Promise<FamilyGraph> {
  if (!getGoogleSheetsApiUrl()) {
    return demoGraph;
  }
  try {
    const graph = await getCachedUpstreamGraph();
    return graph.people.length > 0 ? graph : demoGraph;
  } catch {
    return demoGraph;
  }
}

export interface OgFamilyStats {
  personCount: number;
  generationCount: number;
}

export function computeOgStats(graph: FamilyGraph): OgFamilyStats {
  if (!graph.people.length) {
    return { personCount: 0, generationCount: 0 };
  }
  const layout = calculateFamilyLayout(graph);
  const maxLevel = layout.people.reduce((max, p) => Math.max(max, p.level), 0);
  return {
    personCount: graph.people.length,
    generationCount: Math.max(1, maxLevel + 1),
  };
}

export interface OgPersonDetails {
  person: Person;
  generation: number;
}

export function findOgPerson(graph: FamilyGraph, personId: string): OgPersonDetails | null {
  const person = graph.people.find((p) => p.id === personId);
  if (!person) return null;

  const layout = calculateFamilyLayout(graph);
  const positioned = layout.people.find((p) => p.id === personId);
  const generation = positioned ? Math.max(1, positioned.level + 1) : 1;
  return { person, generation };
}

export interface OgStoryDetails {
  entry: StoryCatalogEntry;
  stampSrc: string;
}

const STORY_STAMP_MAP: Record<StoryId, string> = {
  elbaz: "/assets/stories/stamp-morocco.webp",
  amzalag: "/assets/stories/stamp-morocco.webp",
  podlowski: "/assets/stories/stamp-poland.webp",
  eissenstat: "/assets/stories/stamp-rochester.webp",
};

export function resolveOgStoryId(value: string | null | undefined): StoryId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "elbaz" || normalized === "elbaz_amzalag" || normalized === "elbaz-amzalag") {
    return "elbaz";
  }
  if (normalized === "amzalag" || normalized === "amzallag" || normalized === "amzaleg") {
    return "amzalag";
  }
  if (normalized === "podlowski") {
    return "podlowski";
  }
  if (normalized === "eissenstat") {
    return "eissenstat";
  }
  return null;
}

export function findOgStory(storyParam: string | null | undefined): OgStoryDetails | null {
  const id = resolveOgStoryId(storyParam);
  if (!id) return null;
  const entry = STORIES_CATALOG.find((s) => s.id === id);
  if (!entry) return null;
  return {
    entry,
    stampSrc: STORY_STAMP_MAP[id],
  };
}

export function formatPersonYearsHe(person: Pick<Person, "birthYear" | "deathYear" | "isAlive" | "gender">): string {
  if (person.birthYear && person.deathYear) {
    return `${person.birthYear}–${person.deathYear}`;
  }
  if (person.birthYear) {
    const verb = person.gender === "female" ? "נולדה ב־" : "נולד ב־";
    return `${verb}${person.birthYear}`;
  }
  if (person.deathYear) {
    const verb = person.gender === "female" ? "נפטרה ב־" : "נפטר ב־";
    return `${verb}${person.deathYear}`;
  }
  return "";
}
