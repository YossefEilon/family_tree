"use client";

import type { Person } from "@/lib/domain";
import { personName } from "@/lib/i18n";
import type { DemographicsAnalytics } from "@/lib/research/analytics";
import { useLanguage } from "../language-provider";
import { PersonAvatar } from "../person-avatar";

export interface DemographicsPanelProps {
  analytics: DemographicsAnalytics;
  peopleById: Map<string, Person>;
  onSelectPerson: (id: string) => void;
}

export function DemographicsPanel({
  analytics,
  peopleById,
  onSelectPerson,
}: DemographicsPanelProps) {
  const { locale, t } = useLanguage();

  const maxChildren = Math.max(1, ...analytics.childrenByGeneration.map(d => d.avgChildren));
  const maxLifespan = Math.max(1, ...analytics.lifespanByEra.map(d => d.avgLifespan));

  return (
    <section className="research-section">
      {/* Charts Grid */}
      <div className="research-charts-grid">
        <div className="research-panel-card">
          <h3>{t.research.analytics.familySizeChartTitle}</h3>
          {analytics.childrenByGeneration.length === 0 ? (
            <p className="research-muted-note">{t.research.common.noResults}</p>
          ) : (
            <div className="research-svg-chart-wrap">
              <svg
                viewBox={`0 0 ${Math.max(320, analytics.childrenByGeneration.length * 56)} 190`}
                className="research-svg-chart"
                role="img"
                aria-label={t.research.analytics.familySizeChartTitle}
              >
                {analytics.childrenByGeneration.map((pt, idx) => {
                  const barW = 32;
                  const x = 18 + idx * 54;
                  const barH = Math.max(6, Math.round((pt.avgChildren / maxChildren) * 110));
                  const y = 138 - barH;
                  return (
                    <g key={pt.generation}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="6"
                        fill="#4F46E5"
                        opacity="0.88"
                      />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="research-svg-val">
                        {pt.avgChildren}
                      </text>
                      <text x={x + barW / 2} y={158} textAnchor="middle" className="research-svg-label">
                        {t.research.common.generation(pt.generation)}
                      </text>
                      <text x={x + barW / 2} y={174} textAnchor="middle" className="research-svg-sub">
                        {t.research.analytics.familiesSample(pt.familyCount)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        <div className="research-panel-card">
          <h3>{t.research.analytics.lifespanChartTitle}</h3>
          {analytics.lifespanByEra.length === 0 ? (
            <p className="research-muted-note">{t.research.common.noResults}</p>
          ) : (
            <div className="research-svg-chart-wrap">
              <svg
                viewBox={`0 0 ${Math.max(320, analytics.lifespanByEra.length * 64)} 190`}
                className="research-svg-chart"
                role="img"
                aria-label={t.research.analytics.lifespanChartTitle}
              >
                {analytics.lifespanByEra.map((pt, idx) => {
                  const barW = 36;
                  const x = 18 + idx * 62;
                  const barH = Math.max(6, Math.round((pt.avgLifespan / maxLifespan) * 110));
                  const y = 138 - barH;
                  return (
                    <g key={pt.eraKey}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="6"
                        fill="#F59E0B"
                        opacity="0.9"
                      />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="research-svg-val">
                        {pt.avgLifespan}
                      </text>
                      <text x={x + barW / 2} y={158} textAnchor="middle" className="research-svg-label">
                        {locale === "en" ? pt.labelEn : pt.labelHe}
                      </text>
                      <text x={x + barW / 2} y={174} textAnchor="middle" className="research-svg-sub">
                        {t.research.analytics.peopleSample(pt.sampleSize)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Top Given Names */}
      <div className="research-panel-card">
        <h3>{t.research.analytics.recurringNamesTitle}</h3>
        <div className="research-given-names-grid">
          {analytics.topGivenNames.map(item => (
            <div key={item.name} className="research-given-name-card">
              <div className="research-given-name-head">
                <strong>{item.name}</strong>
                <span className="research-badge indigo">{item.count}</span>
              </div>
              <div className="research-gen-dots">
                {Object.entries(item.byGeneration)
                  .sort((a, b) => Number(a[0]) - Number(b[0]))
                  .map(([gen, cnt]) => (
                    <span key={gen} className="research-gen-pill">
                      {t.research.common.generation(Number(gen))}: {cnt}
                    </span>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Named After Detector */}
      <div className="research-panel-card">
        <h3>{t.research.analytics.namedAfterTitle} ({analytics.namedAfterMatches.length})</h3>
        {analytics.namedAfterMatches.length === 0 ? (
          <p className="research-muted-note">{t.research.common.noResults}</p>
        ) : (
          <div className="research-named-after-list">
            {analytics.namedAfterMatches.slice(0, 40).map(match => {
              const traditionLabel =
                match.tradition === "ashkenazi"
                  ? t.research.analytics.traditionAshkenazi
                  : match.tradition === "sephardic"
                  ? t.research.analytics.traditionSephardic
                  : t.research.analytics.traditionUnknown;
              return (
                <div key={match.id} className="research-named-after-row">
                  <div className="research-named-after-pair">
                    <button
                      type="button"
                      className="research-person-chip compact"
                      onClick={() => onSelectPerson(match.descendant.id)}
                    >
                      <PersonAvatar person={match.descendant} size="small" />
                      <span>{personName(match.descendant, locale)}</span>
                    </button>
                    <span className="research-chain-arrow" aria-hidden="true">
                      {locale === "he" ? "←" : "→"}
                    </span>
                    <button
                      type="button"
                      className="research-person-chip compact"
                      onClick={() => onSelectPerson(match.ancestor.id)}
                    >
                      <PersonAvatar person={match.ancestor} size="small" />
                      <span>{personName(match.ancestor, locale)}</span>
                    </button>
                  </div>
                  <div className="research-named-after-meta">
                    <span className="research-badge muted">
                      {t.research.analytics.genGap(match.generationGap)}
                    </span>
                    <span
                      className={`research-badge ${
                        match.tradition === "ashkenazi"
                          ? "indigo"
                          : match.tradition === "sephardic"
                          ? "gold"
                          : "muted"
                      }`}
                    >
                      {traditionLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Surname & Spelling Variants */}
      <div className="research-panel-card">
        <h3>{t.research.analytics.surnameVariantsTitle}</h3>
        {analytics.surnameGroups.length === 0 ? (
          <p className="research-muted-note">{t.research.common.noResults}</p>
        ) : (
        <div className="research-cards-grid">
          {analytics.surnameGroups.map(group => (
            <article key={group.id} className="research-surname-card">
              <div className="research-given-name-head">
                <strong>{group.canonicalLabel}</strong>
                <span className="research-badge muted">
                  {t.research.analytics.peopleCount(group.totalPeople)}
                </span>
              </div>
              <div className="research-gap-tags">
                {group.variants.map(v => (
                  <span key={v.name} className="research-filter-chip static">
                    {v.name} <span className="research-chip-count">{v.count}</span>
                  </span>
                ))}
              </div>
              {group.birthplaces.length > 0 && (
                <p className="research-muted-note">{group.birthplaces.join(" · ")}</p>
              )}
              <div className="research-sample-people">
                {group.samplePersonIds.slice(0, 4).map(pid => {
                  const p = peopleById.get(pid);
                  if (!p) return null;
                  return (
                    <button
                      key={pid}
                      type="button"
                      className="research-person-chip compact"
                      onClick={() => onSelectPerson(pid)}
                    >
                      <span>{personName(p, locale)}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
