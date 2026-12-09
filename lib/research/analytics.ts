import type { Person } from "../domain";
import type { Locale } from "../i18n";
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

const HEBREW_FINAL_LETTER_MAP: Record<string, string> = {
  ך: "כ",
  ם: "מ",
  ן: "נ",
  ף: "פ",
  ץ: "צ",
};

const SURNAME_MIN_FUZZY_LENGTH = 4;
const SURNAME_MIN_SIMILARITY = 0.78;

/**
 * Generates a phonetic-normalized surname string (preserving vowels so unrelated
 * surnames don't collapse together, while unifying common transliteration pairs
 * such as ph/f/p, v/w, c/k/q, s/z, double letters, and Hebrew final letters).
 */
function phoneticSurnameNorm(raw: string): string {
  const norm = normalizeResearchName(raw);
  if (!norm) return "";
  return norm
    .replace(/[ךםןףץ]/g, ch => HEBREW_FINAL_LETTER_MAP[ch] ?? ch)
    .replace(/ph/g, "f")
    .replace(/[vw]/g, "v")
    .replace(/[ckq]/g, "k")
    .replace(/[pf]/g, "p")
    .replace(/[sz]/g, "s")
    .replace(/([a-z\u0590-\u05ff])\1+/g, "$1");
}

/**
 * Returns the leading phonetic consonant of a phonetic-normalized surname.
 */
function firstPhoneticConsonant(phonNorm: string): string {
  const consonants = phonNorm.replace(/[aeiouyאהוי\s]/g, "");
  return consonants[0] ?? "";
}

function normalizedSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - editDistance(a, b) / maxLen;
}

function areSurnameVariants(
  aNorm: string,
  aPhon: string,
  aFirstCons: string,
  bNorm: string,
  bPhon: string,
  bFirstCons: string
): boolean {
  if (aNorm === bNorm) return true;
  if (aNorm.length < SURNAME_MIN_FUZZY_LENGTH || bNorm.length < SURNAME_MIN_FUZZY_LENGTH) {
    return false;
  }
  const sameScript = /^[\u0590-\u05ff]/.test(aNorm) === /^[\u0590-\u05ff]/.test(bNorm);
  if (!sameScript) return false;
  if (!aFirstCons || aFirstCons !== bFirstCons) return false;
  return normalizedSimilarity(aPhon, bPhon) >= SURNAME_MIN_SIMILARITY;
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
 * When `locale` is provided, surname variants and birthplaces are scoped to that language.
 */
export function analyzeDemographics(
  index: ResearchGraphIndex,
  locale?: Locale
): DemographicsAnalytics {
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
    phonNorm: string;
    firstConsonant: string;
    personId: string;
    gen: number;
    birthplace: string;
  }

  const surnameEntries: RawSurnameEntry[] = [];
  for (const person of graph.people) {
    const gen = generationById.get(person.id) ?? 1;
    const birthplace =
      locale === "en"
        ? person.birthCountryEn?.trim() || ""
        : locale === "he"
          ? person.birthCountry?.trim() || ""
          : person.birthCountry?.trim() || person.birthCountryEn?.trim() || "";
    const rawCandidates =
      locale === "he"
        ? [extractSurname(person.name), person.previousLastName?.trim() ?? ""]
        : locale === "en"
          ? [extractSurname(person.nameEn ?? ""), person.previousLastNameEn?.trim() ?? ""]
          : [
              extractSurname(person.name),
              person.previousLastName?.trim() ?? "",
              extractSurname(person.nameEn ?? ""),
              person.previousLastNameEn?.trim() ?? "",
            ];
    const candidates = rawCandidates.filter(s => {
      if (s.length < 2) return false;
      if (locale === "he") return /[\u0590-\u05ff]/.test(s);
      if (locale === "en") return /[a-zA-Z]/.test(s) && !/[\u0590-\u05ff]/.test(s);
      return true;
    });

    const uniqueForPerson = new Set(candidates);
    for (const raw of uniqueForPerson) {
      const norm = normalizeResearchName(raw);
      if (!norm || norm.length < 2) continue;
      const phonNorm = phoneticSurnameNorm(raw);
      surnameEntries.push({
        raw,
        norm,
        phonNorm,
        firstConsonant: firstPhoneticConsonant(phonNorm),
        personId: person.id,
        gen,
        birthplace,
      });
    }
  }

  // Group by normalized surname first, then cluster against canonical anchors
  // (no transitive union-find chaining, preventing unrelated surnames from drifting together).
  const byNorm = new Map<
    string,
    {
      displayCounts: Map<string, number>;
      phonNorm: string;
      firstConsonant: string;
      personIds: Set<string>;
      generations: Set<number>;
      birthplaces: Set<string>;
    }
  >();

  for (const entry of surnameEntries) {
    const bucket = byNorm.get(entry.norm) ?? {
      displayCounts: new Map<string, number>(),
      phonNorm: entry.phonNorm,
      firstConsonant: entry.firstConsonant,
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

  const sortedNormKeys = [...byNorm.keys()].sort((a, b) => {
    const countDiff = (byNorm.get(b)?.personIds.size ?? 0) - (byNorm.get(a)?.personIds.size ?? 0);
    return countDiff !== 0 ? countDiff : a.localeCompare(b, "he");
  });

  const mergedClusters: Array<{
    root: string;
    anchorPhon: string;
    anchorFirstCons: string;
    variants: Map<string, number>;
    personIds: Set<string>;
    generations: Set<number>;
    birthplaces: Set<string>;
  }> = [];

  for (const key of sortedNormKeys) {
    const src = byNorm.get(key)!;
    let bestCluster: (typeof mergedClusters)[number] | null = null;
    let bestSim = 0;

    for (const cluster of mergedClusters) {
      if (
        areSurnameVariants(
          cluster.root,
          cluster.anchorPhon,
          cluster.anchorFirstCons,
          key,
          src.phonNorm,
          src.firstConsonant
        )
      ) {
        const sim = normalizedSimilarity(cluster.anchorPhon, src.phonNorm);
        if (sim > bestSim) {
          bestSim = sim;
          bestCluster = cluster;
        }
      }
    }

    if (bestCluster) {
      for (const [v, cnt] of src.displayCounts.entries()) {
        bestCluster.variants.set(v, (bestCluster.variants.get(v) ?? 0) + cnt);
      }
      src.personIds.forEach(id => bestCluster!.personIds.add(id));
      src.generations.forEach(g => bestCluster!.generations.add(g));
      src.birthplaces.forEach(bp => bestCluster!.birthplaces.add(bp));
    } else {
      mergedClusters.push({
        root: key,
        anchorPhon: src.phonNorm,
        anchorFirstCons: src.firstConsonant,
        variants: new Map(src.displayCounts),
        personIds: new Set(src.personIds),
        generations: new Set(src.generations),
        birthplaces: new Set(src.birthplaces),
      });
    }
  }

  const surnameGroups: SurnameVariantGroup[] = mergedClusters
    .map(cluster => {
      const variants = [...cluster.variants.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
      return {
        id: cluster.root,
        canonicalLabel: variants[0]?.name ?? cluster.root,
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
