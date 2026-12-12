import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "./domain";
import {
  buildPersonFamilyContext,
  buildPersonJourney,
  buildWorldMapData,
  resolveLocationCountry,
} from "./world-geo";
import { getActiveTimelineEvents, WORLD_TIMELINE_EVENTS } from "./world-timeline-events";

describe("world-geo country & place resolution", () => {
  it("resolves Hebrew and English country names and aliases", () => {
    expect(resolveLocationCountry("מרוקו")?.iso).toBe("504");
    expect(resolveLocationCountry("ישראל")?.iso).toBe("376");
    expect(resolveLocationCountry("ארץ ישראל")?.iso).toBe("376");
    expect(resolveLocationCountry("ארה\"ב")?.iso).toBe("840");
    expect(resolveLocationCountry("ברית המועצות")?.iso).toBe("643");
    expect(resolveLocationCountry(undefined, "Poland")?.iso).toBe("616");
    expect(resolveLocationCountry(undefined, "United Kingdom")?.iso).toBe("826");
  });

  it("extracts country from City, Country strings and Israeli/heritage cemetery names", () => {
    expect(resolveLocationCountry("קזבלנקה, מרוקו")?.iso).toBe("504");
    expect(resolveLocationCountry("בית העלמין הישן בטבריה")?.iso).toBe("376");
    expect(resolveLocationCountry("הר המנוחות, ירושלים")?.iso).toBe("376");
    expect(resolveLocationCountry("בלכטוב")?.iso).toBe("616");
    expect(resolveLocationCountry("פאס")?.iso).toBe("504");
    expect(resolveLocationCountry("Unknown Nowhere Land")).toBeNull();
  });

  it("aggregates birth countries and parent-to-child migration flows", () => {
    const data = buildWorldMapData(demoGraph, "he", { mode: "birth" });
    expect(data.summary.countryCount).toBe(2);
    expect(data.summary.mappedCount).toBe(7);
    expect(data.countries[0].country.iso).toBe("376"); // Israel (5)
    expect(data.countries[0].count).toBe(5);
    expect(data.countries[1].country.iso).toBe("504"); // Morocco (2)
    expect(data.countries[1].count).toBe(2);

    // Parents (id 1 & 10 in Morocco) -> Children (id 2 & 3 in Israel) = 2 deduplicated child migrations
    expect(data.flows).toHaveLength(1);
    expect(data.flows[0].from.iso).toBe("504");
    expect(data.flows[0].to.iso).toBe("376");
    expect(data.flows[0].count).toBe(2);
  });

  it("supports burial mode, cemetery resolution, and birth-to-burial life journey flows", () => {
    const graph: FamilyGraph = {
      people: [
        {
          id: "a",
          familyId: "default",
          name: "אברהם",
          birthYear: 1920,
          deathYear: 2005,
          isAlive: false,
          gender: "male",
          birthCountry: "מרוקו",
          burialPlace: "בית העלמין הישן בטבריה",
        },
        {
          id: "b",
          familyId: "default",
          name: "שרה",
          birthYear: 1925,
          deathYear: 2012,
          isAlive: false,
          gender: "female",
          birthCountry: "פולין",
          burialPlace: "הר המנוחות, ירושלים",
        },
        {
          id: "c",
          familyId: "default",
          name: "דוד",
          birthYear: 1960,
          isAlive: true,
          gender: "male",
          birthCountry: "ישראל",
        },
        {
          id: "d",
          familyId: "default",
          name: "יעקב",
          birthYear: 1910,
          deathYear: 1990,
          isAlive: false,
          gender: "male",
          birthCountry: "מרוקו",
        },
      ],
      relationships: [],
    };

    const burial = buildWorldMapData(graph, "he", { mode: "burial" });
    // Only 3 deceased people are in scope; 2 have burialPlace in Israel, 1 is unknown
    expect(burial.summary.totalScopedPeople).toBe(3);
    expect(burial.summary.mappedCount).toBe(2);
    expect(burial.summary.unknownCount).toBe(1);
    expect(burial.countries).toHaveLength(1);
    expect(burial.countries[0].country.iso).toBe("376");
    expect(burial.countries[0].topPlaces).toHaveLength(2);

    // Life journey flows: Morocco -> Israel (1) and Poland -> Israel (1)
    expect(burial.flows).toHaveLength(2);
    const routeKeys = burial.flows.map(f => f.id).sort();
    expect(routeKeys).toEqual(["504->376", "616->376"]);
  });

  it("filters by timeline maxYear and reports undated exclusions", () => {
    const graphWithUndated: FamilyGraph = {
      people: [
        ...demoGraph.people,
        {
          id: "undated-1",
          familyId: "default",
          name: "ללא שנה",
          isAlive: true,
          gender: "female",
          birthCountry: "ישראל",
        },
      ],
      relationships: demoGraph.relationships,
    };

    const allYears = buildWorldMapData(graphWithUndated, "he", { mode: "birth", maxYear: null });
    expect(allYears.summary.undatedExcludedCount).toBe(0);
    expect(allYears.summary.mappedCount).toBe(8);

    const filtered = buildWorldMapData(graphWithUndated, "he", { mode: "birth", maxYear: 1940 });
    expect(filtered.summary.mappedCount).toBe(2);
    expect(filtered.summary.undatedExcludedCount).toBe(1);
    expect(filtered.countries).toHaveLength(1);
    expect(filtered.countries[0].country.iso).toBe("504");
  });

  it("computes otherCount and otherSharePct when a generation spans more than 4 countries", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "p1", familyId: "default", name: "א", isAlive: true, gender: "male", birthCountry: "ישראל" },
        { id: "p2", familyId: "default", name: "ב", isAlive: true, gender: "male", birthCountry: "מרוקו" },
        { id: "p3", familyId: "default", name: "ג", isAlive: true, gender: "male", birthCountry: "פולין" },
        { id: "p4", familyId: "default", name: "ד", isAlive: true, gender: "male", birthCountry: "צרפת" },
        { id: "p5", familyId: "default", name: "ה", isAlive: true, gender: "male", birthCountry: "גרמניה" },
      ],
      relationships: [],
    };
    const data = buildWorldMapData(graph, "he", { mode: "birth" });
    expect(data.generationShifts).toHaveLength(1);
    expect(data.generationShifts[0].topCountries).toHaveLength(4);
    expect(data.generationShifts[0].otherCount).toBe(1);
    expect(data.generationShifts[0].otherSharePct).toBe(20);
  });

  it("filters by generationRange while preserving cross-generation migration flows", () => {
    const data = buildWorldMapData(demoGraph, "he", { mode: "birth", generationRange: [2, 2] });
    // Gen 2 in demoGraph consists of children born in Israel whose Gen 1 parents were born in Morocco
    expect(data.countries.some(c => c.country.iso === "376")).toBe(true);
    expect(data.flows.some(f => f.from.iso === "504" && f.to.iso === "376")).toBe(true);
  });

  it("populates sorted flow members and year span matching flow count", () => {
    const data = buildWorldMapData(demoGraph, "he", { mode: "birth" });
    const flow = data.flows[0];
    expect(flow.members).toHaveLength(flow.count);
    const years = flow.members.map(m => m.year).filter((y): y is number => typeof y === "number");
    for (let i = 1; i < years.length; i += 1) {
      expect(years[i]).toBeGreaterThanOrEqual(years[i - 1]);
    }
    expect(flow.earliestYear).toBe(Math.min(...years));
    expect(flow.latestYear).toBe(Math.max(...years));
  });

  it("builds person journey across birth/burial edge cases", () => {
    const twoCountries = buildPersonJourney(
      {
        id: "j1",
        familyId: "default",
        name: "אברהם",
        birthYear: 1920,
        deathYear: 2005,
        isAlive: false,
        gender: "male",
        birthCountry: "מרוקו",
        burialPlace: "ירושלים",
      },
      "he"
    );
    expect(twoCountries.hasArc).toBe(true);
    expect(twoCountries.sameCountry).toBe(false);
    expect(twoCountries.stops).toHaveLength(2);
    expect(twoCountries.missingBirth).toBe(false);
    expect(twoCountries.missingBurial).toBe(false);

    const birthOnly = buildPersonJourney(
      {
        id: "j2",
        familyId: "default",
        name: "נועה",
        birthYear: 1995,
        isAlive: true,
        gender: "female",
        birthCountry: "ישראל",
      },
      "he"
    );
    expect(birthOnly.hasArc).toBe(false);
    expect(birthOnly.stops).toHaveLength(1);
    expect(birthOnly.stops[0].kind).toBe("birth");
    expect(birthOnly.missingBirth).toBe(false);
    expect(birthOnly.missingBurial).toBe(false);

    const sameCountry = buildPersonJourney(
      {
        id: "j3",
        familyId: "default",
        name: "דוד",
        birthYear: 1940,
        deathYear: 2010,
        isAlive: false,
        gender: "male",
        birthCountry: "תל אביב",
        burialPlace: "חולון",
      },
      "he"
    );
    expect(sameCountry.hasArc).toBe(false);
    expect(sameCountry.sameCountry).toBe(true);
    expect(sameCountry.stops).toHaveLength(2);

    const missingBothDeceased = buildPersonJourney(
      {
        id: "j4",
        familyId: "default",
        name: "אלמוני",
        deathYear: 1980,
        isAlive: false,
        gender: "male",
      },
      "he"
    );
    expect(missingBothDeceased.stops).toHaveLength(0);
    expect(missingBothDeceased.missingBirth).toBe(true);
    expect(missingBothDeceased.missingBurial).toBe(true);
  });

  it("extracts parent and spouse family context for missing-data rows", () => {
    const graph: FamilyGraph = {
      people: [
        { id: "p1", familyId: "default", name: "הורה א", isAlive: false, gender: "male" },
        { id: "p2", familyId: "default", name: "הורה ב", isAlive: false, gender: "female" },
        { id: "s1", familyId: "default", name: "בת זוג", isAlive: true, gender: "female" },
        { id: "c1", familyId: "default", name: "ילד", isAlive: true, gender: "male" },
      ],
      relationships: [
        { familyId: "default", sourceId: "p1", targetId: "c1", type: "parent" },
        { familyId: "default", sourceId: "p2", targetId: "c1", type: "parent" },
        { familyId: "default", sourceId: "c1", targetId: "s1", type: "spouse" },
      ],
    };
    const ctx = buildPersonFamilyContext(graph, "c1", "he");
    expect(ctx.parents.map(p => p.name)).toEqual(["הורה א", "הורה ב"]);
    expect(ctx.spouses.map(p => p.name)).toEqual(["בת זוג"]);
  });

  it("matches timeline point events and range bands", () => {
    expect(getActiveTimelineEvents(1942, WORLD_TIMELINE_EVENTS).map(e => e.id)).toEqual(["holocaust"]);
    expect(getActiveTimelineEvents(1948, WORLD_TIMELINE_EVENTS).map(e => e.id)).toEqual(["israel-independence"]);
    expect(getActiveTimelineEvents(1956, WORLD_TIMELINE_EVENTS).map(e => e.id)).toEqual(["eliyahu-elbaz-aflou"]);
    expect(getActiveTimelineEvents(1957, WORLD_TIMELINE_EVENTS).map(e => e.id)).toEqual(["elbaz-algeria-departure"]);
    expect(getActiveTimelineEvents(1964, WORLD_TIMELINE_EVENTS).map(e => e.id)).toEqual(["amzalag-morocco-aliyah"]);
    expect(getActiveTimelineEvents(1990, WORLD_TIMELINE_EVENTS)).toEqual([]);
  });
});
