import {
  isBirthdayInCurrentHebrewMonth,
  childrenOf,
  spouses,
  type FamilyGraph,
  type Person,
} from "./domain";

function parentsOf(graph: FamilyGraph, id: string): Set<string> {
  return new Set(
    graph.relationships
      .filter(r => r.type === "parent" && r.targetId === id)
      .map(r => r.sourceId)
  );
}

export const MY_PERSON_STORAGE_KEY = "family_tree_my_person_id";
export const MY_PERSON_NAME_STORAGE_KEY = "family_tree_my_person_name";
export const MY_PERSON_CHANGED_EVENT = "family-tree:my-person-changed";
export const SUBMITTER_STORAGE_KEY = "family_tree_submitter_name";

export function loadSavedSubmitter(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(SUBMITTER_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveSubmitter(name: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = name.trim();
    if (trimmed) {
      window.localStorage.setItem(SUBMITTER_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Safely reads the user's selected "Who am I?" person ID from localStorage.
 */
export function loadMyPersonId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MY_PERSON_STORAGE_KEY);
    const trimmed = raw?.trim();
    return trimmed ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * Persists or clears the user's selected "Who am I?" person ID in localStorage.
 */
export function saveMyPersonId(personId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (personId && personId.trim()) {
      window.localStorage.setItem(MY_PERSON_STORAGE_KEY, personId.trim());
    } else {
      window.localStorage.removeItem(MY_PERSON_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

/**
 * Safely reads the user's selected "Who am I?" display name from localStorage.
 */
export function loadMyPersonName(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MY_PERSON_NAME_STORAGE_KEY);
    const trimmed = raw?.trim();
    return trimmed ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * Persists or clears the user's selected "Who am I?" display name in localStorage,
 * and notifies active listeners (such as UsageTracker) in the current tab.
 */
export function saveMyPersonName(name: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = name?.trim();
    if (trimmed) {
      window.localStorage.setItem(MY_PERSON_NAME_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(MY_PERSON_NAME_STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent(MY_PERSON_CHANGED_EVENT));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

/**
 * Deterministically chooses a neutral default focal person when neither a URL
 * parameter nor a personal "Who am I?" selection is present.
 * Prefers a central connector (has both parents and children/spouses) without
 * hardcoding any specific family name or individual.
 */
export function resolveNeutralDefaultPerson(graph: FamilyGraph): Person | undefined {
  if (graph.people.length === 0) return undefined;

  let best: Person = graph.people[0];
  let bestScore = -1;

  for (const person of graph.people) {
    const parentCount = parentsOf(graph, person.id).size;
    const childCount = childrenOf(graph, person.id).size;
    const spouseCount = spouses(graph, person.id).size;
    const isBridge = parentCount > 0 && childCount > 0 ? 10 : 0;
    const score = isBridge + childCount * 2 + spouseCount + parentCount;

    if (score > bestScore || (score === bestScore && person.id.localeCompare(best.id) < 0)) {
      best = person;
      bestScore = score;
    }
  }

  return best;
}

/**
 * Resolves the initial focal person in priority order:
 * 1. Explicit `?person=` match
 * 2. Saved "Who am I?" person (`myPersonId`) if present in the graph
 * 3. Deterministic neutral focal person
 */
export function resolveInitialFocusPerson(
  graph: FamilyGraph,
  options: {
    urlPerson?: Person | null;
    myPersonId?: string | null;
  }
): Person | undefined {
  if (options.urlPerson) return options.urlPerson;

  if (options.myPersonId) {
    const me = graph.people.find(p => p.id === options.myPersonId);
    if (me) return me;
  }

  return resolveNeutralDefaultPerson(graph);
}

/**
 * Computes quick suggestions for the search sheet based on the user's perspective.
 * If `myPersonId` is set, prioritizes the user, their immediate family, and current-month birthdays.
 * Otherwise, prioritizes current-month birthdays and well-connected figures across branches.
 */
export function computeQuickSuggestions(
  graph: FamilyGraph,
  myPersonId?: string | null,
  limit = 6
): Person[] {
  const byId = new Map(graph.people.map(p => [p.id, p]));
  const picked: Person[] = [];
  const seen = new Set<string>();

  const pushUnique = (person: Person | undefined) => {
    if (!person || seen.has(person.id) || picked.length >= limit) return;
    seen.add(person.id);
    picked.push(person);
  };

  if (myPersonId) {
    const me = byId.get(myPersonId);
    if (me) {
      pushUnique(me);
      for (const id of spouses(graph, me.id)) pushUnique(byId.get(id));
      for (const id of parentsOf(graph, me.id)) pushUnique(byId.get(id));
      for (const id of childrenOf(graph, me.id)) pushUnique(byId.get(id));
    }
  }

  for (const person of graph.people) {
    if (isBirthdayInCurrentHebrewMonth(person)) {
      pushUnique(person);
    }
  }

  if (picked.length < limit) {
    pushUnique(resolveNeutralDefaultPerson(graph));
    for (const person of graph.people) {
      if (picked.length >= limit) break;
      pushUnique(person);
    }
  }

  return picked.slice(0, limit);
}
