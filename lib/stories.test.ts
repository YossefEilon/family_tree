import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { initialStoriesData, storiesDataSchema } from "./stories-data";
import { initialStoriesDataEn } from "./stories-data-en";
import { elbazStoryHe, elbazStorySchema } from "./elbaz-story-data";
import { elbazStoryEn } from "./elbaz-story-data-en";
import { amzalagStoryHe, amzalagStorySchema } from "./amzalag-story-data";
import { amzalagStoryEn } from "./amzalag-story-data-en";
import { podlowskiStoryHe, podlowskiStorySchema } from "./podlowski-story-data";
import { podlowskiStoryEn } from "./podlowski-story-data-en";
import { eissenstatStoryHe, eissenstatStorySchema } from "./eissenstat-story-data";
import { eissenstatStoryEn } from "./eissenstat-story-data-en";
import { storyPortraits } from "./stories-portraits";
import { STORIES_CATALOG, getStoryCatalogEntry, parseStoryId } from "./stories-catalog";
import { buildAtlasForStory, STORY_STATION_PLACEMENTS } from "./stories-atlas-config";

describe("Legacy Stories Schema Compatibility", () => {
  it("validates initialStoriesData and initialStoriesDataEn against storiesDataSchema", () => {
    expect(storiesDataSchema.safeParse(initialStoriesData).success).toBe(true);
    expect(storiesDataSchema.safeParse(initialStoriesDataEn).success).toBe(true);
  });

  it("includes founding portraits matching storyPortraits dictionary", () => {
    expect(storyPortraits.bentzion).toBeDefined();
    expect(storyPortraits.nedjma).toBeDefined();
    expect(storyPortraits.yaakov).toBeDefined();
    expect(storyPortraits.moshe_m).toBeDefined();
    expect(storyPortraits.perla).toBeDefined();
  });
});

describe("Elbaz & Zenou Family Story Data", () => {
  it("validates Hebrew and English Elbaz story data against elbazStorySchema", () => {
    expect(elbazStorySchema.safeParse(elbazStoryHe).success).toBe(true);
    expect(elbazStorySchema.safeParse(elbazStoryEn).success).toBe(true);
  });

  it("contains all 6 chapters, 3 origins, 7 yahrzeits, 4 cemeteries, 5 stations, 14 figures, and 12 sources", () => {
    expect(elbazStoryHe.chapters).toHaveLength(6);
    expect(elbazStoryHe.origins).toHaveLength(3);
    expect(elbazStoryHe.yahrzeits).toHaveLength(7);
    expect(elbazStoryHe.cemeteries).toHaveLength(4);
    expect(elbazStoryHe.geoStations).toHaveLength(5);
    expect(elbazStoryHe.figures).toHaveLength(14);
    expect(elbazStoryHe.sources).toHaveLength(12);
    expect(elbazStoryHe.chapters[0].title).toContain("דמנאת");
    expect(elbazStoryHe.chapters[4].title).toContain("אליהו אלבז הי״ד");
    expect(elbazStoryHe.chapters[4].emphasis?.numeral).toBe("1956");
  });

  it("maintains structural parity between Hebrew and English Elbaz story data", () => {
    expect(elbazStoryEn.chapters.map((c) => c.id)).toEqual(elbazStoryHe.chapters.map((c) => c.id));
    expect(elbazStoryEn.origins.map((o) => o.id)).toEqual(elbazStoryHe.origins.map((o) => o.id));
    expect(elbazStoryEn.yahrzeits.map((y) => y.id)).toEqual(elbazStoryHe.yahrzeits.map((y) => y.id));
    expect(elbazStoryEn.cemeteries.map((c) => c.id)).toEqual(elbazStoryHe.cemeteries.map((c) => c.id));
    expect(elbazStoryEn.geoStations.map((s) => s.id)).toEqual(elbazStoryHe.geoStations.map((s) => s.id));
    expect(Object.keys(elbazStoryEn.nameChains)).toEqual(Object.keys(elbazStoryHe.nameChains));
    expect(elbazStoryEn.figures.map((f) => f.key)).toEqual(elbazStoryHe.figures.map((f) => f.key));
    expect(elbazStoryEn.sources.map((s) => s.id)).toEqual(elbazStoryHe.sources.map((s) => s.id));
  });
});

describe("Amzallag & Chriqui Family Story Data", () => {
  it("validates Hebrew and English Amzallag story data against amzalagStorySchema", () => {
    expect(amzalagStorySchema.safeParse(amzalagStoryHe).success).toBe(true);
    expect(amzalagStorySchema.safeParse(amzalagStoryEn).success).toBe(true);
  });

  it("contains all 5 chapters, 3 origins, 6 yahrzeits, 5 cemeteries, 4 stations, 6 figures, and 12 sources", () => {
    expect(amzalagStoryHe.chapters).toHaveLength(5);
    expect(amzalagStoryHe.origins).toHaveLength(3);
    expect(amzalagStoryHe.yahrzeits).toHaveLength(6);
    expect(amzalagStoryHe.cemeteries).toHaveLength(5);
    expect(amzalagStoryHe.geoStations).toHaveLength(4);
    expect(amzalagStoryHe.figures).toHaveLength(6);
    expect(amzalagStoryHe.sources).toHaveLength(12);
    expect(amzalagStoryHe.chapters[0].title).toContain("יוסף ורחל אמזלג");
    expect(amzalagStoryHe.chapters[4].title).toContain("מבצע יכין");
    expect(amzalagStoryHe.chapters[4].emphasis?.numeral).toBe("1964");
  });

  it("maintains structural parity between Hebrew and English Amzallag story data", () => {
    expect(amzalagStoryEn.chapters.map((c) => c.id)).toEqual(amzalagStoryHe.chapters.map((c) => c.id));
    expect(amzalagStoryEn.origins.map((o) => o.id)).toEqual(amzalagStoryHe.origins.map((o) => o.id));
    expect(amzalagStoryEn.yahrzeits.map((y) => y.id)).toEqual(amzalagStoryHe.yahrzeits.map((y) => y.id));
    expect(amzalagStoryEn.cemeteries.map((c) => c.id)).toEqual(amzalagStoryHe.cemeteries.map((c) => c.id));
    expect(amzalagStoryEn.geoStations.map((s) => s.id)).toEqual(amzalagStoryHe.geoStations.map((s) => s.id));
    expect(Object.keys(amzalagStoryEn.nameChains)).toEqual(Object.keys(amzalagStoryHe.nameChains));
    expect(amzalagStoryEn.figures.map((f) => f.key)).toEqual(amzalagStoryHe.figures.map((f) => f.key));
    expect(amzalagStoryEn.sources.map((s) => s.id)).toEqual(amzalagStoryHe.sources.map((s) => s.id));
  });
});

describe("Podlowski Family Story Data", () => {
  it("validates Hebrew and English Podlowski story data against podlowskiStorySchema", () => {
    expect(podlowskiStorySchema.safeParse(podlowskiStoryHe).success).toBe(true);
    expect(podlowskiStorySchema.safeParse(podlowskiStoryEn).success).toBe(true);
  });

  it("contains all 6 chapters, 9 named victims, 4 survival routes, 21 figures, and 40 sources", () => {
    expect(podlowskiStoryHe.chapters).toHaveLength(6);
    expect(podlowskiStoryHe.victims).toHaveLength(9);
    expect(podlowskiStoryHe.survivalRoutes).toHaveLength(4);
    expect(podlowskiStoryHe.figures).toHaveLength(21);
    expect(podlowskiStoryHe.sources).toHaveLength(40);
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

  it("contains all 5 chapters, 3 shtetls, 8 addresses, 8 yahrzeits, 11 sub-branches, 70 figures, 6 discrepancies, and 84 sources", () => {
    expect(eissenstatStoryHe.chapters).toHaveLength(5);
    expect(eissenstatStoryHe.shtetls).toHaveLength(3);
    expect(eissenstatStoryHe.addresses).toHaveLength(8);
    expect(eissenstatStoryHe.yahrzeits).toHaveLength(8);
    expect(eissenstatStoryHe.geoStations).toHaveLength(7);
    expect(eissenstatStoryHe.subBranches).toHaveLength(11);
    expect(eissenstatStoryHe.figures).toHaveLength(70);
    expect(eissenstatStoryHe.discrepancies).toHaveLength(6);
    expect(eissenstatStoryHe.sources).toHaveLength(84);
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
  it("registers all four chronicles with Hebrew and English metadata", () => {
    expect(STORIES_CATALOG.map((s) => s.id)).toEqual(["elbaz", "amzalag", "podlowski", "eissenstat"]);
    for (const entry of STORIES_CATALOG) {
      expect(entry.title.he.length).toBeGreaterThan(0);
      expect(entry.title.en.length).toBeGreaterThan(0);
      expect(entry.metaChips.he.length).toBe(entry.metaChips.en.length);
      expect(entry.editable).toBe(false);
    }
  });

  it("parses story ids safely with fallback", () => {
    expect(parseStoryId("elbaz")).toBe("elbaz");
    expect(parseStoryId("elbaz_amzalag")).toBe("elbaz");
    expect(parseStoryId("amzalag")).toBe("amzalag");
    expect(parseStoryId("amzallag")).toBe("amzalag");
    expect(parseStoryId("podlowski")).toBe("podlowski");
    expect(parseStoryId("eissenstat")).toBe("eissenstat");
    expect(parseStoryId("unknown")).toBe("elbaz");
    expect(parseStoryId(null)).toBe("elbaz");
    expect(getStoryCatalogEntry("elbaz").editable).toBe(false);
    expect(getStoryCatalogEntry("amzalag").editable).toBe(false);
    expect(getStoryCatalogEntry("podlowski").editable).toBe(false);
    expect(getStoryCatalogEntry("eissenstat").editable).toBe(false);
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
  it("maps every geoStation in all four chronicles to calibrated coordinates and valid stamps", () => {
    const datasets = [
      { storyId: "elbaz" as const, stations: elbazStoryHe.geoStations },
      { storyId: "amzalag" as const, stations: amzalagStoryHe.geoStations },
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
