import type { Locale } from "./i18n";

export type StoryId = "elbaz_amzalag" | "podlowski" | "eissenstat";

export interface StoryCatalogEntry {
  id: StoryId;
  theme: "warm" | "slate" | "emerald";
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
    eyebrow: {
      he: "5 דורות · פולין · אשרה #1981 · ארה״ב · ישראל",
      en: "5 Generations · Poland · Visa #1981 · USA · Israel",
    },
    title: {
      he: "משפחת פודלובסקי מבלחטוב",
      en: "The Podlowski Family of Bełchatów",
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
    eyebrow: {
      he: "6 דורות · בלארוס · ליטא · רוצ׳סטר · ירושלים",
      en: "6 Generations · Belarus · Lithuania · Rochester · Jerusalem",
    },
    title: {
      he: "משפחת אייזנשטט מרוצ׳סטר",
      en: "The Eissenstat Family of Rochester",
    },
    subtitle: {
      he: "מפאריץ׳ ורדושקוביצ׳י ועד 70 שנות נישואין",
      en: "From Paryčy & Radoshkovichi to 70 Years of Marriage",
    },
    metaChips: {
      he: ["5 פרקים", "50 דמויות", "64 מקורות"],
      en: ["5 Chapters", "50 Figures", "64 Sources"],
    },
    editable: false,
  },
] as const;

export function parseStoryId(value: string | null | undefined): StoryId {
  if (value === "podlowski") return "podlowski";
  if (value === "eissenstat") return "eissenstat";
  return "elbaz_amzalag";
}

export function getStoryCatalogEntry(id: StoryId): StoryCatalogEntry {
  return STORIES_CATALOG.find((s) => s.id === id) ?? STORIES_CATALOG[0];
}
