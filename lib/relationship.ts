import type { FamilyGraph, Person } from "./domain";
import { personName, type Locale } from "./i18n";

export type RelationDirection = "up" | "down" | "spouse";

export type RelationStep = {
  fromId: string;
  toId: string;
  direction: RelationDirection;
  edgeLabel: string;
};

export type RelationshipResult = {
  connected: boolean;
  samePerson: boolean;
  fromPerson: Person;
  toPerson: Person;
  relationLabel: string;
  summary: string;
  reverseRelationLabel?: string;
  reverseSummary?: string;
  isBloodRelation: boolean;
  commonAncestors: Person[];
  path: Person[];
  steps: RelationStep[];
};

type Gender = Person["gender"];

function pickGender(gender: Gender, male: string, female: string, neutral: string): string {
  if (gender === "male") return male;
  if (gender === "female") return female;
  return neutral;
}

function copula(gender: Gender): string {
  return pickGender(gender, "הוא", "היא", "הוא/היא");
}

function stepLabel(person: Person, direction: RelationDirection, locale: Locale): string {
  if (locale === "en") {
    if (direction === "up") return pickGender(person.gender, "son of", "daughter of", "child of");
    if (direction === "down") return pickGender(person.gender, "father of", "mother of", "parent of");
    return "spouse of";
  }
  if (direction === "up") return pickGender(person.gender, "בן של", "בת של", "ילד/ה של");
  if (direction === "down") return pickGender(person.gender, "אבא של", "אמא של", "הורה של");
  return pickGender(person.gender, "בן זוג של", "בת זוג של", "בן/בת זוג של");
}

function ordinalEn(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

function removedEn(n: number): string {
  if (n === 1) return "once removed";
  if (n === 2) return "twice removed";
  return `${n}x removed`;
}

function describeBloodRelationEn(gender: Gender, up: number, down: number): string {
  if (up === 0 && down === 1) return pickGender(gender, "father", "mother", "parent");
  if (up === 1 && down === 0) return pickGender(gender, "son", "daughter", "child");

  if (up === 0 && down === 2) return pickGender(gender, "grandfather", "grandmother", "grandparent");
  if (up === 2 && down === 0) return pickGender(gender, "grandson", "granddaughter", "grandchild");

  if (up === 0 && down === 3) return pickGender(gender, "great-grandfather", "great-grandmother", "great-grandparent");
  if (up === 3 && down === 0) return pickGender(gender, "great-grandson", "great-granddaughter", "great-grandchild");

  if (up === 0 && down === 4) return pickGender(gender, "2x great-grandfather", "2x great-grandmother", "2x great-grandparent");
  if (up === 4 && down === 0) return pickGender(gender, "2x great-grandson", "2x great-granddaughter", "2x great-grandchild");

  if (up === 0 && down >= 5) return `ancestor (gen ${down})`;
  if (up >= 5 && down === 0) return `descendant (gen ${up})`;

  if (up === 1 && down === 1) return pickGender(gender, "brother", "sister", "sibling");

  if (up === 1 && down === 2) return pickGender(gender, "uncle", "aunt", "aunt/uncle");
  if (up === 2 && down === 1) return pickGender(gender, "nephew", "niece", "niece/nephew");

  if (up === 1 && down === 3) return pickGender(gender, "great-uncle", "great-aunt", "great-aunt/uncle");
  if (up === 3 && down === 1) return pickGender(gender, "grandnephew", "grandniece", "grandniece/nephew");

  if (up === 1 && down >= 4) return pickGender(gender, `${down - 2}x great-uncle`, `${down - 2}x great-aunt`, `${down - 2}x great-aunt/uncle`);
  if (up >= 4 && down === 1) return pickGender(gender, `${up - 2}x grandnephew`, `${up - 2}x grandniece`, `${up - 2}x grandniece/nephew`);

  const degree = Math.min(up, down) - 1;
  const removed = Math.abs(up - down);
  const base = `${ordinalEn(degree)} cousin`;
  return removed === 0 ? base : `${base} ${removedEn(removed)}`;
}

function describeRelationEn(path: Person[], directions: RelationDirection[]): string {
  const subject = path[0];
  const gender = subject.gender;

  const blood = parsePureBlood(directions);
  if (blood) return describeBloodRelationEn(gender, blood.up, blood.down);

  const key = directions.join(",");
  switch (key) {
    case "spouse":
      return pickGender(gender, "husband", "wife", "spouse");
    case "spouse,up":
      return pickGender(gender, "son-in-law", "daughter-in-law", "child-in-law");
    case "down,spouse":
      return pickGender(gender, "father-in-law", "mother-in-law", "parent-in-law");
    case "spouse,up,down":
    case "up,down,spouse":
    case "spouse,up,down,spouse":
      return pickGender(gender, "brother-in-law", "sister-in-law", "sibling-in-law");
    case "down,spouse,up":
      return "co-parent-in-law";
    case "down,up":
      return "co-parent";
    case "spouse,down":
      return pickGender(gender, "stepfather", "stepmother", "stepparent");
    case "up,spouse":
      return pickGender(gender, "stepson", "stepdaughter", "stepchild");
    case "spouse,up,down,down":
      return pickGender(gender, "uncle (by marriage)", "aunt (by marriage)", "aunt/uncle (by marriage)");
    case "up,up,down,spouse":
      return pickGender(gender, "nephew (by marriage)", "niece (by marriage)", "niece/nephew (by marriage)");
    case "spouse,up,up":
      return "grandchild's spouse";
    case "down,down,spouse":
      return pickGender(gender, "spouse's grandfather", "spouse's grandmother", "spouse's grandparent");
  }

  if (directions[0] === "spouse" && directions.length > 1) {
    const restBlood = parsePureBlood(directions.slice(1));
    if (restBlood) {
      const inner = describeBloodRelationEn(path[1].gender, restBlood.up, restBlood.down);
      return `spouse of ${inner}`;
    }
  }

  if (directions[directions.length - 1] === "spouse" && directions.length > 1) {
    const prefixBlood = parsePureBlood(directions.slice(0, -1));
    if (prefixBlood) {
      const inner = describeBloodRelationEn(gender, prefixBlood.up, prefixBlood.down);
      return `${inner} of spouse`;
    }
  }

  return `family relation (${directions.length} steps)`;
}

function flipDirection(direction: RelationDirection): RelationDirection {
  if (direction === "up") return "down";
  if (direction === "down") return "up";
  return "spouse";
}

function parsePureBlood(directions: RelationDirection[]): { up: number; down: number } | null {
  let up = 0;
  let down = 0;
  let seenDown = false;
  for (const dir of directions) {
    if (dir === "spouse") return null;
    if (dir === "up") {
      if (seenDown) return null;
      up += 1;
    } else {
      seenDown = true;
      down += 1;
    }
  }
  return { up, down };
}

function describeBloodRelation(gender: Gender, up: number, down: number): string {
  // Direct descendants / ancestors
  if (up === 0 && down === 1) return pickGender(gender, "אבא", "אמא", "הורה");
  if (up === 1 && down === 0) return pickGender(gender, "בן", "בת", "ילד/ה");

  if (up === 0 && down === 2) return pickGender(gender, "סבא", "סבתא", "סבא/סבתא");
  if (up === 2 && down === 0) return pickGender(gender, "נכד", "נכדה", "נכד/ה");

  if (up === 0 && down === 3) return pickGender(gender, "סבא רבא", "סבתא רבתא", "סבא/סבתא רבא");
  if (up === 3 && down === 0) return pickGender(gender, "נין", "נינה", "נין/ה");

  if (up === 0 && down === 4) return pickGender(gender, "סבא רבא רבא", "סבתא רבתא רבתא", "סבא/סבתא רבא רבא");
  if (up === 4 && down === 0) return pickGender(gender, "בן נין", "בת נין", "בן/בת נין");

  if (up === 0 && down >= 5) return pickGender(gender, `אב קדמון (דור ${down})`, `אם קדמונית (דור ${down})`, `הורה קדמון (דור ${down})`);
  if (up >= 5 && down === 0) return pickGender(gender, `צאצא (דור ${up})`, `צאצאית (דור ${up})`, `צאצא/ית (דור ${up})`);

  // Siblings
  if (up === 1 && down === 1) return pickGender(gender, "אח", "אחות", "אח/ות");

  // Uncles / aunts and nephews / nieces
  if (up === 1 && down === 2) return pickGender(gender, "דוד", "דודה", "דוד/ה");
  if (up === 2 && down === 1) return pickGender(gender, "אחיין", "אחיינית", "אחיין/ית");

  if (up === 1 && down === 3) return pickGender(gender, "דוד רבא", "דודה רבתא", "דוד/ה רבא");
  if (up === 3 && down === 1) return pickGender(gender, "בן אחיין/ית", "בת אחיין/ית", "נכד/ה של אח/ות");

  if (up === 1 && down >= 4) return pickGender(gender, `דוד קדמון (דור ${down - 1})`, `דודה קדמונית (דור ${down - 1})`, `דוד/ה קדמון/ה (דור ${down - 1})`);
  if (up >= 4 && down === 1) return pickGender(gender, `צאצא של אח/ות (דור ${up - 1})`, `צאצאית של אח/ות (דור ${up - 1})`, `צאצא/ית של אח/ות (דור ${up - 1})`);

  // Cousins
  const degree = Math.min(up, down) - 1;
  const removed = Math.abs(up - down);

  if (removed === 0) {
    if (degree === 1) return pickGender(gender, "בן דוד", "בת דודה", "בן/בת דוד");
    if (degree === 2) return pickGender(gender, "בן דוד שני", "בת דודה שנייה", "בן/בת דוד שני");
    if (degree === 3) return pickGender(gender, "בן דוד שלישי", "בת דודה שלישית", "בן/בת דוד שלישי");
    return pickGender(gender, `בן דוד מדרגה ${degree}`, `בת דודה מדרגה ${degree}`, `בן/בת דוד מדרגה ${degree}`);
  }

  if (up === 2 && down === 3) return pickGender(gender, "בן דוד של הורה", "בת דודה של הורה", "בן/בת דוד של הורה");
  if (up === 3 && down === 2) return pickGender(gender, "בן של בן/בת דוד", "בת של בן/בת דוד", "ילד/ה של בן/בת דוד");

  const baseCousin = degree === 1
    ? pickGender(gender, "בן דוד", "בת דודה", "בן/בת דוד")
    : pickGender(gender, `בן דוד מדרגה ${degree}`, `בת דודה מדרגה ${degree}`, `בן/בת דוד מדרגה ${degree}`);
  const genWord = removed === 1 ? "דור אחד" : `${removed} דורות`;
  return `${baseCousin} (הפרש ${genWord})`;
}

function describeRelation(path: Person[], directions: RelationDirection[]): string {
  const subject = path[0];
  const gender = subject.gender;

  const blood = parsePureBlood(directions);
  if (blood) return describeBloodRelation(gender, blood.up, blood.down);

  const key = directions.join(",");

  // Direct marriage & common in-law patterns
  switch (key) {
    case "spouse":
      return pickGender(gender, "בן זוג", "בת זוג", "בן/בת זוג");
    case "spouse,up":
      return pickGender(gender, "חתן", "כלה", "חתן/כלה");
    case "down,spouse":
      return pickGender(gender, "חם", "חמות", "חם/חמות");
    case "spouse,up,down":
    case "up,down,spouse":
    case "spouse,up,down,spouse":
      return pickGender(gender, "גיס", "גיסה", "גיס/ה");
    case "down,spouse,up":
      return pickGender(gender, "מחותן", "מחותנת", "מחותן/ת");
    case "down,up":
      return pickGender(gender, "הורה משותף", "הורה משותפת", "הורה משותף/ת");
    case "spouse,down":
      return pickGender(gender, "בן זוג של הורה", "בת זוג של הורה", "בן/בת זוג של הורה");
    case "up,spouse":
      return pickGender(gender, "בן של בן/בת זוג", "בת של בן/בת זוג", "ילד/ה של בן/בת זוג");
    case "spouse,up,down,down":
      return pickGender(gender, "דוד (בנישואין)", "דודה (בנישואין)", "דוד/ה (בנישואין)");
    case "up,up,down,spouse":
      return pickGender(gender, "אחיין (בנישואין)", "אחיינית (בנישואין)", "אחיין/ית (בנישואין)");
    case "spouse,up,up":
      return pickGender(gender, "בן זוג של נכד/ה", "בת זוג של נכד/ה", "בן/בת זוג של נכד/ה");
    case "down,down,spouse":
      return pickGender(gender, "סבא של בן/בת זוג", "סבתא של בן/בת זוג", "סבא/סבתא של בן/בת זוג");
  }

  // Compositional fallback: subject is spouse of someone with a pure blood relation to target
  if (directions[0] === "spouse" && directions.length > 1) {
    const restBlood = parsePureBlood(directions.slice(1));
    if (restBlood) {
      const inner = describeBloodRelation(path[1].gender, restBlood.up, restBlood.down);
      return `${pickGender(gender, "בן זוג", "בת זוג", "בן/בת זוג")} של ${inner}`;
    }
  }

  // Compositional fallback: subject has a pure blood relation to target's spouse
  if (directions[directions.length - 1] === "spouse" && directions.length > 1) {
    const prefixBlood = parsePureBlood(directions.slice(0, -1));
    if (prefixBlood) {
      const inner = describeBloodRelation(gender, prefixBlood.up, prefixBlood.down);
      const targetSpouse = path[path.length - 2];
      const spouseWord = pickGender(targetSpouse.gender, "בן הזוג", "בת הזוג", "בן/בת הזוג");
      return `${inner} של ${spouseWord}`;
    }
  }

  return `קשר משפחתי (${directions.length} צעדים)`;
}

function ancestorsAtDepth(
  parentsOf: Map<string, Set<string>>,
  startId: string,
  depth: number
): Set<string> {
  let frontier = new Set<string>([startId]);
  for (let step = 0; step < depth; step += 1) {
    const next = new Set<string>();
    for (const id of frontier) {
      for (const parentId of parentsOf.get(id) ?? []) {
        next.add(parentId);
      }
    }
    frontier = next;
    if (frontier.size === 0) break;
  }
  return frontier;
}

export function findRelationship(
  graph: FamilyGraph,
  fromId: string,
  toId: string,
  locale: Locale = "he"
): RelationshipResult | null {
  const peopleById = new Map(graph.people.map(person => [person.id, person]));
  const fromPerson = peopleById.get(fromId);
  const toPerson = peopleById.get(toId);
  if (!fromPerson || !toPerson) return null;

  const fromName = personName(fromPerson, locale);
  const toName = personName(toPerson, locale);

  if (fromId === toId) {
    return {
      connected: true,
      samePerson: true,
      fromPerson,
      toPerson,
      relationLabel: locale === "en" ? "Same person" : "אותו אדם",
      summary: locale === "en" ? `${fromName} — same person` : `${fromName} — זהו אותו אדם`,
      isBloodRelation: true,
      commonAncestors: [],
      path: [fromPerson],
      steps: [],
    };
  }

  const bloodAdj = new Map<string, Array<{ to: string; direction: RelationDirection }>>();
  const spouseAdj = new Map<string, Array<{ to: string; direction: RelationDirection }>>();
  const parentsOf = new Map<string, Set<string>>();

  const addEdge = (
    map: Map<string, Array<{ to: string; direction: RelationDirection }>>,
    source: string,
    target: string,
    direction: RelationDirection
  ) => {
    if (!peopleById.has(source) || !peopleById.has(target)) return;
    const list = map.get(source) ?? [];
    if (!list.some(edge => edge.to === target && edge.direction === direction)) {
      list.push({ to: target, direction });
      map.set(source, list);
    }
  };

  for (const rel of graph.relationships) {
    if (rel.type === "parent") {
      addEdge(bloodAdj, rel.targetId, rel.sourceId, "up");
      addEdge(bloodAdj, rel.sourceId, rel.targetId, "down");
      const parents = parentsOf.get(rel.targetId) ?? new Set<string>();
      parents.add(rel.sourceId);
      parentsOf.set(rel.targetId, parents);
    } else if (rel.type === "spouse") {
      addEdge(spouseAdj, rel.sourceId, rel.targetId, "spouse");
      addEdge(spouseAdj, rel.targetId, rel.sourceId, "spouse");
    }
  }

  // BFS with blood edges explored before spouse edges so equal-length ties prefer blood paths.
  const visited = new Set<string>([fromId]);
  const prev = new Map<string, { prevId: string; direction: RelationDirection }>();
  const queue: string[] = [fromId];
  let found = false;

  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    const neighbors = [
      ...(bloodAdj.get(current) ?? []),
      ...(spouseAdj.get(current) ?? []),
    ];
    for (const edge of neighbors) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      prev.set(edge.to, { prevId: current, direction: edge.direction });
      if (edge.to === toId) {
        found = true;
        break;
      }
      queue.push(edge.to);
    }
    if (found) break;
  }

  if (!found) {
    return {
      connected: false,
      samePerson: false,
      fromPerson,
      toPerson,
      relationLabel: locale === "en" ? "No documented connection" : "אין קשר מתועד",
      summary: locale === "en"
        ? `No documented family connection found between ${fromName} and ${toName}`
        : `לא נמצא קשר משפחתי מתועד בין ${fromName} לבין ${toName}`,
      isBloodRelation: false,
      commonAncestors: [],
      path: [],
      steps: [],
    };
  }

  const pathIds: string[] = [];
  const directions: RelationDirection[] = [];
  let cursor: string | undefined = toId;
  while (cursor !== undefined) {
    pathIds.push(cursor);
    const link = prev.get(cursor);
    if (!link) break;
    directions.push(link.direction);
    cursor = link.prevId;
  }
  pathIds.reverse();
  directions.reverse();

  const path = pathIds.map(id => peopleById.get(id)!);
  const steps: RelationStep[] = directions.map((direction, index) => ({
    fromId: path[index].id,
    toId: path[index + 1].id,
    direction,
    edgeLabel: stepLabel(path[index], direction, locale),
  }));

  const blood = parsePureBlood(directions);
  const isBloodRelation = blood !== null;

  let commonAncestors: Person[] = [];
  if (blood && blood.up > 0 && blood.down > 0) {
    const fromAncestors = ancestorsAtDepth(parentsOf, fromId, blood.up);
    const toAncestors = ancestorsAtDepth(parentsOf, toId, blood.down);
    commonAncestors = [...fromAncestors]
      .filter(id => toAncestors.has(id))
      .map(id => peopleById.get(id))
      .filter((person): person is Person => Boolean(person));
  }

  const relationLabel = locale === "en"
    ? describeRelationEn(path, directions)
    : describeRelation(path, directions);
  const summary = locale === "en"
    ? `${fromName} is the ${relationLabel} of ${toName}`
    : `${fromName} ${copula(fromPerson.gender)} ${relationLabel} של ${toName}`;

  const reversedPath = [...path].reverse();
  const reversedDirections = [...directions].reverse().map(flipDirection);
  const reverseRelationLabel = locale === "en"
    ? describeRelationEn(reversedPath, reversedDirections)
    : describeRelation(reversedPath, reversedDirections);
  const reverseSummary = locale === "en"
    ? `${toName} is the ${reverseRelationLabel} of ${fromName}`
    : `${toName} ${copula(toPerson.gender)} ${reverseRelationLabel} של ${fromName}`;

  return {
    connected: true,
    samePerson: false,
    fromPerson,
    toPerson,
    relationLabel,
    summary,
    reverseRelationLabel,
    reverseSummary,
    isBloodRelation,
    commonAncestors,
    path,
    steps,
  };
}
