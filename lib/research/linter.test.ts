import { describe, expect, it } from "vitest";
import type { FamilyGraph } from "../domain";
import { buildResearchGraphIndex } from "./graph-index";
import { runGenealogyLinter } from "./linter";

describe("runGenealogyLinter", () => {
  it("detects parent-child age errors, death-before-birth, and lifespan anomalies", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "p1", familyId: "default", name: "הורה צעיר", birthYear: 1990, isAlive: true, gender: "male" },
        { id: "c1", familyId: "default", name: "ילד מוקדם", birthYear: 2000, isAlive: true, gender: "male" },
        { id: "m1", familyId: "default", name: "אם שנפטרה", birthYear: 1900, deathYear: 1940, isAlive: false, gender: "female" },
        { id: "c2", familyId: "default", name: "ילד מאוחר", birthYear: 1945, isAlive: true, gender: "female" },
        { id: "old1", familyId: "default", name: "זקן מופלג", birthYear: 1900, isAlive: true, gender: "male" },
        { id: "rev1", familyId: "default", name: "תאריכים הפוכים", birthYear: 1950, deathYear: 1940, isAlive: false, gender: "male" },
      ],
      relationships: [
        { familyId: "default", sourceId: "p1", targetId: "c1", type: "parent" },
        { familyId: "default", sourceId: "m1", targetId: "c2", type: "parent" },
      ],
    };

    const report = runGenealogyLinter(buildResearchGraphIndex(graph), 2026);

    expect(report.issues.some(i => i.id === "parent-too-young-p1-c1" && i.severity === "error")).toBe(true);
    expect(report.issues.some(i => i.id === "mother-died-before-birth-m1-c2" && i.severity === "error")).toBe(true);
    expect(report.issues.some(i => i.id === "lifespan-over105-old1" && i.severity === "warning")).toBe(true);
    expect(report.issues.some(i => i.id === "lifespan-order-rev1" && i.severity === "error")).toBe(true);
    expect(report.issues.some(i => i.category === "orphan")).toBe(true);
  });

  it("detects suspected duplicates with similar Hebrew or Latin names within ±3 years", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "דוד כהן", nameEn: "David Cohen", birthYear: 1950, isAlive: true, gender: "male" },
        { id: "2", familyId: "default", name: "דוד כהן", nameEn: "Davd Cohen", birthYear: 1952, isAlive: true, gender: "male" },
        { id: "3", familyId: "default", name: "רחל כהן", nameEn: "Rachel Cohen", birthYear: 1951, isAlive: true, gender: "female" },
      ],
      relationships: [
        { familyId: "default", sourceId: "1", targetId: "3", type: "spouse" },
      ],
    };

    const report = runGenealogyLinter(buildResearchGraphIndex(graph), 2026);
    const dup = report.issues.find(i => i.category === "duplicate");
    expect(dup).toBeDefined();
    expect(dup?.personIds).toEqual(["1", "2"]);
  });

  it("ignores false-positive duplicates with distinct spouses, exact birth dates, or genders", () => {
    const graph: FamilyGraph = {
      people: [
        {
          id: "r1",
          familyId: "default",
          name: "רבקה־ריקי ברוכים",
          nameEn: "Rivka (Riki) Baruchim",
          birthDate: "1978-02-22",
          birthYear: 1978,
          isAlive: true,
          gender: "female",
        },
        {
          id: "r2",
          familyId: "default",
          name: "רבקה ברוכים",
          nameEn: "Rivka Baruchim",
          birthDate: "1980-04-22",
          birthYear: 1980,
          isAlive: true,
          gender: "female",
        },
        { id: "h1", familyId: "default", name: "אלון ברוכים", isAlive: true, gender: "male" },
        { id: "h2", familyId: "default", name: "אסף ברוכים", isAlive: true, gender: "male" },
        { id: "g1", familyId: "default", name: "שלום כהן", nameEn: "Shalom Cohen", birthYear: 1960, isAlive: true, gender: "male" },
        { id: "g2", familyId: "default", name: "שלום כהן", nameEn: "Shalom Cohen", birthYear: 1960, isAlive: true, gender: "female" },
        { id: "tw1", familyId: "default", name: "תינוקת אלבז א", nameEn: "Infant Girl Elbaz A", isAlive: true, gender: "female" },
        { id: "tw2", familyId: "default", name: "תינוקת אלבז ב", nameEn: "Infant Girl Elbaz B", isAlive: true, gender: "female" },
        { id: "sib1", familyId: "default", name: "אורית אלבז", nameEn: "Orit Elbaz", isAlive: true, gender: "female" },
        { id: "sib2", familyId: "default", name: "אוריה אלבז", nameEn: "Oria Elbaz", isAlive: true, gender: "neutral" },
      ],
      relationships: [
        { familyId: "default", sourceId: "r1", targetId: "h1", type: "spouse" },
        { familyId: "default", sourceId: "r2", targetId: "h2", type: "spouse" },
      ],
    };

    const report = runGenealogyLinter(buildResearchGraphIndex(graph), 2026);
    expect(report.issues.filter(i => i.category === "duplicate")).toEqual([]);
  });
});
