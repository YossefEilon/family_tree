import { describe, expect, it } from "vitest";
import { elbazStoryHe } from "@/lib/elbaz-story-data";
import { elbazStoryEn } from "@/lib/elbaz-story-data-en";
import { stripChapterPrefix } from "./narrative-chapters";

describe("stripChapterPrefix", () => {
  it("strips Hebrew chapter prefixes while keeping era dates intact", () => {
    expect(stripChapterPrefix("פרק ב׳ · מחצית שנייה של המאה ה־19")).toBe(
      "מחצית שנייה של המאה ה־19",
    );
    for (const ch of elbazStoryHe.chapters) {
      const stripped = stripChapterPrefix(ch.era);
      expect(stripped).not.toMatch(/^פרק\s+/);
      expect(stripped.length).toBeGreaterThan(0);
    }
  });

  it("strips English chapter prefixes while keeping era dates intact", () => {
    expect(stripChapterPrefix("Chapter II · Second Half of the 19th Century")).toBe(
      "Second Half of the 19th Century",
    );
    for (const ch of elbazStoryEn.chapters) {
      const stripped = stripChapterPrefix(ch.era);
      expect(stripped).not.toMatch(/^Chapter\s+/i);
      expect(stripped.length).toBeGreaterThan(0);
    }
  });

  it("returns unchanged string when no chapter prefix is present", () => {
    expect(stripChapterPrefix("1924–1927")).toBe("1924–1927");
  });
});
