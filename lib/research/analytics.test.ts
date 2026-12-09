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

  it("strips honorific prefixes and preserves compound Hebrew given names", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "הרב יצחק אילון", nameEn: "Rabbi Yitzchak Eilon", isAlive: false, gender: "male" },
        { id: "2", familyId: "default", name: "רבי יצחק כהן", nameEn: "Dr. Yitzchak Cohen", isAlive: false, gender: "male" },
        { id: "3", familyId: "default", name: "ר' יצחק לוי", isAlive: false, gender: "male" },
        { id: "4", familyId: "default", name: 'ד"ר משה לוי', isAlive: true, gender: "male" },
        { id: "5", familyId: "default", name: "פרופ' משה כהן", isAlive: true, gender: "male" },
        { id: "6", familyId: "default", name: "בן ציון אילון", isAlive: true, gender: "male" },
        { id: "7", familyId: "default", name: "בת שבע אילון", isAlive: true, gender: "female" },
        { id: "8", familyId: "default", name: "בר כוכבא לוי", isAlive: true, gender: "male" },
      ],
      relationships: [],
    };

    const result = analyzeDemographics(buildResearchGraphIndex(graph));
    const names = new Map(result.topGivenNames.map(g => [g.name, g.count]));

    expect(names.get("יצחק")).toBe(3);
    expect(names.get("משה")).toBe(2);
    expect(names.get("בן ציון")).toBe(1);
    expect(names.get("בת שבע")).toBe(1);
    expect(names.get("בר כוכבא")).toBe(1);
    expect(names.has("הרב")).toBe(false);
    expect(names.has("רבי")).toBe(false);
    expect(names.has("בן")).toBe(false);
  });

  it("never clusters unrelated surnames together", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "דוד חדד", nameEn: "David Haddad", isAlive: true, gender: "male" },
        { id: "2", familyId: "default", name: "יוסף חדד", nameEn: "Yosef Haddad", isAlive: true, gender: "male" },
        { id: "3", familyId: "default", name: "משה שוקר", nameEn: "Moshe Shoker", isAlive: true, gender: "male" },
        { id: "4", familyId: "default", name: "שירה שירה", nameEn: "Shira Shira", isAlive: true, gender: "female" },
        { id: "5", familyId: "default", name: "אברהם שלם", nameEn: "Avraham Salem", isAlive: true, gender: "male" },
        { id: "6", familyId: "default", name: "יצחק שלם", nameEn: "Yitzchak Salem", isAlive: true, gender: "male" },
        { id: "7", familyId: "default", name: "דני חיים", nameEn: "Dani Haim", isAlive: true, gender: "male" },
        { id: "8", familyId: "default", name: "רות שלוש", nameEn: "Ruth Chelouche", isAlive: true, gender: "female" },
        { id: "9", familyId: "default", name: "לאה שלוש", nameEn: "Leah Chelouche", isAlive: true, gender: "female" },
        { id: "10", familyId: "default", name: "שרה בלום", nameEn: "Sara Blum", isAlive: true, gender: "female" },
        { id: "11", familyId: "default", name: "רבקה שלום", nameEn: "Rivka Shalom", isAlive: true, gender: "female" },
      ],
      relationships: [],
    };

    const result = analyzeDemographics(buildResearchGraphIndex(graph));

    const haddadGroup = result.surnameGroups.find(g =>
      g.variants.some(v => v.name.toLowerCase() === "haddad")
    );
    expect(haddadGroup?.variants.some(v => /shoker|shira/i.test(v.name))).toBe(false);

    const salemGroup = result.surnameGroups.find(g =>
      g.variants.some(v => v.name.toLowerCase() === "salem")
    );
    expect(salemGroup?.variants.some(v => /haim/i.test(v.name))).toBe(false);

    const cheloucheHeGroup = result.surnameGroups.find(g =>
      g.variants.some(v => v.name === "שלוש")
    );
    expect(cheloucheHeGroup?.variants.some(v => v.name === "בלום" || v.name === "שלום")).toBe(false);
  });

  it("scopes surname variant groups to Hebrew or English based on selected locale", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "אברהם אילון", nameEn: "Avraham Eilon", isAlive: true, gender: "male", birthCountry: "ישראל", birthCountryEn: "Israel" },
        { id: "2", familyId: "default", name: "יצחק אלון", nameEn: "Yitzchak Elon", isAlive: true, gender: "male", birthCountry: "ישראל", birthCountryEn: "Israel" },
      ],
      relationships: [],
    };
    const idx = buildResearchGraphIndex(graph);

    const heRes = analyzeDemographics(idx, "he");
    expect(heRes.surnameGroups.length).toBeGreaterThan(0);
    expect(heRes.surnameGroups.every(g => /[\u0590-\u05ff]/.test(g.canonicalLabel))).toBe(true);
    expect(heRes.surnameGroups.some(g => /[a-zA-Z]/.test(g.canonicalLabel))).toBe(false);

    const enRes = analyzeDemographics(idx, "en");
    expect(enRes.surnameGroups.length).toBeGreaterThan(0);
    expect(enRes.surnameGroups.every(g => /[a-zA-Z]/.test(g.canonicalLabel) && !/[\u0590-\u05ff]/.test(g.canonicalLabel))).toBe(true);
  });

  it("excludes unknown placeholder names like '(לא ידוע)' and '(לא ידועה)' from surnames and given names", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "בעל ויויאן גורדון (לא ידוע)", nameEn: "Husband of Vivian Gordon (Unknown)", isAlive: false, gender: "male" },
        { id: "2", familyId: "default", name: "בן ויויאן גורדון (לא ידוע)", nameEn: "Son of Vivian Gordon (Unknown)", isAlive: false, gender: "male" },
        { id: "3", familyId: "default", name: "אם דונה סטיוארט (לא ידועה)", nameEn: "Mother of Donna Stewart (Unknown)", isAlive: false, gender: "female" },
      ],
      relationships: [],
    };
    const idx = buildResearchGraphIndex(graph);
    const heRes = analyzeDemographics(idx, "he");
    const enRes = analyzeDemographics(idx, "en");

    expect(heRes.surnameGroups.some(g => g.canonicalLabel.includes("ידוע"))).toBe(false);
    expect(heRes.topGivenNames.length).toBe(0);
    expect(enRes.surnameGroups.some(g => /unknown/i.test(g.canonicalLabel))).toBe(false);
  });
});
