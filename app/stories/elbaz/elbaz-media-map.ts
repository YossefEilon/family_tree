import type { Locale } from "@/lib/i18n";
import { PERSON_STORIES_CATALOG, type PersonStoryCatalogEntry } from "@/lib/person-stories";

export interface ChapterMediaPlate {
  src: string;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  /** Slugs of linked personal biographies in PERSON_STORIES_CATALOG */
  bioSlugs: string[];
}

export const ELBAZ_CHAPTER_MEDIA: Record<string, ChapterMediaPlate> = {
  "elbaz-ch1": {
    src: "/assets/person-stories/moshe-yashan-elbaz/demnate-atlas-heritage.jpg",
    alt: {
      he: "שלוחות הרי האטלס הגבוה סמוך לדמנאת שבמרוקו",
      en: "High Atlas mountain foothills near Demnate, Morocco",
    },
    caption: {
      he: "דמנאת למרגלות הרי האטלס הגבוה — ערש חכמי ומקובלי משפחת אלבז במאה ה־19",
      en: "Demnate at the foot of the High Atlas — cradle of the Elbaz scholars and Kabbalists",
    },
    bioSlugs: ["moshe-yashan-elbaz"],
  },
  "elbaz-ch2": {
    src: "/assets/person-stories/avraham-nina-zenou/ghardaia-mzab-hero.jpg",
    alt: {
      he: "נווה המדבר גרדאיה בעמק המזאב, דרום אלג׳יריה",
      en: "The oasis city of Ghardaïa in the M'zab Valley, southern Algeria",
    },
    caption: {
      he: "עמק המזאב ונווה המדבר גרדאיה — מושב רבי יוסף וגמרא אלבז ומשפחות זנו־ביהי וסבן־בבי",
      en: "M'zab Valley and Ghardaïa — home of Rabbi Yosef & Gamra Elbaz and the Zenou-Bihi & Sebban-Babi families",
    },
    bioSlugs: ["avraham-nina-zenou", "yosef-elbaz"],
  },
  "elbaz-ch3": {
    src: "/assets/person-stories/bentzion-elbaz/aflou-overview.jpg",
    alt: {
      he: "עיירת ההרים אפלו ברכס ג׳בל עמור, אלג׳יריה",
      en: "The mountain town of Aflou in the Djebel Amour range, Algeria",
    },
    caption: {
      he: "אפלו ברכס ג׳בל עמור (1,400 מ׳) — מקום כהונתו של הרב בן ציון אלבז כ״אל־קאייד״",
      en: "Aflou in the Djebel Amour range (1,400 m) — seat of Rabbi Ben-Zion Elbaz's Al-Qaïd leadership",
    },
    bioSlugs: ["bentzion-elbaz", "najma-elbaz"],
  },
  "elbaz-ch4": {
    src: "/assets/person-stories/yosef-elbaz/demnate-jerusalem-hero.jpg",
    alt: {
      he: "איור מסע הכיסופים של רבי יוסף אלבז לירושלים והר הזיתים",
      en: "Illustration of Rabbi Yosef Elbaz's 1924 aliyah journey to Jerusalem and the Mount of Olives",
    },
    caption: {
      he: "מסע העלייה בגיל 80 (1924) מגרדאיה לנמל יפו ולעיר העתיקה בירושלים",
      en: "The 1924 journey at age 80 from Ghardaïa via Jaffa to Jerusalem's Old City",
    },
    bioSlugs: ["yosef-elbaz"],
  },
  "elbaz-ch5": {
    src: "/assets/person-stories/eliyahu-elbaz/aflou-hero.jpg",
    alt: {
      he: "רחובות עיירת אפלו באלג׳יריה בתקופת המחתרת הציונית",
      en: "Aflou, Algeria during the era of the clandestine Zionist underground",
    },
    caption: {
      he: "אפלו, נובמבר 1956 — זירת פעילות המחתרת הציונית ונפילתו של אליהו אלבז הי״ד",
      en: "Aflou, November 1956 — site of the Zionist underground and martyrdom of Eliyahu Elbaz hy\"d",
    },
    bioSlugs: ["eliyahu-elbaz"],
  },
  "elbaz-ch6": {
    src: "/assets/person-stories/najma-elbaz/ghardaia-watercolor.webp",
    alt: {
      he: "איור מורשת בצבעי מים לזכר נג׳מה אלבז ומשפחתה",
      en: "Watercolor heritage illustration honoring Najma Elbaz and her family",
    },
    caption: {
      he: "משורשי המדבר ועד ההתיישבות בקריית אתא, בני ברק וגבעת שמואל (1957 ואילך)",
      en: "From desert roots to settlement in Kiryat Ata, Bnei Brak, and Giv'at Shmuel (1957 onward)",
    },
    bioSlugs: ["najma-elbaz", "bentzion-elbaz"],
  },
};

export const ELBAZ_BIO_SLUGS: readonly string[] = [
  "moshe-yashan-elbaz",
  "yosef-elbaz",
  "avraham-nina-zenou",
  "bentzion-elbaz",
  "najma-elbaz",
  "eliyahu-elbaz",
];

export function getElbazPersonBios(): PersonStoryCatalogEntry[] {
  return ELBAZ_BIO_SLUGS.map((slug) =>
    PERSON_STORIES_CATALOG.find((entry) => entry.slug === slug),
  ).filter((entry): entry is PersonStoryCatalogEntry => Boolean(entry));
}

export interface ArchivalTombstone {
  id: string;
  src: string;
  alt: Record<Locale, string>;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
  location: Record<Locale, string>;
  year: string;
  bioSlug: string;
}

export function getElbazTombstones(): ArchivalTombstone[] {
  const yosef = PERSON_STORIES_CATALOG.find((e) => e.slug === "yosef-elbaz");
  const najma = PERSON_STORIES_CATALOG.find((e) => e.slug === "najma-elbaz");

  const items: ArchivalTombstone[] = [];
  if (yosef?.tombstonePhoto) {
    items.push({
      id: "tombstone-yosef",
      src: yosef.tombstonePhoto.src,
      alt: yosef.tombstonePhoto.alt,
      title: {
        he: "מצבת המקובל רבי יוסף אלבז זצ״ל",
        en: 'Tombstone of Kabbalist Rabbi Yosef Elbaz zt"l',
      },
      caption: yosef.tombstonePhoto.caption ?? {
        he: "מצבת המקובל רבי יוסף אלבז זצ״ל בהר הזיתים, ירושלים",
        en: 'Tombstone of Kabbalist Rabbi Yosef Elbaz zt"l on the Mount of Olives, Jerusalem',
      },
      location: {
        he: "הר הזיתים, ירושלים",
        en: "Mount of Olives, Jerusalem",
      },
      year: "1927 · תרפ״ח",
      bioSlug: "yosef-elbaz",
    });
  }
  if (najma?.tombstonePhoto) {
    items.push({
      id: "tombstone-najma",
      src: najma.tombstonePhoto.src,
      alt: najma.tombstonePhoto.alt,
      title: {
        he: "מצבת מרת נג׳מה אלבז לבית זנו ע״ה",
        en: "Tombstone of Najma Elbaz née Zenou",
      },
      caption: najma.tombstonePhoto.caption ?? {
        he: "מצבת מרת נג׳מה אלבז לבית זנו בבית החיים פוניבז׳, בני ברק",
        en: "Tombstone of Najma Elbaz née Zenou at Ponevezh Cemetery, Bnei Brak",
      },
      location: {
        he: "בית החיים פוניבז׳, בני ברק",
        en: "Ponevezh Cemetery, Bnei Brak",
      },
      year: "1982 · תשמ״ב",
      bioSlug: "najma-elbaz",
    });
  }
  return items;
}
