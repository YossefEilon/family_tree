import { describe, expect, it } from "vitest";
import { calculateFamilyLayout, edgePath } from "./layout";
import { currentHebrewMonth, demoGraph, descendants, hebrewMonthOf, isBirthdayInCurrentHebrewMonth, spouses } from "./domain";

describe("family graph domain", () => {
  it("finds descendants without looping", () => expect([...descendants(demoGraph, "1")]).toEqual(expect.arrayContaining(["1", "2", "3", "4", "5"])));
  it("finds spouses in both directions", () => { expect(spouses(demoGraph, "10")).toEqual(new Set(["1"])); });
  it("recognizes Hebrew birthday months for living people only", () => {
    const date = new Date(2025, 7, 23);
    const month = currentHebrewMonth(date);
    const livingPerson = { ...demoGraph.people[2], hebrewBirthDate: `י״ב ב${month} תש״ל` };
    expect(hebrewMonthOf(livingPerson.hebrewBirthDate)).toBe(month);
    expect(isBirthdayInCurrentHebrewMonth(livingPerson, date)).toBe(true);
    expect(isBirthdayInCurrentHebrewMonth({ ...livingPerson, hebrewBirthDate: "י״ב בתשרי תש״ל" }, date)).toBe(false);
    expect(isBirthdayInCurrentHebrewMonth({ ...livingPerson, isAlive: false }, date)).toBe(false);
    expect(isBirthdayInCurrentHebrewMonth({ ...livingPerson, deathYear: 2020 }, date)).toBe(false);
    expect(isBirthdayInCurrentHebrewMonth({ ...livingPerson, hebrewDeathDate: "ג׳ באב תש״פ" }, date)).toBe(false);
  });
});
describe("deterministic layout", () => {
  it("places every person and keeps generations ordered", () => { const a = calculateFamilyLayout(demoGraph, 1200), b = calculateFamilyLayout(demoGraph, 1200); expect(a.people.map(p => [p.id,p.x,p.y])).toEqual(b.people.map(p => [p.id,p.x,p.y])); expect(a.people.find(p => p.id === "4")!.y).toBeGreaterThan(a.people.find(p => p.id === "2")!.y); });
  it("keeps spouses on the same level", () => { const a = calculateFamilyLayout(demoGraph); expect(a.people.find(p => p.id === "1")!.y).toBe(a.people.find(p => p.id === "10")!.y); });
  it("uses one centered connector for a couple's child", () => {
    const layout = calculateFamilyLayout(demoGraph);
    const parentEdges = layout.relationships.filter(r => r.type === "parent" && r.targetId === "2");
    expect(parentEdges).toHaveLength(1);
    expect(parentEdges[0].parentIds).toEqual(["1", "10"]);
    expect(edgePath(parentEdges[0], layout.people)).toContain(`M ${(layout.people.find(p => p.id === "1")!.x + layout.people.find(p => p.id === "10")!.x) / 2}`);
  });
  it("places parents from separate family units above their child", () => {
    const graph = {
      people: [
        { id: "parent-a", familyId: "default", name: "הורה א", isAlive: true, gender: "neutral" as const },
        { id: "parent-b", familyId: "default", name: "הורה ב", isAlive: true, gender: "neutral" as const },
        { id: "child", familyId: "default", name: "ילד", isAlive: true, gender: "neutral" as const },
      ],
      relationships: [
        { familyId: "default", sourceId: "parent-a", targetId: "child", type: "parent" as const },
        { familyId: "default", sourceId: "parent-b", targetId: "child", type: "parent" as const },
      ],
    };
    const layout = calculateFamilyLayout(graph, 1200);
    const child = layout.people.find(person => person.id === "child")!;
    const parentXs = ["parent-a", "parent-b"].map(id => layout.people.find(person => person.id === id)!.x);
    expect(Math.min(...parentXs)).toBeLessThanOrEqual(child.x);
    expect(Math.max(...parentXs)).toBeGreaterThanOrEqual(child.x);
    expect(Math.max(...parentXs) - Math.min(...parentXs)).toBeLessThanOrEqual(320);
    expect(layout.people.filter(person => person.id !== "child").every(person => person.y < child.y)).toBe(true);
  });
  it("keeps siblings on the same level even when one sibling has another parent branch", () => {
    const graph = {
      people: [
        { id: "grandparent", familyId: "default", name: "Grandparent", isAlive: true, gender: "neutral" as const },
        { id: "shared-parent", familyId: "default", name: "Shared parent", isAlive: true, gender: "neutral" as const },
        { id: "other-parent", familyId: "default", name: "Other parent", isAlive: true, gender: "neutral" as const },
        { id: "sibling-a", familyId: "default", name: "Sibling A", isAlive: true, gender: "neutral" as const },
        { id: "sibling-b", familyId: "default", name: "Sibling B", isAlive: true, gender: "neutral" as const },
      ],
      relationships: [
        { familyId: "default", sourceId: "grandparent", targetId: "other-parent", type: "parent" as const },
        { familyId: "default", sourceId: "shared-parent", targetId: "sibling-a", type: "parent" as const },
        { familyId: "default", sourceId: "shared-parent", targetId: "sibling-b", type: "parent" as const },
        { familyId: "default", sourceId: "other-parent", targetId: "sibling-b", type: "parent" as const },
      ],
    };

    const layout = calculateFamilyLayout(graph, 1200);

    expect(layout.people.find(person => person.id === "sibling-a")!.y).toBe(layout.people.find(person => person.id === "sibling-b")!.y);
  });
  it("keeps parents of partners on the same level", () => {
    const graph = {
      people: [
        { id: "grandparent", familyId: "default", name: "Grandparent", isAlive: true, gender: "neutral" as const },
        { id: "partner-a-parent", familyId: "default", name: "Partner A parent", isAlive: true, gender: "neutral" as const },
        { id: "partner-b-parent", familyId: "default", name: "Partner B parent", isAlive: true, gender: "neutral" as const },
        { id: "partner-a", familyId: "default", name: "Partner A", isAlive: true, gender: "neutral" as const },
        { id: "partner-b", familyId: "default", name: "Partner B", isAlive: true, gender: "neutral" as const },
      ],
      relationships: [
        { familyId: "default", sourceId: "grandparent", targetId: "partner-a-parent", type: "parent" as const },
        { familyId: "default", sourceId: "partner-a-parent", targetId: "partner-a", type: "parent" as const },
        { familyId: "default", sourceId: "partner-b-parent", targetId: "partner-b", type: "parent" as const },
        { familyId: "default", sourceId: "partner-a", targetId: "partner-b", type: "spouse" as const },
      ],
    };

    const layout = calculateFamilyLayout(graph, 1200);

    expect(layout.people.find(person => person.id === "partner-a-parent")!.y).toBe(layout.people.find(person => person.id === "partner-b-parent")!.y);
  });

  it("places a person with two spouses in the center and anchors each child to its specific couple", () => {
    const graph = {
      people: [
        { id: "husband", familyId: "default", name: "בעל", birthYear: 1860, isAlive: false, gender: "male" as const },
        { id: "wife1", familyId: "default", name: "אישה א", birthYear: 1865, isAlive: false, gender: "female" as const },
        { id: "wife2", familyId: "default", name: "אישה ב", birthYear: 1875, isAlive: false, gender: "female" as const },
        { id: "child-w1", familyId: "default", name: "ילד מאישה א", birthYear: 1890, isAlive: false, gender: "male" as const },
        { id: "child-w2", familyId: "default", name: "ילד מאישה ב", birthYear: 1900, isAlive: false, gender: "female" as const },
      ],
      relationships: [
        { familyId: "default", sourceId: "husband", targetId: "wife1", type: "spouse" as const },
        { familyId: "default", sourceId: "husband", targetId: "wife2", type: "spouse" as const },
        { familyId: "default", sourceId: "husband", targetId: "child-w1", type: "parent" as const },
        { familyId: "default", sourceId: "wife1", targetId: "child-w1", type: "parent" as const },
        { familyId: "default", sourceId: "husband", targetId: "child-w2", type: "parent" as const },
        { familyId: "default", sourceId: "wife2", targetId: "child-w2", type: "parent" as const },
      ],
    };

    const layout = calculateFamilyLayout(graph, 1200);
    const byId = new Map(layout.people.map(p => [p.id, p]));
    const husband = byId.get("husband")!;
    const wife1 = byId.get("wife1")!;
    const wife2 = byId.get("wife2")!;
    const childW1 = byId.get("child-w1")!;
    const childW2 = byId.get("child-w2")!;

    expect(wife1.y).toBe(husband.y);
    expect(wife2.y).toBe(husband.y);
    expect(wife1.x).toBeLessThan(husband.x);
    expect(husband.x).toBeLessThan(wife2.x);
    expect(childW1.x).toBeLessThan(childW2.x);

    const edgeW1 = layout.relationships.find(r => r.type === "parent" && r.targetId === "child-w1")!;
    const edgeW2 = layout.relationships.find(r => r.type === "parent" && r.targetId === "child-w2")!;
    expect(edgeW1.parentIds?.slice().sort()).toEqual(["husband", "wife1"]);
    expect(edgeW2.parentIds?.slice().sort()).toEqual(["husband", "wife2"]);
    expect(edgePath(edgeW1, layout.people)).toContain(`M ${(husband.x + wife1.x) / 2}`);
    expect(edgePath(edgeW2, layout.people)).toContain(`M ${(husband.x + wife2.x) / 2}`);
  });
});
