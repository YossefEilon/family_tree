import { z } from "zod";
import {
  graphSchema,
  personSchema,
  relationshipSchema,
  type FamilyGraph,
  type Person,
  type Relationship,
} from "./domain";

export const changeActionSchema = z.enum([
  "create_person",
  "update_person",
  "add_relationship",
  "delete_person",
  "suggest_biography_note",
  "contact_developer",
]);

export const changeStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "reverted",
]);

export const personPatchSchema = personSchema
  .omit({ id: true, familyId: true })
  .extend({
    isAlive: z.boolean().optional(),
    gender: z.enum(["male", "female", "neutral"]).optional(),
  })
  .partial();

export const biographyNotePayloadSchema = z.object({
  slug: z.string().min(1),
  topic: z.string().min(1),
  details: z.string().min(1).max(1000),
});

export const developerMessagePayloadSchema = z.object({
  category: z.enum(["bug", "suggestion", "new_branch", "question"]),
  contact: z.string().trim().max(120).optional(),
  message: z.string().trim().min(2).max(1500),
  pageContext: z.string().trim().max(200).optional(),
});

export const changePayloadSchema = z.object({
  person: personSchema.optional(),
  patch: personPatchSchema.optional(),
  relationships: z.array(relationshipSchema).optional(),
  biographyNote: biographyNotePayloadSchema.optional(),
  developerMessage: developerMessagePayloadSchema.optional(),
});

export const changeBeforeSchema = z.object({
  person: personSchema.nullable().optional(),
  createdPersonId: z.string().optional(),
  createdRelationships: z.array(relationshipSchema).optional(),
  deletedRelationships: z.array(relationshipSchema).optional(),
});

export const changeRequestSchema = z.object({
  id: z.string().min(1),
  status: changeStatusSchema,
  action: changeActionSchema,
  targetId: z.string().optional(),
  submittedBy: z.string().trim().min(1).max(80),
  note: z.string().trim().max(500).optional(),
  payload: changePayloadSchema,
  before: changeBeforeSchema.optional(),
  createdAt: z.string().min(1),
  reviewedAt: z.string().optional(),
  reviewedBy: z.string().optional(),
});

export const submitChangeRequestInputSchema = z.object({
  action: z.enum(["create_person", "update_person", "add_relationship", "suggest_biography_note", "contact_developer"]),
  targetId: z.string().min(1).optional(),
  submittedBy: z.string().trim().min(1, "יש להזין את שמך").max(80),
  note: z.string().trim().max(500).optional(),
  payload: changePayloadSchema,
  website: z.string().optional(), // honeypot
});

export const directAdminChangeInputSchema = z.object({
  action: changeActionSchema,
  targetId: z.string().min(1).optional(),
  submittedBy: z.string().trim().min(1).max(80).default("מנהל"),
  note: z.string().trim().max(500).optional(),
  payload: changePayloadSchema,
});

export type ChangeAction = z.infer<typeof changeActionSchema>;
export type ChangeStatus = z.infer<typeof changeStatusSchema>;
export type PersonPatch = z.infer<typeof personPatchSchema>;
export type ChangePayload = z.infer<typeof changePayloadSchema>;
export type ChangeBefore = z.infer<typeof changeBeforeSchema>;
export type ChangeRequest = z.infer<typeof changeRequestSchema>;
export type SubmitChangeRequestInput = z.infer<typeof submitChangeRequestInputSchema>;
export type DirectAdminChangeInput = z.infer<typeof directAdminChangeInputSchema>;

export function relationshipIdentityKey(link: Pick<Relationship, "sourceId" | "targetId" | "type">): string {
  return `${link.sourceId}|${link.targetId}|${link.type}`;
}

export function relationshipEdgeLookupKey(sourceId: string, targetId: string): string {
  return `${sourceId}|${targetId}`;
}

function dedupeRelationships(relationships: Relationship[]): Relationship[] {
  const seen = new Set<string>();
  const result: Relationship[] = [];
  for (const link of relationships) {
    const key = `${link.familyId}|${link.sourceId}|${link.targetId}|${link.type}|${link.hebrewMarriageDate ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(link);
  }
  return result;
}

function sameRelationship(a: Relationship, b: Relationship): boolean {
  return a.sourceId === b.sourceId && a.targetId === b.targetId && a.type === b.type;
}

function mergePersonPatch(person: Person, patch: PersonPatch): Person {
  const merged: Person = { ...person };
  for (const [rawKey, value] of Object.entries(patch)) {
    const key = rawKey as keyof PersonPatch;
    if (value === undefined) {
      delete (merged as Record<string, unknown>)[key];
    } else {
      (merged as Record<string, unknown>)[key] = value;
    }
  }
  // Keep birthYear synced with birthDate if birthDate was updated without birthYear
  if (patch.birthDate && patch.birthYear === undefined) {
    const yearMatch = patch.birthDate.match(/^(\d{4})-/);
    if (yearMatch) merged.birthYear = Number(yearMatch[1]);
  }
  // Keep isAlive synced if deathYear was set
  if (patch.deathYear !== undefined && patch.isAlive === undefined) {
    merged.isAlive = false;
  }
  return merged;
}

export type EffectiveGraphResult = {
  graph: FamilyGraph;
  pendingByPersonId: Map<string, ChangeRequest[]>;
  pendingNewPersonIds: Set<string>;
  pendingRelationshipKeys: Set<string>;
};

export function buildEffectiveGraph(
  liveGraph: FamilyGraph,
  changeRequests: ChangeRequest[],
): EffectiveGraphResult {
  const people = liveGraph.people.map(person => ({ ...person }));
  const relationships = liveGraph.relationships.map(link => ({ ...link }));
  const pendingByPersonId = new Map<string, ChangeRequest[]>();
  const pendingNewPersonIds = new Set<string>();
  const pendingRelationshipKeys = new Set<string>();

  const attachPending = (personId: string, request: ChangeRequest) => {
    const existing = pendingByPersonId.get(personId);
    if (existing) {
      if (!existing.some(item => item.id === request.id)) existing.push(request);
    } else {
      pendingByPersonId.set(personId, [request]);
    }
  };

  const pendingRequests = changeRequests
    .filter(request => request.status === "pending")
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  for (const request of pendingRequests) {
    if (request.action === "create_person" && request.payload.person) {
      const newPerson = request.payload.person;
      if (!people.some(person => person.id === newPerson.id)) {
        people.push({ ...newPerson });
        pendingNewPersonIds.add(newPerson.id);
      }
      attachPending(newPerson.id, request);
      for (const link of request.payload.relationships ?? []) {
        const validSource = people.some(person => person.id === link.sourceId);
        const validTarget = people.some(person => person.id === link.targetId);
        if (!validSource || !validTarget) continue;
        if (!relationships.some(existing => sameRelationship(existing, link))) {
          relationships.push({ ...link });
        }
        pendingRelationshipKeys.add(relationshipEdgeLookupKey(link.sourceId, link.targetId));
        pendingRelationshipKeys.add(relationshipEdgeLookupKey(link.targetId, link.sourceId));
      }
    } else if (request.action === "update_person" && request.targetId && request.payload.patch) {
      const idx = people.findIndex(person => person.id === request.targetId);
      if (idx >= 0) {
        const merged = mergePersonPatch(people[idx], request.payload.patch);
        const parsed = personSchema.safeParse(merged);
        if (parsed.success) {
          people[idx] = parsed.data;
        }
        attachPending(request.targetId, request);
      }
    } else if (request.action === "add_relationship" && request.payload.relationships) {
      for (const link of request.payload.relationships) {
        const validSource = people.some(person => person.id === link.sourceId);
        const validTarget = people.some(person => person.id === link.targetId);
        if (!validSource || !validTarget) continue;
        if (!relationships.some(existing => sameRelationship(existing, link))) {
          relationships.push({ ...link });
        }
        pendingRelationshipKeys.add(relationshipEdgeLookupKey(link.sourceId, link.targetId));
        pendingRelationshipKeys.add(relationshipEdgeLookupKey(link.targetId, link.sourceId));
        attachPending(link.sourceId, request);
        attachPending(link.targetId, request);
      }
    }
  }

  return {
    graph: {
      people,
      relationships: dedupeRelationships(relationships),
    },
    pendingByPersonId,
    pendingNewPersonIds,
    pendingRelationshipKeys,
  };
}

export function applyChangeRequest(
  liveGraph: FamilyGraph,
  request: ChangeRequest,
): { graph: FamilyGraph; before: ChangeBefore } {
  const people = liveGraph.people.map(person => ({ ...person }));
  const relationships = liveGraph.relationships.map(link => ({ ...link }));

  if (request.action === "create_person") {
    const newPerson = request.payload.person;
    if (!newPerson) throw new Error("Missing person payload for create_person");
    if (people.some(person => person.id === newPerson.id)) {
      throw new Error(`Person ${newPerson.id} already exists`);
    }
    people.push(personSchema.parse(newPerson));

    const addedRelationships: Relationship[] = [];
    const validIds = new Set(people.map(person => person.id));
    for (const rawLink of request.payload.relationships ?? []) {
      const link = relationshipSchema.parse(rawLink);
      if (!validIds.has(link.sourceId) || !validIds.has(link.targetId)) continue;
      if (!relationships.some(existing => sameRelationship(existing, link))) {
        relationships.push(link);
        addedRelationships.push(link);
      }
    }

    const nextGraph = graphSchema.parse({
      people,
      relationships: dedupeRelationships(relationships),
    });

    return {
      graph: nextGraph,
      before: {
        createdPersonId: newPerson.id,
        createdRelationships: addedRelationships,
      },
    };
  }

  if (request.action === "update_person") {
    if (!request.targetId) throw new Error("Missing targetId for update_person");
    if (!request.payload.patch) throw new Error("Missing patch payload for update_person");
    const idx = people.findIndex(person => person.id === request.targetId);
    if (idx < 0) throw new Error(`Target person ${request.targetId} not found`);

    const previousPerson = { ...people[idx] };
    const updatedPerson = personSchema.parse(mergePersonPatch(previousPerson, request.payload.patch));
    people[idx] = updatedPerson;

    const nextGraph = graphSchema.parse({
      people,
      relationships: dedupeRelationships(relationships),
    });

    return {
      graph: nextGraph,
      before: {
        person: previousPerson,
      },
    };
  }

  if (request.action === "add_relationship") {
    const linksToAdd = request.payload.relationships ?? [];
    if (linksToAdd.length === 0) throw new Error("Missing relationships payload for add_relationship");

    const validIds = new Set(people.map(person => person.id));
    const addedRelationships: Relationship[] = [];
    for (const rawLink of linksToAdd) {
      const link = relationshipSchema.parse(rawLink);
      if (!validIds.has(link.sourceId) || !validIds.has(link.targetId)) {
        throw new Error(`Relationship references missing person (${link.sourceId} -> ${link.targetId})`);
      }
      if (!relationships.some(existing => sameRelationship(existing, link))) {
        relationships.push(link);
        addedRelationships.push(link);
      }
    }

    const nextGraph = graphSchema.parse({
      people,
      relationships: dedupeRelationships(relationships),
    });

    return {
      graph: nextGraph,
      before: {
        createdRelationships: addedRelationships,
      },
    };
  }

  if (request.action === "suggest_biography_note" || request.action === "contact_developer") {
    return {
      graph: graphSchema.parse({
        people,
        relationships: dedupeRelationships(relationships),
      }),
      before: {},
    };
  }

  if (request.action === "delete_person") {
    if (!request.targetId) throw new Error("Missing targetId for delete_person");
    const existingPerson = people.find(person => person.id === request.targetId);
    if (!existingPerson) throw new Error(`Target person ${request.targetId} not found`);

    const deletedRelationships = relationships.filter(
      link => link.sourceId === request.targetId || link.targetId === request.targetId,
    );
    const nextPeople = people.filter(person => person.id !== request.targetId);
    const nextRelationships = relationships.filter(
      link => link.sourceId !== request.targetId && link.targetId !== request.targetId,
    );

    const nextGraph = graphSchema.parse({
      people: nextPeople,
      relationships: dedupeRelationships(nextRelationships),
    });

    return {
      graph: nextGraph,
      before: {
        person: existingPerson,
        deletedRelationships,
      },
    };
  }

  throw new Error(`Unsupported change action: ${String(request.action)}`);
}

export function revertChangeRequest(
  liveGraph: FamilyGraph,
  request: ChangeRequest,
): FamilyGraph {
  if (request.status !== "approved") {
    throw new Error(`Only approved changes can be reverted (current status: ${request.status})`);
  }
  const before = request.before;
  if (!before) {
    throw new Error("Missing before snapshot; cannot revert this change");
  }

  let people = liveGraph.people.map(person => ({ ...person }));
  let relationships = liveGraph.relationships.map(link => ({ ...link }));

  if (request.action === "create_person") {
    const createdId = before.createdPersonId ?? request.payload.person?.id;
    if (createdId) {
      people = people.filter(person => person.id !== createdId);
      relationships = relationships.filter(
        link => link.sourceId !== createdId && link.targetId !== createdId,
      );
    }
    if (before.createdRelationships?.length) {
      relationships = relationships.filter(
        link => !before.createdRelationships!.some(created => sameRelationship(link, created)),
      );
    }
  } else if (request.action === "update_person") {
    if (!before.person) throw new Error("Missing previous person snapshot for revert");
    const restored = personSchema.parse(before.person);
    const idx = people.findIndex(person => person.id === restored.id);
    if (idx >= 0) {
      people[idx] = restored;
    } else {
      people.push(restored);
    }
  } else if (request.action === "add_relationship") {
    const toRemove = before.createdRelationships ?? request.payload.relationships ?? [];
    relationships = relationships.filter(
      link => !toRemove.some(created => sameRelationship(link, created)),
    );
  } else if (request.action === "suggest_biography_note" || request.action === "contact_developer") {
    return graphSchema.parse({
      people,
      relationships: dedupeRelationships(relationships),
    });
  } else if (request.action === "delete_person") {
    if (!before.person) throw new Error("Missing deleted person snapshot for revert");
    const restored = personSchema.parse(before.person);
    if (!people.some(person => person.id === restored.id)) {
      people.push(restored);
    }
    const validIds = new Set(people.map(person => person.id));
    for (const link of before.deletedRelationships ?? []) {
      if (validIds.has(link.sourceId) && validIds.has(link.targetId)) {
        if (!relationships.some(existing => sameRelationship(existing, link))) {
          relationships.push(link);
        }
      }
    }
  }

  return graphSchema.parse({
    people,
    relationships: dedupeRelationships(relationships),
  });
}

export type FieldDiffEntry = {
  field: keyof PersonPatch;
  before: unknown;
  after: unknown;
};

const DIFF_FIELDS: (keyof PersonPatch)[] = [
  "name",
  "nameEn",
  "previousLastName",
  "previousLastNameEn",
  "role",
  "roleEn",
  "gender",
  "isAlive",
  "birthDate",
  "birthYear",
  "hebrewBirthDate",
  "deathYear",
  "hebrewDeathDate",
  "birthCountry",
  "birthCountryEn",
  "burialPlace",
  "burialPlaceEn",
  "lifeStory",
  "lifeStoryEn",
  "profileImageUrl",
  "significantDates",
];

function normalizedEqual(a: unknown, b: unknown): boolean {
  const norm = (val: unknown) => {
    if (val === undefined || val === null || val === "") return "";
    if (Array.isArray(val) && val.length === 0) return "";
    return JSON.stringify(val);
  };
  return norm(a) === norm(b);
}

export function computePersonPatch(original: Person, updated: Person): PersonPatch {
  const patch: Record<string, unknown> = {};
  for (const field of DIFF_FIELDS) {
    if (!normalizedEqual(original[field], updated[field])) {
      patch[field] = updated[field];
    }
  }
  return patch as PersonPatch;
}

export function diffPersonFields(
  before: Partial<Person> | null | undefined,
  patch: PersonPatch | Partial<Person> | undefined,
): FieldDiffEntry[] {
  if (!patch) return [];
  const entries: FieldDiffEntry[] = [];
  for (const field of DIFF_FIELDS) {
    if (!(field in patch)) continue;
    const beforeVal = before?.[field];
    const afterVal = patch[field];
    if (!normalizedEqual(beforeVal, afterVal)) {
      entries.push({ field, before: beforeVal, after: afterVal });
    }
  }
  return entries;
}
