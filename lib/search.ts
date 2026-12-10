import type { Person } from "./domain";
import { personSearchText } from "./i18n";

const NON_DECOMPOSING_LATIN: Record<string, string> = {
  ł: "l",
  ø: "o",
  đ: "d",
  ð: "d",
  þ: "th",
  ß: "ss",
  æ: "ae",
  œ: "oe",
};

/**
 * Normalizes text for forgiving search matching:
 * - lowercases
 * - strips Latin diacritics and Hebrew niqqud/cantillation marks
 * - removes in-word apostrophes/geresh (e.g. ריצ'רד / ריצ׳רד / O'Brien)
 * - replaces parentheses, quotes, hyphens, and other punctuation with spaces
 * - collapses whitespace
 */
export function normalizeSearchText(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .toLowerCase()
    .replace(/[łøđðþßæœ]/g, ch => NON_DECOMPOSING_LATIN[ch] ?? ch)
    .replace(/['׳’ʼ`]/g, "")
    .replace(/["״“”()[\]{}\-–—.,;:/\\|!?@#$%^&*+=~<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Bounded Optimal String Alignment (Damerau-Levenshtein) distance.
 * Returns the edit distance if <= maxDist, otherwise maxDist + 1.
 */
function damerauLevenshteinWithin(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prevPrev: number[] = [];
  let prev: number[] = new Array<number>(lenB + 1);
  let curr: number[] = new Array<number>(lenB + 1);

  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = i;
    const chA = a.charCodeAt(i - 1);

    for (let j = 1; j <= lenB; j++) {
      const chB = b.charCodeAt(j - 1);
      const cost = chA === chB ? 0 : 1;
      let val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );

      if (
        i > 1 &&
        j > 1 &&
        chA === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === chB
      ) {
        val = Math.min(val, prevPrev[j - 2] + 1);
      }

      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp.length === lenB + 1 ? tmp : new Array<number>(lenB + 1);
  }

  return prev[lenB];
}

function bestFuzzyDistance(token: string, hayWords: readonly string[], maxDist: number): number {
  let best = maxDist + 1;
  const tokenLen = token.length;

  for (const word of hayWords) {
    if (word.length < tokenLen - maxDist) continue;

    if (Math.abs(word.length - tokenLen) <= maxDist) {
      const dist = damerauLevenshteinWithin(token, word, Math.min(maxDist, best - 1));
      if (dist < best) best = dist;
      if (best <= 1) return best;
    }

    if (word.length > tokenLen) {
      const prefixSame = damerauLevenshteinWithin(
        token,
        word.slice(0, tokenLen),
        Math.min(maxDist, best - 1)
      );
      if (prefixSame < best) best = prefixSame;
      if (best <= 1) return best;

      const prefixPlus = damerauLevenshteinWithin(
        token,
        word.slice(0, tokenLen + 1),
        Math.min(maxDist, best - 1)
      );
      if (prefixPlus < best) best = prefixPlus;
      if (best <= 1) return best;
    }
  }

  return best;
}

/**
 * Scores how well `haystack` matches `rawQuery`.
 * Returns `0` for no match, or a positive number (higher = stronger match).
 */
export function scoreSearchMatch(haystack: string, rawQuery: string): number {
  const trimmed = rawQuery.trim();
  if (!trimmed) return 1;

  const normQuery = normalizeSearchText(trimmed);
  if (!normQuery) {
    return haystack.toLowerCase().includes(trimmed.toLowerCase()) ? 1 : 0;
  }

  const normHaystack = normalizeSearchText(haystack);
  if (!normHaystack) return 0;

  // Direct normalized phrase match (already ignores case, punctuation, parentheses, accents, niqqud)
  if (normHaystack === normQuery) return 150;
  if (normHaystack.startsWith(normQuery)) return 130;
  if (normHaystack.includes(` ${normQuery}`)) return 120;
  if (normHaystack.includes(normQuery)) return 100;

  const tokens = normQuery.split(" ").filter(Boolean);
  if (tokens.length === 0) return 0;

  const hayWords = normHaystack.split(" ").filter(Boolean);
  let score = 0;

  for (const token of tokens) {
    if (hayWords.some(w => w === token)) {
      score += 30;
      continue;
    }
    if (hayWords.some(w => w.startsWith(token))) {
      score += 22;
      continue;
    }
    if (normHaystack.includes(token)) {
      score += 14;
      continue;
    }

    // Mild typo tolerance for longer tokens (e.g. "Eisenstat" -> "Eissenstat", "איילון" -> "אילון")
    if (token.length >= 5) {
      const maxDist = token.length >= 8 ? 2 : 1;
      const dist = bestFuzzyDistance(token, hayWords, maxDist);
      if (dist <= maxDist) {
        score += dist === 1 ? 6 : 3;
        continue;
      }
    }

    return 0;
  }

  return score;
}

export function matchesSearchQuery(haystack: string, rawQuery: string): boolean {
  return scoreSearchMatch(haystack, rawQuery) > 0;
}

export function scorePersonSearch(person: Person, rawQuery: string): number {
  const baseScore = scoreSearchMatch(personSearchText(person), rawQuery);
  if (baseScore === 0) return 0;

  const nameScore = Math.max(
    scoreSearchMatch(person.name, rawQuery),
    person.nameEn ? scoreSearchMatch(person.nameEn, rawQuery) : 0
  );
  return baseScore + nameScore;
}

export function matchesPersonSearch(person: Person, rawQuery: string): boolean {
  return scoreSearchMatch(personSearchText(person), rawQuery) > 0;
}

export function searchPeople(
  people: readonly Person[],
  rawQuery: string,
  limit?: number
): Person[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return limit !== undefined ? people.slice(0, limit) : [...people];
  }

  const scored: { person: Person; score: number; index: number }[] = [];
  for (let i = 0; i < people.length; i++) {
    const person = people[i];
    const score = scorePersonSearch(person, trimmed);
    if (score > 0) {
      scored.push({ person, score, index: i });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const results = scored.map(entry => entry.person);
  return limit !== undefined ? results.slice(0, limit) : results;
}
