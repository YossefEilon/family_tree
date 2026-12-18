import type { Locale } from "../i18n";
import { avrahamNinaZenouStoryHe } from "./avraham-nina-zenou";
import { avrahamNinaZenouStoryEn } from "./avraham-nina-zenou-en";
import { bentzionElbazStoryHe } from "./bentzion-elbaz";
import { bentzionElbazStoryEn } from "./bentzion-elbaz-en";
import { bernardEissenstatStoryHe } from "./bernard-eissenstat";
import { bernardEissenstatStoryEn } from "./bernard-eissenstat-en";
import { eliyahuElbazStoryHe } from "./eliyahu-elbaz";
import { eliyahuElbazStoryEn } from "./eliyahu-elbaz-en";
import { hershMendelPudlowskiStoryHe } from "./hersh-mendel-pudlowski";
import { hershMendelPudlowskiStoryEn } from "./hersh-mendel-pudlowski-en";
import { mosheYashanElbazStoryHe } from "./moshe-yashan-elbaz";
import { mosheYashanElbazStoryEn } from "./moshe-yashan-elbaz-en";
import { najmaElbazStoryHe } from "./najma-elbaz";
import { paulEissenstatStoryHe } from "./paul-eissenstat";
import { paulEissenstatStoryEn } from "./paul-eissenstat-en";
import { zalmanPudlowskiStoryHe } from "./zalman-pudlowski";
import { zalmanPudlowskiStoryEn } from "./zalman-pudlowski-en";
import { yosefElbazStoryHe } from "./yosef-elbaz";
import { yosefElbazStoryEn } from "./yosef-elbaz-en";
import { shlomoSalomonChriquiStoryHe } from "./shlomo-salomon-chriqui";
import { shlomoSalomonChriquiStoryEn } from "./shlomo-salomon-chriqui-en";
import type { PersonStoryCatalogEntry, PersonStoryData, PersonTombstonePhoto } from "./types";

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
      slug: mosheYashanElbazStoryHe.slug,
      personId: mosheYashanElbazStoryHe.personId,
      secondaryPersonIds: ["aisha-elbaz-demnate"],
      theme: mosheYashanElbazStoryHe.theme,
      coverSrc: mosheYashanElbazStoryHe.hero.imageSrc,
      coverAlt: {
        he: mosheYashanElbazStoryHe.hero.imageAlt,
        en: mosheYashanElbazStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "מאה ה־19 · דימנאת · הר הזיתים · הר המנוחות",
        en: "19th Century · Demnate · Mount of Olives · Har HaMenuchot",
      },
      title: {
        he: mosheYashanElbazStoryHe.hero.name,
        en: mosheYashanElbazStoryEn.hero.name,
      },
      subtitle: {
        he: 'אבי שושלת אלבאז מדימנאת, אם השושלת עישה, ומצבות הבנים יוסף ושלום בהר הזיתים',
        en: 'Demnate Elbaz Patriarch, Matriarch Aisha, and Sons Yosef & Shalom on the Mount of Olives',
      },
      metaChips: {
        he: ["סיפור חיים מלא", "8 ממצאי מחקר", "7 מקורות"],
        en: ["Full Biography", "8 Findings", "7 Sources"],
      },
      relatedFamilyStoryId: mosheYashanElbazStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: mosheYashanElbazStoryHe,
      en: mosheYashanElbazStoryEn,
    },
  },
  {
    catalog: {
      slug: yosefElbazStoryHe.slug,
      personId: yosefElbazStoryHe.personId,
      theme: yosefElbazStoryHe.theme,
      coverSrc: yosefElbazStoryHe.hero.imageSrc,
      coverAlt: {
        he: yosefElbazStoryHe.hero.imageAlt,
        en: yosefElbazStoryEn.hero.imageAlt,
      },
      tombstonePhoto: {
        src: "/assets/person-stories/yosef-elbaz/tombstone-har-hazeitim.jpg",
        alt: {
          he: "מצבת המקובל רבי יוסף אלבאז בהר הזיתים בירושלים",
          en: "Tombstone of Kabbalist Rabbi Yosef Elbaz on the Mount of Olives in Jerusalem",
        },
        caption: {
          he: 'הר הזיתים, ירושלים — גוש חסידים, חלקה אמצעית עליונה 7, שורה ז׳, קבר 8 (כרטיס 67054)',
          en: 'Mount of Olives, Jerusalem — Chasidim section, Upper Middle Plot 7, Row 7, Grave 8 (card 67054)',
        },
      },
      eyebrow: {
        he: "1844–1927 · דימנאת · גרדאיה · ירושלים",
        en: "1844–1927 · Demnate · Ghardaïa · Jerusalem",
      },
      title: {
        he: yosefElbazStoryHe.hero.name,
        en: yosefElbazStoryEn.hero.name,
      },
      subtitle: {
        he: 'מקובל ומחבר "סדר פסח ומילה" בגרדאיה, עלייה לעיר העתיקה והר הזיתים',
        en: 'Kabbalist & Author of "Seder Pesach u-Milah" in Ghardaïa, Old City Aliyah & Mount of Olives',
      },
      metaChips: {
        he: ["סיפור חיים מלא", "13 ממצאי מחקר", "12 מקורות"],
        en: ["Full Biography", "13 Findings", "12 Sources"],
      },
      relatedFamilyStoryId: yosefElbazStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: yosefElbazStoryHe,
      en: yosefElbazStoryEn,
    },
  },
  {
    catalog: {
      slug: avrahamNinaZenouStoryHe.slug,
      personId: avrahamNinaZenouStoryHe.personId,
      secondaryPersonIds: ["nina-zenou-sebban"],
      theme: avrahamNinaZenouStoryHe.theme,
      coverSrc: avrahamNinaZenouStoryHe.hero.imageSrc,
      coverAlt: {
        he: avrahamNinaZenouStoryHe.hero.imageAlt,
        en: avrahamNinaZenouStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "1848–1930 · 1855–1935 · גרדאיה, עמק המזאב",
        en: "1848–1930 · 1855–1935 · Ghardaïa, M'zab Valley",
      },
      title: {
        he: avrahamNinaZenouStoryHe.hero.name,
        en: avrahamNinaZenouStoryEn.hero.name,
      },
      subtitle: {
        he: "הורי נג׳מה אלבז, ארבעה דורות בגרדאיה, שבעת הילדים ובירור שלוש הסתירות הארכיוניות",
        en: "Parents of Najma Elbaz, Four Generations in Ghardaïa, Seven Children & Resolving Three Archival Contradictions",
      },
      metaChips: {
        he: ["סיפור חיים זוגי", "13 ממצאי מחקר", "11 מקורות"],
        en: ["Couple Biography", "13 Findings", "11 Sources"],
      },
      relatedFamilyStoryId: avrahamNinaZenouStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: avrahamNinaZenouStoryHe,
      en: avrahamNinaZenouStoryEn,
    },
  },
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
      tombstonePhoto: {
        src: "/assets/person-stories/najma-elbaz/tombstone-bnei-brak.jpg",
        alt: {
          he: "מצבת מרת נג׳מה אלבז (בת אברהם זנו) בבית העלמין בבני ברק",
          en: "Tombstone of Najma Elbaz (daughter of Avraham Zenou) at the Bnei Brak Cemetery",
        },
        caption: {
          he: 'בית החיים פוניבז׳ (רחוב חזון איש), בני ברק — "מרת נג׳מה אלבז ע״ה בת ה״ה אברהם זנו ז״ל · נפ׳ כ״א מנ׳ אב תשמ״ב". מנציחה גם את ילדיה אליהו הי״ד וסעדה הקבורים באלג׳יריה.',
          en: 'Ponevezh Cemetery (Chazon Ish St.), Bnei Brak — "Najma Elbaz daughter of Avraham Zenou · Passed away 21 Menachem Av 5742." Also memorializes her children Eliyahu and Saada buried in Algeria.',
        },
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
      slug: eliyahuElbazStoryHe.slug,
      personId: eliyahuElbazStoryHe.personId,
      theme: eliyahuElbazStoryHe.theme,
      coverSrc: eliyahuElbazStoryHe.hero.imageSrc,
      coverAlt: {
        he: eliyahuElbazStoryHe.hero.imageAlt,
        en: eliyahuElbazStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "1923–1956 · אפלו, אלג׳יריה · הרוג מלכות",
        en: "1923–1956 · Aflou, Algeria · Harug Malchut",
      },
      title: {
        he: eliyahuElbazStoryHe.hero.name,
        en: eliyahuElbazStoryEn.hero.name,
      },
      subtitle: {
        he: "פעילות ציונית חשאית למען צה״ל באפלו, בנו אליהו־רנה והכרתו כהרוג מלכות (2020)",
        en: "Clandestine Zionist Activity in Aflou, His Son Eliyahu-René & Harug Malchut Recognition (2020)",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "הרוג מלכות (2020)", "3 מקורות"],
        en: ["Full Biography", "Harug Malchut (2020)", "3 Sources"],
      },
      relatedFamilyStoryId: eliyahuElbazStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: eliyahuElbazStoryHe,
      en: eliyahuElbazStoryEn,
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
      slug: bernardEissenstatStoryHe.slug,
      personId: bernardEissenstatStoryHe.personId,
      theme: bernardEissenstatStoryHe.theme,
      coverSrc: bernardEissenstatStoryHe.hero.imageSrc,
      coverAlt: {
        he: bernardEissenstatStoryHe.hero.imageAlt,
        en: bernardEissenstatStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "1927–2024 · רוצ׳סטר · סטילווטר · טקסס",
        en: "1927–2024 · Rochester · Stillwater · Texas",
      },
      title: {
        he: bernardEissenstatStoryHe.hero.name,
        en: bernardEissenstatStoryEn.hero.name,
      },
      subtitle: {
        he: "פרופסור אמריטוס להיסטוריה ב־OSU, ותיק חיל הרגלים ואב יחידני מסור לארבעה בנים",
        en: "Professor Emeritus of History at OSU, Army Infantry Veteran & Devoted Single Father of Four",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "9 ממצאי מחקר", "6 מקורות"],
        en: ["Full Biography", "9 Findings", "6 Sources"],
      },
      relatedFamilyStoryId: bernardEissenstatStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: bernardEissenstatStoryHe,
      en: bernardEissenstatStoryEn,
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
        he: "1893–1970 · טומשוב · בלחטוב · יפן · ניו יורק",
        en: "1893–1970 · Tomaszów · Bełchatów · Japan · New York",
      },
      title: {
        he: zalmanPudlowskiStoryHe.hero.name,
        en: zalmanPudlowskiStoryEn.hero.name,
      },
      subtitle: {
        he: 'מנהיג הבונד ופועלי הטקסטיל בבלחטוב, "הבאר של זלמן", אשרת סוגיהארה #1981 ו־SS President Pierce',
        en: 'Bund & Textile Union Leader in Bełchatów, "Zalman\'s Well," Sugihara Visa #1981 & SS President Pierce',
      },
      metaChips: {
        he: ["סיפור חיים מלא", "אשרה #1981", "16 מקורות"],
        en: ["Full Biography", "Visa #1981", "16 Sources"],
      },
      relatedFamilyStoryId: zalmanPudlowskiStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: zalmanPudlowskiStoryHe,
      en: zalmanPudlowskiStoryEn,
    },
  },
  {
    catalog: {
      slug: hershMendelPudlowskiStoryHe.slug,
      personId: hershMendelPudlowskiStoryHe.personId,
      theme: hershMendelPudlowskiStoryHe.theme,
      coverSrc: hershMendelPudlowskiStoryHe.hero.imageSrc,
      coverAlt: {
        he: hershMendelPudlowskiStoryHe.hero.imageAlt,
        en: hershMendelPudlowskiStoryEn.hero.imageAlt,
      },
      tombstonePhoto: {
        src: "/assets/person-stories/hersh-mendel-pudlowski/tombstone.jpg",
        alt: {
          he: "מצבת הרש מנדל בן ר׳ זלמן ורחל פודלאווסקי בישראל",
          en: "Tombstone of Hersh Mendel son of Zalman and Rachel Pudlowski in Israel",
        },
        caption: {
          he: 'מצבת הרש מנדל פודלאווסקי (ב״ר זלמן ורחל ז״ל): "נפ׳ י״א תמוז תשס״ח · 1920–2008"',
          en: 'Tombstone of Hersh Mendel Pudlowski (son of Zalman and Rachel z\\"l): "Passed away 11 Tammuz 5768 · 1920–2008"',
        },
      },
      eyebrow: {
        he: "1920–2008 · בלחטוב · סיביר · ניו יורק · ישראל",
        en: "1920–2008 · Bełchatów · Siberia · New York · Israel",
      },
      title: {
        he: hershMendelPudlowskiStoryHe.hero.name,
        en: hershMendelPudlowskiStoryEn.hero.name,
      },
      subtitle: {
        he: "הפרצה בגדר המחנה בבלחטוב (1939), הצבא הפולני, גלות סיביר ומכתבי הזיכרון",
        en: "The 1939 Bełchatów Fence Breakout, Polish Army, Siberian Exile & Letters of Remembrance",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "9 ממצאי מחקר", "9 מקורות"],
        en: ["Full Biography", "9 Findings", "9 Sources"],
      },
      relatedFamilyStoryId: hershMendelPudlowskiStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: hershMendelPudlowskiStoryHe,
      en: hershMendelPudlowskiStoryEn,
    },
  },
  {
    catalog: {
      slug: shlomoSalomonChriquiStoryHe.slug,
      personId: shlomoSalomonChriquiStoryHe.personId,
      secondaryPersonIds: ["yamna-bent-david-youssef"],
      theme: shlomoSalomonChriquiStoryHe.theme,
      coverSrc: shlomoSalomonChriquiStoryHe.hero.imageSrc,
      coverAlt: {
        he: shlomoSalomonChriquiStoryHe.hero.imageAlt,
        en: shlomoSalomonChriquiStoryEn.hero.imageAlt,
      },
      eyebrow: {
        he: "~1855–1928 · קזבלנקה · ועד הקהילה",
        en: "c. 1855–1928 · Casablanca · Community Committee",
      },
      title: {
        he: shlomoSalomonChriquiStoryHe.hero.name,
        en: shlomoSalomonChriquiStoryEn.hero.name,
      },
      subtitle: {
        he: "נכבד וגזבר ועד הקהילה בקזבלנקה, נתין ספרדי, 10 ילדים ו־8 מסמכים ארכיוניים",
        en: "Casablanca Community Notable & Treasurer, Spanish Subject, 10 Children & 8 Archival Scans",
      },
      metaChips: {
        he: ["סיפור חיים מלא", "8 מסמכים מקוריים", "10 מקורות"],
        en: ["Full Biography", "8 Archival Scans", "10 Sources"],
      },
      relatedFamilyStoryId: shlomoSalomonChriquiStoryHe.relatedFamilyStoryId,
    },
    stories: {
      he: shlomoSalomonChriquiStoryHe,
      en: shlomoSalomonChriquiStoryEn,
    },
  },
];

export const PERSON_STORIES_CATALOG: readonly PersonStoryCatalogEntry[] =
  PERSON_STORIES_REGISTRY.map((entry) => entry.catalog);

const BY_SLUG = new Map<string, RegisteredPersonStory>(
  PERSON_STORIES_REGISTRY.map((entry) => [entry.catalog.slug, entry])
);

const BY_PERSON_ID = new Map<string, RegisteredPersonStory>();
for (const entry of PERSON_STORIES_REGISTRY) {
  BY_PERSON_ID.set(entry.catalog.personId, entry);
  for (const secondaryId of entry.catalog.secondaryPersonIds ?? []) {
    BY_PERSON_ID.set(secondaryId, entry);
  }
}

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

export const STANDALONE_TOMBSTONE_PHOTOS: Record<string, PersonTombstonePhoto> = {
  "rabbi-mordechai-azran": {
    src: "/assets/tombstones/rabbi-mordechai-azran-har-hazeitim.jpg",
    alt: {
      he: "מצבת הרב מרדכי עזראן בהר הזיתים בירושלים",
      en: "Tombstone of Rabbi Mordechai Azran on the Mount of Olives in Jerusalem",
    },
    caption: {
      he: "הר הזיתים, ירושלים — גוש תחתון, חלקה אור החיים א, שורה 17, קבר 10 (מאגר הר הזיתים, כרטיס 93062)",
      en: "Mount of Olives, Jerusalem — Lower Block, Or HaChaim A Plot, Row 17, Grave 10 (Mount of Olives database, card 93062)",
    },
  },
  "rabbi-salman-eliyahu": {
    src: "/assets/tombstones/rabbi-salman-eliyahu-har-hazeitim.jpg",
    alt: {
      he: "מצבת המקובל הרב סלמאן אליהו בהר הזיתים בירושלים",
      en: "Tombstone of Kabbalist Rabbi Salman Eliyahu on the Mount of Olives in Jerusalem",
    },
    caption: {
      he: "הר הזיתים, ירושלים — גוש תחתון, חלקה רש״ש, שורה י״ז, קבר 23 (מאגר הר הזיתים, כרטיס 53836)",
      en: "Mount of Olives, Jerusalem — Lower Block, Rashash Plot, Row 17, Grave 23 (Mount of Olives database, card 53836)",
    },
  },
  "97432ff8-ebfc-4cf2-bdac-3cf81f9a6165": {
    src: "/assets/tombstones/yosef-amzallag-tirat-carmel.jpg",
    alt: {
      he: "מצבת יוסף אמזאלג בן משה ז״ל בבית העלמין טירת הכרמל",
      en: "Tombstone of Yosef Amzallag son of Moshe z\"l at Tirat Carmel Cemetery",
    },
    caption: {
      he: "בית העלמין טירת הכרמל — גוש תמר ב׳, חלקה 3, שורה 17, מקום 10 · ״פ״נ אבינו וסבנו היקר יוסף אמזאלג בן משה ז״ל · נפ׳ ה׳ בשבט התשמ״ב · בגיל 89 לחייו״ (29.01.1982)",
      en: "Tirat Carmel Cemetery — Block Tamar B, Plot 3, Row 17, Spot 10 · \"Yosef Amzallag son of Moshe z\"l · Passed away 5 Shevat 5742 · Aged 89\" (Jan 29, 1982)",
    },
  },
  "1783966365046": {
    src: "/assets/tombstones/maurice-amzallag-tirat-carmel.jpg",
    alt: {
      he: "מצבת מוריס (משה) אמזלג בן רחל ויוסף ז״ל בבית העלמין טירת הכרמל",
      en: "Tombstone of Maurice (Moshe) Amzallag son of Rachel and Yosef z\"l at Tirat Carmel Cemetery",
    },
    caption: {
      he: "בית העלמין טירת הכרמל — גוש תמר ג, חלקה 4, שורה 3, מקום 3 · ״פ״נ בעלי אבינו וסבנו היקר והאהוב איש אציל וענו מוריס (משה) אמזלג · MAURICE AMZALLAG · בן רחל ויוסף ז״ל · נלב״ע כ״ב טבת תשע״ו · 25.12.1925 – 3.1.2016 · ת.נ.צ.ב.ה״",
      en: "Tirat Carmel Cemetery — Block Tamar G, Plot 4, Row 3, Spot 3 · \"Maurice (Moshe) Amzallag · son of Rachel and Yosef z\"l · Passed away 22 Tevet 5776 · 25.12.1925 – 3.1.2016\"",
    },
  },
  "1783966408171": {
    src: "/assets/tombstones/perla-amzallag-tirat-carmel.jpg",
    alt: {
      he: "מצבת פרלה אמזלג בת סולטנה ושלום ז״ל בבית העלמין טירת הכרמל",
      en: "Tombstone of Perla Amzallag daughter of Sultana and Shalom z\"l at Tirat Carmel Cemetery",
    },
      caption: {
        he: "בית העלמין טירת הכרמל — גוש רימון א, חלקה 1, שורה 25, מקום 14 · ״כֻּלָּךְ יָפָה רַעְיָתִי וּמוּם אֵין בָּךְ (שיר השירים ד׳, ז׳) · פ״נ אמנו, אחותנו וסבתנו היקרה והאהובה פרלה אמזלג בת סולטנה ושלום ז״ל · נפטרה כ״ו בניסן תשפ״ו · 20.10.1930 – 13.04.2026״",
        en: "Tirat Carmel Cemetery — Block Rimon A, Plot 1, Row 25, Spot 14 · \"Perla Amzallag · daughter of Sultana and Shalom z\"l · Passed away 26 Nisan 5786 · 20.10.1930 – 13.04.2026\"",
      },
    },
  "cf6e826d-f0e7-4800-8323-ab91c8178881": {
    src: "/assets/tombstones/shalom-chriqui-tirat-carmel.jpg",
    alt: {
      he: "מצבת שלום בן שלמה שריקי ז״ל בבית העלמין טירת הכרמל",
      en: "Tombstone of Shalom son of Shlomo Chriqui z\"l at Tirat Carmel Cemetery",
    },
    caption: {
      he: "בית העלמין טירת הכרמל — גוש תמר א׳, חלקה 1, שורה 13, מקום 17 · ״פ״נ אבינו וסבנו היקר הצדיק והחסיד שלום בן שלמה שריקי · נפ׳ ב׳ אב התשכ״ח · בן 68 לחייו · ת נ צ ב ״ ה · CHRIQI CHALOM״ (27.07.1968)",
      en: "Tirat Carmel Cemetery — Block Tamar A, Plot 1, Row 13, Spot 17 · \"Shalom son of Shlomo Chriqui · Passed away 2 Av 5728 · Aged 68 · CHRIQI CHALOM\" (July 27, 1968)",
    },
  },
  "yahya-chriqui-1890": {
    src: "/assets/tombstones/yahia-s-chriqui-ben-msik.jpg",
    alt: {
      he: "מצבת יחיא ש. שריקי בבית העלמין בן־מסיק בקזבלנקה",
      en: "Tombstone of Yahia S. Chriqui at Ben M'Sik Cemetery in Casablanca",
    },
    caption: {
      he: "בית העלמין בן־מסיק, קזבלנקה — Carré 5 (E), שורה 3, קבר 40 (E-L3T40) · ״מצבת קבורת הזקן הכשר יחיא שריקי נלב״ע יום א׳ בש׳ כ״א לחו׳ אייר ימי חייו כששים שנה 5711 · YAHIA S. CHRIQUI · Décédé le 26 Mai 1951 à l'âge de 61 ans״",
      en: "Ben M'Sik Cemetery, Casablanca — Carré 5 (E), Row 3, Grave 40 (E-L3T40) · \"YAHIA S. CHRIQUI · Passed away 21 Iyar 5711 / May 26, 1951, aged 61\"",
    },
  },
  "esther-chriqui-casablanca": {
    src: "/assets/tombstones/esther-berdugo-chriqui-ben-msik.jpg",
    alt: {
      he: "מצבת אסתר ברדוגו לבית שריקי (זיהוי בסבירות גבוהה) בבית העלמין בן־מסיק בקזבלנקה",
      en: "Tombstone of Esther Berdugo née Chriqui (probable identification) at Ben M'Sik Cemetery in Casablanca",
    },
    caption: {
      he: "בית העלמין בן־מסיק, קזבלנקה — Carré 7 (L), שורה 3, קבר 23 (L-L3T23) · זיהוי בסבירות גבוהה (prob, ללא ״בת שלמה״ על האבן): ״אסתר בירדוגו 24 אב 5722 · ESTHER BERDUGO NEE CHRIQUI 1904 - 24.8.62״",
      en: "Ben M'Sik Cemetery, Casablanca — Carré 7 (L), Row 3, Grave 23 (L-L3T23) · Probable ID (prob, no patronymic on stone): \"ESTHER BERDUGO NEE CHRIQUI 1904 - 24.8.62 (24 Av 5722)\"",
    },
  },
  "judah-chriqui-casablanca": {
    src: "/assets/tombstones/judah-chriqui-ben-msik.jpg",
    alt: {
      he: "מצבת יהודה שריקי (מועמד קצה חוט) בבית העלמין בן־מסיק בקזבלנקה",
      en: "Tombstone of Judah Chriqui (lead candidate) at Ben M'Sik Cemetery in Casablanca",
    },
    caption: {
      he: "בית העלמין בן־מסיק, קזבלנקה — Carré 3 (O), שורה 3, קבר 40 (O-L3T40) · מועמד קצה חוט (lead, אבן מכוסה חזזיות ללא ״בן שלמה״ קריא): ״JUDAH CHRIQUI · D. le 8 Juin 19[49] (י״א בסיוון תש״ט) à l'âge de [29/39?] ans״",
      en: "Ben M'Sik Cemetery, Casablanca — Carré 3 (O), Row 3, Grave 40 (O-L3T40) · Lead candidate (no legible patronymic): \"JUDAH CHRIQUI · Died June 8, 1949 (11 Sivan 5709), aged [29/39?]\"",
    },
  },
};

export function getPersonTombstonePhoto(personId: string): PersonTombstonePhoto | null {
  const entry = BY_PERSON_ID.get(personId);
  if (entry && entry.catalog.personId === personId && entry.catalog.tombstonePhoto) {
    return entry.catalog.tombstonePhoto;
  }
  return STANDALONE_TOMBSTONE_PHOTOS[personId] ?? null;
}
