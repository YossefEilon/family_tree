import type { GeoStation } from "./stories-data";
import type { StoryId } from "./stories-catalog";

export type AtlasStampRegion = "morocco" | "poland" | "rochester" | "israel";

export interface AtlasStop {
  id: string;
  labelHe: string;
  labelEn: string;
  eraHe: string;
  eraEn: string;
  /** X coordinate percentage (0..100) calibrated to atlas-heritage-map.webp */
  x: number;
  /** Y coordinate percentage (0..100) calibrated to atlas-heritage-map.webp */
  y: number;
  stampSrc: string;
  region: AtlasStampRegion;
}

export interface AtlasRoute {
  fromId: string;
  toId: string;
  /** Optional vertical curve lift in SVG viewBox units (negative curves upward) */
  curveLift?: number;
}

const STAMP_SRC_BY_REGION: Record<AtlasStampRegion, string> = {
  morocco: "/assets/stories/stamp-morocco.webp",
  poland: "/assets/stories/stamp-poland.webp",
  rochester: "/assets/stories/stamp-rochester.webp",
  israel: "/assets/stories/stamp-israel.webp",
};

interface StationPlacement {
  x: number;
  y: number;
  region: AtlasStampRegion;
}

/**
 * Calibrated (x%, y%) pin coordinates on public/assets/stories/atlas-heritage-map.webp
 * keyed by each story's GeoStation.id.
 */
export const STORY_STATION_PLACEMENTS: Record<StoryId, Record<string, StationPlacement>> = {
  elbaz: {
    demnate: { x: 50.5, y: 76.0, region: "morocco" },
    ghardaia: { x: 54.5, y: 77.5, region: "morocco" },
    aflou: { x: 53.2, y: 74.0, region: "morocco" },
    jerusalem: { x: 86.2, y: 73.0, region: "israel" },
    kiryat_ata_bnei_brak: { x: 85.0, y: 69.5, region: "israel" },
  },
  amzalag: {
    jerica_spain: { x: 51.0, y: 58.0, region: "morocco" },
    mogador_morocco: { x: 48.0, y: 75.5, region: "morocco" },
    casablanca: { x: 49.5, y: 72.5, region: "morocco" },
    tirat_carmel_ashdod: { x: 85.4, y: 71.0, region: "israel" },
  },
  podlowski: {
    lyszkowice_tomaszow: { x: 74.8, y: 33.8, region: "poland" },
    belchatow: { x: 71.2, y: 36.8, region: "poland" },
    vilnius_japan: { x: 78.5, y: 27.5, region: "poland" },
    new_york_milwaukee: { x: 15.0, y: 52.0, region: "rochester" },
    holon_israel: { x: 85.6, y: 72.2, region: "israel" },
  },
  eissenstat: {
    parycy: { x: 79.5, y: 30.0, region: "poland" },
    radoshkovichi: { x: 78.0, y: 28.0, region: "poland" },
    pumpenai: { x: 76.2, y: 24.5, region: "poland" },
    rochester_ward8: { x: 14.5, y: 50.5, region: "rochester" },
    iteuil: { x: 55.5, y: 44.5, region: "poland" },
    campuses_dc: { x: 13.0, y: 55.5, region: "rochester" },
    jerusalem_bridge: { x: 86.2, y: 73.0, region: "israel" },
  },
};

export const STORY_ATLAS_ROUTES: Record<StoryId, AtlasRoute[]> = {
  elbaz: [
    { fromId: "demnate", toId: "ghardaia", curveLift: -4 },
    { fromId: "ghardaia", toId: "aflou", curveLift: -3 },
    { fromId: "ghardaia", toId: "jerusalem", curveLift: -11 },
    { fromId: "aflou", toId: "kiryat_ata_bnei_brak", curveLift: -9 },
  ],
  amzalag: [
    { fromId: "jerica_spain", toId: "casablanca", curveLift: -5 },
    { fromId: "mogador_morocco", toId: "casablanca", curveLift: -3 },
    { fromId: "casablanca", toId: "tirat_carmel_ashdod", curveLift: -12 },
  ],
  podlowski: [
    { fromId: "lyszkowice_tomaszow", toId: "belchatow", curveLift: -3 },
    { fromId: "belchatow", toId: "vilnius_japan", curveLift: -5 },
    { fromId: "vilnius_japan", toId: "new_york_milwaukee", curveLift: -18 },
    { fromId: "belchatow", toId: "holon_israel", curveLift: -9 },
    { fromId: "new_york_milwaukee", toId: "holon_israel", curveLift: -17 },
  ],
  eissenstat: [
    { fromId: "parycy", toId: "rochester_ward8", curveLift: -16 },
    { fromId: "radoshkovichi", toId: "rochester_ward8", curveLift: -15 },
    { fromId: "pumpenai", toId: "rochester_ward8", curveLift: -14 },
    { fromId: "iteuil", toId: "rochester_ward8", curveLift: -13 },
    { fromId: "rochester_ward8", toId: "campuses_dc", curveLift: -3 },
    { fromId: "rochester_ward8", toId: "jerusalem_bridge", curveLift: -18 },
  ],
};

function defaultPlacementForStory(storyId: StoryId): StationPlacement {
  if (storyId === "podlowski") return { x: 72.5, y: 35.0, region: "poland" };
  if (storyId === "eissenstat") return { x: 14.5, y: 50.5, region: "rochester" };
  return { x: 86.2, y: 73.0, region: "israel" };
}

/**
 * Builds synchronized AtlasStop[] and AtlasRoute[] from a story's GeoStation[] list.
 */
export function buildAtlasForStory(
  storyId: StoryId,
  stations: GeoStation[],
): { stops: AtlasStop[]; routes: AtlasRoute[] } {
  const placements = STORY_STATION_PLACEMENTS[storyId];
  const fallback = defaultPlacementForStory(storyId);

  const stops: AtlasStop[] = stations.map((st, idx) => {
    const known = placements[st.id];
    // Slightly offset unknown user-added stations so pins never stack identically.
    const pos = known ?? {
      x: Math.min(92, Math.max(8, fallback.x + ((idx % 4) - 1.5) * 3)),
      y: Math.min(88, Math.max(12, fallback.y + ((idx % 3) - 1) * 3)),
      region: fallback.region,
    };

    return {
      id: st.id,
      labelHe: st.name,
      labelEn: st.name,
      eraHe: st.branch,
      eraEn: st.branch,
      x: pos.x,
      y: pos.y,
      stampSrc: STAMP_SRC_BY_REGION[pos.region],
      region: pos.region,
    };
  });

  const stopIds = new Set(stops.map((s) => s.id));
  const routes = STORY_ATLAS_ROUTES[storyId].filter(
    (r) => stopIds.has(r.fromId) && stopIds.has(r.toId),
  );

  return { stops, routes };
}
