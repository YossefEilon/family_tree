import type { Locale } from "./i18n";

export type StoryId = "elbaz_amzalag" | "podlowski" | "eissenstat";

export interface StoryCatalogEntry {
  id: StoryId;
  theme: "warm" | "slate" | "emerald";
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
    id: "elbaz_amzalag",
    theme: "warm",
    coverSrc: "/assets/stories/cover-elbaz-amzaleg.webp",
    coverAlt: {
      he: "איור מורשת של שושלות אלבז ואמזלג במרוקו ואלג׳יריה",
      en: "Heritage illustration of the Elbaz and Amzallag dynasties in Morocco and Algeria",
    },
    eyebrow: {
      he: "7 דורות · מרוקו · אלג׳יריה · ישראל",
      en: "7 Generations · Morocco · Algeria · Israel",
    },
    title: {
      he: "שושלות אלבז ואמזלג",
      en: "Elbaz & Amzallag Dynasties",
    },
    subtitle: {
      he: "דמנאת, גרדאיה, אפלו וקזבלנקה",
      en: "Demnate, Ghardaïa, Aflou & Casablanca",
    },
    metaChips: {
      he: ["11 פרקים", "6 תחנות", "שרשרת שמות"],
      en: ["11 Chapters", "6 Stations", "Name Chains"],
    },
    editable: true,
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
      he: ["6 פרקים", "קיר זיכרון", "32 מקורות"],
      en: ["6 Chapters", "Memorial Wall", "32 Sources"],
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
  if (value === "podlowski" || value === "pudlowski") return "podlowski";
  if (value === "eissenstat") return "eissenstat";
  return "elbaz_amzalag";
}

export function getStoryCatalogEntry(id: StoryId): StoryCatalogEntry {
  return STORIES_CATALOG.find((s) => s.id === id) ?? STORIES_CATALOG[0];
}
