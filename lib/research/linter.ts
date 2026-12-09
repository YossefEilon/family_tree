import type { Person } from "../domain";
import {
  effectiveBirthYear,
  isDeceasedPerson,
  normalizeResearchName,
  type ResearchGraphIndex,
} from "./graph-index";

export type LintSeverity = "error" | "warning" | "info";
export type LintCategory = "parent_age" | "lifespan" | "duplicate" | "orphan";

export interface LintIssue {
  id: string;
  severity: LintSeverity;
  category: LintCategory;
  personIds: string[];
  /** Structured numeric/string parameters for localized message rendering. */
  params?: {
    ageDiff?: number;
    age?: number;
    birthYear?: number;
    deathYear?: number;
    similarity?: number;
    parentName?: string;
    childName?: string;
  };
}

export interface LinterReport {
  issues: LintIssue[];
  countsBySeverity: Record<LintSeverity, number>;
  countsByCategory: Record<LintCategory, number>;
}

/**
 * Computes normalized Levenshtein similarity in [0, 1] between two strings.
 */
export function nameSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > Math.max(lenA, lenB) * 0.35) return 0;

  const prev = new Array<number>(lenB + 1);
  const curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j += 1) prev[j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= lenB; j += 1) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= lenB; j += 1) prev[j] = curr[j];
  }

  const dist = prev[lenB];
  return 1 - dist / Math.max(lenA, lenB);
}

/**
 * Runs client-side genealogy validation checks across parent-child ages,
 * lifespan sanity, potential duplicate profiles, and disconnected nodes.
 */
export function runGenealogyLinter(
  index: ResearchGraphIndex,
  currentYear = new Date().getFullYear()
): LinterReport {
  const { graph, peopleById, parentsOf, childrenOf, spousesOf, generationById } = index;
  const issues: LintIssue[] = [];

  // 1. Lifespan sanity checks
  for (const person of graph.people) {
    const birthYear = effectiveBirthYear(person);
    const deathYear = person.deathYear;

    if (birthYear !== undefined && deathYear !== undefined && deathYear < birthYear) {
      issues.push({
        id: `lifespan-order-${person.id}`,
        severity: "error",
        category: "lifespan",
        personIds: [person.id],
        params: { birthYear, deathYear },
      });
    }

    if (!isDeceasedPerson(person) && birthYear !== undefined) {
      const age = currentYear - birthYear;
      if (age > 105) {
        issues.push({
          id: `lifespan-over105-${person.id}`,
          severity: "warning",
          category: "lifespan",
          personIds: [person.id],
          params: { age, birthYear },
        });
      }
    }
  }

  // 2. Parent-child age & death-before-birth checks
  for (const rel of graph.relationships) {
    if (rel.type !== "parent") continue;
    const parent = peopleById.get(rel.sourceId);
    const child = peopleById.get(rel.targetId);
    if (!parent || !child) continue;

    const pBirth = effectiveBirthYear(parent);
    const cBirth = effectiveBirthYear(child);

    if (pBirth !== undefined && cBirth !== undefined) {
      const diff = cBirth - pBirth;
      if (diff < 14) {
        issues.push({
          id: `parent-too-young-${parent.id}-${child.id}`,
          severity: "error",
          category: "parent_age",
          personIds: [parent.id, child.id],
          params: { ageDiff: diff },
        });
      } else if (diff > 65) {
        issues.push({
          id: `parent-too-old-${parent.id}-${child.id}`,
          severity: "warning",
          category: "parent_age",
          personIds: [parent.id, child.id],
          params: { ageDiff: diff },
        });
      }
    }

    if (parent.deathYear !== undefined && cBirth !== undefined) {
      const isMother = parent.gender === "female";
      if (isMother && parent.deathYear < cBirth) {
        issues.push({
          id: `mother-died-before-birth-${parent.id}-${child.id}`,
          severity: "error",
          category: "parent_age",
          personIds: [parent.id, child.id],
          params: { deathYear: parent.deathYear, birthYear: cBirth },
        });
      } else if (!isMother && parent.deathYear < cBirth - 1) {
        issues.push({
          id: `father-died-before-birth-${parent.id}-${child.id}`,
          severity: "error",
          category: "parent_age",
          personIds: [parent.id, child.id],
          params: { deathYear: parent.deathYear, birthYear: cBirth },
        });
      }
    }
  }

  // 3. Suspected duplicates (Hebrew & Latin normalized name similarity + ±3y or same generation)
  interface PreparedPerson {
    person: Person;
    normHe: string;
    normEn: string;
    birthYear?: number;
    gen: number;
  }

  const prepared: PreparedPerson[] = graph.people.map(person => ({
    person,
    normHe: normalizeResearchName(person.name),
    normEn: normalizeResearchName(person.nameEn ?? ""),
    birthYear: effectiveBirthYear(person),
    gen: generationById.get(person.id) ?? 1,
  }));

  for (let i = 0; i < prepared.length; i += 1) {
    const a = prepared[i];
    for (let j = i + 1; j < prepared.length; j += 1) {
      const b = prepared[j];

      // Check year proximity first if both have birth years
      if (a.birthYear !== undefined && b.birthYear !== undefined) {
        if (Math.abs(a.birthYear - b.birthYear) > 3) continue;
      } else if (a.gen !== b.gen) {
        continue;
      }

      const simHe = a.normHe && b.normHe ? nameSimilarity(a.normHe, b.normHe) : 0;
      const simEn = a.normEn && b.normEn ? nameSimilarity(a.normEn, b.normEn) : 0;
      const bestSim = Math.max(simHe, simEn);

      if (bestSim >= 0.86) {
        issues.push({
          id: `duplicate-${a.person.id}-${b.person.id}`,
          severity: bestSim === 1 ? "warning" : "info",
          category: "duplicate",
          personIds: [a.person.id, b.person.id],
          params: { similarity: Math.round(bestSim * 100) },
        });
      }
    }
  }

  // 4. Disconnected / orphan nodes outside the main connected component
  if (graph.people.length > 1) {
    const visited = new Set<string>();
    const components: string[][] = [];

    for (const person of graph.people) {
      if (visited.has(person.id)) continue;
      const component: string[] = [];
      const queue: string[] = [person.id];
      visited.add(person.id);

      for (let head = 0; head < queue.length; head += 1) {
        const curr = queue[head];
        component.push(curr);
        const neighbors = [
          ...(parentsOf.get(curr) ?? []),
          ...(childrenOf.get(curr) ?? []),
          ...(spousesOf.get(curr)?.map(s => s.spouseId) ?? []),
        ];
        for (const nextId of neighbors) {
          if (!visited.has(nextId)) {
            visited.add(nextId);
            queue.push(nextId);
          }
        }
      }
      components.push(component);
    }

    components.sort((a, b) => b.length - a.length);
    for (let c = 1; c < components.length; c += 1) {
      for (const personId of components[c]) {
        issues.push({
          id: `orphan-${personId}`,
          severity: "info",
          category: "orphan",
          personIds: [personId],
        });
      }
    }
  }

  const severityOrder: Record<LintSeverity, number> = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const countsBySeverity: Record<LintSeverity, number> = { error: 0, warning: 0, info: 0 };
  const countsByCategory: Record<LintCategory, number> = {
    parent_age: 0,
    lifespan: 0,
    duplicate: 0,
    orphan: 0,
  };

  for (const issue of issues) {
    countsBySeverity[issue.severity] += 1;
    countsByCategory[issue.category] += 1;
  }

  return {
    issues,
    countsBySeverity,
    countsByCategory,
  };
}
