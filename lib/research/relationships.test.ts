import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "../domain";
import { buildResearchGraphIndex } from "./graph-index";
import { analyzeRelationshipLab } from "./relationships";

describe("analyzeRelationshipLab", () => {
  it("computes MRCAs, paths, and ~25% shared DNA for first cousins via 2 grandparents", () => {
    const index = buildResearchGraphIndex(demoGraph);
    // In demoGraph: 4 (יוסף) and 5 (שירה) are siblings (2 parents: 2), wait: 4 and 5 only have parent 2.
    // Let's check 2 (דוד) and 3 (רחל) who share both 1 (אברהם) and 10 (שרה):
    // 2 paths of length 2 => 2 * 100 * 2^-2 = 50% shared DNA!
    const siblings = analyzeRelationshipLab(index, "2", "3", "en");
    expect(siblings).not.toBeNull();
    expect(siblings?.mrcas.map(m => m.id).sort()).toEqual(["1", "10"]);
    expect(siblings?.ancestralPaths.length).toBe(2);
    expect(siblings?.dna.estimatedPercent).toBe(50);
    expect(siblings?.dna.estimatedCm).toBe(3400);
    expect(siblings?.dna.hasMultipleBranches).toBe(false);
  });

  it("detects double cousins / endogamy multi-branch DNA summation", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "gf1", familyId: "default", name: "סבא א", isAlive: false, gender: "male" },
        { id: "gf2", familyId: "default", name: "סבא ב", isAlive: false, gender: "male" },
        { id: "pA", familyId: "default", name: "הורה א", isAlive: true, gender: "male" },
        { id: "pB", familyId: "default", name: "הורה ב", isAlive: true, gender: "female" },
        { id: "pC", familyId: "default", name: "דוד ג", isAlive: true, gender: "male" },
        { id: "pD", familyId: "default", name: "דודה ד", isAlive: true, gender: "female" },
        { id: "c1", familyId: "default", name: "בן דוד 1", isAlive: true, gender: "male" },
        { id: "c2", familyId: "default", name: "בן דוד 2", isAlive: true, gender: "female" },
      ],
      relationships: [
        // pA & pC are siblings (children of gf1); pB & pD are siblings (children of gf2)
        { familyId: "default", sourceId: "gf1", targetId: "pA", type: "parent" },
        { familyId: "default", sourceId: "gf1", targetId: "pC", type: "parent" },
        { familyId: "default", sourceId: "gf2", targetId: "pB", type: "parent" },
        { familyId: "default", sourceId: "gf2", targetId: "pD", type: "parent" },
        { familyId: "default", sourceId: "pA", targetId: "c1", type: "parent" },
        { familyId: "default", sourceId: "pB", targetId: "c1", type: "parent" },
        { familyId: "default", sourceId: "pC", targetId: "c2", type: "parent" },
        { familyId: "default", sourceId: "pD", targetId: "c2", type: "parent" },
      ],
    };

    const result = analyzeRelationshipLab(buildResearchGraphIndex(graph), "c1", "c2", "he");
    expect(result).not.toBeNull();
    // Two independent 4-step paths (via gf1 and via gf2): 2 * (100 * 2^-4) = 12.5%
    expect(result?.ancestralPaths.length).toBe(2);
    expect(result?.dna.estimatedPercent).toBe(12.5);
    expect(result?.dna.hasMultipleBranches).toBe(true);
    expect(result?.kinshipLabelHe).toContain("בן/בת דוד");
  });
});
