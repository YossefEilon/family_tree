import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "./domain";
import { calculateFamilyLayout, edgePath, spouseConnectorMidpoint } from "./layout";
import {
  ancestorsOf,
  computeBoundsCamera,
  computeGenerations,
  extractBirthCountries,
  lineageOf,
  pruneCollapsedSubtrees,
  semanticLodForScale,
  timelineStatusForYear,
} from "./map-utils";

describe("map-utils", () => {
  it("computes ancestors and full lineage trace cleanly", () => {
    const anc = ancestorsOf(demoGraph, "4");
    expect([...anc]).toEqual(expect.arrayContaining(["2", "1", "10"]));
    expect(anc.has("4")).toBe(false);

    const trace = lineageOf(demoGraph, "2");
    expect([...trace.ancestors]).toEqual(expect.arrayContaining(["1", "10"]));
    expect([...trace.descendants]).toEqual(expect.arrayContaining(["4", "5"]));
    expect(trace.allHighlighted.has("2")).toBe(true);
    expect(trace.ancestorEdgeKeys.has("1|2")).toBe(true);
    expect(trace.descendantEdgeKeys.has("2|4")).toBe(true);
  });

  it("prunes collapsed subtrees and tracks hidden descendant counts", () => {
    const { graph, hiddenCountByPersonId } = pruneCollapsedSubtrees(demoGraph, new Set(["2"]));
    expect(hiddenCountByPersonId.get("2")).toBe(2);
    expect(graph.people.some(p => p.id === "2")).toBe(true);
    expect(graph.people.some(p => p.id === "4")).toBe(false);
    expect(graph.people.some(p => p.id === "5")).toBe(false);
  });

  it("groups positioned people into ordered generation bands", () => {
    const layout = calculateFamilyLayout(demoGraph, 1200);
    const gens = computeGenerations(layout.people);
    expect(gens.length).toBeGreaterThanOrEqual(3);
    expect(gens[0].index).toBe(1);
    expect(gens[0].y).toBeLessThan(gens[1].y);
    expect(gens[1].y).toBeLessThan(gens[2].y);
  });

  it("evaluates timeline status accurately for unborn, alive, deceased, and unknown", () => {
    const person = { id: "p1", familyId: "default", name: "Test", birthYear: 1940, deathYear: 2010, isAlive: false, gender: "male" as const };
    expect(timelineStatusForYear(person, 1930)).toBe("unborn");
    expect(timelineStatusForYear(person, 1940)).toBe("alive");
    expect(timelineStatusForYear(person, 1985)).toBe("alive");
    expect(timelineStatusForYear(person, 2010)).toBe("alive");
    expect(timelineStatusForYear(person, 2015)).toBe("deceased");
    expect(timelineStatusForYear({ id: "p2", familyId: "default", name: "NoYear", isAlive: true, gender: "neutral" }, 2000)).toBe("unknown");
  });

  it("extracts birth countries sorted by frequency", () => {
    const g: FamilyGraph = {
      people: [
        { id: "1", familyId: "default", name: "A", birthCountry: "ישראל", birthCountryEn: "Israel", isAlive: true, gender: "male" },
        { id: "2", familyId: "default", name: "B", birthCountry: "ישראל", birthCountryEn: "Israel", isAlive: true, gender: "female" },
        { id: "3", familyId: "default", name: "C", birthCountry: "מרוקו", birthCountryEn: "Morocco", isAlive: true, gender: "male" },
      ],
      relationships: [],
    };
    const heCountries = extractBirthCountries(g.people, "he");
    expect(heCountries[0].country).toBe("ישראל");
    expect(heCountries[0].count).toBe(2);
    expect(heCountries[1].country).toBe("מרוקו");

    const enCountries = extractBirthCountries(g.people, "en");
    expect(enCountries[0].country).toBe("Israel");
  });

  it("maps zoom scale to semantic LOD tiers", () => {
    expect(semanticLodForScale(0.25)).toBe("overview");
    expect(semanticLodForScale(0.95)).toBe("standard");
    expect(semanticLodForScale(1.6)).toBe("detail");
  });

  it("supports orthogonal edge paths and spouse connector midpoints", () => {
    const layout = calculateFamilyLayout(demoGraph, 1200);
    const parentEdge = layout.relationships.find(r => r.type === "parent")!;
    const spouseEdge = layout.relationships.find(r => r.type === "spouse")!;
    const ortho = edgePath(parentEdge, layout.people, "orthogonal");
    expect(ortho).toContain("L ");
    const mid = spouseConnectorMidpoint(spouseEdge, layout.people, "curved");
    expect(mid).not.toBeNull();
  });

  it("computes valid bounds camera for framing nodes", () => {
    const layout = calculateFamilyLayout(demoGraph, 1200);
    const cam = computeBoundsCamera(layout.people.slice(0, 2), layout);
    expect(cam.scale).toBeGreaterThanOrEqual(0.55);
    expect(cam.scale).toBeLessThanOrEqual(4);
    expect(Number.isFinite(cam.offset.x)).toBe(true);
    expect(Number.isFinite(cam.offset.y)).toBe(true);
  });
});
