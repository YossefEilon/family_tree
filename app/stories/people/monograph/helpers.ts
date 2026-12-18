export type LegacyPersonStoryTab =
  | "story"
  | "timeline"
  | "findings"
  | "documents"
  | "open"
  | "sources";

export const MONOGRAPH_PERSON_STORY_SLUGS = new Set<string>([
  "shlomo-salomon-chriqui",
]);

export function usesPersonMonograph(slug: string): boolean {
  return MONOGRAPH_PERSON_STORY_SLUGS.has(slug);
}

export const PERSON_MONOGRAPH_SECTION_IDS = {
  story: "person-story",
  timeline: "person-timeline",
  family: "person-family",
  archive: "person-archive",
  findings: "person-findings",
  open: "person-open",
  sources: "person-sources",
} as const;

export const LEGACY_TAB_TO_ANCHOR: Record<LegacyPersonStoryTab, string> = {
  story: PERSON_MONOGRAPH_SECTION_IDS.story,
  timeline: PERSON_MONOGRAPH_SECTION_IDS.timeline,
  findings: PERSON_MONOGRAPH_SECTION_IDS.findings,
  documents: PERSON_MONOGRAPH_SECTION_IDS.archive,
  open: PERSON_MONOGRAPH_SECTION_IDS.open,
  sources: PERSON_MONOGRAPH_SECTION_IDS.sources,
};

export function parseLegacyTabTarget(tabParam: string | null): {
  elementId: string;
  openSources: boolean;
} | null {
  if (!tabParam) return null;
  if (!(tabParam in LEGACY_TAB_TO_ANCHOR)) return null;
  const tab = tabParam as LegacyPersonStoryTab;
  return {
    elementId: LEGACY_TAB_TO_ANCHOR[tab],
    openSources: tab === "sources",
  };
}

export function resolveHashTarget(
  hash: string,
  deepDiveIds: readonly string[],
): {
  elementId: string;
  openSources: boolean;
  openDeepDiveId: string | null;
} | null {
  const cleaned = hash.replace(/^#/, "").trim();
  if (!cleaned) return null;
  const openSources = cleaned === PERSON_MONOGRAPH_SECTION_IDS.sources;
  const openDeepDiveId = deepDiveIds.includes(cleaned) ? cleaned : null;
  return {
    elementId: cleaned,
    openSources,
    openDeepDiveId,
  };
}

/**
 * Default destination anchors for the 4 interactive Hero Stat Ledger cells.
 */
export function getHeroStatTarget(
  index: number,
  hasArchive: boolean,
): { elementId: string; openSources: boolean } {
  const targets = [
    PERSON_MONOGRAPH_SECTION_IDS.timeline,
    PERSON_MONOGRAPH_SECTION_IDS.family,
    PERSON_MONOGRAPH_SECTION_IDS.story,
    hasArchive ? PERSON_MONOGRAPH_SECTION_IDS.archive : PERSON_MONOGRAPH_SECTION_IDS.findings,
  ];
  const elementId = targets[index] ?? PERSON_MONOGRAPH_SECTION_IDS.story;
  return {
    elementId,
    openSources: false,
  };
}
