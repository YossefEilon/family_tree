import type { Person } from "../domain";
import {
  effectiveBirthYear,
  extractGivenName,
  extractSurname,
  isDeceasedPerson,
  normalizeResearchName,
  type ResearchGraphIndex,
} from "./graph-index";

export type NamingTradition = "ashkenazi" | "sephardic" | "unknown";

export interface GivenNameFrequency {
  name: string;
  count: number;
  byGeneration: Record<number, number>;
  samplePeopleIds: string[];
}

export interface NamedAfterMatch {
  id: string;
  descendant: Person;
  ancestor: Person;
  sharedGivenName: string;
  generationGap: number;
  tradition: NamingTradition;
}

export interface SurnameVariantGroup {
  id: string;
  canonicalLabel: string;
  variants: Array<{
    name: string;
    count: number;
  }>;
  totalPeople: number;
  generations: number[];
  birthplaces: string[];
  samplePersonIds: string[];
}

export interface GenerationFamilySizePoint {
  generation: number;
  avgChildren: number;
  familyCount: number;
}

export interface EraLifespanPoint {
  eraKey: string;
  labelHe: string;
  labelEn: string;
  avgLifespan: number;
  sampleSize: number;
}

export interface DemographicsAnalytics {
  topGivenNames: GivenNameFrequency[];
  namedAfterMatches: NamedAfterMatch[];
  surnameGroups: SurnameVariantGroup[];
  childrenByGeneration: GenerationFamilySizePoint[];
  lifespanByEra: EraLifespanPoint[];
}

/**
 * Generates a phonetic/visual consonant skeleton for surname variant clustering
 * (e.g., grouping "Starpe" and "Starf", or Hebrew/Latin transliterations).
 */
function surnameSkeleton(raw: string): string {
  const norm = normalizeResearchName(raw);
  if (!norm) return "";
  // Collapse common Latin phonetic equivalents (ph/f, p/f, v/w, c/k, double letters)
  return norm
    .replace(/ph/g, "f")
    .replace(/[vw]/g, "v")
    .replace(/[ckq]/g, "k")
    .replace(/[pf]/g, "p")
    .replace(/[sz]/g, "s")
    .replace(/([a-z\u0590-\u05ff])\1+/g, "$1")
    .replace(/[aeiouyאהוי]/g, "");
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;
  const prev = new Array<number>(lenB + 1);
  const curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j += 1) prev[j] = j;
  for (let i = 1; i <= lenA; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= lenB; j += 1) prev[j] = curr[j];
  }
  return prev[lenB];
}

const ERA_BUCKETS = [
  { eraKey: "pre1880", min: -Infinity, max: 1879, labelHe: "עד 1880", labelEn: "Before 1880" },
  { eraKey: "1880_1899", min: 1880, max: 1899, labelHe: "1880–1899", labelEn: "1880–1899" },
  { eraKey: "1900_1919", min: 1900, max: 1919, labelHe: "1900–1919", labelEn: "1900–1919" },
  { eraKey: "1920_1939", min: 1920, max: 1939, labelHe: "1920–1939", labelEn: "1920–1939" },
  { eraKey: "1940_1959", min: 1940, max: 1959, labelHe: "1940–1959", labelEn: "1940–1959" },
  { eraKey: "1960plus", min: 1960, max: Infinity, labelHe: "1960+", labelEn: "1960+" },
] as const;

/**
 * Analyzes naming patterns, "named after" matches, surname spelling variants,
 * average family sizes by generation, and average lifespans by birth era.
 */
export function analyzeDemographics(index: ResearchGraphIndex): DemographicsAnalytics {
  const { graph, peopleById, parentsOf, childrenOf, generationById } = index;

  // 1. Recurring given names
  const givenMap = new Map<string, GivenNameFrequency>();
  for (const person of graph.people) {
    const first = extractGivenName(person.name);
    if (!first || first.length < 2) continue;
    const gen = generationById.get(person.id) ?? 1;
    const existing = givenMap.get(first) ?? {
      name: first,
      count: 0,
      byGeneration: {},
      samplePeopleIds: [],
    };
    existing.count += 1;
    existing.byGeneration[gen] = (existing.byGeneration[gen] ?? 0) + 1;
    if (existing.samplePeopleIds.length < 6) existing.samplePeopleIds.push(person.id);
    givenMap.set(first, existing);
  }

  const topGivenNames = [...givenMap.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "he"))
    .slice(0, 24);

  // 2. "Named After" (קרוי על שם) detector across ancestors at depth 2..6
  const namedAfterMatches: NamedAfterMatch[] = [];
  const seenPair = new Set<string>();

  for (const descendant of graph.people) {
    const dFirstHe = normalizeResearchName(extractGivenName(descendant.name));
    const dFirstEn = normalizeResearchName(extractGivenName(descendant.nameEn ?? ""));
    if (!dFirstHe && !dFirstEn) continue;
    const dBirth = effectiveBirthYear(descendant);

    const queue: Array<{ id: string; depth: number }> = (parentsOf.get(descendant.id) ?? []).map(id => ({
      id,
      depth: 1,
    }));
    const visited = new Set<string>([descendant.id]);

    for (let head = 0; head < queue.length; head += 1) {
      const { id, depth } = queue[head];
      if (visited.has(id)) continue;
      visited.add(id);

      const ancestor = peopleById.get(id);
      if (!ancestor) continue;

      if (depth >= 2 && depth <= 6) {
        const aFirstHe = normalizeResearchName(extractGivenName(ancestor.name));
        const aFirstEn = normalizeResearchName(extractGivenName(ancestor.nameEn ?? ""));
        const heMatch = Boolean(dFirstHe && aFirstHe && dFirstHe === aFirstHe);
        const enMatch = Boolean(dFirstEn && aFirstEn && dFirstEn === aFirstEn);

        if (heMatch || enMatch) {
          const pairKey = `${descendant.id}->${ancestor.id}`;
          if (!seenPair.has(pairKey)) {
            seenPair.add(pairKey);
            let tradition: NamingTradition = "unknown";
            if (dBirth !== undefined) {
              if (ancestor.deathYear !== undefined) {
                tradition = ancestor.deathYear <= dBirth ? "ashkenazi" : "sephardic";
              } else if (!isDeceasedPerson(ancestor)) {
                tradition = "sephardic";
              }
            }
            namedAfterMatches.push({
              id: pairKey,
              descendant,
              ancestor,
              sharedGivenName: extractGivenName(descendant.name) || extractGivenName(descendant.nameEn ?? ""),
              generationGap: depth,
              tradition,
            });
          }
        }
      }

      if (depth < 6) {
        for (const pId of parentsOf.get(id) ?? []) {
          if (!visited.has(pId)) queue.push({ id: pId, depth: depth + 1 });
        }
      }
    }
  }

  namedAfterMatches.sort((a, b) => a.generationGap - b.generationGap);

  // 3. Surname & Spelling Variants Explorer
  interface RawSurnameEntry {
    raw: string;
    norm: string;
    skeleton: string;
    personId: string;
    gen: number;
    birthplace: string;
  }

  const surnameEntries: RawSurnameEntry[] = [];
  for (const person of graph.people) {
    const gen = generationById.get(person.id) ?? 1;
    const birthplace = person.birthCountry?.trim() || person.birthCountryEn?.trim() || "";
    const candidates = [
      extractSurname(person.name),
      person.previousLastName?.trim() ?? "",
      extractSurname(person.nameEn ?? ""),
      person.previousLastNameEn?.trim() ?? "",
    ].filter(s => s.length >= 2);

    const uniqueForPerson = new Set(candidates);
    for (const raw of uniqueForPerson) {
      const norm = normalizeResearchName(raw);
      if (!norm || norm.length < 2) continue;
      surnameEntries.push({
        raw,
        norm,
        skeleton: surnameSkeleton(raw),
        personId: person.id,
        gen,
        birthplace,
      });
    }
  }

  // Cluster by normalized surname first, then merge similar variants
  const byNorm = new Map<
    string,
    {
      displayCounts: Map<string, number>;
      skeleton: string;
      personIds: Set<string>;
      generations: Set<number>;
      birthplaces: Set<string>;
    }
  >();

  for (const entry of surnameEntries) {
    const bucket = byNorm.get(entry.norm) ?? {
      displayCounts: new Map<string, number>(),
      skeleton: entry.skeleton,
      personIds: new Set<string>(),
      generations: new Set<number>(),
      birthplaces: new Set<string>(),
    };
    bucket.displayCounts.set(entry.raw, (bucket.displayCounts.get(entry.raw) ?? 0) + 1);
    bucket.personIds.add(entry.personId);
    bucket.generations.add(entry.gen);
    if (entry.birthplace) bucket.birthplaces.add(entry.birthplace);
    byNorm.set(entry.norm, bucket);
  }

  const normKeys = [...byNorm.keys()];
  const parentCluster = new Map<string, string>(normKeys.map(k => [k, k]));
  const findCluster = (k: string): string => {
    let curr = k;
    while (parentCluster.get(curr) !== curr) {
      curr = parentCluster.get(curr)!;
    }
    return curr;
  };
  const unionCluster = (a: string, b: string) => {
    const ra = findCluster(a);
    const rb = findCluster(b);
    if (ra !== rb) parentCluster.set(rb, ra);
  };

  for (let i = 0; i < normKeys.length; i += 1) {
    const a = normKeys[i];
    const bA = byNorm.get(a)!;
    for (let j = i + 1; j < normKeys.length; j += 1) {
      const b = normKeys[j];
      const bB = byNorm.get(b)!;
      // Same script check before fuzzy edit distance
      const sameScript = /^[\u0590-\u05ff]/.test(a) === /^[\u0590-\u05ff]/.test(b);
      if (!sameScript) continue;
      const dist = editDistance(a, b);
      const maxAllow = Math.min(2, Math.floor(Math.max(a.length, b.length) / 3));
      const skeletonMatch = Boolean(bA.skeleton && bA.skeleton === bB.skeleton && bA.skeleton.length >= 3);
      if (dist <= maxAllow || (skeletonMatch && dist <= 3)) {
        unionCluster(a, b);
      }
    }
  }

  const mergedClusters = new Map<
    string,
    {
      variants: Map<string, number>;
      personIds: Set<string>;
      generations: Set<number>;
      birthplaces: Set<string>;
    }
  >();

  for (const key of normKeys) {
    const root = findCluster(key);
    const src = byNorm.get(key)!;
    const dst = mergedClusters.get(root) ?? {
      variants: new Map<string, number>(),
      personIds: new Set<string>(),
      generations: new Set<number>(),
      birthplaces: new Set<string>(),
    };
    for (const [v, cnt] of src.displayCounts.entries()) {
      dst.variants.set(v, (dst.variants.get(v) ?? 0) + cnt);
    }
    src.personIds.forEach(id => dst.personIds.add(id));
    src.generations.forEach(g => dst.generations.add(g));
    src.birthplaces.forEach(bp => dst.birthplaces.add(bp));
    mergedClusters.set(root, dst);
  }

  const surnameGroups: SurnameVariantGroup[] = [...mergedClusters.entries()]
    .map(([root, cluster]) => {
      const variants = [...cluster.variants.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
      return {
        id: root,
        canonicalLabel: variants[0]?.name ?? root,
        variants,
        totalPeople: cluster.personIds.size,
        generations: [...cluster.generations].sort((a, b) => a - b),
        birthplaces: [...cluster.birthplaces].sort((a, b) => a.localeCompare(b, "he")),
        samplePersonIds: [...cluster.personIds].slice(0, 8),
      };
    })
    .filter(g => g.totalPeople >= 2 || g.variants.length > 1)
    .sort((a, b) => b.variants.length - a.variants.length || b.totalPeople - a.totalPeople)
    .slice(0, 30);

  // 4. Average children per parent/family unit by generation
  // Group parents who share the same children set so couples aren't double-counted.
  const genChildCounts = new Map<number, number[]>();
  const seenParentUnits = new Set<string>();

  for (const person of graph.people) {
    const kids = childrenOf.get(person.id) ?? [];
    if (kids.length === 0) continue;
    const sortedKids = [...kids].sort();
    const unitKey = `${generationById.get(person.id) ?? 1}:${sortedKids.join(",")}`;
    if (seenParentUnits.has(unitKey)) continue;
    seenParentUnits.add(unitKey);

    const gen = generationById.get(person.id) ?? 1;
    const arr = genChildCounts.get(gen) ?? [];
    arr.push(kids.length);
    genChildCounts.set(gen, arr);
  }

  const childrenByGeneration: GenerationFamilySizePoint[] = [...genChildCounts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([generation, counts]) => ({
      generation,
      avgChildren: Number((counts.reduce((s, c) => s + c, 0) / counts.length).toFixed(1)),
      familyCount: counts.length,
    }));

  // 5. Average recorded lifespan by birth-year era
  const eraSums = new Map<string, { sum: number; count: number }>();
  for (const person of graph.people) {
    const birth = effectiveBirthYear(person);
    const death = person.deathYear;
    if (birth === undefined || death === undefined || death < birth) continue;
    const lifespan = death - birth;
    const bucket = ERA_BUCKETS.find(b => birth >= b.min && birth <= b.max);
    if (!bucket) continue;
    const agg = eraSums.get(bucket.eraKey) ?? { sum: 0, count: 0 };
    agg.sum += lifespan;
    agg.count += 1;
    eraSums.set(bucket.eraKey, agg);
  }

  const lifespanByEra: EraLifespanPoint[] = ERA_BUCKETS.map(bucket => {
    const agg = eraSums.get(bucket.eraKey);
    return {
      eraKey: bucket.eraKey,
      labelHe: bucket.labelHe,
      labelEn: bucket.labelEn,
      avgLifespan: agg && agg.count > 0 ? Number((agg.sum / agg.count).toFixed(1)) : 0,
      sampleSize: agg?.count ?? 0,
    };
  }).filter(point => point.sampleSize > 0);

  return {
    topGivenNames,
    namedAfterMatches,
    surnameGroups,
    childrenByGeneration,
    lifespanByEra,
  };
}
