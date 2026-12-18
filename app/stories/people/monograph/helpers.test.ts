import { describe, expect, it } from "vitest";
import {
  PERSON_MONOGRAPH_SECTION_IDS,
  getHeroStatTarget,
  parseLegacyTabTarget,
  resolveHashTarget,
  usesPersonMonograph,
} from "./helpers";

describe("person monograph pilot helpers", () => {
  it("enables the monograph layout only for shlomo-salomon-chriqui in stage 1", () => {
    expect(usesPersonMonograph("shlomo-salomon-chriqui")).toBe(true);
    expect(usesPersonMonograph("yosef-elbaz")).toBe(false);
    expect(usesPersonMonograph("moshe-yashan-elbaz")).toBe(false);
    expect(usesPersonMonograph("zalman-pudlowski")).toBe(false);
  });

  it("maps legacy ?tab= query parameters to monograph section anchors", () => {
    expect(parseLegacyTabTarget(null)).toBeNull();
    expect(parseLegacyTabTarget("unknown")).toBeNull();
    expect(parseLegacyTabTarget("story")).toEqual({
      elementId: PERSON_MONOGRAPH_SECTION_IDS.story,
      openSources: false,
    });
    expect(parseLegacyTabTarget("documents")).toEqual({
      elementId: PERSON_MONOGRAPH_SECTION_IDS.archive,
      openSources: false,
    });
    expect(parseLegacyTabTarget("sources")).toEqual({
      elementId: PERSON_MONOGRAPH_SECTION_IDS.sources,
      openSources: true,
    });
  });

  it("resolves URL hash targets and flags sources drawer or deep-dive expansion", () => {
    const deepDives = ["shalom-lineage-proof", "spanish-nationality"];
    expect(resolveHashTarget("", deepDives)).toBeNull();
    expect(resolveHashTarget("#person-sources", deepDives)).toEqual({
      elementId: "person-sources",
      openSources: true,
      openDeepDiveId: null,
    });
    expect(resolveHashTarget("#spanish-nationality", deepDives)).toEqual({
      elementId: "spanish-nationality",
      openSources: false,
      openDeepDiveId: "spanish-nationality",
    });
    expect(resolveHashTarget("#person-timeline", deepDives)).toEqual({
      elementId: "person-timeline",
      openSources: false,
      openDeepDiveId: null,
    });
  });

  it("routes hero stat ledger cells to relevant monograph sections", () => {
    expect(getHeroStatTarget(0, true).elementId).toBe("person-timeline");
    expect(getHeroStatTarget(1, true).elementId).toBe("person-family");
    expect(getHeroStatTarget(2, true).elementId).toBe("person-story");
    expect(getHeroStatTarget(3, true).elementId).toBe("person-archive");
    expect(getHeroStatTarget(3, false).elementId).toBe("person-findings");
  });
});
