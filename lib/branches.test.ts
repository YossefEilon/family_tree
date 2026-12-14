import { describe, expect, it } from "vitest";
import type { FamilyGraph, Person } from "./domain";
import { buildBranchShareUrl, discoverMajorBranches } from "./branches";

function makePerson(id: string, name: string, birthYear?: number): Person {
  return {
    id,
    familyId: "test",
    name,
    birthYear,
    isAlive: false,
    gender: "male",
  };
}

describe("branches helpers", () => {
  const graph: FamilyGraph = {
    people: [
      makePerson("r1", "אליעזר לוי", 1900),
      makePerson("r2", "מרים לוי", 1904),
      makePerson("l1", "יוסף לוי", 1930),
      makePerson("l2", "דני לוי", 1960),
      makePerson("l3", "תמר לוי", 1962),
      makePerson("b1", "חיים כהן", 1910),
      makePerson("b2", "דוד כהן", 1940),
    ],
    relationships: [
      { familyId: "test", sourceId: "r1", targetId: "r2", type: "spouse" },
      { familyId: "test", sourceId: "r1", targetId: "l1", type: "parent" },
      { familyId: "test", sourceId: "r2", targetId: "l1", type: "parent" },
      { familyId: "test", sourceId: "l1", targetId: "l2", type: "parent" },
      { familyId: "test", sourceId: "l1", targetId: "l3", type: "parent" },
      { familyId: "test", sourceId: "b1", targetId: "b2", type: "parent" },
    ],
  };

  it("discovers major branches and deduplicates founding couples", () => {
    const branches = discoverMajorBranches(graph, "he", { minMembers: 4 });
    expect(branches).toHaveLength(1);
    expect(branches[0]?.rootId).toBe("r1");
    expect(branches[0]?.label).toContain("אליעזר לוי");
    expect(branches[0]?.memberCount).toBeGreaterThanOrEqual(4);
  });

  it("builds clean branch share URLs", () => {
    expect(
      buildBranchShareUrl("https://example.com/?person=x&modal=relation", "r1", "he")
    ).toBe("https://example.com/?branch=r1");
    expect(
      buildBranchShareUrl("https://example.com/", "r1", "en")
    ).toBe("https://example.com/?branch=r1&lang=en");
  });
});
