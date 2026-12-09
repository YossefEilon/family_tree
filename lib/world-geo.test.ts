import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "./domain";
import { buildWorldMapData, resolveLocationCountry } from "./world-geo";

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

  it("filters by timeline maxYear", () => {
    const data = buildWorldMapData(demoGraph, "he", { mode: "birth", maxYear: 1940 });
    expect(data.summary.mappedCount).toBe(2);
    expect(data.countries).toHaveLength(1);
    expect(data.countries[0].country.iso).toBe("504");
  });

  it("filters by generationRange while preserving cross-generation migration flows", () => {
    const data = buildWorldMapData(demoGraph, "he", { mode: "birth", generationRange: [2, 2] });
    // Gen 2 in demoGraph consists of children born in Israel whose Gen 1 parents were born in Morocco
    expect(data.countries.some(c => c.country.iso === "376")).toBe(true);
    expect(data.flows.some(f => f.from.iso === "504" && f.to.iso === "376")).toBe(true);
  });
});
