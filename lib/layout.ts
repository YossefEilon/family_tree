import type { FamilyGraph, Person, Relationship } from "./domain";

export const NODE_WIDTH = 250, NODE_HEIGHT = 132, LEVEL_GAP = 320, SPOUSE_GAP = 280;
export type PositionedPerson = Person & { x: number; y: number; level: number };
export type LayoutRelationship = Relationship & { parentIds?: string[] };
export type LayoutResult = { people: PositionedPerson[]; relationships: LayoutRelationship[]; width: number; height: number };
export type EdgeStyle = "curved" | "orthogonal";

type Unit = { people: Person[]; children: Unit[]; parents: Unit[]; level: number; width: number; treeWidth: number; centerX: number };

function assignLevels(units: Unit[]): void {
  const parent = units.map((_, index) => index);
  const find = (index: number): number => {
    while (parent[index] !== index) {
      parent[index] = parent[parent[index]];
      index = parent[index];
    }
    return index;
  };
  const union = (a: number, b: number): boolean => {
    const rootA = find(a), rootB = find(b);
    if (rootA === rootB) return false;
    parent[Math.max(rootA, rootB)] = Math.min(rootA, rootB);
    return true;
  };
  const unitIndex = new Map(units.map((unit, index) => [unit, index]));

  for (let pass = 0; pass < units.length * 2; pass += 1) {
    let changed = false;
    const childrenByParentGroup = new Map<number, number[]>();
    const parentsByChildGroup = new Map<number, number[]>();

    units.forEach(unit => {
      const parentGroup = find(unitIndex.get(unit)!);
      unit.children.forEach(child => {
        const childGroup = find(unitIndex.get(child)!);
        childrenByParentGroup.set(parentGroup, [...(childrenByParentGroup.get(parentGroup) ?? []), childGroup]);
      });

      const childGroup = find(unitIndex.get(unit)!);
      unit.parents.forEach(parentUnit => {
        const parentGroup = find(unitIndex.get(parentUnit)!);
        parentsByChildGroup.set(childGroup, [...(parentsByChildGroup.get(childGroup) ?? []), parentGroup]);
      });
    });

    for (const childGroups of childrenByParentGroup.values()) {
      const [first, ...rest] = [...new Set(childGroups)];
      if (first === undefined) continue;
      rest.forEach(group => { changed = union(first, group) || changed; });
    }

    for (const parentGroups of parentsByChildGroup.values()) {
      const [first, ...rest] = [...new Set(parentGroups)];
      if (first === undefined) continue;
      rest.forEach(group => { changed = union(first, group) || changed; });
    }

    if (!changed) break;
  }

  const groups = new Map<number, Unit[]>();
  units.forEach((unit, index) => {
    const group = find(index);
    groups.set(group, [...(groups.get(group) ?? []), unit]);
  });

  const edges = new Map<number, Set<number>>();
  const incoming = new Map<number, number>();
  groups.forEach((_, group) => { edges.set(group, new Set()); incoming.set(group, 0); });
  units.forEach(unit => {
    const parentGroup = find(unitIndex.get(unit)!);
    unit.children.forEach(child => {
      const childGroup = find(unitIndex.get(child)!);
      if (parentGroup === childGroup || edges.get(parentGroup)!.has(childGroup)) return;
      edges.get(parentGroup)!.add(childGroup);
      incoming.set(childGroup, (incoming.get(childGroup) ?? 0) + 1);
    });
  });

  const groupLevel = new Map([...groups.keys()].map(group => [group, 0]));
  const queue = [...groups.keys()].filter(group => (incoming.get(group) ?? 0) === 0).sort((a, b) => a - b);
  const visited = new Set<number>();
  while (queue.length) {
    const group = queue.shift()!;
    visited.add(group);
    [...(edges.get(group) ?? [])].sort((a, b) => a - b).forEach(childGroup => {
      groupLevel.set(childGroup, Math.max(groupLevel.get(childGroup) ?? 0, (groupLevel.get(group) ?? 0) + 1));
      incoming.set(childGroup, (incoming.get(childGroup) ?? 0) - 1);
      if ((incoming.get(childGroup) ?? 0) === 0) queue.push(childGroup);
      queue.sort((a, b) => a - b);
    });
  }

  groups.forEach((groupUnits, group) => {
    const level = visited.has(group) ? groupLevel.get(group) ?? 0 : 0;
    groupUnits.forEach(unit => { unit.level = level; });
  });
}

function orderUnitPeople(people: Person[], relationships: Relationship[]): Person[] {
  const byBirth = [...people].sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999) || a.id.localeCompare(b.id));
  if (byBirth.length <= 2) return byBirth;

  const memberIds = new Set(byBirth.map(p => p.id));
  const spouseDegree = new Map<string, number>();
  for (const r of relationships) {
    if (r.type !== "spouse") continue;
    if (memberIds.has(r.sourceId) && memberIds.has(r.targetId)) {
      spouseDegree.set(r.sourceId, (spouseDegree.get(r.sourceId) ?? 0) + 1);
      spouseDegree.set(r.targetId, (spouseDegree.get(r.targetId) ?? 0) + 1);
    }
  }

  // Place the shared hub person in the center with spouses on either side so
  // each marriage arc stays adjacent without crossing intermediate cards.
  const pivot = [...byBirth].sort(
    (a, b) =>
      (spouseDegree.get(b.id) ?? 0) - (spouseDegree.get(a.id) ?? 0) ||
      (a.birthYear ?? 9999) - (b.birthYear ?? 9999) ||
      a.id.localeCompare(b.id),
  )[0];
  const others = byBirth.filter(p => p.id !== pivot.id);
  const left: Person[] = [];
  const right: Person[] = [];
  others.forEach((person, index) => {
    if (index % 2 === 0) left.unshift(person);
    else right.push(person);
  });
  return [...left, pivot, ...right];
}

/** Deterministic family-unit layout: spouses share a row, descendants flow downward. */
export function calculateFamilyLayout(graph: FamilyGraph, viewportWidth = 1200): LayoutResult {
  const units: Unit[] = [], byPerson = new Map<string, Unit>();
  for (const person of graph.people) {
    if (byPerson.has(person.id)) continue;
    const members = new Set<string>([person.id]), queue = [person.id];
    while (queue.length) { const current = queue.shift()!; graph.relationships.filter(r => r.type === "spouse" && (r.sourceId === current || r.targetId === current)).forEach(r => { const other = r.sourceId === current ? r.targetId : r.sourceId; if (!members.has(other) && graph.people.some(p => p.id === other)) { members.add(other); queue.push(other); } }); }
    const people = orderUnitPeople([...members].map(id => graph.people.find(p => p.id === id)!), graph.relationships);
    const unit: Unit = { people, children: [], parents: [], level: 0, width: people.length * SPOUSE_GAP, treeWidth: 0, centerX: 0 }; people.forEach(p => byPerson.set(p.id, unit)); units.push(unit);
  }
  for (const r of graph.relationships.filter(r => r.type === "parent")) { const parent = byPerson.get(r.sourceId), child = byPerson.get(r.targetId); if (parent && child && parent !== child && !child.parents.includes(parent)) { child.parents.push(parent); parent.children.push(child); } }

  // Order children of multi-spouse units by the horizontal position of their
  // specific parents within the unit so each spouse's branch stays on her side.
  for (const unit of units) {
    if (unit.people.length <= 2 || unit.children.length <= 1) continue;
    const indexInUnit = new Map(unit.people.map((p, idx) => [p.id, idx]));
    const parentAnchorIndex = (childUnit: Unit): number => {
      const childIds = new Set(childUnit.people.map(p => p.id));
      const indices = graph.relationships
        .filter(r => r.type === "parent" && indexInUnit.has(r.sourceId) && childIds.has(r.targetId))
        .map(r => indexInUnit.get(r.sourceId)!);
      if (!indices.length) return (unit.people.length - 1) / 2;
      return indices.reduce((sum, idx) => sum + idx, 0) / indices.length;
    };
    unit.children.sort((a, b) => parentAnchorIndex(a) - parentAnchorIndex(b));
  }

  assignLevels(units);
  const roots = units.filter(u => !u.parents.length);
  const width = (u: Unit): number => { if (!u.children.length) return u.treeWidth = u.width; const children = u.children.filter(c => c.parents[0] === u); const total = children.reduce((n,c) => n + width(c), 0) + Math.max(0, children.length - 1) * 40; return u.treeWidth = Math.max(u.width, total); }; roots.forEach(width);
  const placed = new Set<Unit>();
  let cursor = 0; const place = (u: Unit, start: number) => { placed.add(u); u.centerX = start + u.treeWidth / 2; const children = u.children.filter(c => c.parents[0] === u); let childStart = u.centerX - (children.reduce((n,c) => n + c.treeWidth, 0) + Math.max(0,children.length-1)*40)/2; children.forEach(c => { place(c, childStart); childStart += c.treeWidth + 40; }); };
  const placeOnce = (u: Unit, start: number) => { place(u, start); };
  roots.forEach(r => { placeOnce(r, cursor); cursor += r.treeWidth + 120; }); units.filter(u => !placed.has(u) || !u.treeWidth).forEach(u => { width(u); placeOnce(u, cursor); cursor += u.treeWidth + 120; });

  // A child with parents from different family units is initially laid out
  // under the first parent only. Pull each parent toward the centre of its
  // children so that every parent is in the area above the descendants when
  // the graph permits it. Resolve same-level collisions after each pass to
  // keep the result deterministic and readable.
  for (let pass = 0; pass < 3; pass += 1) {
    units.forEach(u => {
      if (!u.children.length) return;
      u.centerX = u.children.reduce((sum, child) => sum + child.centerX, 0) / u.children.length;
    });

    const byLevel = new Map<number, Unit[]>();
    units.forEach(u => byLevel.set(u.level, [...(byLevel.get(u.level) ?? []), u]));
    byLevel.forEach(levelUnits => {
      levelUnits.sort((a, b) => a.centerX - b.centerX || a.people[0].id.localeCompare(b.people[0].id));
      let rightEdge = Number.NEGATIVE_INFINITY;
      levelUnits.forEach(u => {
        const minimumCenter = rightEdge === Number.NEGATIVE_INFINITY
          ? u.centerX
          : rightEdge + 40 + u.width / 2;
        u.centerX = Math.max(u.centerX, minimumCenter);
        rightEdge = u.centerX + u.width / 2;
      });
    });
  }

  const raw = graph.people.map(p => { const u = byPerson.get(p.id)!; const i = u.people.findIndex(x => x.id === p.id); return { ...p, x: u.centerX - ((u.people.length - 1) * SPOUSE_GAP)/2 + i*SPOUSE_GAP, y: 150 + u.level*LEVEL_GAP, level: u.level }; });
  const min = Math.min(...raw.map(p => p.x)), max = Math.max(...raw.map(p => p.x)); const shift = viewportWidth/2 - (min+max)/2; raw.forEach(p => p.x += shift);
  // Render one connector per parent unit and child. The persisted graph still
  // keeps both parent relationships; parentIds only describes the visual edge.
  // For multi-spouse units (3+ people), anchor only to the child's actual parents.
  const groupedParents = new Map<string, LayoutRelationship>();
  for (const relationship of graph.relationships.filter(r => r.type === "parent")) {
    const parentUnit = byPerson.get(relationship.sourceId);
    const childUnit = byPerson.get(relationship.targetId);
    if (!parentUnit || !childUnit) continue;
    const key = `${units.indexOf(parentUnit)}:${relationship.targetId}`;
    const existing = groupedParents.get(key);
    if (existing) {
      existing.parentIds = [...new Set([...(existing.parentIds ?? []), relationship.sourceId])];
    } else {
      const parentIds = parentUnit.people.length <= 2
        ? [...parentUnit.people.map(p => p.id)]
        : [relationship.sourceId];
      groupedParents.set(key, { ...relationship, parentIds });
    }
  }
  const relationships: LayoutRelationship[] = [];
  const emittedParentGroups = new Set<string>();
  for (const relationship of graph.relationships) {
    if (relationship.type === "spouse") relationships.push(relationship);
    else {
      const parentUnit = byPerson.get(relationship.sourceId);
      const key = parentUnit ? `${units.indexOf(parentUnit)}:${relationship.targetId}` : "";
      const grouped = groupedParents.get(key);
      if (grouped && !emittedParentGroups.has(key)) {
        relationships.push(grouped);
        emittedParentGroups.add(key);
      }
    }
  }
  return { people: raw, relationships, width: Math.max(viewportWidth, max-min+NODE_WIDTH), height: Math.max(700, (Math.max(...raw.map(p=>p.y),0)+NODE_HEIGHT)) };
}

export function edgePath(r: LayoutRelationship, people: PositionedPerson[], style: EdgeStyle = "curved"): string | null {
  const s = people.find(p => p.id === r.sourceId), t = people.find(p => p.id === r.targetId);
  if (!s || !t) return null;
  if (r.type === "spouse") {
    const hopOffset = Math.max(0, Math.round(Math.abs(s.x - t.x) / SPOUSE_GAP) - 1) * 32;
    if (style === "orthogonal") {
      const y = s.y + 36 + hopOffset;
      return `M ${s.x} ${s.y} L ${s.x} ${y} L ${t.x} ${y} L ${t.x} ${t.y}`;
    }
    return `M ${s.x} ${s.y} Q ${(s.x+t.x)/2} ${s.y + 70 + hopOffset * 2} ${t.x} ${t.y}`;
  }
  const parentPeople = (r.parentIds ?? [r.sourceId]).map(id => people.find(p => p.id === id)).filter((p): p is PositionedPerson => Boolean(p));
  const sourceX = parentPeople.reduce((sum, person) => sum + person.x, 0) / parentPeople.length;
  const sy=s.y+NODE_HEIGHT/2, ey=t.y-NODE_HEIGHT/2, mid=(sy+ey)/2;
  if (style === "orthogonal") {
    const rRadius = Math.min(18, Math.abs(t.x - sourceX) / 2, Math.abs(ey - sy) / 4);
    if (rRadius < 2) return `M ${sourceX} ${sy} L ${t.x} ${ey}`;
    const dir = t.x > sourceX ? 1 : -1;
    return `M ${sourceX} ${sy} L ${sourceX} ${mid - rRadius} Q ${sourceX} ${mid} ${sourceX + dir * rRadius} ${mid} L ${t.x - dir * rRadius} ${mid} Q ${t.x} ${mid} ${t.x} ${mid + rRadius} L ${t.x} ${ey}`;
  }
  return `M ${sourceX} ${sy} C ${sourceX} ${mid}, ${t.x} ${mid}, ${t.x} ${ey}`;
}

export function spouseConnectorMidpoint(r: LayoutRelationship, people: PositionedPerson[], style: EdgeStyle = "curved"): { x: number; y: number } | null {
  if (r.type !== "spouse") return null;
  const s = people.find(p => p.id === r.sourceId), t = people.find(p => p.id === r.targetId);
  if (!s || !t) return null;
  const hopOffset = Math.max(0, Math.round(Math.abs(s.x - t.x) / SPOUSE_GAP) - 1) * 32;
  return {
    x: (s.x + t.x) / 2,
    y: style === "orthogonal" ? s.y + 36 + hopOffset : s.y + 35 + hopOffset,
  };
}
