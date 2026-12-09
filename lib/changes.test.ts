import { describe, expect, it } from "vitest";
import type { FamilyGraph, Person } from "./domain";
import {
  applyChangeRequest,
  buildEffectiveGraph,
  computePersonPatch,
  diffPersonFields,
  relationshipEdgeLookupKey,
  revertChangeRequest,
  type ChangeRequest,
} from "./changes";

const basePeople: Person[] = [
  { id: "p1", familyId: "default", name: "יצחק אילון", isAlive: false, gender: "male", birthYear: 1920, deathYear: 2000 },
  { id: "p2", familyId: "default", name: "שרה אילון", isAlive: false, gender: "female", birthYear: 1924, deathYear: 2005 },
  { id: "p3", familyId: "default", name: "דוד אילון", isAlive: true, gender: "male", birthYear: 1955 },
];

const baseGraph: FamilyGraph = {
  people: basePeople,
  relationships: [
    { familyId: "default", sourceId: "p1", targetId: "p2", type: "spouse" },
    { familyId: "default", sourceId: "p1", targetId: "p3", type: "parent" },
    { familyId: "default", sourceId: "p2", targetId: "p3", type: "parent" },
  ],
};

describe("buildEffectiveGraph", () => {
  it("overlays pending create_person, update_person, and add_relationship without mutating liveGraph", () => {
    const requests: ChangeRequest[] = [
      {
        id: "cr-1",
        status: "pending",
        action: "update_person",
        targetId: "p3",
        submittedBy: "יוסי",
        payload: { patch: { birthCountry: "ישראל", lifeStory: "סיפור חדש" } },
        createdAt: "2026-01-01T10:00:00.000Z",
      },
      {
        id: "cr-2",
        status: "pending",
        action: "create_person",
        targetId: "p3",
        submittedBy: "מיכל",
        payload: {
          person: { id: "p4", familyId: "default", name: "נועה אילון", isAlive: true, gender: "female", birthYear: 1990 },
          relationships: [{ familyId: "default", sourceId: "p3", targetId: "p4", type: "parent" }],
        },
        createdAt: "2026-01-01T11:00:00.000Z",
      },
      {
        id: "cr-3",
        status: "rejected",
        action: "update_person",
        targetId: "p1",
        submittedBy: "אנונימי",
        payload: { patch: { name: "שם שגוי" } },
        createdAt: "2026-01-01T12:00:00.000Z",
      },
    ];

    const result = buildEffectiveGraph(baseGraph, requests);

    // Live graph untouched
    expect(baseGraph.people).toHaveLength(3);
    expect(baseGraph.people.find(p => p.id === "p3")?.birthCountry).toBeUndefined();

    // Effective graph includes pending new person & updated fields
    expect(result.graph.people).toHaveLength(4);
    expect(result.graph.people.find(p => p.id === "p3")?.birthCountry).toBe("ישראל");
    expect(result.graph.people.find(p => p.id === "p4")?.name).toBe("נועה אילון");
    // Rejected change ignored
    expect(result.graph.people.find(p => p.id === "p1")?.name).toBe("יצחק אילון");

    // Pending tracking sets
    expect(result.pendingNewPersonIds.has("p4")).toBe(true);
    expect(result.pendingNewPersonIds.has("p3")).toBe(false);
    expect(result.pendingByPersonId.get("p3")?.map(r => r.id)).toEqual(["cr-1"]);
    expect(result.pendingByPersonId.get("p4")?.map(r => r.id)).toEqual(["cr-2"]);
    expect(result.pendingRelationshipKeys.has(relationshipEdgeLookupKey("p3", "p4"))).toBe(true);
  });
});

describe("applyChangeRequest & revertChangeRequest", () => {
  it("applies and reverts update_person accurately", () => {
    const req: ChangeRequest = {
      id: "cr-upd",
      status: "pending",
      action: "update_person",
      targetId: "p3",
      submittedBy: "יוסי",
      payload: { patch: { name: "דוד אילון (עודכן)", birthCountry: "ישראל" } },
      createdAt: "2026-01-01T10:00:00.000Z",
    };

    const { graph: applied, before } = applyChangeRequest(baseGraph, req);
    expect(applied.people.find(p => p.id === "p3")?.name).toBe("דוד אילון (עודכן)");
    expect(applied.people.find(p => p.id === "p3")?.birthCountry).toBe("ישראל");
    expect(before.person?.name).toBe("דוד אילון");

    const approvedReq: ChangeRequest = { ...req, status: "approved", before };
    const reverted = revertChangeRequest(applied, approvedReq);
    expect(reverted.people.find(p => p.id === "p3")?.name).toBe("דוד אילון");
    expect(reverted.people.find(p => p.id === "p3")?.birthCountry).toBeUndefined();
  });

  it("applies and reverts create_person with relationships", () => {
    const req: ChangeRequest = {
      id: "cr-new",
      status: "pending",
      action: "create_person",
      targetId: "p3",
      submittedBy: "יוסי",
      payload: {
        person: { id: "p5", familyId: "default", name: "תמר אילון", isAlive: true, gender: "female", birthYear: 1995 },
        relationships: [{ familyId: "default", sourceId: "p3", targetId: "p5", type: "parent" }],
      },
      createdAt: "2026-01-01T10:00:00.000Z",
    };

    const { graph: applied, before } = applyChangeRequest(baseGraph, req);
    expect(applied.people).toHaveLength(4);
    expect(applied.relationships).toHaveLength(4);

    const reverted = revertChangeRequest(applied, { ...req, status: "approved", before });
    expect(reverted.people).toHaveLength(3);
    expect(reverted.relationships).toHaveLength(3);
  });

  it("applies and reverts delete_person including relationships", () => {
    const req: ChangeRequest = {
      id: "cr-del",
      status: "pending",
      action: "delete_person",
      targetId: "p3",
      submittedBy: "מנהל",
      payload: {},
      createdAt: "2026-01-01T10:00:00.000Z",
    };

    const { graph: applied, before } = applyChangeRequest(baseGraph, req);
    expect(applied.people.find(p => p.id === "p3")).toBeUndefined();
    expect(applied.relationships).toHaveLength(1);

    const reverted = revertChangeRequest(applied, { ...req, status: "approved", before });
    expect(reverted.people.find(p => p.id === "p3")?.name).toBe("דוד אילון");
    expect(reverted.relationships).toHaveLength(3);
  });

  it("refuses to revert a non-approved request", () => {
    const req: ChangeRequest = {
      id: "cr-pending",
      status: "pending",
      action: "update_person",
      targetId: "p3",
      submittedBy: "יוסי",
      payload: { patch: { birthCountry: "ישראל" } },
      createdAt: "2026-01-01T10:00:00.000Z",
    };
    expect(() => revertChangeRequest(baseGraph, req)).toThrow();
  });
});

describe("computePersonPatch & diffPersonFields", () => {
  it("computes minimal patch and diff entries", () => {
    const original = basePeople[2];
    const updated: Person = { ...original, birthCountry: "ישראל", role: "מהנדס" };
    const patch = computePersonPatch(original, updated);
    expect(patch).toEqual({ birthCountry: "ישראל", role: "מהנדס" });

    const diffs = diffPersonFields(original, patch);
    expect(diffs).toEqual([
      { field: "role", before: undefined, after: "מהנדס" },
      { field: "birthCountry", before: undefined, after: "ישראל" },
    ]);
  });

  it("includes the English fields in the patch", () => {
    const original = basePeople[2];
    const updated: Person = {
      ...original,
      nameEn: "David Eilon",
      previousLastNameEn: "Cohen",
      roleEn: "Engineer",
      birthCountryEn: "Israel",
      burialPlaceEn: "Jerusalem",
      lifeStoryEn: "Life story in English",
    };
    const patch = computePersonPatch(original, updated);
    expect(patch).toEqual({
      nameEn: "David Eilon",
      previousLastNameEn: "Cohen",
      roleEn: "Engineer",
      birthCountryEn: "Israel",
      burialPlaceEn: "Jerusalem",
      lifeStoryEn: "Life story in English",
    });
    expect(diffPersonFields(original, patch).map(entry => entry.field)).toEqual([
      "nameEn",
      "previousLastNameEn",
      "roleEn",
      "birthCountryEn",
      "burialPlaceEn",
      "lifeStoryEn",
    ]);
  });
});
