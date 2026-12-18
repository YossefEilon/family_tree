import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { amzalagStoryHe } from "@/lib/amzalag-story-data";
import { PERSON_STORIES_CATALOG } from "@/lib/person-stories";
import {
  AMZALAG_BIO_SLUGS,
  AMZALAG_CHAPTER_MEDIA,
  getAmzalagPersonBios,
  getAmzalagTombstones,
} from "./amzalag-media-map";

describe("Amzallag Monograph Media & Biography Mapping", () => {
  it("maps every Amzallag chapter to an existing public image asset", () => {
    for (const chapter of amzalagStoryHe.chapters) {
      const media = AMZALAG_CHAPTER_MEDIA[chapter.id];
      expect(media).toBeDefined();
      const diskPath = path.join(process.cwd(), "public", media.src.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });

  it("links the Shlomo Chriqui personal biography from PERSON_STORIES_CATALOG", () => {
    const bios = getAmzalagPersonBios();
    expect(bios).toHaveLength(AMZALAG_BIO_SLUGS.length);
    for (const bio of bios) {
      expect(bio.relatedFamilyStoryId).toBe("amzalag");
      expect(PERSON_STORIES_CATALOG.some((e) => e.slug === bio.slug)).toBe(true);
    }
  });

  it("exposes existing tombstone photos on disk", () => {
    const tombstones = getAmzalagTombstones();
    expect(tombstones.length).toBeGreaterThanOrEqual(5);
    for (const item of tombstones) {
      const diskPath = path.join(process.cwd(), "public", item.src.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });
});
