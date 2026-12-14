import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { elbazStoryHe } from "@/lib/elbaz-story-data";
import { PERSON_STORIES_CATALOG } from "@/lib/person-stories";
import {
  ELBAZ_BIO_SLUGS,
  ELBAZ_CHAPTER_MEDIA,
  getElbazPersonBios,
  getElbazTombstones,
} from "./elbaz-media-map";

describe("Elbaz Monograph Media & Biography Mapping", () => {
  it("maps every Elbaz chapter to an existing public image asset", () => {
    for (const chapter of elbazStoryHe.chapters) {
      const media = ELBAZ_CHAPTER_MEDIA[chapter.id];
      expect(media).toBeDefined();
      const diskPath = path.join(process.cwd(), "public", media.src.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });

  it("links all 6 Elbaz/Zenou personal biographies from PERSON_STORIES_CATALOG", () => {
    const bios = getElbazPersonBios();
    expect(bios).toHaveLength(ELBAZ_BIO_SLUGS.length);
    for (const bio of bios) {
      expect(bio.relatedFamilyStoryId).toBe("elbaz");
      expect(PERSON_STORIES_CATALOG.some((e) => e.slug === bio.slug)).toBe(true);
    }
  });

  it("exposes existing tombstone photos on disk", () => {
    const tombstones = getElbazTombstones();
    expect(tombstones.length).toBeGreaterThanOrEqual(2);
    for (const item of tombstones) {
      const diskPath = path.join(process.cwd(), "public", item.src.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });
});
