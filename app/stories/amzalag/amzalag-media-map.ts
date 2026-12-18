import type { Locale } from "@/lib/i18n";
import { PERSON_STORIES_CATALOG, type PersonStoryCatalogEntry } from "@/lib/person-stories";

export interface ChapterMediaPlate {
  src: string;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  /** Slugs of linked personal biographies in PERSON_STORIES_CATALOG */
  bioSlugs: string[];
}

export const AMZALAG_CHAPTER_MEDIA: Record<string, ChapterMediaPlate> = {
  "amzalag-ch1": {
    src: "/assets/person-stories/shlomo-salomon-chriqui/casablanca-mellah-hero.jpg",
    alt: {
      he: "איור מורשת של סמטת המלאח ההיסטורי בקזבלנקה בראשית המאה ה־20",
      en: "Heritage illustration of the historic Casablanca Mellah alleyway in the early 20th century",
    },
    caption: {
      he: "המלאח ההיסטורי בקזבלנקה — מושב שלמה ויאמנה שריקי (רח׳ רבי אליהו) ומשפחות אמזלג ושריקי",
      en: "Casablanca's historic Mellah — home of Shlomo & Yamna Chriqui (rue Rebi Eliaou) and the Amzallag & Chriqui families",
    },
    bioSlugs: ["shlomo-salomon-chriqui"],
  },
  "amzalag-ch2": {
    src: "/assets/person-stories/shlomo-salomon-chriqui/docs/casablanca-rue-du-mellah-postcard.jpg",
    alt: {
      he: "גלויה היסטורית של רחוב המלאח בקזבלנקה בראשית המאה ה־20",
      en: "Historical postcard of Rue du Mellah in Casablanca in the early 20th century",
    },
    caption: {
      he: "רחוב המלאח בקזבלנקה (גלויה היסטורית) — נוף ילדותם של משה (מוריס) אמזלג ופרלה שריקי",
      en: "Rue du Mellah, Casablanca (historical postcard) — childhood landscape of Moshe (Maurice) Amzallag and Perla Chriqui",
    },
    bioSlugs: [],
  },
  "amzalag-ch3": {
    src: "/assets/person-stories/shlomo-salomon-chriqui/docs/la-vigie-marocaine-1941-01-01-p4.jpg",
    alt: {
      he: "עמוד עיתון La Vigie marocaine מקזבלנקה, 1 בינואר 1941, בתקופת שלטון וישי",
      en: "Page from La Vigie marocaine newspaper in Casablanca, January 1, 1941, during Vichy rule",
    },
    caption: {
      he: "עיתונות קזבלנקה מינואר 1941 (שלטון וישי) — המתעדת גם את מכירת נכסי עיזבון סלומון שריקי בעיצומה של המלחמה",
      en: "Casablanca press from January 1941 (Vichy era) — also recording the judicial sale of Salomon Chriqui estate shares during WWII",
    },
    bioSlugs: [],
  },
  "amzalag-ch4": {
    src: "/assets/person-stories/shlomo-salomon-chriqui/docs/le-petit-marocain-1945-12-10-p2.jpg",
    alt: {
      he: "עמוד 2 של העיתון Le Petit Marocain מיום 10.12.1945 ובו מודעת האבל של יאמנה שריקי",
      en: "Page 2 of Le Petit Marocain from December 10, 1945, carrying Yamna Chriqui's obituary",
    },
    caption: {
      he: "Le Petit Marocain (10.12.1945): מודעת האבל של יאמנה בת דוד יוסף המאחדת את בני שריקי ומשפחות המחותנים בקזבלנקה",
      en: "Le Petit Marocain (Dec 10, 1945): obituary of Yamna bent David Youssef uniting the Chriqui sons and allied families in Casablanca",
    },
    bioSlugs: ["shlomo-salomon-chriqui"],
  },
  "amzalag-ch5": {
    src: "/assets/stories/amzalag-olim-27-12-1964.jpg",
    alt: {
      he: "רשימת העולים שהגיעו באוירון ב־27.12.1964 (ארכיון המדינה גל-15505/12, שורות 72–76: משפחת מוריס ופרלה אמזלג)",
      en: "Dec 27, 1964 airplane immigrant manifest (Israel State Archives GL-15505/12, lines 72–76: Maurice & Perla Amzallag family)",
    },
    caption: {
      he: "צילום מקורי מארכיון המדינה (גל-15505/12, 27.12.1964, שורות 72–76): מוריס (1925), פרלה (1930), חנניה (1953), אירן (1956) ויצחק (1960), תעודת עולה 239277 לטירת הכרמל",
      en: "Original Israel State Archives scan (GL-15505/12, Dec 27, 1964, lines 72–76): Maurice (1925), Perla (1930), Hanania (1953), Irene (1956) & Yitzhak (1960), cert. 239277 to Tirat Carmel",
    },
    bioSlugs: [],
  },
};

export const AMZALAG_BIO_SLUGS: readonly string[] = [
  "shlomo-salomon-chriqui",
];

export function getAmzalagPersonBios(): PersonStoryCatalogEntry[] {
  return AMZALAG_BIO_SLUGS.map((slug) =>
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
  bioSlug?: string;
}

export function getAmzalagTombstones(): ArchivalTombstone[] {
  return [
    {
      id: "tombstone-shalom-chriqui",
      src: "/assets/tombstones/shalom-chriqui-tirat-carmel.jpg",
      alt: {
        he: "מצבת שלום בן שלמה שריקי ז״ל בבית העלמין טירת הכרמל",
        en: "Tombstone of Shalom son of Shlomo Chriqui z\"l at Tirat Carmel Cemetery",
      },
      title: {
        he: "מצבת שלום בן שלמה שריקי ז״ל",
        en: "Tombstone of Shalom ben Shlomo Chriqui z\"l",
      },
      caption: {
        he: "בית העלמין טירת הכרמל — גוש תמר א׳, חלקה 1, שורה 13, מקום 17 · נפ׳ ב׳ באב התשכ״ח, בן 68 · CHRIQI CHALOM",
        en: "Tirat Carmel Cemetery — Block Tamar A, Plot 1, Row 13, Spot 17 · Passed 2 Av 5728, aged 68 · CHRIQI CHALOM",
      },
      location: {
        he: "טירת הכרמל, ישראל",
        en: "Tirat Carmel, Israel",
      },
      year: "1968 · תשכ״ח",
      bioSlug: "shlomo-salomon-chriqui",
    },
    {
      id: "tombstone-yosef-amzallag",
      src: "/assets/tombstones/yosef-amzallag-tirat-carmel.jpg",
      alt: {
        he: "מצבת יוסף אמזאלג בן משה ז״ל בבית העלמין טירת הכרמל",
        en: "Tombstone of Yosef Amzallag son of Moshe z\"l at Tirat Carmel Cemetery",
      },
      title: {
        he: "מצבת יוסף אמזאלג בן משה ז״ל",
        en: "Tombstone of Yosef Amzallag ben Moshe z\"l",
      },
      caption: {
        he: "בית העלמין טירת הכרמל — גוש תמר ב׳, חלקה 3, שורה 17, מקום 10 · נפ׳ ה׳ בשבט התשמ״ב, בגיל 89",
        en: "Tirat Carmel Cemetery — Block Tamar B, Plot 3, Row 17, Spot 10 · Passed 5 Shevat 5742, aged 89",
      },
      location: {
        he: "טירת הכרמל, ישראל",
        en: "Tirat Carmel, Israel",
      },
      year: "1982 · תשמ״ב",
    },
    {
      id: "tombstone-maurice-amzallag",
      src: "/assets/tombstones/maurice-amzallag-tirat-carmel.jpg",
      alt: {
        he: "מצבת מוריס (משה) אמזלג בן רחל ויוסף ז״ל בבית העלמין טירת הכרמל",
        en: "Tombstone of Maurice (Moshe) Amzallag son of Rachel & Yosef z\"l at Tirat Carmel Cemetery",
      },
      title: {
        he: "מצבת מוריס (משה) אמזלג ז״ל",
        en: "Tombstone of Maurice (Moshe) Amzallag z\"l",
      },
      caption: {
        he: "בית העלמין טירת הכרמל — גוש תמר ג, חלקה 4, שורה 3, מקום 3 · איש אציל וענו · כ״ב בטבת תשע״ו",
        en: "Tirat Carmel Cemetery — Block Tamar G, Plot 4, Row 3, Spot 3 · 22 Tevet 5776 (25.12.1925 – 3.1.2016)",
      },
      location: {
        he: "טירת הכרמל, ישראל",
        en: "Tirat Carmel, Israel",
      },
      year: "2016 · תשע״ו",
    },
    {
      id: "tombstone-perla-amzallag",
      src: "/assets/tombstones/perla-amzallag-tirat-carmel.jpg",
      alt: {
        he: "מצבת פרלה אמזלג בת סולטנה ושלום ז״ל בבית העלמין טירת הכרמל",
        en: "Tombstone of Perla Amzallag daughter of Sultana & Shalom z\"l at Tirat Carmel Cemetery",
      },
      title: {
        he: "מצבת פרלה אמזלג (לבית שריקי) ז״ל",
        en: "Tombstone of Perla Amzallag (née Chriqui) z\"l",
      },
      caption: {
        he: "בית העלמין טירת הכרמל — גוש רימון א, חלקה 1, שורה 25, מקום 14 · כ״ו בניסן תשפ״ו (20.10.1930 – 13.04.2026)",
        en: "Tirat Carmel Cemetery — Block Rimon A, Plot 1, Row 25, Spot 14 · 26 Nisan 5786 (20.10.1930 – 13.04.2026)",
      },
      location: {
        he: "טירת הכרמל, ישראל",
        en: "Tirat Carmel, Israel",
      },
      year: "2026 · תשפ״ו",
    },
    {
      id: "tombstone-yahia-chriqui",
      src: "/assets/tombstones/yahia-s-chriqui-ben-msik.jpg",
      alt: {
        he: "מצבת יחיא ש. שריקי בבית העלמין בן־מסיק בקזבלנקה",
        en: "Tombstone of Yahia S. Chriqui at Ben M'Sik Cemetery in Casablanca",
      },
      title: {
        he: "מצבת יחיא ש. שריקי (בן שלמה)",
        en: "Tombstone of Yahia S. Chriqui",
      },
      caption: {
        he: "בית העלמין בן־מסיק, קזבלנקה — Carré 5 (E), שורה 3, קבר 40 · כ״א באייר תשי״א (26.05.1951), בגיל 61",
        en: "Ben M'Sik Cemetery, Casablanca — Carré 5 (E), Row 3, Grave 40 · 21 Iyar 5711 (May 26, 1951), aged 61",
      },
      location: {
        he: "בן־מסיק, קזבלנקה",
        en: "Ben M'Sik, Casablanca",
      },
      year: "1951 · תשי״א",
      bioSlug: "shlomo-salomon-chriqui",
    },
  ];
}
