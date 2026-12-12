import type { Locale } from "./i18n";

export type WorldTimelineEventCategory = "history" | "family";

export type WorldTimelineEvent = {
  id: string;
  year: number;
  /** Optional end year for multi-year bands (e.g. 1939–1945). */
  endYear?: number;
  labelHe: string;
  labelEn: string;
  shortLabelHe?: string;
  shortLabelEn?: string;
  descriptionHe?: string;
  descriptionEn?: string;
  category: WorldTimelineEventCategory;
};

/**
 * Editable configuration of historical & family events displayed on the /world timeline slider.
 * Add, remove, or edit entries here; the slider ticks, jump chips, and playback captions update automatically.
 */
export const WORLD_TIMELINE_EVENTS: WorldTimelineEvent[] = [
  {
    id: "holocaust",
    year: 1939,
    endYear: 1945,
    labelHe: "השואה",
    labelEn: "The Holocaust",
    shortLabelHe: "שואה",
    shortLabelEn: "Holocaust",
    descriptionHe: "1939–1945 · מלחמת העולם השנייה והשואה באירופה",
    descriptionEn: "1939–1945 · World War II & the Holocaust in Europe",
    category: "history",
  },
  {
    id: "israel-independence",
    year: 1948,
    labelHe: "הקמת המדינה",
    labelEn: "Establishment of Israel",
    shortLabelHe: "קום המדינה",
    shortLabelEn: "Israel (1948)",
    descriptionHe: "1948 · הכרזת העצמאות ומלחמת העצמאות",
    descriptionEn: "1948 · Israeli Declaration of Independence",
    category: "history",
  },
  {
    id: "eliyahu-elbaz-aflou",
    year: 1956,
    labelHe: "רצח אליהו אלבז באפלו",
    labelEn: "Murder of Eliyahu Elbaz in Aflou",
    shortLabelHe: "אפלו (1956)",
    shortLabelEn: "Aflou (1956)",
    descriptionHe: "1956 · אפלו, אלג׳יריה",
    descriptionEn: "1956 · Aflou, Algeria",
    category: "family",
  },
  {
    id: "elbaz-algeria-departure",
    year: 1957,
    labelHe: "יציאת משפחת אלבז מאלג׳יריה",
    labelEn: "Elbaz Family Departure from Algeria",
    shortLabelHe: "יציאת אלג׳יריה",
    shortLabelEn: "Algeria (1957)",
    descriptionHe: "1957 · תחילת העזיבה מאלג׳יריה לצרפת ולישראל",
    descriptionEn: "1957 · Departure from Algeria to France and Israel",
    category: "family",
  },
  {
    id: "amzalag-morocco-aliyah",
    year: 1964,
    labelHe: "עליית משפחת אמזלג ממרוקו",
    labelEn: "Amzalag Family Aliyah from Morocco",
    shortLabelHe: "עליית אמזלג",
    shortLabelEn: "Amzalag (1964)",
    descriptionHe: "1964 · עלייה ממרוקו לישראל",
    descriptionEn: "1964 · Aliyah from Morocco to Israel",
    category: "family",
  },
];

export function timelineEventLabel(event: WorldTimelineEvent, locale: Locale): string {
  return locale === "en" ? event.labelEn : event.labelHe;
}

export function timelineEventShortLabel(event: WorldTimelineEvent, locale: Locale): string {
  if (locale === "en") return event.shortLabelEn ?? event.labelEn;
  return event.shortLabelHe ?? event.labelHe;
}

export function timelineEventDescription(event: WorldTimelineEvent, locale: Locale): string | undefined {
  return locale === "en" ? event.descriptionEn : event.descriptionHe;
}

export function timelineEventYearLabel(event: WorldTimelineEvent): string {
  return event.endYear && event.endYear !== event.year
    ? `${event.year}–${event.endYear}`
    : String(event.year);
}

/**
 * Returns events active at `year`.
 * - Range events match while `year` is inside `[event.year, event.endYear]`.
 * - Point events match `event.year` (or within `pointLeadWindow` years after `event.year` during playback).
 */
export function getActiveTimelineEvents(
  year: number | null,
  events: WorldTimelineEvent[] = WORLD_TIMELINE_EVENTS,
  pointTrailingWindow = 0
): WorldTimelineEvent[] {
  if (year === null) return [];
  return events.filter(ev => {
    if (ev.endYear !== undefined && ev.endYear > ev.year) {
      return year >= ev.year && year <= ev.endYear;
    }
    return year >= ev.year && year <= ev.year + pointTrailingWindow;
  });
}
