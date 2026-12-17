import { describe, expect, it } from "vitest";
import { ageLabel, findPersonInGraph, formatBirthDateInput, isEffectivelyDeceased, monthlyEvents, parseBirthDateInput, personSchema, type Person } from "./domain";

const person = (fields: Partial<Person> = {}): Person => ({
  id: "person", familyId: "default", name: "אדם", birthYear: 2021,
  isAlive: true, gender: "neutral", ...fields,
});

describe("ageLabel", () => {
  it("uses the full Gregorian date when the Hebrew date is missing", () => {
    expect(ageLabel(person({ birthDate: "2021-03-08" }), new Date("2026-08-14T12:00:00+03:00"))).toBe("5 שנים");
    expect(ageLabel(person({ birthDate: "2021-03-08" }), new Date("2026-03-07T12:00:00+02:00"))).toBe("4 שנים");
  });

  it("does not miscalculate the provided Hebrew date when a full date is available", () => {
    expect(ageLabel(person({ birthDate: "2021-03-08", hebrewBirthDate: "כ״ד באדר ב׳ תשפ״א" }), new Date("2026-08-14T12:00:00+03:00"))).toBe("5 שנים");
  });

  it("formats ages in English when locale is en", () => {
    expect(ageLabel(person({ birthDate: "2021-03-08" }), new Date("2026-08-14T12:00:00+03:00"), "en")).toBe("5 years");
    expect(ageLabel(person({ birthDate: "2025-03-08" }), new Date("2026-08-14T12:00:00+03:00"), "en")).toBe("1 year");
  });
});

describe("monthlyEvents", () => {
  // 8 March 2021 is 24 Adar 5781 (5781 is not a leap year — a single Adar).
  const adarDate = new Date("2021-03-08T12:00:00+02:00");
  const graph = {
    people: [
      person({ id: "alive", name: "חי", hebrewBirthDate: "כ״ד באדר תשפ״א" }),
      person({ id: "dead", name: "נפטר", isAlive: false, deathYear: 2020, hebrewBirthDate: "כ״ד באדר תשפ״א", hebrewDeathDate: "י׳ באדר תשפ״א" }),
    ],
    relationships: [],
  };

  it("shows a birthday only for a living person", () => {
    const events = monthlyEvents(graph, adarDate);
    expect(events.some(event => event.id === "birthday-alive")).toBe(true);
    expect(events.some(event => event.id === "birthday-dead")).toBe(false);
  });

  it("still shows the memorial day of a deceased person", () => {
    const events = monthlyEvents(graph, adarDate);
    expect(events.some(event => event.id === "memorial-dead" && event.type === "memorial")).toBe(true);
  });

  it("sorts events within a month by Hebrew day numerically rather than alphabetically", () => {
    const unorderedGraph = {
      people: [
        person({ id: "p24", name: "כ״ד", hebrewBirthDate: "כ״ד באדר תש״ן" }),
        person({ id: "p15", name: "ט״ו", hebrewBirthDate: "ט״ו באדר תש״ם" }),
        person({ id: "p10", name: "י׳", hebrewBirthDate: "י׳ באדר תש״ס" }),
        person({ id: "p02", name: "ב׳", isAlive: false, deathYear: 2010, hebrewDeathDate: "ב׳ באדר תש״ע" }),
      ],
      relationships: [],
    };
    const events = monthlyEvents(unorderedGraph, adarDate);
    expect(events.map(e => e.personIds[0])).toEqual(["p02", "p10", "p15", "p24"]);
  });
});

describe("findPersonInGraph", () => {
  const testGraph = {
    people: [
      person({ id: "1", name: "יצחק אילון" }),
      person({ id: "1a6bd34c-547f-468f-9562-79ebaf8f6a5c", name: "בן ציון אלבז" }),
      person({ id: "60c70add-70a8-4f2f-a193-b255a0a042d4", name: "ניג'מה אלבז" }),
      person({ id: "1783974161539", name: "יעקב אלבז" }),
      person({ id: "1783884446224", name: "מרים אלבז" }),
      person({ id: "1783966365046", name: "משה (מוריס) אמזלג" }),
      person({ id: "elazar-elbaz-1936", name: "הרב אלעזר אלבז" }),
    ],
    relationships: [],
  };

  it("finds by exact ID", () => {
    expect(findPersonInGraph(testGraph, "1")?.name).toBe("יצחק אילון");
    expect(findPersonInGraph(testGraph, "1783974161539")?.name).toBe("יעקב אלבז");
  });

  it("finds by story key alias", () => {
    expect(findPersonInGraph(testGraph, "bentzion")?.id).toBe("1a6bd34c-547f-468f-9562-79ebaf8f6a5c");
    expect(findPersonInGraph(testGraph, "nedjma")?.id).toBe("60c70add-70a8-4f2f-a193-b255a0a042d4");
    expect(findPersonInGraph(testGraph, "yaakov")?.id).toBe("1783974161539");
    expect(findPersonInGraph(testGraph, "miriam")?.id).toBe("1783884446224");
    expect(findPersonInGraph(testGraph, "moshe_m")?.id).toBe("1783966365046");
    expect(findPersonInGraph(testGraph, "elazar")?.id).toBe("elazar-elbaz-1936");
  });

  it("finds by Hebrew name with titles and punctuation", () => {
    expect(findPersonInGraph(testGraph, "הרב בן ציון אלבז זצ״ל")?.name).toBe("בן ציון אלבז");
    expect(findPersonInGraph(testGraph, "משה מוריס אמזלג")?.name).toBe("משה (מוריס) אמזלג");
    expect(findPersonInGraph(testGraph, "מרים אלבז")?.name).toBe("מרים אלבז");
  });

  it("returns undefined for unknown person or empty query", () => {
    expect(findPersonInGraph(testGraph, "999999")).toBeUndefined();
    expect(findPersonInGraph(testGraph, "")).toBeUndefined();
    expect(findPersonInGraph(testGraph, null)).toBeUndefined();
  });
});

describe("personSchema.profileImageUrl", () => {
  it("accepts static root-relative portrait paths, https URLs, and data URIs", () => {
    expect(personSchema.safeParse(person({ profileImageUrl: "/images/portraits/2.webp" })).success).toBe(true);
    expect(personSchema.safeParse(person({ profileImageUrl: "https://example.com/photo.webp" })).success).toBe(true);
    expect(personSchema.safeParse(person({ profileImageUrl: "data:image/webp;base64,UklGRh4AAABXRUJQ" })).success).toBe(true);
  });

  it("rejects protocol-relative URLs and directory traversal paths", () => {
    expect(personSchema.safeParse(person({ profileImageUrl: "//evil.example/a.webp" })).success).toBe(false);
    expect(personSchema.safeParse(person({ profileImageUrl: "/images/../secret.webp" })).success).toBe(false);
    expect(personSchema.safeParse(person({ profileImageUrl: "javascript:alert(1)" })).success).toBe(false);
  });
});

describe("isEffectivelyDeceased", () => {
  it("treats ancestors born over 120 years ago without deathYear as deceased and suppresses impossible age", () => {
    const ancestor = person({ name: "רבי משה אלבז", birthYear: 1804, isAlive: true, deathYear: undefined });
    const refDate = new Date("2026-12-14T12:00:00Z");
    expect(isEffectivelyDeceased(ancestor, refDate)).toBe(true);
    expect(ageLabel(ancestor, refDate, "he")).toBeUndefined();
  });

  it("keeps living people under 120 years old as alive", () => {
    const living = person({ birthYear: 1990, isAlive: true, deathYear: undefined });
    const refDate = new Date("2026-12-14T12:00:00Z");
    expect(isEffectivelyDeceased(living, refDate)).toBe(false);
    expect(ageLabel(living, refDate, "he")).toBe("36 שנים");
  });
});

describe("formatBirthDateInput", () => {
  it("automatically inserts slashes as digits are typed in dd/mm/yyyy format", () => {
    expect(formatBirthDateInput("1", "")).toBe("1");
    expect(formatBirthDateInput("15", "1")).toBe("15/");
    expect(formatBirthDateInput("15/0", "15/")).toBe("15/0");
    expect(formatBirthDateInput("15/03", "15/0")).toBe("15/03/");
    expect(formatBirthDateInput("15/03/1990", "15/03/199")).toBe("15/03/1990");
  });

  it("allows deleting past auto-inserted slashes without trapping the cursor", () => {
    expect(formatBirthDateInput("15/03", "15/03/")).toBe("15/03");
    expect(formatBirthDateInput("15", "15/")).toBe("15");
    expect(formatBirthDateInput("1", "15")).toBe("1");
    expect(formatBirthDateInput("", "1")).toBe("");
  });

  it("pads single-digit day/month when slash is typed manually and converts ISO pastes", () => {
    expect(formatBirthDateInput("5/", "5")).toBe("05/");
    expect(formatBirthDateInput("05/3/", "05/3")).toBe("05/03/");
    expect(formatBirthDateInput("15031990", "")).toBe("15/03/1990");
    expect(formatBirthDateInput("1990-03-15", "")).toBe("15/03/1990");
  });
});

describe("parseBirthDateInput", () => {
  it("parses valid dd/mm/yyyy dates to ISO and rejects invalid calendar dates", () => {
    expect(parseBirthDateInput("15/03/1990")).toEqual({ iso: "1990-03-15", year: 1990 });
    expect(parseBirthDateInput("31/02/1990")).toBeUndefined();
    expect(parseBirthDateInput("15/03/199")).toBeUndefined();
  });
});

