import type { Locale } from "../i18n";
import { bentzionElbazStoryHe } from "./bentzion-elbaz";
import { bentzionElbazStoryEn } from "./bentzion-elbaz-en";
import { najmaElbazStoryHe } from "./najma-elbaz";
import { paulEissenstatStoryHe } from "./paul-eissenstat";
import { paulEissenstatStoryEn } from "./paul-eissenstat-en";
import { zalmanPudlowskiStoryHe } from "./zalman-pudlowski";
import { zalmanPudlowskiStoryEn } from "./zalman-pudlowski-en";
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
        he: ["סיפור חיים מלא", "16 ממצאי מחקר", "9 מקורות"],
        en: ["Full Biography", "16 Findings", "9 Sources"],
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
        he: "גרדאיה · אפלו · 1982 · בני ברק",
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
  {
    catalog: {
      slug: paulEissenstatStoryHe.slug,
      personId: paulEissenstatStoryHe.personId,
      theme: paulEissenstatStoryHe.theme,
      coverSrc: paulEissenstatStoryHe.hero.imageSrc,
      coverAlt: {
        he: paulEissenstatStoryHe.hero.imageAlt,
        en: paulEissenstatStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "1924–2023 · רוצ׳סטר, ניו יורק",
        en: "1924–2023 · Rochester, New York",
      },
      title: {
        he: paulEissenstatStoryHe.hero.name,
        en: paulEissenstatStoryEn.hero.name,
      },
      subtitle: {
        he: "99 שנות חיים ברוצ׳סטר, 70 שנות נישואין, חיל האוויר האמריקאי והתנדבות קהילתית",
        en: "99 Years in Rochester, 70 Years of Marriage, WWII Air Corps & Quiet Volunteering",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "10 ממצאי מחקר", "6 מקורות"],
        en: ["Full Biography", "10 Findings", "6 Sources"],
      },
      relatedFamilyStoryId: paulEissenstatStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: paulEissenstatStoryHe,
      en: paulEissenstatStoryEn,
    },
  },
  {
    catalog: {
      slug: zalmanPudlowskiStoryHe.slug,
      personId: zalmanPudlowskiStoryHe.personId,
      theme: zalmanPudlowskiStoryHe.theme,
      coverSrc: zalmanPudlowskiStoryHe.hero.imageSrc,
      coverAlt: {
        he: zalmanPudlowskiStoryHe.hero.imageAlt,
        en: zalmanPudlowskiStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "~1893–~1970 · בלחטוב · וילנה · יפן · ניו יורק",
        en: "c. 1893–1970 · Bełchatów · Vilna · Japan · New York",
      },
      title: {
        he: zalmanPudlowskiStoryHe.hero.name,
        en: zalmanPudlowskiStoryEn.hero.name,
      },
      subtitle: {
        he: 'מנהיג הבונד ופועלי הטקסטיל בבלחטוב, "הבאר של זלמן" ואשרת סוגיהארה #1981',
        en: 'Bund & Textile Union Leader in Bełchatów, "Zalman\'s Well" & Sugihara Visa #1981',
      },
      metaChips: {
        he: ["סיפור חיים מלא", "אשרה #1981", "11 מקורות"],
        en: ["Full Biography", "Visa #1981", "11 Sources"],
      },
      relatedFamilyStoryId: zalmanPudlowskiStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: zalmanPudlowskiStoryHe,
      en: zalmanPudlowskiStoryEn,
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
