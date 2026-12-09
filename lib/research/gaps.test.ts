import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "../domain";
import { buildResearchGraphIndex } from "./graph-index";
import { analyzeDataGaps, buildExternalSearchLinks } from "./gaps";

describe("analyzeDataGaps", () => {
  it("identifies brick walls sorted by generation ascending", () => {
    const index = buildResearchGraphIndex(demoGraph);
    const summary = analyzeDataGaps(index);

    // In demoGraph: 1 (אברהם), 10 (שרה), and 6 (רועי) have no recorded parents
    expect(summary.brickWallCount).toBe(3);
    expect(summary.brickWalls.map(b => b.person.id)).toContain("1");
    expect(summary.brickWalls.map(b => b.person.id)).toContain("10");
    expect(summary.brickWalls.map(b => b.person.id)).toContain("6");
    expect(summary.brickWalls[0].generation).toBeLessThanOrEqual(
      summary.brickWalls[summary.brickWalls.length - 1].generation
    );
  });

  it("flags missing birth, death, birthplace, photo, and marriage dates accurately", () => {
    const graph: FamilyGraph = {
      people: [
        {
          id: "a",
          familyId: "default",
          name: "משה אלבז",
          nameEn: "Moshe Elbaz",
          isAlive: false,
          gender: "male",
        },
        {
          id: "b",
          familyId: "default",
          name: "מרים אלבז",
          birthYear: 1920,
          deathYear: 1995,
          birthCountry: "מרוקו",
          isAlive: false,
          gender: "female",
          profileImageUrl: "https://example.com/miriam.jpg",
        },
      ],
      relationships: [
        { familyId: "default", sourceId: "a", targetId: "b", type: "spouse" },
      ],
    };

    const summary = analyzeDataGaps(buildResearchGraphIndex(graph));
    const moshe = summary.allRecords.find(r => r.person.id === "a")!;
    const miriam = summary.allRecords.find(r => r.person.id === "b")!;

    expect(moshe.gaps.missingBirthYear).toBe(true);
    expect(moshe.gaps.missingDeathYear).toBe(true);
    expect(moshe.gaps.missingBirthplace).toBe(true);
    expect(moshe.gaps.missingPhoto).toBe(true);
    expect(moshe.gaps.missingMarriageDate).toBe(true);

    expect(miriam.gaps.missingBirthYear).toBe(false);
    expect(miriam.gaps.missingDeathYear).toBe(false);
    expect(miriam.gaps.missingBirthplace).toBe(false);
    expect(miriam.gaps.missingPhoto).toBe(false);
    expect(miriam.gaps.missingMarriageDate).toBe(true);
    expect(summary.completenessPercent).toBeGreaterThan(0);
    expect(summary.completenessPercent).toBeLessThan(100);
  });

  it("builds pre-filled external search URLs with name, birth year, and birthplace", () => {
    const links = buildExternalSearchLinks({
      id: "x",
      familyId: "default",
      name: "יצחק אילון",
      nameEn: "Yitzhak Eilon",
      birthYear: 1948,
      birthCountry: "מרוקו",
      birthCountryEn: "Morocco",
      isAlive: true,
      gender: "male",
    });

    expect(links.myHeritage).toContain("https://www.myheritage.com/research");
    expect(links.myHeritage).toContain("fn.Yitzhak");
    expect(links.myHeritage).toContain("ln.Eilon");
    expect(links.geni).toContain("Yitzhak+Eilon");
    expect(links.billionGraves).toContain("given_names=Yitzhak");
    expect(links.billionGraves).toContain("family_names=Eilon");
    expect(links.jewishGen).toContain("https://www.jewishgen.org/databases/all/");
  });
});
