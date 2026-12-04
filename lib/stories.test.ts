import { describe, expect, it } from "vitest";
import { initialStoriesData, storiesDataSchema } from "./stories-data";
import { initialStoriesDataEn } from "./stories-data-en";
import { storyPortraits } from "./stories-portraits";

describe("Family Stories Data", () => {
  it("validates initialStoriesData against storiesDataSchema", () => {
    const parsed = storiesDataSchema.safeParse(initialStoriesData);
    expect(parsed.success).toBe(true);
  });

  it("contains all required chapters for Elbaz and Amzalag", () => {
    expect(initialStoriesData.elbazChapters.length).toBeGreaterThanOrEqual(6);
    expect(initialStoriesData.amzalagChapters.length).toBeGreaterThanOrEqual(5);

    // Verify key titles exist
    expect(initialStoriesData.elbazChapters[0].title).toContain("דמנאת");
    expect(initialStoriesData.elbazChapters[4].title).toContain("אליהו אלבז הי״ד");
    expect(initialStoriesData.amzalagChapters[0].title).toContain("יוסף ורחל אמזלג");
    expect(initialStoriesData.amzalagChapters[4].title).toContain("מבצע יכין");
  });

  it("contains heritage stations and name continuity chains", () => {
    expect(initialStoriesData.geoStations.length).toBe(6);
    expect(initialStoriesData.geoStations.map((s) => s.id)).toEqual([
      "demnate",
      "ghardaia",
      "aflou",
      "casablanca",
      "jerusalem",
      "kiryat_ata",
    ]);

    expect(Object.keys(initialStoriesData.nameChains)).toContain("moshe");
    expect(Object.keys(initialStoriesData.nameChains)).toContain("yosef");
    expect(Object.keys(initialStoriesData.nameChains)).toContain("yaakov");
    expect(Object.keys(initialStoriesData.nameChains)).toContain("miriam");
    expect(Object.keys(initialStoriesData.nameChains)).toContain("yitzhak_matriarchs");
  });

  it("includes founding portraits matching storyPortraits dictionary", () => {
    expect(storyPortraits.bentzion).toBeDefined();
    expect(storyPortraits.nedjma).toBeDefined();
    expect(storyPortraits.yaakov).toBeDefined();
    expect(storyPortraits.moshe_m).toBeDefined();
    expect(storyPortraits.perla).toBeDefined();
    expect(initialStoriesData.peopleRoster.length).toBeGreaterThanOrEqual(18);
  });

  it("validates initialStoriesDataEn and keeps full structural parity with Hebrew stories", () => {
    const parsed = storiesDataSchema.safeParse(initialStoriesDataEn);
    expect(parsed.success).toBe(true);
    expect(initialStoriesDataEn.elbazChapters.length).toBe(initialStoriesData.elbazChapters.length);
    expect(initialStoriesDataEn.amzalagChapters.length).toBe(initialStoriesData.amzalagChapters.length);
    expect(initialStoriesDataEn.geoStations.map((s) => s.id)).toEqual(initialStoriesData.geoStations.map((s) => s.id));
    expect(Object.keys(initialStoriesDataEn.nameChains)).toEqual(Object.keys(initialStoriesData.nameChains));
    expect(initialStoriesDataEn.peopleRoster.map((p) => p.key)).toEqual(initialStoriesData.peopleRoster.map((p) => p.key));
  });
});
