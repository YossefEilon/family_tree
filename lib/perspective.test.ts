import { describe, expect, it } from "vitest";
import type { FamilyGraph, Person } from "./domain";
import {
  computeQuickSuggestions,
  resolveInitialFocusPerson,
  resolveNeutralDefaultPerson,
} from "./perspective";

function makePerson(id: string, name: string, overrides?: Partial<Person>): Person {
  return {
    id,
    familyId: "test",
    name,
    isAlive: true,
    gender: "male",
    ...overrides,
  };
}

const sampleGraph: FamilyGraph = {
  people: [
    makePerson("gp1", "אברהם כהן"),
    makePerson("p1", "דוד כהן"),
    makePerson("s1", "שרה לוי", { gender: "female" }),
    makePerson("c1", "יעל כהן", { gender: "female" }),
    makePerson("c2", "נועם כהן"),
    makePerson("other1", "משה פודלובסקי"),
  ],
  relationships: [
    { familyId: "test", sourceId: "gp1", targetId: "p1", type: "parent" },
    { familyId: "test", sourceId: "p1", targetId: "s1", type: "spouse" },
    { familyId: "test", sourceId: "p1", targetId: "c1", type: "parent" },
    { familyId: "test", sourceId: "p1", targetId: "c2", type: "parent" },
  ],
};

describe("perspective helpers", () => {
  it("picks a deterministic neutral default person without hardcoded names", () => {
    const picked = resolveNeutralDefaultPerson(sampleGraph);
    expect(picked?.id).toBe("p1");
  });

  it("prioritizes urlPerson > myPersonId > neutral default", () => {
    const urlPerson = sampleGraph.people.find(p => p.id === "other1")!;
    expect(
      resolveInitialFocusPerson(sampleGraph, { urlPerson, myPersonId: "c1" })?.id
    ).toBe("other1");

    expect(
      resolveInitialFocusPerson(sampleGraph, { myPersonId: "c1" })?.id
    ).toBe("c1");

    expect(
      resolveInitialFocusPerson(sampleGraph, { myPersonId: "missing-id" })?.id
    ).toBe("p1");
  });

  it("prioritizes the user and immediate family in quick suggestions when myPersonId is set", () => {
    const suggestions = computeQuickSuggestions(sampleGraph, "p1", 4);
    expect(suggestions[0]?.id).toBe("p1");
    const ids = suggestions.map(p => p.id);
    expect(ids).toContain("s1");
    expect(ids).toContain("gp1");
    expect(ids).toContain("c1");
  });
});
