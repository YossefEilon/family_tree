// Language support: Hebrew is the source language of the sheet data and the
// default UI language; English is an opt-in display layer on top of it.
// Every UI string must exist in BOTH dictionaries — lib/i18n.test.ts fails
// when a key is missing in either language.

export type Locale = "he" | "en";

export const LOCALES: readonly Locale[] = ["he", "en"];
export const DEFAULT_LOCALE: Locale = "he";
export const LOCALE_STORAGE_KEY = "family-tree-locale";
export const LOCALE_PARAM = "lang";

export const heStrings = {
  brandTitle: "משפחת אילון",
  brandSubtitle: "{count} בני משפחה בעץ",
  editBadge: "עריכה",
  viewCanvas: "מפת העץ",
  viewExplorer: "סייר משפחה",
  viewDirectory: "אלפון",
  viewStories: "סיפורי המשפחות",
  storiesTitle: "מסע השורשים — שושלות אלבז ואמזלג",
  viewSwitcherAria: "בחירת תצוגה",
  searchAria: "חיפוש בני משפחה",
  searchPlaceholder: "חיפוש בן משפחה לפי שם…",
  searchClear: "ניקוי חיפוש",
  searchNoResults: "לא נמצא בן משפחה בשם “{query}”",
  mobileSearchAria: "חיפוש בעץ המשפחה",
  mobileEventsAria: "אירועים וימי הולדת החודש",
  mobileMoreAria: "כלים ואפשרויות נוספות",
  newPerson: "אדם חדש",
  edit: "עריכה",
  exitEdit: "יציאה מעריכה",
  editTitle: "כניסה לניהול ועריכת העץ",
  exitEditTitle: "יציאה ממצב עריכה",
  helpAria: "עזרה והסבר על השימוש באתר",
  helpTitle: "איך מנווטים בעץ?",
  relationLabel: "בדיקת קשר",
  relationTitle: "בדיקת קשר משפחתי בין שני אנשים",
  eventsLabel: "אירועי החודש",
  eventsTitle: "אירועים וימי הולדת החודש",
  languageToggle: "Switch to English",
  languageToggleShort: "EN",
};

export type Strings = typeof heStrings;
export type StringKey = keyof Strings;

export const enStrings: Strings = {
  brandTitle: "Eilon Family",
  brandSubtitle: "{count} people in the tree",
  editBadge: "Editing",
  viewCanvas: "Tree Map",
  viewExplorer: "Family Explorer",
  viewDirectory: "Directory",
  viewStories: "Family Stories",
  storiesTitle: "Roots Journey — the Elbaz and Amzalag lines",
  viewSwitcherAria: "Choose view",
  searchAria: "Search family members",
  searchPlaceholder: "Search a family member by name…",
  searchClear: "Clear search",
  searchNoResults: "No family member named “{query}”",
  mobileSearchAria: "Search the family tree",
  mobileEventsAria: "This month's events and birthdays",
  mobileMoreAria: "More tools and options",
  newPerson: "New person",
  edit: "Edit",
  exitEdit: "Exit editing",
  editTitle: "Enter management to edit the tree",
  exitEditTitle: "Exit edit mode",
  helpAria: "Help and how to use this site",
  helpTitle: "How do I navigate the tree?",
  relationLabel: "Check relation",
  relationTitle: "Check the family relation between two people",
  eventsLabel: "This month's events",
  eventsTitle: "This month's events and birthdays",
  languageToggle: "מעבר לעברית",
  languageToggleShort: "עב",
};

export const STRINGS: Record<Locale, Strings> = { he: heStrings, en: enStrings };

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "he" || value === "en";
}

export function localeDir(locale: Locale): "rtl" | "ltr" {
  return locale === "he" ? "rtl" : "ltr";
}

/** ?lang= wins over the stored preference; anything invalid falls back to Hebrew. */
export function resolveLocale(
  param: string | null | undefined,
  stored: string | null | undefined,
): Locale {
  if (isLocale(param)) return param;
  if (isLocale(stored)) return stored;
  return DEFAULT_LOCALE;
}

/** Mirror the locale in a URL's search params: English is explicit
 *  (?lang=en), Hebrew (the default) leaves no ?lang= behind. Used for
 *  share links and in-app links so a copied link opens in the language
 *  it was copied in. */
export function withLocaleParam(params: URLSearchParams, locale: Locale): void {
  if (locale === DEFAULT_LOCALE) params.delete(LOCALE_PARAM);
  else params.set(LOCALE_PARAM, locale);
}

/** Translate a key, replacing {placeholders} from vars when given. */
export function translate(
  locale: Locale,
  key: StringKey,
  vars?: Record<string, string | number>,
): string {
  const template = STRINGS[locale][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}
