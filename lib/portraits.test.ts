import { describe, expect, it } from "vitest";
import { getPortraitCandidates, sanitizePortraitId } from "./portraits";

describe("portraits helper", () => {
  it("sanitizes person IDs safely for filenames", () => {
    expect(sanitizePortraitId("person-123/abc")).toBe("person-123_abc");
    expect(sanitizePortraitId("p_42.a")).toBe("p_42.a");
  });

  it("prefers unified portrait, then original URL, then cameo avatar", () => {
    const manifest = new Set(["p1"]);
    expect(
      getPortraitCandidates(
        { id: "p1", profileImageUrl: "https://example.com/photo.jpg", gender: "male" },
        manifest
      )
    ).toEqual([
      "/assets/portraits/p1.webp",
      "https://example.com/photo.jpg",
      "/assets/ui/avatar-ancestor-male.webp",
    ]);

    expect(
      getPortraitCandidates(
        { id: "p2", profileImageUrl: "https://example.com/p2.jpg", gender: "female" },
        manifest
      )
    ).toEqual([
      "https://example.com/p2.jpg",
      "/assets/ui/avatar-ancestor-female.webp",
    ]);

    expect(
      getPortraitCandidates({ id: "p3", profileImageUrl: undefined, gender: "neutral" }, manifest)
    ).toEqual([]);

    expect(
      getPortraitCandidates({ id: "p4", profileImageUrl: undefined, gender: "נקבה" }, manifest)
    ).toEqual(["/assets/ui/avatar-ancestor-female.webp"]);

    expect(
      getPortraitCandidates({ id: "p5", profileImageUrl: undefined, gender: "F" }, manifest)
    ).toEqual(["/assets/ui/avatar-ancestor-female.webp"]);
  });
});
