import { descendants, spouses, type FamilyGraph, type Person } from "./domain";
import { personBirthCountry, type Locale } from "./i18n";
import { NODE_HEIGHT, NODE_WIDTH, type LayoutResult, type PositionedPerson } from "./layout";

export type MapLens = "default" | "living" | "countries" | "generations" | "stories";
export type MapTheme = "light" | "dark";
export type SemanticLod = "overview" | "standard" | "detail";

export type LineageTrace = {
  focusId: string;
  ancestors: Set<string>;
  descendants: Set<string>;
  spouses: Set<string>;
  allHighlighted: Set<string>;
  ancestorEdgeKeys: Set<string>;
  descendantEdgeKeys: Set<string>;
  spouseEdgeKeys: Set<string>;
};

export type GenerationBand = {
  level: number;
  index: number; // 1-based display number
  y: number;
  count: number;
  minBirthYear?: number;
  maxBirthYear?: number;
  medianBirthYear?: number;
  personIds: string[];
};

export type CountrySwatch = {
  country: string;
  color: string;
  softBg: string;
  count: number;
};

export type TimelineStatus = "unborn" | "alive" | "deceased" | "unknown";

export const GENERATION_PALETTE = [
  "#6366f1", // indigo
  "#0ea5e9", // sky
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ec4899", // pink
  "#8b5cf6", // violet
  "#14b8a6", // teal
  "#f97316", // orange
];

const COUNTRY_SWATCHES = [
  { color: "#4f46e5", softBg: "#eef2ff" },
  { color: "#0284c7", softBg: "#e0f2fe" },
  { color: "#059669", softBg: "#d1fae5" },
  { color: "#d97706", softBg: "#fef3c7" },
  { color: "#db2777", softBg: "#fce7f3" },
  { color: "#7c3aed", softBg: "#ede9fe" },
  { color: "#0d9488", softBg: "#ccfbf1" },
  { color: "#ea580c", softBg: "#ffedd5" },
];

export function semanticLodForScale(scale: number): SemanticLod {
  if (scale < 0.42) return "overview";
  if (scale >= 1.25) return "detail";
  return "standard";
}

export function ancestorsOf(graph: FamilyGraph, personId: string): Set<string> {
  const result = new Set<string>();
  const visit = (id: string) => {
    for (const r of graph.relationships) {
      if (r.type === "parent" && r.targetId === id && !result.has(r.sourceId)) {
        result.add(r.sourceId);
        visit(r.sourceId);
      }
    }
  };
  visit(personId);
  return result;
}

export function lineageOf(graph: FamilyGraph, focusId: string): LineageTrace {
  const ancestorSet = ancestorsOf(graph, focusId);
  const descendantSet = descendants(graph, focusId);
  descendantSet.delete(focusId);
  const spouseSet = spouses(graph, focusId);

  const allHighlighted = new Set<string>([focusId, ...ancestorSet, ...descendantSet, ...spouseSet]);
  const ancestorEdgeKeys = new Set<string>();
  const descendantEdgeKeys = new Set<string>();
  const spouseEdgeKeys = new Set<string>();

  const ancestorWithFocus = new Set<string>([focusId, ...ancestorSet]);
  const descendantWithFocus = new Set<string>([focusId, ...descendantSet, ...spouseSet]);

  for (const r of graph.relationships) {
    if (r.type === "spouse") {
      if (r.sourceId === focusId || r.targetId === focusId) {
        spouseEdgeKeys.add(`${r.sourceId}|${r.targetId}`);
        spouseEdgeKeys.add(`${r.targetId}|${r.sourceId}`);
      }
    } else if (r.type === "parent") {
      if (ancestorWithFocus.has(r.targetId) && ancestorSet.has(r.sourceId)) {
        ancestorEdgeKeys.add(`${r.sourceId}|${r.targetId}`);
      }
      if (descendantWithFocus.has(r.sourceId) && descendantSet.has(r.targetId)) {
        descendantEdgeKeys.add(`${r.sourceId}|${r.targetId}`);
      }
    }
  }

  return {
    focusId,
    ancestors: ancestorSet,
    descendants: descendantSet,
    spouses: spouseSet,
    allHighlighted,
    ancestorEdgeKeys,
    descendantEdgeKeys,
    spouseEdgeKeys,
  };
}

/**
 * Deterministically removes descendants of collapsed parent nodes (and spouses
 * of those hidden descendants) while keeping the collapsed nodes themselves visible.
 */
export function pruneCollapsedSubtrees(
  graph: FamilyGraph,
  collapsedIds: ReadonlySet<string>
): { graph: FamilyGraph; hiddenCountByPersonId: Map<string, number> } {
  const hiddenCountByPersonId = new Map<string, number>();
  if (collapsedIds.size === 0) {
    return { graph, hiddenCountByPersonId };
  }

  const hiddenIds = new Set<string>();

  for (const rootId of collapsedIds) {
    const sub = descendants(graph, rootId);
    sub.delete(rootId);
    if (sub.size === 0) continue;

    // Also hide spouses of hidden descendants (unless they are kept via another uncollapsed branch)
    const toHide = new Set<string>(sub);
    for (const id of sub) {
      for (const spouseId of spouses(graph, id)) {
        if (spouseId !== rootId && !collapsedIds.has(spouseId)) {
          toHide.add(spouseId);
        }
      }
    }

    hiddenCountByPersonId.set(rootId, sub.size);
    // Also attach badge count to spouses of the collapsed person who share children
    for (const spouseId of spouses(graph, rootId)) {
      if (!hiddenCountByPersonId.has(spouseId)) {
        hiddenCountByPersonId.set(spouseId, sub.size);
      }
    }

    toHide.forEach(id => hiddenIds.add(id));
  }

  if (hiddenIds.size === 0) {
    return { graph, hiddenCountByPersonId };
  }

  return {
    graph: {
      people: graph.people.filter(p => !hiddenIds.has(p.id)),
      relationships: graph.relationships.filter(
        r => !hiddenIds.has(r.sourceId) && !hiddenIds.has(r.targetId)
      ),
    },
    hiddenCountByPersonId,
  };
}

export function computeGenerations(people: PositionedPerson[]): GenerationBand[] {
  const byLevel = new Map<number, PositionedPerson[]>();
  for (const p of people) {
    const arr = byLevel.get(p.level) ?? [];
    arr.push(p);
    byLevel.set(p.level, arr);
  }

  const sortedLevels = [...byLevel.keys()].sort((a, b) => a - b);
  return sortedLevels.map((level, idx) => {
    const members = byLevel.get(level)!;
    const birthYears = members
      .map(m => m.birthYear)
      .filter((y): y is number => typeof y === "number" && Number.isFinite(y))
      .sort((a, b) => a - b);
    const medianBirthYear = birthYears.length
      ? birthYears[Math.floor(birthYears.length / 2)]
      : undefined;
    return {
      level,
      index: idx + 1,
      y: members[0].y,
      count: members.length,
      minBirthYear: birthYears.length ? birthYears[0] : undefined,
      maxBirthYear: birthYears.length ? birthYears[birthYears.length - 1] : undefined,
      medianBirthYear,
      personIds: members.map(m => m.id),
    };
  });
}

/**
 * Maps a Time Travel year to the closest generation band so the right-side
 * generation ruler stays synchronized while scrubbing across history.
 */
export function generationLevelForYear(
  generations: GenerationBand[],
  year: number,
  yearBounds?: { minYear: number; maxYear: number }
): number | null {
  if (generations.length === 0) return null;
  if (generations.length === 1) return generations[0].level;

  const fallbackMin = yearBounds?.minYear ?? 1820;
  const fallbackMax = yearBounds?.maxYear ?? new Date().getFullYear();
  const span = Math.max(1, fallbackMax - fallbackMin);

  let best = generations[0];
  let bestDist = Infinity;

  generations.forEach((gen, idx) => {
    const anchor =
      gen.medianBirthYear ??
      (gen.minBirthYear !== undefined && gen.maxBirthYear !== undefined
        ? Math.round((gen.minBirthYear + gen.maxBirthYear) / 2)
        : Math.round(fallbackMin + (idx / Math.max(1, generations.length - 1)) * span));
    const dist = Math.abs(anchor - year);
    if (dist < bestDist) {
      bestDist = dist;
      best = gen;
    }
  });

  return best.level;
}

export function extractBirthCountries(people: Person[], locale: Locale): CountrySwatch[] {
  const counts = new Map<string, number>();
  for (const person of people) {
    const country = personBirthCountry(person, locale);
    if (!country) continue;
    counts.set(country, (counts.get(country) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], locale))
    .map(([country, count], idx) => {
      const swatch = COUNTRY_SWATCHES[idx % COUNTRY_SWATCHES.length];
      return { country, count, color: swatch.color, softBg: swatch.softBg };
    });
}

export function timelineYearBounds(people: Person[], currentYear = new Date().getFullYear()): { minYear: number; maxYear: number } {
  const years = people
    .map(p => p.birthYear)
    .filter((y): y is number => typeof y === "number" && y >= 1700 && y <= currentYear);
  if (years.length === 0) return { minYear: currentYear - 80, maxYear: currentYear };
  return {
    minYear: Math.min(...years),
    maxYear: currentYear,
  };
}

export function timelineStatusForYear(person: Person, year: number): TimelineStatus {
  if (person.birthYear === undefined) return "unknown";
  if (year < person.birthYear) return "unborn";
  if (person.deathYear !== undefined && year > person.deathYear) return "deceased";
  if (!person.isAlive && person.deathYear === undefined && year >= new Date().getFullYear()) return "deceased";
  return "alive";
}

export type TreeBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

export function computeTreeBounds(
  nodes: Array<{ x: number; y: number }>,
  padding = 80
): TreeBounds {
  if (nodes.length === 0) {
    return { minX: 0, minY: 0, maxX: 1200, maxY: 700, width: 1200, height: 700 };
  }
  const minX = Math.min(...nodes.map(n => n.x - NODE_WIDTH / 2)) - padding;
  const maxX = Math.max(...nodes.map(n => n.x + NODE_WIDTH / 2)) + padding;
  const minY = Math.min(...nodes.map(n => n.y - NODE_HEIGHT / 2)) - padding;
  const maxY = Math.max(...nodes.map(n => n.y + NODE_HEIGHT / 2)) + padding;
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(NODE_WIDTH, maxX - minX),
    height: Math.max(NODE_HEIGHT, maxY - minY),
  };
}

export interface CameraInsetOptions {
  paddingX?: number;
  paddingY?: number;
  minScale?: number;
  maxScale?: number;
  topInset?: number;
  bottomInset?: number;
  leftInset?: number;
  rightInset?: number;
}

export function computeBoundsCamera(
  nodes: Array<{ x: number; y: number }>,
  viewport: Pick<LayoutResult, "width" | "height">,
  options?: CameraInsetOptions
): { scale: number; offset: { x: number; y: number } } {
  if (nodes.length === 0) {
    return { scale: 1, offset: { x: 0, y: 0 } };
  }
  const padX = options?.paddingX ?? 120;
  const padY = options?.paddingY ?? 140;
  const minScale = options?.minScale ?? 0.04;
  const maxScale = options?.maxScale ?? 1.1;
  const topInset = options?.topInset ?? 0;
  const bottomInset = options?.bottomInset ?? 0;
  const leftInset = options?.leftInset ?? 0;
  const rightInset = options?.rightInset ?? 0;

  const usableW = Math.max(200, viewport.width - leftInset - rightInset);
  const usableH = Math.max(200, viewport.height - topInset - bottomInset);

  const minX = Math.min(...nodes.map(n => n.x - NODE_WIDTH / 2));
  const maxX = Math.max(...nodes.map(n => n.x + NODE_WIDTH / 2));
  const minY = Math.min(...nodes.map(n => n.y - NODE_HEIGHT / 2));
  const maxY = Math.max(...nodes.map(n => n.y + NODE_HEIGHT / 2));
  const boxW = Math.max(NODE_WIDTH, maxX - minX) + padX;
  const boxH = Math.max(NODE_HEIGHT, maxY - minY) + padY;
  const nextScale = Math.max(minScale, Math.min(maxScale, Math.min(usableW / boxW, usableH / boxH)));
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const targetScreenX = leftInset + usableW / 2;
  const targetScreenY = topInset + usableH / 2;

  return {
    scale: nextScale,
    offset: {
      x: targetScreenX - nextScale * centerX,
      y: targetScreenY - nextScale * centerY,
    },
  };
}

/**
 * Computes a camera that centers on a generation's visible nodes without ever
 * landing in an empty gap between widely separated branches.
 */
export function computeGenerationCamera(
  nodes: Array<{ x: number; y: number }>,
  viewport: Pick<LayoutResult, "width" | "height">,
  options?: CameraInsetOptions
): { scale: number; offset: { x: number; y: number } } {
  if (nodes.length === 0) {
    return { scale: 1, offset: { x: 0, y: 0 } };
  }
  const padX = options?.paddingX ?? 140;
  const padY = options?.paddingY ?? 200;
  const minScale = options?.minScale ?? 0.55;
  const maxScale = options?.maxScale ?? 0.95;
  const leftInset = options?.leftInset ?? 0;
  const rightInset = options?.rightInset ?? 0;
  const usableW = Math.max(200, viewport.width - leftInset - rightInset);

  const minX = Math.min(...nodes.map(n => n.x - NODE_WIDTH / 2));
  const maxX = Math.max(...nodes.map(n => n.x + NODE_WIDTH / 2));
  const boxW = Math.max(NODE_WIDTH, maxX - minX) + padX;
  const fitScaleX = usableW / boxW;

  // If the entire generation fits at a readable scale, frame all of its nodes directly.
  if (fitScaleX >= minScale || nodes.length === 1) {
    return computeBoundsCamera(nodes, viewport, { ...options, paddingX: padX, paddingY: padY, minScale, maxScale });
  }

  // Otherwise the generation is wider than the viewport at minScale: find the densest
  // horizontal cluster of nodes that fits within one readable viewport width so we never
  // center on an empty gap between distant subtrees.
  const sorted = [...nodes].sort((a, b) => a.x - b.x);
  const maxWindowWorldWidth = Math.max(NODE_WIDTH, usableW / minScale - padX);
  const medianX = sorted[Math.floor(sorted.length / 2)].x;

  let bestStart = 0;
  let bestEnd = 0;
  let bestCount = 0;
  let bestDistToMedian = Infinity;

  let right = 0;
  for (let left = 0; left < sorted.length; left += 1) {
    if (right < left) right = left;
    const leftEdge = sorted[left].x - NODE_WIDTH / 2;
    while (right + 1 < sorted.length && sorted[right + 1].x + NODE_WIDTH / 2 - leftEdge <= maxWindowWorldWidth) {
      right += 1;
    }
    const count = right - left + 1;
    const windowCenterX = (sorted[left].x + sorted[right].x) / 2;
    const distToMedian = Math.abs(windowCenterX - medianX);
    if (count > bestCount || (count === bestCount && distToMedian < bestDistToMedian)) {
      bestCount = count;
      bestStart = left;
      bestEnd = right;
      bestDistToMedian = distToMedian;
    }
  }

  const clusterNodes = sorted.slice(bestStart, bestEnd + 1);
  return computeBoundsCamera(clusterNodes, viewport, { ...options, paddingX: padX, paddingY: padY, minScale, maxScale });
}

export type CameraPose = {
  scale: number;
  x: number;
  y: number;
};

/**
 * Computes a new camera pose when zooming to `nextScale` while keeping the
 * world coordinate under `anchor` (in SVG viewport pixels) pinned in place.
 * Clamping happens before computing the translation so consecutive zoom clicks
 * at the boundaries never drift.
 */
export function zoomCameraAtPoint(
  camera: CameraPose,
  anchor: { x: number; y: number },
  nextScale: number,
  minScale: number,
  maxScale: number
): CameraPose {
  const clampedScale = Math.max(minScale, Math.min(maxScale, nextScale));
  const safeCurrScale = camera.scale > 0 ? camera.scale : 1;
  const ratio = clampedScale / safeCurrScale;
  return {
    scale: clampedScale,
    x: anchor.x - (anchor.x - camera.x) * ratio,
    y: anchor.y - (anchor.y - camera.y) * ratio,
  };
}
