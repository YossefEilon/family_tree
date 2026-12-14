import { descendants, spouses, type FamilyGraph, type Person } from "./domain";
import { personName, withLocaleParam, type Locale } from "./i18n";

function parentsOf(graph: FamilyGraph, id: string): Set<string> {
  return new Set(
    graph.relationships
      .filter(r => r.type === "parent" && r.targetId === id)
      .map(r => r.sourceId)
  );
}

export interface BranchSummary {
  rootId: string;
  label: string;
  memberCount: number;
}

/**
 * Returns all person IDs belonging to a branch rooted at `rootId`:
 * the root, their spouse(s), all descendants of the root/couple,
 * and every spouse of any descendant in that branch.
 */
export function branchSubtreeIds(graph: FamilyGraph, rootId: string): Set<string> {
  const ids = descendants(graph, rootId);
  for (const rootSpouseId of spouses(graph, rootId)) {
    ids.add(rootSpouseId);
    for (const dId of descendants(graph, rootSpouseId)) {
      ids.add(dId);
    }
  }
  const coreIds = Array.from(ids);
  for (const id of coreIds) {
    for (const spouseId of spouses(graph, id)) {
      ids.add(spouseId);
    }
  }
  return ids;
}

/**
 * Deterministically identifies major family branches from the graph.
 * Prefers root ancestors (people with no recorded parents in the tree)
 * who have at least `minMembers` descendants+spouses, deduplicating spouses
 * so a founding couple appears as a single branch entry.
 */
export function discoverMajorBranches(
  graph: FamilyGraph,
  locale: Locale,
  options?: { minMembers?: number; limit?: number }
): BranchSummary[] {
  const minMembers = options?.minMembers ?? 4;
  const limit = options?.limit ?? 10;

  const rootCandidates = graph.people.filter(p => parentsOf(graph, p.id).size === 0);
  const visited = new Set<string>();
  const branches: BranchSummary[] = [];

  for (const person of rootCandidates) {
    if (visited.has(person.id)) continue;

    const coupleIds = [person.id, ...spouses(graph, person.id)];
    const coupleRootSet = new Set<string>(coupleIds);
    for (const id of coupleIds) visited.add(id);

    const memberIds = branchSubtreeIds(graph, person.id);

    if (memberIds.size < minMembers) continue;

    // Pick a deterministic representative (prefer earlier birthYear, then id)
    const couplePeople = coupleIds
      .map(id => graph.people.find(p => p.id === id))
      .filter((p): p is Person => Boolean(p))
      .sort((a, b) => {
        const ya = a.birthYear ?? 9999;
        const yb = b.birthYear ?? 9999;
        if (ya !== yb) return ya - yb;
        return a.id.localeCompare(b.id);
      });

    const primary = couplePeople[0] ?? person;
    const partner = couplePeople.find(p => p.id !== primary.id && coupleRootSet.has(p.id));
    const label = partner
      ? `${personName(primary, locale)} & ${personName(partner, locale)}`
      : personName(primary, locale);

    branches.push({
      rootId: primary.id,
      label,
      memberCount: memberIds.size,
    });
  }

  return branches
    .sort((a, b) => b.memberCount - a.memberCount || a.rootId.localeCompare(b.rootId))
    .slice(0, limit);
}

/**
 * Builds a shareable URL that opens the tree filtered to a specific branch.
 */
export function buildBranchShareUrl(
  baseHref: string,
  branchRootId: string,
  locale: Locale
): string {
  const url = new URL(baseHref);
  url.searchParams.delete("person");
  url.searchParams.delete("modal");
  url.searchParams.delete("from");
  url.searchParams.delete("to");
  url.searchParams.set("branch", branchRootId);
  withLocaleParam(url.searchParams, locale);
  return url.toString();
}
