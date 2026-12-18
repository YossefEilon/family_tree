import { describe, expect, it } from "vitest";
import { amzalagStoryHe } from "@/lib/amzalag-story-data";
import { amzalagStoryEn } from "@/lib/amzalag-story-data-en";
import { stripChapterPrefix } from "./narrative-chapters";

describe("Amzallag stripChapterPrefix", () => {
  it("strips Hebrew chapter prefixes while keeping era dates intact", () => {
    expect(stripChapterPrefix("פרק ב׳ · 1925–1938")).toBe("1925–1938");
    for (const ch of amzalagStoryHe.chapters) {
      const stripped = stripChapterPrefix(ch.era);
      expect(stripped).not.toMatch(/^פרק\s+/);
      expect(stripped.length).toBeGreaterThan(0);
    }
  });

  it("strips English chapter prefixes while keeping era dates intact", () => {
    expect(stripChapterPrefix("Chapter II · 1925–1938")).toBe("1925–1938");
    for (const ch of amzalagStoryEn.chapters) {
      const stripped = stripChapterPrefix(ch.era);
      expect(stripped).not.toMatch(/^Chapter\s+/i);
      expect(stripped.length).toBeGreaterThan(0);
    }
  });
});
