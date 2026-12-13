import { describe, expect, it } from "vitest";
import { parseGoogleSheetChangeRequests, parseGoogleSheetGraph, serializeChangeRequestForSheet } from "./google-sheet";

describe("parseGoogleSheetGraph", () => {
  it("accepts numeric years, free-text roles and free-text ids", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        { id: "elazar-elbaz-1936", name: "הרב אלעזר אלבז", death: 2021, role: "child" },
        { id: 1783974161539, name: "בדיקה", death: "2021.0", role: "spouse" },
      ],
      links: [],
    });
    expect(graph.people).toHaveLength(2);
    expect(graph.people[0].deathYear).toBe(2021);
    expect(graph.people[0].isAlive).toBe(false);
    expect(graph.people[0].role).toBe("child");
    expect(graph.people[1].id).toBe("1783974161539");
    expect(graph.people[1].deathYear).toBe(2021);
  });

  it("skips invalid rows instead of failing the whole tree", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        { id: "good", name: "תקין" },
        { id: "bad-date", name: "תאריך שבור", birth: "30/02/2021" },
        { id: "bad-pic", name: "תמונה שבורה", profilePic: "not a url" },
        { id: "bad-hebrew", name: "עברי שבור", hebrewBirthDate: "לא תאריך" },
        { id: "good", name: "כפילות מזהה" },
      ],
      links: [
        { source: "good", target: "missing", type: "parent" },
        { source: "good", target: "good", type: "spouse" },
      ],
    });
    expect(graph.people.map(person => person.id)).toEqual(["good"]);
    expect(graph.relationships).toHaveLength(1);
    expect(graph.relationships[0].type).toBe("spouse");
  });

  it("throws when no valid people remain", () => {
    expect(() => parseGoogleSheetGraph({ nodes: [], links: [] })).toThrow();
    expect(() => parseGoogleSheetGraph({ nodes: [{ id: "x", name: "  " }], links: [] })).toThrow();
  });

  it("accepts a Hebrew year on its own when the full date is unknown", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        { id: "y1", name: "א", hebrewBirthDate: `ה'תרצ"ו` },
        { id: "y2", name: "ב", hebrewBirthDate: `תרצ"ו` },
        { id: "y3", name: "ג", hebrewBirthDate: "5696" },
        { id: "y4", name: "ד", hebrewBirthDate: `כ״ז בתשרי ה׳תשפ״ב` },
        { id: "y5", name: "ה", hebrewBirthDate: "לא תאריך" },
      ],
      links: [],
    });
    expect(graph.people.map(person => person.id)).toEqual(["y1", "y2", "y3", "y4"]);
  });

  it("parses optional English person fields including lifeStoryEn", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        {
          id: "bilingual-1",
          name: "יצחק אילון",
          nameEn: "Yitzhak Eilon",
          previousLastName: "אמזלג",
          previousLastNameEn: "Amzallag",
          role: "אב",
          roleEn: "Father",
          birthCountry: "מרוקו",
          birthCountryEn: "Morocco",
          burialPlace: "",
          burialPlaceEn: "",
          lifeStory: "סיפור חיים בעברית",
          lifeStoryEn: "Life story in English",
        },
      ],
      links: [],
    });
    expect(graph.people).toHaveLength(1);
    expect(graph.people[0].nameEn).toBe("Yitzhak Eilon");
    expect(graph.people[0].previousLastNameEn).toBe("Amzallag");
    expect(graph.people[0].roleEn).toBe("Father");
    expect(graph.people[0].birthCountryEn).toBe("Morocco");
    expect(graph.people[0].burialPlaceEn).toBeUndefined();
    expect(graph.people[0].lifeStoryEn).toBe("Life story in English");
  });

  it("parses string and boolean isAlive values from plain-text sheet cells", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        { id: "p-str-false", name: "נפטר מחרוזת", isAlive: "false" },
        { id: "p-str-FALSE", name: "נפטר גדולות", isAlive: " FALSE " },
        { id: "p-str-true", name: "חי מחרוזת", isAlive: "true" },
        { id: "p-bool-false", name: "נפטר בוליאני", isAlive: false },
        { id: "p-bool-true", name: "חי בוליאני", isAlive: true },
        { id: "p-empty-alive", name: "ריק ללא פטירה", isAlive: "" },
        { id: "p-empty-dead", name: "ריק עם פטירה", isAlive: "", death: "1942" },
      ],
      links: [],
    });
    const byId = new Map(graph.people.map(person => [person.id, person]));
    expect(byId.get("p-str-false")?.isAlive).toBe(false);
    expect(byId.get("p-str-FALSE")?.isAlive).toBe(false);
    expect(byId.get("p-str-true")?.isAlive).toBe(true);
    expect(byId.get("p-bool-false")?.isAlive).toBe(false);
    expect(byId.get("p-bool-true")?.isAlive).toBe(true);
    expect(byId.get("p-empty-alive")?.isAlive).toBe(true);
    expect(byId.get("p-empty-dead")?.isAlive).toBe(false);
  });

  it("infers missing co-parent for monogamous couples without cross-assigning children of multiple spouses", () => {
    const graph = parseGoogleSheetGraph({
      nodes: [
        { id: "husband", name: "בעל", gender: "male" },
        { id: "wife1", name: "אישה א", gender: "female" },
        { id: "wife2", name: "אישה ב", gender: "female" },
        { id: "child1", name: "ילד מאישה א" },
        { id: "child2", name: "ילד מאישה ב" },
        { id: "child-only-dad", name: "ילד עם אב בלבד" },
        { id: "mono-dad", name: "אב יחידני זוגי", gender: "male" },
        { id: "mono-mom", name: "אם יחידנית זוגית", gender: "female" },
        { id: "mono-child", name: "ילד לזוג יחיד" },
      ],
      links: [
        { source: "husband", target: "wife1", type: "spouse" },
        { source: "husband", target: "wife2", type: "spouse" },
        { source: "husband", target: "child1", type: "parent" },
        { source: "wife1", target: "child1", type: "parent" },
        { source: "husband", target: "child2", type: "parent" },
        { source: "wife2", target: "child2", type: "parent" },
        { source: "husband", target: "child-only-dad", type: "parent" },
        { source: "mono-dad", target: "mono-mom", type: "spouse" },
        { source: "mono-dad", target: "mono-child", type: "parent" },
      ],
    });

    const parentsOf = (childId: string) =>
      graph.relationships.filter(r => r.type === "parent" && r.targetId === childId).map(r => r.sourceId).sort();

    expect(parentsOf("child1")).toEqual(["husband", "wife1"]);
    expect(parentsOf("child2")).toEqual(["husband", "wife2"]);
    expect(parentsOf("child-only-dad")).toEqual(["husband"]);
    expect(parentsOf("mono-child")).toEqual(["mono-dad", "mono-mom"]);
  });
});

describe("parseGoogleSheetChangeRequests", () => {
  it("parses valid sheet rows with JSON strings and skips malformed rows", () => {
    const parsed = parseGoogleSheetChangeRequests([
      {
        id: "cr-1",
        status: "pending",
        action: "update_person",
        targetId: "p1",
        submittedBy: "יוסי",
        note: "תיקון ארץ לידה",
        payloadJson: JSON.stringify({ patch: { birthCountry: "ישראל" } }),
        beforeJson: "",
        createdAt: "2026-01-01T10:00:00.000Z",
        reviewedAt: "",
        reviewedBy: "",
      },
      {
        id: "",
        status: "pending",
        action: "update_person",
        submittedBy: "חסר מזהה",
      },
      {
        id: "cr-bad",
        status: "invalid_status",
        action: "update_person",
        submittedBy: "שגוי",
        createdAt: "2026-01-01T10:00:00.000Z",
      },
    ]);

    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe("cr-1");
    expect(parsed[0].payload.patch?.birthCountry).toBe("ישראל");

    const serialized = serializeChangeRequestForSheet(parsed[0]);
    expect(serialized.id).toBe("cr-1");
    expect(JSON.parse(serialized.payloadJson)).toEqual({ patch: { birthCountry: "ישראל" } });
  });
});
