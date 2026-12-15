import { describe, expect, it } from "vitest";
import {
  buildUsageVisitRecords,
  isLikelyBotUserAgent,
  normalizeUsagePath,
  parseUsageVisits,
  summarizeUsageVisits,
  usageBatchInputSchema,
} from "./usage";

describe("usage tracking schema and helpers", () => {
  it("normalizes paths by stripping query strings, hashes, and trailing slashes", () => {
    expect(normalizeUsagePath("/canvas/?person=123#top")).toBe("/canvas");
    expect(normalizeUsagePath("/stories///people/yosef-elbaz/")).toBe("/stories/people/yosef-elbaz");
    expect(normalizeUsagePath("/")).toBe("/");
  });

  it("validates a visit batch and rejects non-root paths", () => {
    const valid = usageBatchInputSchema.safeParse({
      visits: [
        {
          path: "/stories?lang=en",
          locale: "en",
          device: "mobile",
          referrerHost: "Google.com",
          visitorName: "  דוד\tאלבז\n",
          sessionHash: "abc123_xyz",
          timestamp: "2026-12-14T10:00:00.000Z",
        },
      ],
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.visits[0].path).toBe("/stories");
      expect(valid.data.visits[0].referrerHost).toBe("google.com");
      expect(valid.data.visits[0].visitorName).toBe("דוד אלבז");
    }

    const invalid = usageBatchInputSchema.safeParse({
      visits: [
        {
          path: "https://evil.example/phish",
          locale: "he",
          device: "desktop",
          sessionHash: "abc123_xyz",
        },
      ],
    });
    expect(invalid.success).toBe(false);
  });

  it("filters out /api paths when building records and parses sheet rows", () => {
    let seq = 0;
    const records = buildUsageVisitRecords(
      [
        { path: "/api/usage", locale: "he", device: "desktop", sessionHash: "sess-1" },
        { path: "/world", locale: "he", device: "mobile", sessionHash: "sess-1" },
      ],
      () => `id-${++seq}`,
      new Date("2026-12-14T12:00:00.000Z"),
      { country: "IL", city: "Tel%20Aviv" },
    );

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "id-1",
      date: "2026-12-14",
      path: "/world",
      locale: "he",
      device: "mobile",
      country: "IL",
      city: "Tel Aviv",
      sessionHash: "sess-1",
    });

    const parsed = parseUsageVisits([
      records[0],
      { path: "invalid", locale: "he", device: "desktop", sessionHash: "x" },
    ]);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].path).toBe("/world");
  });

  it("summarizes visits by date range, page, locale, device, and referrer", () => {
    const visits = parseUsageVisits([
      {
        id: "1",
        timestamp: "2026-12-01T10:00:00.000Z",
        date: "2026-12-01",
        path: "/canvas",
        locale: "he",
        device: "desktop",
        sessionHash: "s-old",
      },
      {
        id: "2",
        timestamp: "2026-12-13T10:00:00.000Z",
        date: "2026-12-13",
        path: "/canvas",
        locale: "he",
        device: "mobile",
        country: "IL",
        city: "Haifa",
        referrerHost: "whatsapp.com",
        visitorName: "דוד אלבז",
        sessionHash: "s-1",
      },
      {
        id: "3",
        timestamp: "2026-12-14T11:00:00.000Z",
        date: "2026-12-14",
        path: "/stories",
        locale: "en",
        device: "mobile",
        visitorName: "דוד אלבז",
        sessionHash: "s-1",
      },
      {
        id: "4",
        timestamp: "2026-12-14T12:00:00.000Z",
        date: "2026-12-14",
        path: "/canvas",
        locale: "he",
        device: "desktop",
        sessionHash: "s-2",
      },
    ]);

    const last7 = summarizeUsageVisits(visits, 7, new Date("2026-12-14T15:00:00.000Z"));
    expect(last7.totalViews).toBe(3);
    expect(last7.uniqueSessions).toBe(2);
    expect(last7.englishSharePercent).toBe(33);
    expect(last7.byLocale).toEqual({ he: 2, en: 1 });
    expect(last7.byDevice).toEqual({ mobile: 2, desktop: 1, tablet: 0 });
    expect(last7.topPages[0]).toEqual({
      path: "/canvas",
      views: 2,
      uniqueSessions: 2,
      sharePercent: 67,
    });
    expect(last7.dailySeries).toEqual([
      { date: "2026-12-13", views: 1, uniqueSessions: 1 },
      { date: "2026-12-14", views: 2, uniqueSessions: 2 },
    ]);
    expect(last7.topReferrers).toEqual([{ host: "whatsapp.com", views: 1 }]);
    expect(last7.topLocations).toEqual([{ label: "Haifa, IL", country: "IL", city: "Haifa", views: 1 }]);
    expect(last7.topVisitors).toEqual([{ name: "דוד אלבז", views: 2, uniqueSessions: 1 }]);
  });

  it("detects common crawler user agents", () => {
    expect(isLikelyBotUserAgent("Googlebot/2.1")).toBe(true);
    expect(isLikelyBotUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe(false);
  });
});
