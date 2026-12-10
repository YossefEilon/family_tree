import { describe, expect, it } from "vitest";
import type { Person } from "./domain";
import {
  matchesPersonSearch,
  matchesSearchQuery,
  normalizeSearchText,
  scoreSearchMatch,
  searchPeople,
} from "./search";

function makePerson(overrides: Partial<Person> & { id: string; name: string }): Person {
  return {
    familyId: "default",
    gender: "male",
    isAlive: true,
    ...overrides,
  };
}

describe("normalizeSearchText", () => {
  it("strips parentheses, punctuation, accents, Hebrew niqqud, and geresh", () => {
    expect(normalizeSearchText("Richard (Rick) Eissenstat")).toBe("richard rick eissenstat");
    expect(normalizeSearchText("ריצ׳רד (ריק) אייזנשטט")).toBe("ריצרד ריק אייזנשטט");
    expect(normalizeSearchText("ריצ'רד אייזנשטט")).toBe("ריצרד אייזנשטט");
    expect(normalizeSearchText("Chloé Łódź O'Brien")).toBe("chloe lodz obrien");
    expect(normalizeSearchText("אַבְרָהָם כֹּהֵן")).toBe("אברהם כהן");
  });
});

describe("matchesSearchQuery", () => {
  it("matches nickname + surname when name has parentheses", () => {
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "Rick Eissenstat")).toBe(true);
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "Richard Eissenstat")).toBe(true);
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "Eissenstat Rick")).toBe(true);
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "rick eiss")).toBe(true);
  });

  it("matches Hebrew names regardless of geresh, quotes, parentheses, or word order", () => {
    expect(matchesSearchQuery("ריצ'רד (ריק) אייזנשטט", "ריק אייזנשטט")).toBe(true);
    expect(matchesSearchQuery("ריצ'רד (ריק) אייזנשטט", "ריצ׳רד אייזנשטט")).toBe(true);
    expect(matchesSearchQuery("ריצ'רד (ריק) אייזנשטט", "ריצרד אייזנשטט")).toBe(true);
    expect(matchesSearchQuery("ריצ'רד (ריק) אייזנשטט", "אייזנשטט ריק")).toBe(true);
  });

  it("tolerates minor typos on longer tokens without over-matching short unrelated words", () => {
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "Rick Eisenstat")).toBe(true);
    expect(matchesSearchQuery("Richard (Rick) Eissenstat", "Eissenstadt")).toBe(true);
    expect(matchesSearchQuery("יצחק אילון", "יצחק איילון")).toBe(true);
    expect(matchesSearchQuery("David Cohen", "Dan Cohen")).toBe(false);
    expect(matchesSearchQuery("Sarah Cohen", "Shira Cohen")).toBe(false);
  });
});

describe("matchesPersonSearch & searchPeople", () => {
  const rick = makePerson({
    id: "rick",
    name: "ריצ'רד (ריק) אייזנשטט",
    nameEn: "Richard (Rick) Eissenstat",
    birthCountry: "ארה״ב",
    birthCountryEn: "USA",
  });
  const sarah = makePerson({
    id: "sarah",
    name: "שרה כהן",
    nameEn: "Sarah Cohen",
    previousLastName: "לוי",
    previousLastNameEn: "Levy",
    gender: "female",
  });
  const exactRick = makePerson({
    id: "rick-exact",
    name: "ריק אייזנשטט",
    nameEn: "Rick Eissenstat",
  });

  it("matches person by first name + maiden name", () => {
    expect(matchesPersonSearch(sarah, "Sarah Levy")).toBe(true);
    expect(matchesPersonSearch(sarah, "שרה לוי")).toBe(true);
  });

  it("ranks direct phrase matches ahead of non-contiguous and fuzzy matches", () => {
    const results = searchPeople([rick, sarah, exactRick], "Rick Eissenstat");
    expect(results.map(p => p.id)).toEqual(["rick-exact", "rick"]);

    expect(scoreSearchMatch("Rick Eissenstat", "Rick Eissenstat")).toBeGreaterThan(
      scoreSearchMatch("Richard (Rick) Eissenstat", "Rick Eissenstat")
    );
    expect(scoreSearchMatch("Richard (Rick) Eissenstat", "Richard Eissenstat")).toBeGreaterThan(
      scoreSearchMatch("Richard (Rick) Eissenstat", "Richard Eisenstat")
    );
  });
});
