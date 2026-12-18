import type { Locale } from "./i18n";

export type StoryId = "elbaz" | "amzalag" | "podlowski" | "eissenstat";

export interface StoryCatalogEntry {
  id: StoryId;
  theme: "warm" | "cobalt" | "slate" | "emerald";
  coverSrc: string;
  coverAlt: Record<Locale, string>;
  eyebrow: Record<Locale, string>;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  metaChips: Record<Locale, string[]>;
  editable: boolean;
}

export const STORIES_CATALOG: readonly StoryCatalogEntry[] = [
  {
    id: "elbaz",
    theme: "warm",
    coverSrc: "/assets/stories/cover-elbaz-amzaleg.webp",
    coverAlt: {
      he: "איור מורשת של שושלת אלבז וזנו מדמנאת, גרדאיה ואפלו",
      en: "Heritage illustration of the Elbaz and Zenou dynasty in Demnate, Ghardaïa, and Aflou",
    },
    eyebrow: {
      he: "7 דורות · דמנאת · גרדאיה · אפלו · ישראל",
      en: "7 Generations · Demnate · Ghardaïa · Aflou · Israel",
    },
    title: {
      he: "שושלת אלבז וזנו",
      en: "The Elbaz & Zenou Dynasty",
    },
    subtitle: {
      he: "ממקובלי דמנאת, אל נווה המדבר גרדאיה, ה״אל־קאייד״ באפלו ועד קריית אתא וירושלים",
      en: "From Demnate's Kabbalists and Ghardaïa to Aflou's Al-Qaïd, Kiryat Ata, and Jerusalem",
    },
    metaChips: {
      he: ["6 פרקים", "14 דמויות", "12 מקורות"],
      en: ["6 Chapters", "14 Figures", "12 Sources"],
    },
    editable: false,
  },
  {
    id: "amzalag",
    theme: "cobalt",
    coverSrc: "/assets/stories/cover-amzalag-casablanca.webp",
    coverAlt: {
      he: "איור מורשת של שושלת אמזלג ושריקי מקזבלנקה, מרוקו",
      en: "Heritage illustration of the Amzallag and Chriqui dynasty of Casablanca, Morocco",
    },
    eyebrow: {
      he: "5 דורות · ספרד · מרוקו · קזבלנקה · ישראל",
      en: "5 Generations · Spain · Morocco · Casablanca · Israel",
    },
    title: {
      he: "שושלת אמזלג ושריקי",
      en: "The Amzallag & Chriqui Dynasty",
    },
    subtitle: {
      he: "מצורפי מרוקו ומגורשי ספרד אל קזבלנקה, ימי וישי ומבצע יכין (1964)",
      en: "From Moroccan Silversmiths & Spanish Exiles to Casablanca, Vichy & Operation Yachin (1964)",
    },
    metaChips: {
      he: ["5 פרקים", "6 דמויות", "12 מקורות"],
      en: ["5 Chapters", "6 Figures", "12 Sources"],
    },
    editable: false,
  },
  {
    id: "podlowski",
    theme: "slate",
    coverSrc: "/assets/stories/cover-podolowski-belchatow.webp",
    coverAlt: {
      he: "איור מורשת של משפחת פודלובסקי מבלחטוב בפולין",
      en: "Heritage illustration of the Pudlowski family of Bełchatów, Poland",
    },
    eyebrow: {
      he: "5 דורות · פולין · אשרה #1981 · ארה״ב · ישראל",
      en: "5 Generations · Poland · Visa #1981 · USA · Israel",
    },
    title: {
      he: "משפחת פודלובסקי מבלחטוב",
      en: "The Pudlowski Family of Bełchatów",
    },
    subtitle: {
      he: "מחצר האדמו״ר מגור ועד אשרת סוגיהארה #1981",
      en: "From the Gerer Rebbe's Court to Sugihara Visa #1981",
    },
    metaChips: {
      he: ["6 פרקים", "קיר זיכרון", "38 מקורות"],
      en: ["6 Chapters", "Memorial Wall", "38 Sources"],
    },
    editable: false,
  },
  {
    id: "eissenstat",
    theme: "emerald",
    coverSrc: "/assets/stories/cover-eissenstat-rochester.webp",
    coverAlt: {
      he: "איור מורשת של משפחת אייזנשטט מרוצ׳סטר",
      en: "Heritage illustration of the Eissenstat family of Rochester",
    },
    eyebrow: {
      he: "7 דורות · בלארוס · ליטא · רוצ׳סטר · ירושלים",
      en: "7 Generations · Belarus · Lithuania · Rochester · Jerusalem",
    },
    title: {
      he: "משפחת אייזנשטט מרוצ׳סטר",
      en: "The Eissenstat Family of Rochester",
    },
    subtitle: {
      he: "משטארף (1827) ועד בן 103 ושני זוגות של 70 שנות נישואין",
      en: "From Starf (1827) to Age 103 & Two 70-Year Marriages",
    },
    metaChips: {
      he: ["5 פרקים", "197 דמויות", "81 מקורות"],
      en: ["5 Chapters", "197 People", "81 Sources"],
    },
    editable: false,
  },
] as const;

export function parseStoryId(value: string | null | undefined): StoryId {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "amzalag" || normalized === "amzallag" || normalized === "amzaleg") {
    return "amzalag";
  }
  if (normalized === "podlowski" || normalized === "pudlowski") {
    return "podlowski";
  }
  if (normalized === "eissenstat") {
    return "eissenstat";
  }
  return "elbaz";
}

export function getStoryCatalogEntry(id: StoryId): StoryCatalogEntry {
  return STORIES_CATALOG.find((s) => s.id === id) ?? STORIES_CATALOG[0];
}
