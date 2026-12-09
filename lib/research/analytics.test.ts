import { describe, expect, it } from "vitest";
import type { FamilyGraph } from "../domain";
import { buildResearchGraphIndex } from "./graph-index";
import { analyzeDemographics } from "./analytics";

describe("analyzeDemographics", () => {
  it("detects named-after pairs, surname variants, family size, and lifespan eras", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "gf", familyId: "default", name: "אברהם סטרפה", nameEn: "Avraham Starpe", birthYear: 1890, deathYear: 1960, isAlive: false, gender: "male", birthCountry: "פולין" },
        { id: "f", familyId: "default", name: "משה סטרף", nameEn: "Moshe Starf", birthYear: 1920, deathYear: 1995, isAlive: false, gender: "male", birthCountry: "פולין" },
        { id: "gs", familyId: "default", name: "אברהם סטרף", nameEn: "Avraham Starf", birthYear: 1965, isAlive: true, gender: "male", birthCountry: "ישראל" },
        { id: "gs2", familyId: "default", name: "אברהם סטרף", nameEn: "Avraham Starf", birthYear: 1968, isAlive: true, gender: "male", birthCountry: "ישראל" },
      ],
      relationships: [
        { familyId: "default", sourceId: "gf", targetId: "f", type: "parent" },
        { familyId: "default", sourceId: "f", targetId: "gs", type: "parent" },
        { familyId: "default", sourceId: "f", targetId: "gs2", type: "parent" },
      ],
    };

    const result = analyzeDemographics(buildResearchGraphIndex(graph));

    // Top given name: אברהם (3)
    expect(result.topGivenNames[0].name).toBe("אברהם");
    expect(result.topGivenNames[0].count).toBe(3);

    // Named-after: gs & gs2 born 1965/1968 after gf died in 1960 -> Ashkenazi
    expect(result.namedAfterMatches.length).toBe(2);
    expect(result.namedAfterMatches[0].tradition).toBe("ashkenazi");

    // Surname clustering should group Starpe & Starf
    const starfGroup = result.surnameGroups.find(g =>
      g.variants.some(v => v.name.toLowerCase().includes("star"))
    );
    expect(starfGroup).toBeDefined();
    expect(starfGroup?.variants.length).toBeGreaterThanOrEqual(2);

    // Children by generation
    expect(result.childrenByGeneration.length).toBeGreaterThan(0);

    // Lifespan by era: 1880-1899 (70y) and 1920-1939 (75y)
    expect(result.lifespanByEra.find(e => e.eraKey === "1880_1899")?.avgLifespan).toBe(70);
    expect(result.lifespanByEra.find(e => e.eraKey === "1920_1939")?.avgLifespan).toBe(75);
  });
});
