"use client";

import { useMemo, useState } from "react";
import type { Person } from "@/lib/domain";
import { personBirthCountry, personName, personSearchText } from "@/lib/i18n";
import type { DataGapsSummary, DataGapType } from "@/lib/research/gaps";
import { useLanguage } from "../language-provider";
import { PersonAvatar } from "../person-avatar";
import { ExternalLinkIcon } from "../ui-icon";

export interface GapsRadarProps {
  summary: DataGapsSummary;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
  onSuggestEdit: (person: Person) => void;
}

const GAP_TYPES: DataGapType[] = [
  "missingBirthYear",
  "missingDeathYear",
  "missingBirthplace",
  "missingPhoto",
  "missingMarriageDate",
];

export function GapsRadar({
  summary,
  onSelectPerson,
  onFocusOnMap,
  onSuggestEdit,
}: GapsRadarProps) {
  const { locale, t } = useLanguage();
  const [onlyBrickWalls, setOnlyBrickWalls] = useState(true);
  const [genFilter, setGenFilter] = useState<string>("all");
  const [surnameFilter, setSurnameFilter] = useState<string>("all");
  const [birthplaceFilter, setBirthplaceFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGaps, setActiveGaps] = useState<Set<DataGapType>>(new Set());

  const toggleGap = (gap: DataGapType) => {
    setActiveGaps(prev => {
      const next = new Set(prev);
      if (next.has(gap)) next.delete(gap);
      else next.add(gap);
      return next;
    });
  };

  const gapLabels: Record<DataGapType, string> = {
    missingBirthYear: t.research.gaps.filterMissingBirthYear,
    missingDeathYear: t.research.gaps.filterMissingDeathYear,
    missingBirthplace: t.research.gaps.filterMissingBirthplace,
    missingPhoto: t.research.gaps.filterMissingPhoto,
    missingMarriageDate: t.research.gaps.filterMissingMarriageDate,
  };

  const baseFilteredRecords = useMemo(() => {
    const base = onlyBrickWalls ? summary.brickWalls : summary.allRecords;
    const q = searchQuery.trim().toLowerCase();

    return base.filter(record => {
      if (genFilter !== "all" && record.generation !== Number(genFilter)) return false;
      if (surnameFilter !== "all" && record.surnameHe !== surnameFilter) return false;
      if (birthplaceFilter !== "all" && record.birthplaceHe !== birthplaceFilter) return false;
      if (q && !personSearchText(record.person).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [summary, onlyBrickWalls, genFilter, surnameFilter, birthplaceFilter, searchQuery]);

  const gapCounts = useMemo(() => {
    const counts: Record<DataGapType, number> = {
      missingBirthYear: 0,
      missingDeathYear: 0,
      missingBirthplace: 0,
      missingPhoto: 0,
      missingMarriageDate: 0,
    };
    for (const record of baseFilteredRecords) {
      for (const gap of GAP_TYPES) {
        if (record.gaps[gap]) counts[gap] += 1;
      }
    }
    return counts;
  }, [baseFilteredRecords]);

  const filteredRecords = useMemo(() => {
    if (activeGaps.size === 0) return baseFilteredRecords;
    return baseFilteredRecords.filter(record => {
      for (const gap of activeGaps) {
        if (!record.gaps[gap]) return false;
      }
      return true;
    });
  }, [baseFilteredRecords, activeGaps]);

  const visibleRecords = filteredRecords.slice(0, 120);

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-mode-pills">
          <button
            type="button"
            className={`research-pill${onlyBrickWalls ? " active" : ""}`}
            onClick={() => setOnlyBrickWalls(true)}
          >
            {t.research.gaps.modeBrickWalls} ({summary.brickWallCount})
          </button>
          <button
            type="button"
            className={`research-pill${!onlyBrickWalls ? " active" : ""}`}
            onClick={() => setOnlyBrickWalls(false)}
          >
            {t.research.gaps.modeAllPeople} ({summary.totalPeople})
          </button>
        </div>

        <div className="research-filter-row">
          <input
            type="search"
            className="research-input"
            placeholder={t.research.common.searchPlaceholder}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-label={t.research.common.searchPlaceholder}
          />
          <select
            className="research-select"
            value={genFilter}
            onChange={e => setGenFilter(e.target.value)}
            aria-label={t.research.common.allGenerations}
          >
            <option value="all">{t.research.common.allGenerations}</option>
            {summary.generations.map(gen => (
              <option key={gen} value={String(gen)}>
                {t.research.common.generation(gen)}
              </option>
            ))}
          </select>
          <select
            className="research-select"
            value={surnameFilter}
            onChange={e => setSurnameFilter(e.target.value)}
            aria-label={t.research.common.allSurnames}
          >
            <option value="all">{t.research.common.allSurnames}</option>
            {summary.surnames.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="research-select"
            value={birthplaceFilter}
            onChange={e => setBirthplaceFilter(e.target.value)}
            aria-label={t.research.common.allBirthplaces}
          >
            <option value="all">{t.research.common.allBirthplaces}</option>
            {summary.birthplaces.map(bp => (
              <option key={bp} value={bp}>
                {bp}
              </option>
            ))}
          </select>
        </div>

        <div className="research-gap-toggles">
          {GAP_TYPES.map(gapType => {
            const active = activeGaps.has(gapType);
            return (
              <button
                key={gapType}
                type="button"
                className={`research-filter-chip${active ? " active" : ""}`}
                onClick={() => toggleGap(gapType)}
              >
                <span>{gapLabels[gapType]}</span>
                <span className="research-chip-count">{gapCounts[gapType]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="research-list-meta">
        <span>
          {t.research.gaps.showingCount(visibleRecords.length, filteredRecords.length)}
        </span>
      </div>

      {visibleRecords.length === 0 ? (
        <div className="research-empty-state">
          <p>{t.research.common.noResults}</p>
        </div>
      ) : (
        <div className="research-cards-grid">
          {visibleRecords.map(record => {
            const name = personName(record.person, locale);
            const birthplace = personBirthCountry(record.person, locale);
            return (
              <article key={record.person.id} className="research-person-card">
                <div className="research-person-card-head">
                  <button
                    type="button"
                    className="research-person-identity"
                    onClick={() => onSelectPerson(record.person.id)}
                  >
                    <PersonAvatar person={record.person} size="small" />
                    <div className="research-person-identity-text">
                      <strong>{name}</strong>
                      <small>
                        {t.research.common.generation(record.generation)}
                        {record.birthYear !== undefined ? ` · ${t.research.common.bornPrefix} ${record.birthYear}` : ""}
                        {birthplace ? ` · ${birthplace}` : ""}
                      </small>
                    </div>
                  </button>
                  <div className="research-badges-col">
                    {record.isBrickWall && (
                      <span className="research-badge gold">{t.research.gaps.brickWallBadge}</span>
                    )}
                    {record.descendantCount > 0 && (
                      <span className="research-badge muted">
                        {t.research.common.descendantsCount(record.descendantCount)}
                      </span>
                    )}
                  </div>
                </div>

                {record.gapCount > 0 && (
                  <div className="research-gap-tags">
                    {GAP_TYPES.filter(g => record.gaps[g]).map(g => (
                      <span key={g} className="research-gap-tag">
                        {gapLabels[g]}
                      </span>
                    ))}
                  </div>
                )}

                <div className="research-card-actions">
                  <div className="research-action-group">
                    <button
                      type="button"
                      className="button small-btn"
                      onClick={() => onSelectPerson(record.person.id)}
                    >
                      {t.research.common.openProfile}
                    </button>
                    <button
                      type="button"
                      className="button small-btn ghost"
                      onClick={() => onFocusOnMap(record.person.id)}
                    >
                      {t.research.common.jumpToTree}
                    </button>
                    <button
                      type="button"
                      className="button small-btn primary"
                      onClick={() => onSuggestEdit(record.person)}
                    >
                      {t.research.common.suggestUpdate}
                    </button>
                  </div>

                  <div className="research-external-links" aria-label={t.research.gaps.externalSearchLabel}>
                    <a
                      href={record.searchLinks.myHeritage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="research-ext-link"
                      title="MyHeritage"
                    >
                      MyHeritage <ExternalLinkIcon />
                    </a>
                    <a
                      href={record.searchLinks.jewishGen}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="research-ext-link"
                      title="JewishGen"
                    >
                      JewishGen <ExternalLinkIcon />
                    </a>
                    <a
                      href={record.searchLinks.geni}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="research-ext-link"
                      title="Geni"
                    >
                      Geni <ExternalLinkIcon />
                    </a>
                    <a
                      href={record.searchLinks.billionGraves}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="research-ext-link"
                      title="BillionGraves"
                    >
                      BillionGraves <ExternalLinkIcon />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
