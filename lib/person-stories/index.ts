import type { Locale } from "../i18n";
import { bentzionElbazStoryHe } from "./bentzion-elbaz";
import { bentzionElbazStoryEn } from "./bentzion-elbaz-en";
import { najmaElbazStoryHe } from "./najma-elbaz";
import type { PersonStoryCatalogEntry, PersonStoryData } from "./types";

export * from "./types";

interface RegisteredPersonStory {
  catalog: PersonStoryCatalogEntry;
  stories: {
    he: PersonStoryData;
    en?: PersonStoryData;
  };
}

const PERSON_STORIES_REGISTRY: readonly RegisteredPersonStory[] = [
  {
    catalog: {
      slug: bentzionElbazStoryHe.slug,
      personId: bentzionElbazStoryHe.personId,
      theme: bentzionElbazStoryHe.theme,
      coverSrc: bentzionElbazStoryHe.hero.imageSrc,
      coverAlt: {
        he: bentzionElbazStoryHe.hero.imageAlt,
        en: bentzionElbazStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "1892–1974 · גרדאיה · אפלו · בני ברק",
        en: "1892–1974 · Ghardaïa · Aflou · Bnei Brak",
      },
      title: {
        he: bentzionElbazStoryHe.hero.name,
        en: bentzionElbazStoryEn.hero.name,
      },
      subtitle: {
        he: 'ראש הקהילה היהודית באפלו ("אל־קאיד") ופעיל ציוני במחתרת',
        en: 'Head of the Jewish Community of Aflou ("Al-Caïd") & Underground Zionist',
      },
      metaChips: {
        he: ["סיפור חיים מלא", "15 ממצאי מחקר", "8 מקורות"],
        en: ["Full Biography", "15 Findings", "8 Sources"],
      },
      relatedFamilyStoryId: bentzionElbazStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: bentzionElbazStoryHe,
      en: bentzionElbazStoryEn,
    },
  },
  {
    catalog: {
      slug: najmaElbazStoryHe.slug,
      personId: najmaElbazStoryHe.personId,
      theme: najmaElbazStoryHe.theme,
      coverSrc: najmaElbazStoryHe.hero.imageSrc,
      coverAlt: {
        he: najmaElbazStoryHe.hero.imageAlt,
        en: najmaElbazStoryHe.hero.imageAlt,
      },
      eyebrow: {
        he: "גרדאייא · אפלו · 1982 · בני ברק",
        en: "Ghardaïa · Aflou · 1982 · Bnei Brak (עברית)",
      },
      title: {
        he: najmaElbazStoryHe.hero.name,
        en: "Najma Elbaz (née Zenou)",
      },
      subtitle: {
        he: "אשת ראש הקהילה באפלו ואמם של שישה ילדים · מחקר גנאלוגי",
        en: "Wife of the Aflou community head & mother of six (Hebrew only)",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "17 ממצאי מחקר", "9 מקורות"],
        en: ["Hebrew Only", "17 Findings", "9 Sources"],
      },
      relatedFamilyStoryId: najmaElbazStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: najmaElbazStoryHe,
    },
  },
];

export const PERSON_STORIES_CATALOG: readonly PersonStoryCatalogEntry[] =
  PERSON_STORIES_REGISTRY.map((entry) => entry.catalog);

const BY_SLUG = new Map<string, RegisteredPersonStory>(
  PERSON_STORIES_REGISTRY.map((entry) => [entry.catalog.slug, entry])
);

const BY_PERSON_ID = new Map<string, RegisteredPersonStory>(
  PERSON_STORIES_REGISTRY.map((entry) => [entry.catalog.personId, entry])
);

export function getAllPersonStorySlugs(): string[] {
  return PERSON_STORIES_REGISTRY.map((entry) => entry.catalog.slug);
}

export function hasPersonStoryTranslation(slug: string, locale: Locale): boolean {
  const entry = BY_SLUG.get(slug);
  if (!entry) return false;
  return Boolean(entry.stories[locale]);
}

export function getPersonStoryBySlug(slug: string, locale: Locale): PersonStoryData | null {
  const entry = BY_SLUG.get(slug);
  if (!entry) return null;
  return entry.stories[locale] ?? entry.stories.he;
}

export function getPersonStoryCatalogBySlug(slug: string): PersonStoryCatalogEntry | null {
  return BY_SLUG.get(slug)?.catalog ?? null;
}

export function getPersonStoryCatalogByPersonId(personId: string): PersonStoryCatalogEntry | null {
  return BY_PERSON_ID.get(personId)?.catalog ?? null;
}

export function hasPersonFullStory(personId: string): boolean {
  return BY_PERSON_ID.has(personId);
}
