import type { Person } from "../domain";
import type { Locale } from "../i18n";
import { findRelationship, type RelationshipResult } from "../relationship";
import type { ResearchGraphIndex } from "./graph-index";

export interface AncestralPath {
  ancestor: Person;
  /** Number of parent steps from `fromPerson` up to `ancestor`. */
  upSteps: number;
  /** Number of parent steps from `ancestor` down to `toPerson`. */
  downSteps: number;
  /** Total meiotic steps (`upSteps + downSteps`). */
  meioticSteps: number;
  /** Ordered person chain from `fromPerson` -> ... -> `ancestor` -> ... -> `toPerson`. */
  path: Person[];
  /** Individual DNA contribution percentage from this path: `100 * 2^(-meioticSteps)`. */
  dnaPercent: number;
}

export interface DnaEstimate {
  estimatedPercent: number;
  estimatedCm: number;
  cmRange: [number, number];
  independentPathCount: number;
  hasMultipleBranches: boolean;
}

export interface RelationshipLabResult {
  shortest: RelationshipResult | null;
  kinshipLabelHe: string;
  kinshipLabelEn: string;
  mrcas: Person[];
  ancestralPaths: AncestralPath[];
  dna: DnaEstimate;
}

type UpPathMap = Map<string, string[][]>;

/**
 * Collects all simple upward paths from `startId` to ancestors up to `maxDepth` steps.
 */
function collectUpwardPaths(
  parentsOf: Map<string, string[]>,
  startId: string,
  maxDepth: number
): UpPathMap {
  const result: UpPathMap = new Map();
  const stack: Array<{ id: string; path: string[] }> = [{ id: startId, path: [startId] }];

  while (stack.length > 0) {
    const { id, path } = stack.pop()!;
    const existing = result.get(id) ?? [];
    existing.push(path);
    result.set(id, existing);

    if (path.length - 1 >= maxDepth) continue;
    for (const parentId of parentsOf.get(id) ?? []) {
      if (path.includes(parentId)) continue; // Cycle guard
      stack.push({ id: parentId, path: [...path, parentId] });
    }
  }
  return result;
}

/**
 * Formats an exact Hebrew or English blood kinship label from meiotic step counts.
 */
function formatCousinLabel(up: number, down: number, locale: Locale): string | null {
  if (up < 2 || down < 2) return null;
  const degree = Math.min(up, down) - 1;
  const removed = Math.abs(up - down);

  if (locale === "en") {
    const mod100 = degree % 100;
    let ord = `${degree}th`;
    if (mod100 < 11 || mod100 > 13) {
      if (degree % 10 === 1) ord = `${degree}st`;
      else if (degree % 10 === 2) ord = `${degree}nd`;
      else if (degree % 10 === 3) ord = `${degree}rd`;
    }
    if (removed === 0) return `${ord} cousin`;
    if (removed === 1) return `${ord} cousin once removed`;
    if (removed === 2) return `${ord} cousin twice removed`;
    return `${ord} cousin ${removed}x removed`;
  }

  const degreeHe =
    degree === 1
      ? "בן/בת דוד"
      : degree === 2
      ? "בן/בת דוד שני"
      : degree === 3
      ? "בן/בת דוד שלישי"
      : `בן/בת דוד מדרגה ${degree}`;

  if (removed === 0) return degreeHe;
  if (removed === 1) return `${degreeHe} בהסרה אחת`;
  return `${degreeHe} בהסרה ${removed}`;
}

/**
 * Computes typical shared cM range around an expected percentage (`~68 cM` per `1%`).
 */
function computeCmRange(estimatedPercent: number): [number, number] {
  if (estimatedPercent <= 0) return [0, 0];
  const expectedCm = estimatedPercent * 68;
  if (estimatedPercent >= 99) return [6700, 7000];
  if (estimatedPercent >= 45) return [Math.round(expectedCm * 0.92), Math.round(expectedCm * 1.08)];
  if (estimatedPercent >= 20) return [Math.round(expectedCm * 0.72), Math.round(expectedCm * 1.28)];
  if (estimatedPercent >= 8) return [Math.round(expectedCm * 0.55), Math.round(expectedCm * 1.45)];
  if (estimatedPercent >= 2) return [Math.round(expectedCm * 0.35), Math.round(expectedCm * 1.75)];
  const low = Math.max(0, Math.round(expectedCm * 0.2));
  const high = Math.max(low + 8, Math.round(expectedCm * 2.2));
  return [low, high];
}

/**
 * Runs the Relationship & Estimated DNA Lab between two people:
 * - Shortest path (via `findRelationship`)
 * - All distinct minimal ancestral paths up to depth 12
 * - MRCA(s) & endogamy / multi-branch detection
 * - Estimated shared DNA % and centimorgan (cM) range
 */
export function analyzeRelationshipLab(
  index: ResearchGraphIndex,
  fromId: string,
  toId: string,
  locale: Locale = "he",
  maxDepth = 12
): RelationshipLabResult | null {
  const fromPerson = index.peopleById.get(fromId);
  const toPerson = index.peopleById.get(toId);
  if (!fromPerson || !toPerson) return null;

  const shortestHe = findRelationship(index.graph, fromId, toId, "he");
  const shortestEn = findRelationship(index.graph, fromId, toId, "en");
  const shortest = locale === "en" ? shortestEn : shortestHe;

  if (fromId === toId) {
    return {
      shortest,
      kinshipLabelHe: shortestHe?.relationLabel ?? "אותו אדם",
      kinshipLabelEn: shortestEn?.relationLabel ?? "Same person",
      mrcas: [fromPerson],
      ancestralPaths: [],
      dna: {
        estimatedPercent: 100,
        estimatedCm: 6800,
        cmRange: [6700, 7000],
        independentPathCount: 1,
        hasMultipleBranches: false,
      },
    };
  }

  const fromUp = collectUpwardPaths(index.parentsOf, fromId, maxDepth);
  const toUp = collectUpwardPaths(index.parentsOf, toId, maxDepth);

  interface RawCandidate {
    ancestorId: string;
    upPath: string[];
    downPath: string[];
    upSteps: number;
    downSteps: number;
    meioticSteps: number;
    fullIds: string[];
  }

  const rawCandidates: RawCandidate[] = [];

  for (const [ancestorId, fromPaths] of fromUp.entries()) {
    const toPaths = toUp.get(ancestorId);
    if (!toPaths) continue;

    for (const upPath of fromPaths) {
      for (const downPath of toPaths) {
        const upSteps = upPath.length - 1;
        const downSteps = downPath.length - 1;
        const meioticSteps = upSteps + downSteps;
        if (meioticSteps === 0 || meioticSteps > maxDepth) continue;

        // Ensure the path only intersects at the common ancestor
        const upSet = new Set(upPath.slice(0, -1));
        const downWithoutAncestor = downPath.slice(0, -1);
        if (downWithoutAncestor.some(id => upSet.has(id))) continue;

        const fullIds = [...upPath, ...downWithoutAncestor.reverse()];
        rawCandidates.push({
          ancestorId,
          upPath,
          downPath,
          upSteps,
          downSteps,
          meioticSteps,
          fullIds,
        });
      }
    }
  }

  // Deduplicate identical full paths and sort shortest first
  const seenPathKeys = new Set<string>();
  const uniqueCandidates = rawCandidates
    .sort((a, b) => a.meioticSteps - b.meioticSteps)
    .filter(candidate => {
      const key = candidate.fullIds.join("->");
      if (seenPathKeys.has(key)) return false;
      seenPathKeys.add(key);
      return true;
    });

  // Compute MRCAs: minimal meiotic distance common ancestors (ties included, e.g. both parents of siblings)
  let mrcas: Person[] = [];
  if (uniqueCandidates.length > 0) {
    const minSteps = uniqueCandidates[0].meioticSteps;
    const mrcaIds = new Set(
      uniqueCandidates.filter(c => c.meioticSteps === minSteps).map(c => c.ancestorId)
    );
    mrcas = [...mrcaIds]
      .map(id => index.peopleById.get(id))
      .filter((p): p is Person => Boolean(p));
  }

  const ancestralPaths: AncestralPath[] = uniqueCandidates.map(c => ({
    ancestor: index.peopleById.get(c.ancestorId)!,
    upSteps: c.upSteps,
    downSteps: c.downSteps,
    meioticSteps: c.meioticSteps,
    path: c.fullIds.map(id => index.peopleById.get(id)!),
    dnaPercent: 100 * Math.pow(2, -c.meioticSteps),
  }));

  // Sum DNA across independent ancestral paths: sum(100 * 2^-steps), capped at 100%
  const rawPercent = ancestralPaths.reduce((sum, p) => sum + p.dnaPercent, 0);
  const estimatedPercent = Math.min(100, Number(rawPercent.toFixed(2)));
  const estimatedCm = Math.round(estimatedPercent * 68);
  const cmRange = computeCmRange(estimatedPercent);

  // Multiple branches beyond a standard single married ancestor couple (2 parents)
  const distinctAncestorParents = new Set(ancestralPaths.map(p => p.ancestor.id));
  const hasMultipleBranches =
    ancestralPaths.length > 2 ||
    (ancestralPaths.length === 2 &&
      !isMarriedPair(index, [...distinctAncestorParents][0], [...distinctAncestorParents][1]));

  const primaryBlood = ancestralPaths[0];
  const cousinHe = primaryBlood ? formatCousinLabel(primaryBlood.upSteps, primaryBlood.downSteps, "he") : null;
  const cousinEn = primaryBlood ? formatCousinLabel(primaryBlood.upSteps, primaryBlood.downSteps, "en") : null;

  return {
    shortest,
    kinshipLabelHe: cousinHe ?? shortestHe?.relationLabel ?? "אין קשר מתועד",
    kinshipLabelEn: cousinEn ?? shortestEn?.relationLabel ?? "No documented connection",
    mrcas,
    ancestralPaths,
    dna: {
      estimatedPercent,
      estimatedCm,
      cmRange,
      independentPathCount: ancestralPaths.length,
      hasMultipleBranches,
    },
  };
}

function isMarriedPair(index: ResearchGraphIndex, idA?: string, idB?: string): boolean {
  if (!idA || !idB) return false;
  return (index.spousesOf.get(idA) ?? []).some(s => s.spouseId === idB);
}
