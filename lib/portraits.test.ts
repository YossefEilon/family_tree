import { describe, expect, it } from "vitest";
import { getPortraitCandidates, getRealPortraitCandidates, sanitizePortraitId } from "./portraits";

describe("portraits helper", () => {
  it("sanitizes person IDs safely for filenames", () => {
    expect(sanitizePortraitId("person-123/abc")).toBe("person-123_abc");
    expect(sanitizePortraitId("p_42.a")).toBe("p_42.a");
  });

  it("prefers unified portrait, then original URL, then era-matched cameo avatar", () => {
    const manifest = new Set(["p1"]);
    expect(
      getPortraitCandidates(
        { id: "p1", profileImageUrl: "https://example.com/photo.jpg", gender: "male", generation: 1 },
        manifest
      )
    ).toEqual([
      "/assets/portraits/p1.webp",
      "https://example.com/photo.jpg",
      "/assets/avatars/avatar-era1-male.webp",
    ]);

    expect(
      getPortraitCandidates(
        { id: "p2", profileImageUrl: "https://example.com/p2.jpg", gender: "female", birthYear: 1930 },
        manifest
      )
    ).toEqual([
      "https://example.com/p2.jpg",
      "/assets/avatars/avatar-era2-female.webp",
    ]);

    expect(
      getPortraitCandidates({ id: "p3", profileImageUrl: undefined, gender: "neutral" }, manifest)
    ).toEqual([]);

    expect(
      getPortraitCandidates({ id: "p4", profileImageUrl: undefined, gender: "נקבה", generation: 6 }, manifest)
    ).toEqual(["/assets/avatars/avatar-era3-female.webp"]);

    expect(
      getPortraitCandidates({ id: "p5", profileImageUrl: undefined, gender: "F", birthDate: "2008-03-14" }, manifest)
    ).toEqual(["/assets/avatars/avatar-era4-female.webp"]);
  });

  it("returns only real portrait candidates when excluding cameos", () => {
    const manifest = new Set(["p1"]);
    expect(
      getRealPortraitCandidates({ id: "p1", profileImageUrl: "https://example.com/photo.jpg" }, manifest)
    ).toEqual(["/assets/portraits/p1.webp", "https://example.com/photo.jpg"]);
    expect(getRealPortraitCandidates({ id: "p2", profileImageUrl: undefined }, manifest)).toEqual([]);
  });
});
