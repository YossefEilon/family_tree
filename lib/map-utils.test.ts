import { describe, expect, it } from "vitest";
import { demoGraph, type FamilyGraph } from "./domain";
import { calculateFamilyLayout, edgePath, spouseConnectorMidpoint } from "./layout";
import {
  ancestorsOf,
  computeBoundsCamera,
  computeGenerationCamera,
  computeGenerations,
  extractBirthCountries,
  generationLevelForYear,
  lineageOf,
  pruneCollapsedSubtrees,
  semanticLodForScale,
  timelineStatusForYear,
  zoomCameraAtPoint,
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

  it("centers generation jumps on visible nodes instead of empty gaps between wide branches", () => {
    const viewport = { width: 1280, height: 720 };
    // Two distant clusters with a huge empty gap (x = 1200..8800) in the middle
    const gappedGenNodes = [
      { x: 200, y: 1200 },
      { x: 500, y: 1200 },
      { x: 9000, y: 1200 },
      { x: 9300, y: 1200 },
      { x: 9600, y: 1200 },
    ];
    const cam = computeGenerationCamera(gappedGenNodes, viewport, {
      paddingX: 140,
      paddingY: 200,
      minScale: 0.55,
      maxScale: 0.95,
    });
    // Check that at least the densest cluster (the 3 nodes at 9000..9600) is inside the viewport
    const visibleInViewport = gappedGenNodes.filter(n => {
      const sx = n.x * cam.scale + cam.offset.x;
      const sy = n.y * cam.scale + cam.offset.y;
      return sx >= 0 && sx <= viewport.width && sy >= 0 && sy <= viewport.height;
    });
    expect(visibleInViewport.length).toBeGreaterThanOrEqual(3);
  });

  it("centers generation jumps with top/bottom clearance insets so bottom nodes clear toolbars", () => {
    const viewport = { width: 1280, height: 720 };
    const genNodes = [
      { x: 400, y: 2100 },
      { x: 700, y: 2100 },
    ];
    const cam = computeGenerationCamera(genNodes, viewport, {
      paddingX: 140,
      paddingY: 180,
      minScale: 0.55,
      maxScale: 0.95,
      topInset: 64,
      bottomInset: 140,
    });
    const avgScreenX = genNodes.reduce((sum, n) => sum + (n.x * cam.scale + cam.offset.x), 0) / genNodes.length;
    const avgScreenY = genNodes.reduce((sum, n) => sum + (n.y * cam.scale + cam.offset.y), 0) / genNodes.length;
    expect(avgScreenX).toBeCloseTo(viewport.width / 2, 1);
    // Usable vertical center = 64 + (720 - 64 - 140) / 2 = 322 (shifted up from 360)
    expect(avgScreenY).toBeCloseTo(322, 1);
  });

  it("syncs active generation band with Time Travel year", () => {
    const gens = [
      { level: 0, index: 1, y: 100, count: 2, minBirthYear: 1827, maxBirthYear: 1850, medianBirthYear: 1838, personIds: ["1"] },
      { level: 1, index: 2, y: 380, count: 4, minBirthYear: 1860, maxBirthYear: 1890, medianBirthYear: 1875, personIds: ["2"] },
      { level: 2, index: 3, y: 660, count: 8, minBirthYear: 1900, maxBirthYear: 1930, medianBirthYear: 1915, personIds: ["3"] },
      { level: 3, index: 4, y: 940, count: 10, minBirthYear: 1955, maxBirthYear: 1980, medianBirthYear: 1968, personIds: ["4"] },
      { level: 4, index: 5, y: 1220, count: 6, minBirthYear: 2000, maxBirthYear: 2024, medianBirthYear: 2015, personIds: ["5"] },
    ];
    expect(generationLevelForYear(gens, 1827)).toBe(0);
    expect(generationLevelForYear(gens, 1918)).toBe(2);
    expect(generationLevelForYear(gens, 1970)).toBe(3);
    expect(generationLevelForYear(gens, 2024)).toBe(4);
  });

  it("keeps the viewport center world point pinned across consecutive zoom-in and zoom-out steps", () => {
    const center = { x: 187.5, y: 406 }; // 375x812 viewport center
    const worldCenter = { x: 1420, y: 880 };
    let cam = {
      scale: 0.5,
      x: center.x - 0.5 * worldCenter.x,
      y: center.y - 0.5 * worldCenter.y,
    };

    // 5 consecutive zoom-in clicks
    for (let i = 0; i < 5; i += 1) {
      cam = zoomCameraAtPoint(cam, center, cam.scale * 1.45, 0.12, 2.0);
    }
    expect(cam.scale).toBe(2.0);
    expect((center.x - cam.x) / cam.scale).toBeCloseTo(worldCenter.x, 4);
    expect((center.y - cam.y) / cam.scale).toBeCloseTo(worldCenter.y, 4);

    // 8 consecutive zoom-out clicks down to mobile min 12%
    for (let i = 0; i < 8; i += 1) {
      cam = zoomCameraAtPoint(cam, center, cam.scale / 1.45, 0.12, 2.0);
    }
    expect(cam.scale).toBe(0.12);
    expect((center.x - cam.x) / cam.scale).toBeCloseTo(worldCenter.x, 4);
    expect((center.y - cam.y) / cam.scale).toBeCloseTo(worldCenter.y, 4);
  });
});
