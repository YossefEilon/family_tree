import { describe, expect, it } from "vitest";
import {
  formatHebrewMonth,
  parseLocale,
  personBirthCountry,
  personBurialPlace,
  personLifeStory,
  personName,
  personPreviousLastName,
  personRole,
  translations,
  withLocaleParam,
} from "./i18n";
import type { Person } from "./domain";

const bilingualPerson: Person = {
  id: "1",
  familyId: "default",
  name: "יצחק אילון",
  nameEn: "Yitzhak Eilon",
  previousLastName: "אמזלג",
  previousLastNameEn: "Amzallag",
  role: "אב",
  roleEn: "Father",
  birthCountry: "מרוקו",
  birthCountryEn: "Morocco",
  burialPlace: "ישראל",
  burialPlaceEn: "Israel",
  lifeStory: "סיפור בעברית",
  lifeStoryEn: "Story in English",
  isAlive: true,
  gender: "male",
};

const hebrewOnlyPerson: Person = {
  id: "2",
  familyId: "default",
  name: "דוד כהן",
  role: "בן",
  birthCountry: "ישראל",
  lifeStory: "רק בעברית",
  isAlive: true,
  gender: "male",
};

describe("i18n helpers", () => {
  it("parses valid locales", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("en-US")).toBe("en");
    expect(parseLocale("he")).toBe("he");
    expect(parseLocale("he-IL")).toBe("he");
    expect(parseLocale("fr")).toBeNull();
    expect(parseLocale(null)).toBeNull();
  });

  it("returns English fields when locale is en and falls back to Hebrew when blank", () => {
    expect(personName(bilingualPerson, "he")).toBe("יצחק אילון");
    expect(personName(bilingualPerson, "en")).toBe("Yitzhak Eilon");
    expect(personPreviousLastName(bilingualPerson, "en")).toBe("Amzallag");
    expect(personRole(bilingualPerson, "en")).toBe("Father");
    expect(personBirthCountry(bilingualPerson, "en")).toBe("Morocco");
    expect(personBurialPlace(bilingualPerson, "en")).toBe("Israel");
    expect(personLifeStory(bilingualPerson, "en")).toEqual({ text: "Story in English", isFallbackHebrew: false });

    expect(personName(hebrewOnlyPerson, "en")).toBe("דוד כהן");
    expect(personRole(hebrewOnlyPerson, "en")).toBe("בן");
    expect(personBirthCountry(hebrewOnlyPerson, "en")).toBe("ישראל");
    expect(personLifeStory(hebrewOnlyPerson, "en")).toEqual({ text: "רק בעברית", isFallbackHebrew: true });
    expect(personLifeStory(hebrewOnlyPerson, "he")).toEqual({ text: "רק בעברית", isFallbackHebrew: false });
  });

  it("formats Hebrew month names in English", () => {
    expect(formatHebrewMonth("תשרי", "he")).toBe("תשרי");
    expect(formatHebrewMonth("תשרי", "en")).toBe("Tishrei");
    expect(formatHebrewMonth("אדר א׳", "en")).toBe("Adar I");
    expect(formatHebrewMonth("ניסן", "en")).toBe("Nisan");
  });

  it("keeps top-level translation namespaces in parity between he and en", () => {
    expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.he).sort());
  });

  it("writes ?lang=en for English and removes it for Hebrew", () => {
    const en = new URLSearchParams("person=x");
    withLocaleParam(en, "en");
    expect(en.get("lang")).toBe("en");
    expect(en.get("person")).toBe("x");

    const he = new URLSearchParams("person=x&lang=en");
    withLocaleParam(he, "he");
    expect(he.has("lang")).toBe(false);
    expect(he.get("person")).toBe("x");
  });
});
