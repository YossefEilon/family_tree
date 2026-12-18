import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  PERSON_STORIES_CATALOG,
  STANDALONE_TOMBSTONE_PHOTOS,
  getAllPersonStorySlugs,
  getPersonStoryBySlug,
  getPersonStoryCatalogByPersonId,
  getPersonStoryCatalogBySlug,
  getPersonTombstonePhoto,
  hasPersonFullStory,
  hasPersonStoryTranslation,
  personStoryDataSchema,
} from "./index";

describe("person-stories registry", () => {
  it("validates all registered stories (Hebrew required, English when present) against personStoryDataSchema", () => {
    const slugs = getAllPersonStorySlugs();
    expect(slugs.length).toBeGreaterThanOrEqual(11);

    for (const slug of slugs) {
      const he = getPersonStoryBySlug(slug, "he");
      expect(he).not.toBeNull();
      expect(() => personStoryDataSchema.parse(he)).not.toThrow();

      // English falls back to Hebrew when no English translation exists yet
      const enOrFallback = getPersonStoryBySlug(slug, "en");
      expect(enOrFallback).not.toBeNull();
      expect(() => personStoryDataSchema.parse(enOrFallback)).not.toThrow();
    }
  });

  it("ensures unique slugs and personIds across the catalog", () => {
    const slugs = PERSON_STORIES_CATALOG.map((entry) => entry.slug);
    const personIds = PERSON_STORIES_CATALOG.map((entry) => entry.personId);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(personIds).size).toBe(personIds.length);
  });

  it("links every person story coverSrc and archival asset to an existing public file", () => {
    for (const entry of PERSON_STORIES_CATALOG) {
      const diskPath = path.join(process.cwd(), "public", entry.coverSrc.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);

      const he = getPersonStoryBySlug(entry.slug, "he")!;
      for (const block of he.narrative.blocks) {
        if (block.type === "photo") {
          const photoPath = path.join(process.cwd(), "public", block.src.replace(/^\//, ""));
          expect(fs.existsSync(photoPath)).toBe(true);
        }
      }
      for (const doc of he.archivalDocuments?.items ?? []) {
        const docPath = path.join(process.cwd(), "public", doc.src.replace(/^\//, ""));
        expect(fs.existsSync(docPath)).toBe(true);
      }
    }
  });

  it("looks up all registered person stories by personId and slug", () => {
    const cases = [
      {
        personId: "36107051-6bd9-4023-8519-476a39bce9e2",
        slug: "moshe-yashan-elbaz",
        hasEn: true,
        familyStoryId: "elbaz",
      },
      {
        personId: "60756090-6629-4f88-a2d9-5ef24f4c0953",
        slug: "yosef-elbaz",
        hasEn: true,
        familyStoryId: "elbaz",
      },
      {
        personId: "481d8d88-0209-49ad-8d06-6601689f7b34",
        slug: "avraham-nina-zenou",
        hasEn: true,
        familyStoryId: "elbaz",
      },
      {
        personId: "1a6bd34c-547f-468f-9562-79ebaf8f6a5c",
        slug: "bentzion-elbaz",
        hasEn: true,
        familyStoryId: "elbaz",
      },
      {
        personId: "60c70add-70a8-4f2f-a193-b255a0a042d4",
        slug: "najma-elbaz",
        hasEn: false,
        familyStoryId: "elbaz",
      },
      {
        personId: "a7b8534c-3aa2-46ff-871e-c23188b33393",
        slug: "eliyahu-elbaz",
        hasEn: true,
        familyStoryId: "elbaz",
      },
      {
        personId: "eissenstat-paul-1924",
        slug: "paul-eissenstat",
        hasEn: true,
        familyStoryId: "eissenstat",
      },
      {
        personId: "eissenstat-bernard-1927",
        slug: "bernard-eissenstat",
        hasEn: true,
        familyStoryId: "eissenstat",
      },
      {
        personId: "pudlowski-zalman",
        slug: "zalman-pudlowski",
        hasEn: true,
        familyStoryId: "podlowski",
      },
      {
        personId: "pudlowski-hersh-mendel-1920",
        slug: "hersh-mendel-pudlowski",
        hasEn: true,
        familyStoryId: "podlowski",
      },
      {
        personId: "shlomo-salomon-chriqui",
        slug: "shlomo-salomon-chriqui",
        hasEn: true,
        familyStoryId: "amzalag",
      },
    ];

    for (const c of cases) {
      expect(hasPersonFullStory(c.personId)).toBe(true);
      expect(hasPersonStoryTranslation(c.slug, "he")).toBe(true);
      expect(hasPersonStoryTranslation(c.slug, "en")).toBe(c.hasEn);

      const byId = getPersonStoryCatalogByPersonId(c.personId);
      const bySlug = getPersonStoryCatalogBySlug(c.slug);
      expect(byId).not.toBeNull();
      expect(bySlug).toEqual(byId);
      expect(byId?.slug).toBe(c.slug);
      expect(byId?.relatedFamilyStoryId).toBe(c.familyStoryId);
    }

    // Secondary personId (Nina Sebban-Babi) resolves to the shared couple story
    expect(hasPersonFullStory("nina-zenou-sebban")).toBe(true);
    expect(getPersonStoryCatalogByPersonId("nina-zenou-sebban")?.slug).toBe("avraham-nina-zenou");

    // Secondary personId (Yamna bent David Youssef) resolves to Shlomo (Salomon) Chriqui's story
    expect(hasPersonFullStory("yamna-bent-david-youssef")).toBe(true);
    expect(getPersonStoryCatalogByPersonId("yamna-bent-david-youssef")?.slug).toBe(
      "shlomo-salomon-chriqui",
    );

    expect(hasPersonFullStory("non-existent-id")).toBe(false);
    expect(getPersonStoryBySlug("unknown-slug", "he")).toBeNull();
  });

  it("maintains structural parity between Hebrew and English versions where English exists", () => {
    for (const slug of getAllPersonStorySlugs()) {
      if (!hasPersonStoryTranslation(slug, "en")) continue;

      const he = getPersonStoryBySlug(slug, "he")!;
      const en = getPersonStoryBySlug(slug, "en")!;

      expect(en.slug).toBe(he.slug);
      expect(en.personId).toBe(he.personId);
      expect(en.theme).toBe(he.theme);
      expect(en.relatedFamilyStoryId).toBe(he.relatedFamilyStoryId);
      expect(en.hero.stats.length).toBe(he.hero.stats.length);
      expect(en.facts.length).toBe(he.facts.length);
      expect(en.narrative.blocks.length).toBe(he.narrative.blocks.length);
      expect(en.timeline.events.length).toBe(he.timeline.events.length);
      expect(en.family.members.length).toBe(he.family.members.length);
      expect(en.findings.legend.length).toBe(he.findings.legend.length);
      expect(en.findings.rows.length).toBe(he.findings.rows.length);
      expect(en.deepDives.length).toBe(he.deepDives.length);
      expect(en.archivalDocuments?.items.length ?? 0).toBe(he.archivalDocuments?.items.length ?? 0);
      expect(en.openQuestions.items.length).toBe(he.openQuestions.items.length);
      expect(en.openQuestions.nextSteps.length).toBe(he.openQuestions.nextSteps.length);
      expect(en.sources.items.length).toBe(he.sources.items.length);
    }
  });

  it("resolves tombstone photos from both stories and standalone entries and verifies files exist", () => {
    for (const [personId, photo] of Object.entries(STANDALONE_TOMBSTONE_PHOTOS)) {
      const resolved = getPersonTombstonePhoto(personId);
      expect(resolved).toEqual(photo);
      const diskPath = path.join(process.cwd(), "public", photo.src.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }

    // Story-based tombstone photo remains intact for Yosef Elbaz (1844-1927, card 67054)
    expect(getPersonTombstonePhoto("60756090-6629-4f88-a2d9-5ef24f4c0953")?.src).toBe(
      "/assets/person-stories/yosef-elbaz/tombstone-har-hazeitim.jpg",
    );

    // Other Yosef Elbaz nodes must NOT receive card 67054's tombstone photo
    expect(getPersonTombstonePhoto("yosef-ben-yosef-elbaz-wife3")).toBeNull();
    expect(getPersonTombstonePhoto("yosef-ben-avraham-elbaz")).toBeNull();
    expect(getPersonTombstonePhoto("yosef-elbaz-ben-mordechai")).toBeNull();
  });
});
