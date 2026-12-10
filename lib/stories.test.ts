import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { initialStoriesData, storiesDataSchema } from "./stories-data";
import { initialStoriesDataEn } from "./stories-data-en";
import { podlowskiStoryHe, podlowskiStorySchema } from "./podlowski-story-data";
import { podlowskiStoryEn } from "./podlowski-story-data-en";
import { eissenstatStoryHe, eissenstatStorySchema } from "./eissenstat-story-data";
import { eissenstatStoryEn } from "./eissenstat-story-data-en";
import { storyPortraits } from "./stories-portraits";
import { STORIES_CATALOG, getStoryCatalogEntry, parseStoryId } from "./stories-catalog";
import { buildAtlasForStory, STORY_STATION_PLACEMENTS } from "./stories-atlas-config";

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

describe("Podlowski Family Story Data", () => {
  it("validates Hebrew and English Podlowski story data against podlowskiStorySchema", () => {
    expect(podlowskiStorySchema.safeParse(podlowskiStoryHe).success).toBe(true);
    expect(podlowskiStorySchema.safeParse(podlowskiStoryEn).success).toBe(true);
  });

  it("contains all 6 chapters, 9 named victims, 4 survival routes, 21 figures, and 32 sources", () => {
    expect(podlowskiStoryHe.chapters).toHaveLength(6);
    expect(podlowskiStoryHe.victims).toHaveLength(9);
    expect(podlowskiStoryHe.survivalRoutes).toHaveLength(4);
    expect(podlowskiStoryHe.figures).toHaveLength(21);
    expect(podlowskiStoryHe.sources).toHaveLength(32);
    expect(podlowskiStoryHe.chapters[4].emphasis?.numeral).toBe("#1981");
  });

  it("maintains structural parity between Hebrew and English Podlowski story data", () => {
    expect(podlowskiStoryEn.chapters.map((c) => c.id)).toEqual(podlowskiStoryHe.chapters.map((c) => c.id));
    expect(podlowskiStoryEn.victims.map((v) => v.id)).toEqual(podlowskiStoryHe.victims.map((v) => v.id));
    expect(podlowskiStoryEn.survivalRoutes.map((r) => r.id)).toEqual(podlowskiStoryHe.survivalRoutes.map((r) => r.id));
    expect(podlowskiStoryEn.geoStations.map((s) => s.id)).toEqual(podlowskiStoryHe.geoStations.map((s) => s.id));
    expect(podlowskiStoryEn.figures.map((f) => f.key)).toEqual(podlowskiStoryHe.figures.map((f) => f.key));
    expect(podlowskiStoryEn.sources.map((s) => s.id)).toEqual(podlowskiStoryHe.sources.map((s) => s.id));
  });
});

describe("Eissenstat Family Story Data", () => {
  it("validates Hebrew and English Eissenstat story data against eissenstatStorySchema", () => {
    expect(eissenstatStorySchema.safeParse(eissenstatStoryHe).success).toBe(true);
    expect(eissenstatStorySchema.safeParse(eissenstatStoryEn).success).toBe(true);
  });

  it("contains all 5 chapters, 3 shtetls, 7 addresses, 7 yahrzeits, 11 sub-branches, 70 figures, 6 discrepancies, and 81 sources", () => {
    expect(eissenstatStoryHe.chapters).toHaveLength(5);
    expect(eissenstatStoryHe.shtetls).toHaveLength(3);
    expect(eissenstatStoryHe.addresses).toHaveLength(7);
    expect(eissenstatStoryHe.yahrzeits).toHaveLength(7);
    expect(eissenstatStoryHe.geoStations).toHaveLength(7);
    expect(eissenstatStoryHe.subBranches).toHaveLength(11);
    expect(eissenstatStoryHe.figures).toHaveLength(70);
    expect(eissenstatStoryHe.discrepancies).toHaveLength(6);
    expect(eissenstatStoryHe.sources).toHaveLength(81);
    expect(eissenstatStoryHe.chapters[2].emphasis?.numeral).toBe("70");
  });

  it("maintains structural parity between Hebrew and English Eissenstat story data", () => {
    expect(eissenstatStoryEn.chapters.map((c) => c.id)).toEqual(eissenstatStoryHe.chapters.map((c) => c.id));
    expect(eissenstatStoryEn.shtetls.map((s) => s.id)).toEqual(eissenstatStoryHe.shtetls.map((s) => s.id));
    expect(eissenstatStoryEn.addresses.map((a) => a.id)).toEqual(eissenstatStoryHe.addresses.map((a) => a.id));
    expect(eissenstatStoryEn.yahrzeits.map((y) => y.id)).toEqual(eissenstatStoryHe.yahrzeits.map((y) => y.id));
    expect(eissenstatStoryEn.geoStations.map((s) => s.id)).toEqual(eissenstatStoryHe.geoStations.map((s) => s.id));
    expect(eissenstatStoryEn.subBranches.map((b) => b.id)).toEqual(eissenstatStoryHe.subBranches.map((b) => b.id));
    expect(eissenstatStoryEn.figures.map((f) => f.key)).toEqual(eissenstatStoryHe.figures.map((f) => f.key));
    expect(eissenstatStoryEn.sources.map((s) => s.id)).toEqual(eissenstatStoryHe.sources.map((s) => s.id));
  });
});

describe("Stories Catalog", () => {
  it("registers all three chronicles with Hebrew and English metadata", () => {
    expect(STORIES_CATALOG.map((s) => s.id)).toEqual(["elbaz_amzalag", "podlowski", "eissenstat"]);
    for (const entry of STORIES_CATALOG) {
      expect(entry.title.he.length).toBeGreaterThan(0);
      expect(entry.title.en.length).toBeGreaterThan(0);
      expect(entry.metaChips.he.length).toBe(entry.metaChips.en.length);
    }
  });

  it("parses story ids safely with fallback", () => {
    expect(parseStoryId("podlowski")).toBe("podlowski");
    expect(parseStoryId("eissenstat")).toBe("eissenstat");
    expect(parseStoryId("elbaz_amzalag")).toBe("elbaz_amzalag");
    expect(parseStoryId("unknown")).toBe("elbaz_amzalag");
    expect(parseStoryId(null)).toBe("elbaz_amzalag");
    expect(getStoryCatalogEntry("podlowski").editable).toBe(false);
    expect(getStoryCatalogEntry("eissenstat").editable).toBe(false);
    expect(getStoryCatalogEntry("elbaz_amzalag").editable).toBe(true);
  });

  it("links every story catalog coverSrc to an existing static WebP asset", () => {
    for (const entry of STORIES_CATALOG) {
      expect(entry.coverSrc).toMatch(/^\/assets\/stories\/.+\.webp$/);
      const diskPath = path.join(process.cwd(), "public", entry.coverSrc.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });
});

describe("Stories Interactive Atlas Config", () => {
  it("maps every geoStation in all three chronicles to calibrated coordinates and valid stamps", () => {
    const datasets = [
      { storyId: "elbaz_amzalag" as const, stations: initialStoriesData.geoStations },
      { storyId: "podlowski" as const, stations: podlowskiStoryHe.geoStations },
      { storyId: "eissenstat" as const, stations: eissenstatStoryHe.geoStations },
    ];

    for (const { storyId, stations } of datasets) {
      const { stops, routes } = buildAtlasForStory(storyId, stations);
      expect(stops).toHaveLength(stations.length);
      expect(routes.length).toBeGreaterThan(0);

      for (const st of stations) {
        expect(STORY_STATION_PLACEMENTS[storyId][st.id]).toBeDefined();
      }
      for (const stop of stops) {
        expect(stop.x).toBeGreaterThan(0);
        expect(stop.x).toBeLessThan(100);
        expect(stop.y).toBeGreaterThan(0);
        expect(stop.y).toBeLessThan(100);
        const stampDiskPath = path.join(process.cwd(), "public", stop.stampSrc.replace(/^\//, ""));
        expect(fs.existsSync(stampDiskPath)).toBe(true);
      }
    }
  });
});
