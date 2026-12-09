import type { Person } from "../domain";
import {
  effectiveBirthYear,
  extractSurname,
  hasRealProfilePhoto,
  isDeceasedPerson,
  splitFullNameForSearch,
  type ResearchGraphIndex,
} from "./graph-index";

export type DataGapType =
  | "missingBirthYear"
  | "missingDeathYear"
  | "missingBirthplace"
  | "missingPhoto"
  | "missingMarriageDate";

export interface ExternalSearchLinks {
  myHeritage: string;
  jewishGen: string;
  geni: string;
  billionGraves: string;
}

export interface PersonGapRecord {
  person: Person;
  generation: number;
  isBrickWall: boolean;
  isDeceased: boolean;
  birthYear?: number;
  descendantCount: number;
  surnameHe: string;
  surnameEn: string;
  birthplaceHe: string;
  birthplaceEn: string;
  gaps: {
    missingBirthYear: boolean;
    missingDeathYear: boolean;
    missingBirthplace: boolean;
    missingPhoto: boolean;
    missingMarriageDate: boolean;
  };
  gapCount: number;
  searchLinks: ExternalSearchLinks;
}

export interface DataGapsSummary {
  totalPeople: number;
  completenessPercent: number;
  brickWallCount: number;
  brickWalls: PersonGapRecord[];
  allRecords: PersonGapRecord[];
  gapCounts: Record<DataGapType, number>;
  generations: number[];
  surnames: string[];
  birthplaces: string[];
}

/**
 * Builds pre-filled external genealogy search URLs for a person using name,
 * approximate birth year, and birthplace.
 */
export function buildExternalSearchLinks(person: Person): ExternalSearchLinks {
  const { fullName, firstName, lastName } = splitFullNameForSearch(person);
  const birthYear = effectiveBirthYear(person);
  const birthplace = (person.birthCountryEn?.trim() || person.birthCountry?.trim() || "");

  const mhParams = new URLSearchParams({
    formId: "master",
    formMode: "1",
    action: "query",
  });
  const qname = `Name fn.${firstName}${lastName ? ` ln.${lastName}` : ""}`;
  mhParams.set("qname", qname);
  if (birthYear !== undefined) mhParams.set("qevents-event1", `Event et.birth ey.${birthYear}`);
  if (birthplace) mhParams.set("qevents-any", `Event ep.${birthplace}`);

  const jgParams = new URLSearchParams();
  if (fullName) jgParams.set("q", [fullName, birthYear, birthplace].filter(Boolean).join(" "));

  const geniParams = new URLSearchParams({
    search_type: "people",
    names: fullName,
  });

  const bgParams = new URLSearchParams();
  if (firstName) bgParams.set("given_names", firstName);
  if (lastName) bgParams.set("family_names", lastName);
  if (birthYear !== undefined) bgParams.set("birth_year", String(birthYear));

  return {
    myHeritage: `https://www.myheritage.com/research?${mhParams.toString()}`,
    jewishGen: `https://www.jewishgen.org/databases/all/${jgParams.toString() ? `?${jgParams.toString()}` : ""}`,
    geni: `https://www.geni.com/search?${geniParams.toString()}`,
    billionGraves: `https://billiongraves.com/search/results?${bgParams.toString()}`,
  };
}

/**
 * Analyzes the family graph for Brick Walls (ancestors with no recorded parents)
 * and missing genealogical metadata fields, plus overall completeness KPIs.
 */
export function analyzeDataGaps(index: ResearchGraphIndex): DataGapsSummary {
  const { graph, parentsOf, spousesOf, generationById, descendantCountOf } = index;
  const allRecords: PersonGapRecord[] = [];
  const gapCounts: Record<DataGapType, number> = {
    missingBirthYear: 0,
    missingDeathYear: 0,
    missingBirthplace: 0,
    missingPhoto: 0,
    missingMarriageDate: 0,
  };

  const genSet = new Set<number>();
  const surnameSet = new Set<string>();
  const birthplaceSet = new Set<string>();

  let earnedPoints = 0;
  let totalPoints = 0;

  for (const person of graph.people) {
    const generation = generationById.get(person.id) ?? 1;
    genSet.add(generation);

    const parents = parentsOf.get(person.id) ?? [];
    const isBrickWall = parents.length === 0;
    const isDeceased = isDeceasedPerson(person);
    const birthYear = effectiveBirthYear(person);
    const spouseLinks = spousesOf.get(person.id) ?? [];

    const missingBirthYear = birthYear === undefined && !person.hebrewBirthDate?.trim();
    const missingDeathYear = isDeceased && person.deathYear === undefined && !person.hebrewDeathDate?.trim();
    const missingBirthplace = !person.birthCountry?.trim() && !person.birthCountryEn?.trim();
    const missingPhoto = !hasRealProfilePhoto(person);
    const missingMarriageDate = spouseLinks.length > 0 && spouseLinks.some(s => !s.hebrewMarriageDate);

    if (missingBirthYear) gapCounts.missingBirthYear += 1;
    if (missingDeathYear) gapCounts.missingDeathYear += 1;
    if (missingBirthplace) gapCounts.missingBirthplace += 1;
    if (missingPhoto) gapCounts.missingPhoto += 1;
    if (missingMarriageDate) gapCounts.missingMarriageDate += 1;

    // Completeness score per person: birth (1), birthplace (1), photo (1), death if deceased (1), parents if gen > 1 (1)
    totalPoints += 3;
    if (!missingBirthYear) earnedPoints += 1;
    if (!missingBirthplace) earnedPoints += 1;
    if (!missingPhoto) earnedPoints += 1;
    if (isDeceased) {
      totalPoints += 1;
      if (!missingDeathYear) earnedPoints += 1;
    }
    if (generation > 1) {
      totalPoints += 1;
      if (!isBrickWall) earnedPoints += 1;
    }

    const surnameHe = extractSurname(person.name) || person.previousLastName?.trim() || "";
    const surnameEn = extractSurname(person.nameEn ?? "") || person.previousLastNameEn?.trim() || "";
    if (surnameHe) surnameSet.add(surnameHe);

    const birthplaceHe = person.birthCountry?.trim() ?? "";
    const birthplaceEn = person.birthCountryEn?.trim() ?? "";
    if (birthplaceHe) birthplaceSet.add(birthplaceHe);

    const gapCount =
      Number(missingBirthYear) +
      Number(missingDeathYear) +
      Number(missingBirthplace) +
      Number(missingPhoto) +
      Number(missingMarriageDate);

    allRecords.push({
      person,
      generation,
      isBrickWall,
      isDeceased,
      birthYear,
      descendantCount: descendantCountOf.get(person.id) ?? 0,
      surnameHe,
      surnameEn,
      birthplaceHe,
      birthplaceEn,
      gaps: {
        missingBirthYear,
        missingDeathYear,
        missingBirthplace,
        missingPhoto,
        missingMarriageDate,
      },
      gapCount,
      searchLinks: buildExternalSearchLinks(person),
    });
  }

  // Sort Brick Walls by generation ascending (gen 1–4 first), then by descendant count descending
  const brickWalls = allRecords
    .filter(r => r.isBrickWall)
    .sort((a, b) => {
      if (a.generation !== b.generation) return a.generation - b.generation;
      if (b.descendantCount !== a.descendantCount) return b.descendantCount - a.descendantCount;
      return a.person.name.localeCompare(b.person.name, "he");
    });

  // Sort allRecords similarly by generation ascending then gap count descending
  allRecords.sort((a, b) => {
    if (a.generation !== b.generation) return a.generation - b.generation;
    if (b.gapCount !== a.gapCount) return b.gapCount - a.gapCount;
    return a.person.name.localeCompare(b.person.name, "he");
  });

  const completenessPercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;

  return {
    totalPeople: graph.people.length,
    completenessPercent,
    brickWallCount: brickWalls.length,
    brickWalls,
    allRecords,
    gapCounts,
    generations: [...genSet].sort((a, b) => a - b),
    surnames: [...surnameSet].sort((a, b) => a.localeCompare(b, "he")),
    birthplaces: [...birthplaceSet].sort((a, b) => a.localeCompare(b, "he")),
  };
}
