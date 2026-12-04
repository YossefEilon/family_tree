import { describe, expect, it } from "vitest";
import type { FamilyGraph, Person } from "./domain";
import { findRelationship } from "./relationship";

const p = (id: string, name: string, gender: Person["gender"] = "male"): Person => ({
  id,
  familyId: "default",
  name,
  isAlive: true,
  gender,
});

const parent = (sourceId: string, targetId: string) => ({
  familyId: "default",
  sourceId,
  targetId,
  type: "parent" as const,
});

const spouse = (sourceId: string, targetId: string) => ({
  familyId: "default",
  sourceId,
  targetId,
  type: "spouse" as const,
});

const sampleGraph: FamilyGraph = {
  people: [
    p("gp-m", "אברהם", "male"),
    p("gp-f", "שרה", "female"),
    p("dad", "דוד", "male"),
    p("mom", "מרים", "female"),
    p("aunt", "רחל", "female"),
    p("uncle-in-law", "רועי", "male"),
    p("son", "יוסף", "male"),
    p("daughter", "שירה", "female"),
    p("cousin-f", "נועה", "female"),
    p("great-grandchild", "איתן", "male"),
    p("son-wife", "תמר", "female"),
    p("son-wife-dad", "משה", "male"),
    p("son-wife-bro", "עומר", "male"),
    p("neutral-person", "אופק", "neutral"),
    p("unrelated", "דני", "male"),
  ],
  relationships: [
    spouse("gp-m", "gp-f"),
    parent("gp-m", "dad"),
    parent("gp-f", "dad"),
    parent("gp-m", "aunt"),
    parent("gp-f", "aunt"),
    spouse("dad", "mom"),
    spouse("aunt", "uncle-in-law"),
    parent("dad", "son"),
    parent("mom", "son"),
    parent("dad", "daughter"),
    parent("mom", "daughter"),
    parent("aunt", "cousin-f"),
    parent("uncle-in-law", "cousin-f"),
    parent("son", "great-grandchild"),
    spouse("son", "son-wife"),
    parent("son-wife-dad", "son-wife"),
    parent("son-wife-dad", "son-wife-bro"),
    parent("cousin-f", "neutral-person"),
  ],
};

describe("findRelationship", () => {
  it("handles same person and unknown IDs", () => {
    expect(findRelationship(sampleGraph, "missing", "dad")).toBeNull();
    const same = findRelationship(sampleGraph, "dad", "dad");
    expect(same?.connected).toBe(true);
    expect(same?.samePerson).toBe(true);
    expect(same?.relationLabel).toBe("אותו אדם");
  });

  it("identifies direct lineage with gender awareness", () => {
    const fatherSon = findRelationship(sampleGraph, "dad", "son")!;
    expect(fatherSon.relationLabel).toBe("אבא");
    expect(fatherSon.reverseRelationLabel).toBe("בן");
    expect(fatherSon.isBloodRelation).toBe(true);

    const grandMother = findRelationship(sampleGraph, "gp-f", "daughter")!;
    expect(grandMother.relationLabel).toBe("סבתא");
    expect(grandMother.reverseRelationLabel).toBe("נכדה");

    const greatGrandparent = findRelationship(sampleGraph, "gp-m", "great-grandchild")!;
    expect(greatGrandparent.relationLabel).toBe("סבא רבא");
    expect(greatGrandparent.reverseRelationLabel).toBe("נין");
  });

  it("identifies siblings and collects both common parents", () => {
    const res = findRelationship(sampleGraph, "son", "daughter")!;
    expect(res.relationLabel).toBe("אח");
    expect(res.reverseRelationLabel).toBe("אחות");
    expect(res.isBloodRelation).toBe(true);
    expect(res.commonAncestors.map(a => a.id).sort()).toEqual(["dad", "mom"]);
  });

  it("identifies aunts/uncles, nephews/nieces, and cousins", () => {
    const auntNephew = findRelationship(sampleGraph, "aunt", "son")!;
    expect(auntNephew.relationLabel).toBe("דודה");
    expect(auntNephew.reverseRelationLabel).toBe("אחיין");

    const cousin = findRelationship(sampleGraph, "son", "cousin-f")!;
    expect(cousin.relationLabel).toBe("בן דוד");
    expect(cousin.reverseRelationLabel).toBe("בת דודה");
    expect(cousin.commonAncestors.map(a => a.id).sort()).toEqual(["gp-f", "gp-m"]);

    const onceRemoved = findRelationship(sampleGraph, "neutral-person", "son")!;
    expect(onceRemoved.relationLabel).toBe("ילד/ה של בן/בת דוד");
    expect(onceRemoved.reverseRelationLabel).toBe("בן דוד של הורה");
  });

  it("identifies spouses and in-laws accurately", () => {
    const spousesRes = findRelationship(sampleGraph, "dad", "mom")!;
    expect(spousesRes.relationLabel).toBe("בן זוג");
    expect(spousesRes.reverseRelationLabel).toBe("בת זוג");
    expect(spousesRes.isBloodRelation).toBe(false);

    const daughterInLaw = findRelationship(sampleGraph, "son-wife", "dad")!;
    expect(daughterInLaw.relationLabel).toBe("כלה");
    expect(daughterInLaw.reverseRelationLabel).toBe("חם");

    const brotherInLaw = findRelationship(sampleGraph, "son-wife-bro", "son")!;
    expect(brotherInLaw.relationLabel).toBe("גיס");
    expect(brotherInLaw.reverseRelationLabel).toBe("גיס");

    const mechutan = findRelationship(sampleGraph, "dad", "son-wife-dad")!;
    expect(mechutan.relationLabel).toBe("מחותן");
    expect(mechutan.reverseRelationLabel).toBe("מחותן");

    const uncleByMarriage = findRelationship(sampleGraph, "uncle-in-law", "son")!;
    expect(uncleByMarriage.relationLabel).toBe("דוד (בנישואין)");
    expect(uncleByMarriage.reverseRelationLabel).toBe("אחיין (בנישואין)");
  });

  it("identifies co-parents without a spouse edge", () => {
    const coParentGraph: FamilyGraph = {
      people: [p("a", "אדם", "male"), p("b", "חווה", "female"), p("c", "קין", "male")],
      relationships: [parent("a", "c"), parent("b", "c")],
    };
    const res = findRelationship(coParentGraph, "a", "b")!;
    expect(res.relationLabel).toBe("הורה משותף");
    expect(res.reverseRelationLabel).toBe("הורה משותפת");
    expect(res.isBloodRelation).toBe(false);
  });

  it("returns disconnected result when no path exists", () => {
    const res = findRelationship(sampleGraph, "son", "unrelated")!;
    expect(res.connected).toBe(false);
    expect(res.path).toEqual([]);
    expect(res.steps).toEqual([]);
  });

  it("builds step-by-step Hebrew edge labels along the path", () => {
    const res = findRelationship(sampleGraph, "son", "aunt")!;
    expect(res.path.map(person => person.id)).toEqual(["son", "dad", "gp-m", "aunt"]);
    expect(res.steps.map(step => step.edgeLabel)).toEqual(["בן של", "בן של", "אבא של"]);
  });

  it("describes relationships and step labels in English when locale is en", () => {
    const res = findRelationship(sampleGraph, "son", "aunt", "en")!;
    expect(res.connected).toBe(true);
    expect(res.relationLabel).toBe("nephew");
    expect(res.reverseRelationLabel).toBe("aunt");
    expect(res.steps.map(step => step.edgeLabel)).toEqual(["son of", "son of", "father of"]);

    const inLaw = findRelationship(sampleGraph, "son-wife", "dad", "en")!;
    expect(inLaw.relationLabel).toBe("daughter-in-law");
    expect(inLaw.reverseRelationLabel).toBe("father-in-law");
  });
});
