import { z } from "zod";

export const USAGE_LOCALES = ["he", "en"] as const;
export type UsageLocale = (typeof USAGE_LOCALES)[number];

export const USAGE_DEVICES = ["mobile", "desktop", "tablet"] as const;
export type UsageDevice = (typeof USAGE_DEVICES)[number];

export type UsageRangeDays = 7 | 30 | 90 | "all";

export function normalizeUsagePath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/")) return "/";
  const withoutHash = trimmed.split("#")[0] ?? "/";
  const withoutQuery = withoutHash.split("?")[0] ?? "/";
  const collapsed = withoutQuery.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  const normalized = collapsed || "/";
  return normalized.slice(0, 200);
}

export function sanitizeReferrerHost(rawHost: string | null | undefined): string | undefined {
  if (!rawHost) return undefined;
  const trimmed = rawHost.trim().toLowerCase();
  if (!trimmed || trimmed.length > 120) return undefined;
  if (!/^[a-z0-9.-]+$/.test(trimmed)) return undefined;
  return trimmed;
}

export function sanitizeVisitorName(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120).trim();
  return cleaned || undefined;
}

export const usageVisitInputSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((value) => value.startsWith("/"), "Path must start with /")
    .transform(normalizeUsagePath),
  locale: z.enum(USAGE_LOCALES),
  device: z.enum(USAGE_DEVICES),
  referrerHost: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => sanitizeReferrerHost(value)),
  visitorName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => sanitizeVisitorName(value)),
  sessionHash: z
    .string()
    .trim()
    .min(6)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  timestamp: z.string().datetime({ offset: true }).optional(),
});

export type UsageVisitInput = z.input<typeof usageVisitInputSchema>;
export type UsageVisitParsed = z.infer<typeof usageVisitInputSchema>;

export const usageBatchInputSchema = z.object({
  visits: z.array(usageVisitInputSchema).min(1).max(25),
});

export interface UsageVisit {
  id: string;
  timestamp: string;
  date: string;
  path: string;
  locale: UsageLocale;
  device: UsageDevice;
  country?: string;
  city?: string;
  referrerHost?: string;
  visitorName?: string;
  sessionHash: string;
}

export interface UsageGeo {
  country?: string;
  city?: string;
}

export interface UsageLocationStat {
  label: string;
  country?: string;
  city?: string;
  views: number;
}

export interface UsagePageStat {
  path: string;
  views: number;
  uniqueSessions: number;
  sharePercent: number;
}

export interface UsageDailyPoint {
  date: string;
  views: number;
  uniqueSessions: number;
}

export interface UsageReferrerStat {
  host: string;
  views: number;
}

export interface UsageVisitorStat {
  name: string;
  views: number;
  uniqueSessions: number;
}

export interface UsageSummary {
  totalViews: number;
  uniqueSessions: number;
  englishSharePercent: number;
  topPages: UsagePageStat[];
  dailySeries: UsageDailyPoint[];
  byLocale: Record<UsageLocale, number>;
  byDevice: Record<UsageDevice, number>;
  topReferrers: UsageReferrerStat[];
  topLocations: UsageLocationStat[];
  topVisitors: UsageVisitorStat[];
}

export function sanitizeGeoField(value: unknown, maxLen = 80): string | undefined {
  if (typeof value !== "string") return undefined;
  let cleaned = value.trim();
  if (!cleaned) return undefined;
  if (cleaned.includes("%")) {
    try {
      cleaned = decodeURIComponent(cleaned).trim();
    } catch {
      // Keep original string if percent-encoding is malformed
    }
  }
  cleaned = cleaned.replace(/[\r\n\t]+/g, " ").slice(0, maxLen).trim();
  if (!cleaned || cleaned === "XX" || cleaned === "T1" || cleaned === "unknown") return undefined;
  return cleaned;
}

const BOT_UA_PATTERN =
  /(?:googlebot|bingbot|yandexbot|applebot|telegrambot|slackbot|discordbot|\bbot\b|crawler|spider|slurp|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp|bingpreview)/i;

export function isLikelyBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}

export function isTrackableAppPath(path: string): boolean {
  const normalized = normalizeUsagePath(path);
  return !normalized.startsWith("/api") && !normalized.startsWith("/_next");
}

function toIsoDate(isoTimestamp: string): string {
  return isoTimestamp.slice(0, 10);
}

export function buildUsageVisitRecords(
  inputs: UsageVisitInput[],
  createId: () => string,
  fallbackNow: Date = new Date(),
  geo?: UsageGeo,
): UsageVisit[] {
  const fallbackIso = fallbackNow.toISOString();
  const country = sanitizeGeoField(geo?.country, 40);
  const city = sanitizeGeoField(geo?.city, 80);
  return inputs
    .filter((item) => isTrackableAppPath(item.path))
    .map((item) => {
      const timestamp = item.timestamp ?? fallbackIso;
      const referrerHost = sanitizeReferrerHost(item.referrerHost);
      const visitorName = sanitizeVisitorName(item.visitorName);
      return {
        id: createId(),
        timestamp,
        date: toIsoDate(timestamp),
        path: normalizeUsagePath(item.path),
        locale: item.locale,
        device: item.device,
        ...(country ? { country } : {}),
        ...(city ? { city } : {}),
        ...(referrerHost ? { referrerHost } : {}),
        ...(visitorName ? { visitorName } : {}),
        sessionHash: item.sessionHash,
      };
    });
}

function normalizeSheetTimestamp(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return null;
}

export function parseUsageVisits(raw: unknown): UsageVisit[] {
  if (!Array.isArray(raw)) return [];
  const visits: UsageVisit[] = [];

  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const record = row as Record<string, unknown>;
    const timestamp = normalizeSheetTimestamp(record.timestamp);
    const rawPath = typeof record.path === "string" ? record.path : "";
    const locale = record.locale === "en" ? "en" : record.locale === "he" ? "he" : null;
    const device =
      record.device === "mobile" || record.device === "desktop" || record.device === "tablet"
        ? record.device
        : null;
    const sessionHash = typeof record.sessionHash === "string" ? record.sessionHash.trim() : "";

    if (!timestamp || !rawPath.startsWith("/") || !locale || !device || !sessionHash) {
      continue;
    }

    const id = typeof record.id === "string" && record.id.trim() ? record.id.trim() : `${timestamp}-${sessionHash}`;
    const rawDate = typeof record.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.date.trim())
      ? record.date.trim()
      : toIsoDate(timestamp);
    const referrerHost =
      typeof record.referrerHost === "string" ? sanitizeReferrerHost(record.referrerHost) : undefined;
    const visitorName = sanitizeVisitorName(record.visitorName);
    const country = sanitizeGeoField(record.country, 40);
    const city = sanitizeGeoField(record.city, 80);

    visits.push({
      id,
      timestamp,
      date: rawDate,
      path: normalizeUsagePath(rawPath),
      locale,
      device,
      ...(country ? { country } : {}),
      ...(city ? { city } : {}),
      ...(referrerHost ? { referrerHost } : {}),
      ...(visitorName ? { visitorName } : {}),
      sessionHash,
    });
  }

  return visits;
}

export function parseUsageRangeDays(value: string | null | undefined): UsageRangeDays {
  if (value === "7") return 7;
  if (value === "90") return 90;
  if (value === "all") return "all";
  return 30;
}

export function summarizeUsageVisits(
  visits: UsageVisit[],
  rangeDays: UsageRangeDays = 30,
  now: Date = new Date(),
): UsageSummary {
  const cutoffDate =
    rangeDays === "all"
      ? null
      : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (rangeDays - 1)))
          .toISOString()
          .slice(0, 10);

  const filtered = cutoffDate ? visits.filter((visit) => visit.date >= cutoffDate) : visits;

  const sessionSet = new Set<string>();
  const byLocale: Record<UsageLocale, number> = { he: 0, en: 0 };
  const byDevice: Record<UsageDevice, number> = { mobile: 0, desktop: 0, tablet: 0 };
  const pageMap = new Map<string, { views: number; sessions: Set<string> }>();
  const dailyMap = new Map<string, { views: number; sessions: Set<string> }>();
  const referrerMap = new Map<string, number>();
  const locationMap = new Map<string, UsageLocationStat>();
  const visitorMap = new Map<string, { views: number; sessions: Set<string> }>();

  for (const visit of filtered) {
    sessionSet.add(visit.sessionHash);
    byLocale[visit.locale] += 1;
    byDevice[visit.device] += 1;

    let pageEntry = pageMap.get(visit.path);
    if (!pageEntry) {
      pageEntry = { views: 0, sessions: new Set() };
      pageMap.set(visit.path, pageEntry);
    }
    pageEntry.views += 1;
    pageEntry.sessions.add(visit.sessionHash);

    let dayEntry = dailyMap.get(visit.date);
    if (!dayEntry) {
      dayEntry = { views: 0, sessions: new Set() };
      dailyMap.set(visit.date, dayEntry);
    }
    dayEntry.views += 1;
    dayEntry.sessions.add(visit.sessionHash);

    if (visit.referrerHost) {
      referrerMap.set(visit.referrerHost, (referrerMap.get(visit.referrerHost) ?? 0) + 1);
    }

    if (visit.visitorName) {
      let visitorEntry = visitorMap.get(visit.visitorName);
      if (!visitorEntry) {
        visitorEntry = { views: 0, sessions: new Set() };
        visitorMap.set(visit.visitorName, visitorEntry);
      }
      visitorEntry.views += 1;
      visitorEntry.sessions.add(visit.sessionHash);
    }

    if (visit.country || visit.city) {
      const label = visit.city && visit.country
        ? `${visit.city}, ${visit.country}`
        : visit.city ?? visit.country ?? "";
      if (label) {
        const existing = locationMap.get(label);
        if (existing) {
          existing.views += 1;
        } else {
          locationMap.set(label, {
            label,
            ...(visit.country ? { country: visit.country } : {}),
            ...(visit.city ? { city: visit.city } : {}),
            views: 1,
          });
        }
      }
    }
  }

  const totalViews = filtered.length;
  const topPages: UsagePageStat[] = Array.from(pageMap.entries())
    .map(([path, entry]) => ({
      path,
      views: entry.views,
      uniqueSessions: entry.sessions.size,
      sharePercent: totalViews > 0 ? Math.round((entry.views / totalViews) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path));

  const dailySeries: UsageDailyPoint[] = Array.from(dailyMap.entries())
    .map(([date, entry]) => ({
      date,
      views: entry.views,
      uniqueSessions: entry.sessions.size,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const topReferrers: UsageReferrerStat[] = Array.from(referrerMap.entries())
    .map(([host, views]) => ({ host, views }))
    .sort((a, b) => b.views - a.views || a.host.localeCompare(b.host))
    .slice(0, 10);

  const topLocations: UsageLocationStat[] = Array.from(locationMap.values())
    .sort((a, b) => b.views - a.views || a.label.localeCompare(b.label))
    .slice(0, 10);

  const topVisitors: UsageVisitorStat[] = Array.from(visitorMap.entries())
    .map(([name, entry]) => ({
      name,
      views: entry.views,
      uniqueSessions: entry.sessions.size,
    }))
    .sort((a, b) => b.views - a.views || a.name.localeCompare(b.name))
    .slice(0, 10);

  return {
    totalViews,
    uniqueSessions: sessionSet.size,
    englishSharePercent: totalViews > 0 ? Math.round((byLocale.en / totalViews) * 100) : 0,
    topPages,
    dailySeries,
    byLocale,
    byDevice,
    topReferrers,
    topLocations,
    topVisitors,
  };
}
