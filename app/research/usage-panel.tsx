"use client";

import { useCallback, useEffect, useState } from "react";
import type { UsageRangeDays, UsageSummary, UsageVisit } from "@/lib/usage";
import { useLanguage } from "../language-provider";

interface UsageApiResponse {
  summary: UsageSummary;
  totalStored: number;
  recentVisits: UsageVisit[];
}

export interface UsagePanelProps {
  canEdit: boolean;
}

const RANGE_OPTIONS: UsageRangeDays[] = [7, 30, 90, "all"];

export function UsagePanel({ canEdit }: UsagePanelProps) {
  const { locale, t } = useLanguage();
  const [range, setRange] = useState<UsageRangeDays>(30);
  const [data, setData] = useState<UsageApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsage = useCallback(
    async (selectedRange: UsageRangeDays) => {
      if (!canEdit) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/usage?days=${selectedRange}`, { cache: "no-store" });
        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || `HTTP ${response.status}`);
        }
        const payload = (await response.json()) as UsageApiResponse;
        setData(payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.research.usage.loadError);
      } finally {
        setLoading(false);
      }
    },
    [canEdit, t.research.usage.loadError],
  );

  useEffect(() => {
    void loadUsage(range);
  }, [loadUsage, range]);

  const u = t.research.usage;
  const summary = data?.summary;
  const maxDailyViews = summary?.dailySeries.reduce((max, point) => Math.max(max, point.views), 0) ?? 0;

  const rangeLabel = (option: UsageRangeDays) => {
    if (option === 7) return u.range7;
    if (option === 30) return u.range30;
    if (option === 90) return u.range90;
    return u.rangeAll;
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-US", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 16).replace("T", " ");
    }
  };

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-usage-toolbar">
          <div>
            <span className="research-vault-admin-badge">{u.adminBadge}</span>
            <p className="research-usage-subtitle">{u.subtitle}</p>
          </div>
          <div className="research-mode-pills">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={String(option)}
                type="button"
                className={`research-pill${range === option ? " active" : ""}`}
                onClick={() => setRange(option)}
              >
                {rangeLabel(option)}
              </button>
            ))}
            <button
              type="button"
              className="research-pill"
              onClick={() => void loadUsage(range)}
              disabled={loading}
            >
              {u.refresh}
            </button>
          </div>
        </div>
      </div>

      {loading && !data && (
        <div className="research-panel-card">
          <p className="research-empty">{u.loading}</p>
        </div>
      )}

      {error && (
        <div className="research-panel-card">
          <p className="research-empty">{error}</p>
          <div>
            <button type="button" className="research-pill active" onClick={() => void loadUsage(range)}>
              {u.retry}
            </button>
          </div>
        </div>
      )}

      {summary && summary.totalViews === 0 && !loading && (
        <div className="research-panel-card">
          <p className="research-empty">{u.empty}</p>
        </div>
      )}

      {summary && summary.totalViews > 0 && (
        <>
          <div className="research-kpi-grid">
            <div className="research-kpi-card">
              <span className="research-kpi-label">{u.kpiViews}</span>
              <strong className="research-kpi-value indigo">{summary.totalViews}</strong>
            </div>
            <div className="research-kpi-card">
              <span className="research-kpi-label">{u.kpiSessions}</span>
              <strong className="research-kpi-value indigo">{summary.uniqueSessions}</strong>
            </div>
            <div className="research-kpi-card">
              <span className="research-kpi-label">{u.kpiTopPage}</span>
              <strong className="research-kpi-value gold" dir="ltr">
                {summary.topPages[0]?.path ?? "—"}
              </strong>
            </div>
            <div className="research-kpi-card">
              <span className="research-kpi-label">{u.kpiEnglishShare}</span>
              <strong className="research-kpi-value">{summary.englishSharePercent}%</strong>
            </div>
          </div>

          {summary.dailySeries.length > 0 && (
            <div className="research-panel-card">
              <h3>{u.dailyTitle}</h3>
              <div className="research-usage-bars" role="list" aria-label={u.dailyTitle}>
                {summary.dailySeries.map((point) => {
                  const heightPct = maxDailyViews > 0 ? Math.max(8, Math.round((point.views / maxDailyViews) * 100)) : 8;
                  return (
                    <div
                      key={point.date}
                      className="research-usage-bar-col"
                      role="listitem"
                      title={`${point.date}: ${point.views} (${point.uniqueSessions})`}
                    >
                      <span className="research-usage-bar-count">{point.views}</span>
                      <div className="research-usage-bar-track">
                        <div className="research-usage-bar-fill" style={{ height: `${heightPct}%` }} />
                      </div>
                      <span className="research-usage-bar-date" dir="ltr">
                        {point.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="research-usage-grid">
            <div className="research-panel-card">
              <h3>{u.topPagesTitle}</h3>
              <div className="research-usage-table-wrap">
                <table className="research-usage-table">
                  <thead>
                    <tr>
                      <th>{u.colPath}</th>
                      <th>{u.colViews}</th>
                      <th>{u.colSessions}</th>
                      <th>{u.colShare}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.topPages.map((page) => (
                      <tr key={page.path}>
                        <td dir="ltr" className="research-usage-mono">
                          {page.path}
                        </td>
                        <td>{page.views}</td>
                        <td>{page.uniqueSessions}</td>
                        <td>{page.sharePercent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="research-panel-card">
              <h3>{u.localeTitle}</h3>
              <div className="research-usage-kv-list">
                <div className="research-usage-kv">
                  <span>{u.hebrew}</span>
                  <strong>{summary.byLocale.he}</strong>
                </div>
                <div className="research-usage-kv">
                  <span>{u.english}</span>
                  <strong>{summary.byLocale.en}</strong>
                </div>
              </div>

              <h3>{u.deviceTitle}</h3>
              <div className="research-usage-kv-list">
                <div className="research-usage-kv">
                  <span>{u.mobile}</span>
                  <strong>{summary.byDevice.mobile}</strong>
                </div>
                <div className="research-usage-kv">
                  <span>{u.desktop}</span>
                  <strong>{summary.byDevice.desktop}</strong>
                </div>
                <div className="research-usage-kv">
                  <span>{u.tablet}</span>
                  <strong>{summary.byDevice.tablet}</strong>
                </div>
              </div>

              {summary.topLocations.length > 0 && (
                <>
                  <h3>{u.locationsTitle}</h3>
                  <div className="research-usage-kv-list">
                    {summary.topLocations.map((loc) => (
                      <div key={loc.label} className="research-usage-kv">
                        <span dir="ltr" className="research-usage-mono">
                          {loc.label}
                        </span>
                        <strong>{loc.views}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {summary.topVisitors.length > 0 && (
                <>
                  <h3>{u.visitorsTitle}</h3>
                  <div className="research-usage-kv-list">
                    {summary.topVisitors.map((visitor) => (
                      <div key={visitor.name} className="research-usage-kv">
                        <span>{visitor.name}</span>
                        <strong>{visitor.views}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {summary.topReferrers.length > 0 && (
                <>
                  <h3>{u.referrersTitle}</h3>
                  <div className="research-usage-kv-list">
                    {summary.topReferrers.map((ref) => (
                      <div key={ref.host} className="research-usage-kv">
                        <span dir="ltr" className="research-usage-mono">
                          {ref.host}
                        </span>
                        <strong>{ref.views}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {data && data.recentVisits.length > 0 && (
            <div className="research-panel-card">
              <h3>{u.recentTitle}</h3>
              <div className="research-usage-table-wrap">
                <table className="research-usage-table">
                  <thead>
                    <tr>
                      <th>{u.colPath}</th>
                      <th>{u.colVisitor}</th>
                      <th>{u.colLocation}</th>
                      <th>{u.localeTitle}</th>
                      <th>{u.deviceTitle}</th>
                      <th>{u.referrersTitle}</th>
                      <th>{t.research.vault.updatedAt}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentVisits.slice(0, 20).map((visit) => {
                      const locationLabel =
                        visit.city && visit.country
                          ? `${visit.city}, ${visit.country}`
                          : visit.city ?? visit.country ?? "—";
                      return (
                        <tr key={visit.id}>
                          <td dir="ltr" className="research-usage-mono">
                            {visit.path}
                          </td>
                          <td>{visit.visitorName ?? "—"}</td>
                          <td dir="ltr" className="research-usage-mono">
                            {locationLabel}
                          </td>
                          <td>{visit.locale === "he" ? u.hebrew : u.english}</td>
                          <td>{u[visit.device]}</td>
                          <td dir="ltr" className="research-usage-mono">
                            {visit.referrerHost ?? "—"}
                          </td>
                          <td dir="ltr">{formatTimestamp(visit.timestamp)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
