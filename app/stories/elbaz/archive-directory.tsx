"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ElbazFigure, ElbazSource } from "@/lib/elbaz-story-data";
import type { NameChain } from "@/lib/stories-data";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { useLanguage } from "../../language-provider";
import { UiIcon } from "../../ui-icon";
import { renderBidiText, renderWithLinks } from "../components/render-links";
import styles from "./elbaz-monograph.module.css";

export type ElbazGroupFilter = "all" | "with_bio" | "founders" | "algeria" | "aliyah_gen" | "union_gen";

interface ArchiveDirectoryProps {
  locale: Locale;
  nameChains: Record<string, NameChain>;
  figures: ElbazFigure[];
  sources: ElbazSource[];
  onSelectFigure: (figure: ElbazFigure) => void;
  lineageNode: React.ReactNode;
  sourcesOpen?: boolean;
  onToggleSourcesOpen?: (open: boolean) => void;
  figureSearch?: string;
  onChangeFigureSearch?: (q: string) => void;
  groupFilter?: ElbazGroupFilter;
  onChangeGroupFilter?: (filter: ElbazGroupFilter) => void;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedText(
  text: string,
  query: string,
  isRtl: boolean,
  highlightClass: string,
  withLinks = false,
): React.ReactNode {
  const base = withLinks ? renderWithLinks(text, isRtl) : renderBidiText(text, isRtl);
  const q = query.trim();
  if (!q || q.length < 2) return base;
  // Highlight plain text segments directly when no markdown links are present
  if (withLinks && /\[[^\]]+\]\(https?:\/\/[^\s)]+\)/.test(text)) {
    return base;
  }
  const re = new RegExp(`(${escapeRegExp(q)})`, "gi");
  const parts = text.split(re);
  if (parts.length <= 1) return base;
  return (
    <span className="bidi-run">
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark key={`hl-${idx}`} className={highlightClass}>
            {renderBidiText(part, isRtl)}
          </mark>
        ) : (
          <React.Fragment key={`seg-${idx}`}>{renderBidiText(part, isRtl)}</React.Fragment>
        ),
      )}
    </span>
  );
}

export function ArchiveDirectory({
  locale,
  nameChains,
  figures,
  sources,
  onSelectFigure,
  lineageNode,
  sourcesOpen,
  onToggleSourcesOpen,
  figureSearch: controlledSearch,
  onChangeFigureSearch,
  groupFilter: controlledFilter,
  onChangeGroupFilter,
}: ArchiveDirectoryProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const isRtl = !isEn;

  const [activeNameChainKey, setActiveNameChainKey] = useState("yosef");
  const [localSearch, setLocalSearch] = useState("");
  const [localFilter, setLocalFilter] = useState<ElbazGroupFilter>("all");
  const [showAllFigures, setShowAllFigures] = useState(false);

  const nameSelectorsRef = useRef<HTMLDivElement | null>(null);
  const isFirstChainRef = useRef(true);

  useEffect(() => {
    if (isFirstChainRef.current) {
      isFirstChainRef.current = false;
      return;
    }
    const container = nameSelectorsRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>(`[data-chain-key="${activeNameChainKey}"]`);
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
    container.scrollTo({ left: targetLeft, behavior: "smooth" });
  }, [activeNameChainKey]);

  const figureSearch = controlledSearch ?? localSearch;
  const setFigureSearch = onChangeFigureSearch ?? setLocalSearch;
  const groupFilter = controlledFilter ?? localFilter;
  const setGroupFilter = onChangeGroupFilter ?? setLocalFilter;

  const activeChain = nameChains[activeNameChainKey] ?? nameChains.yosef;
  const archiveSources = sources.filter((s) => s.category === "archive");
  const oralSources = sources.filter((s) => s.category === "oral_history");
  const bioCount = figures.filter((f) => Boolean(f.storySlug)).length;

  const trimmedQuery = figureSearch.trim();

  const filteredFigures = figures.filter((f) => {
    const matchesGroup =
      groupFilter === "all"
        ? true
        : groupFilter === "with_bio"
          ? Boolean(f.storySlug)
          : f.group === groupFilter;
    const matchesQuery = matchesSearchQuery(
      [f.name, f.dates, f.burial, f.bio, f.rel].filter(Boolean).join(" "),
      figureSearch,
    );
    return matchesGroup && matchesQuery;
  });

  const isFiltered = trimmedQuery !== "" || groupFilter !== "all";
  const displayedFigures =
    isFiltered || showAllFigures ? filteredFigures : filteredFigures.slice(0, 6);

  const bioHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
  };

  const handleResetFilters = () => {
    setFigureSearch("");
    setGroupFilter("all");
    setShowAllFigures(false);
  };

  return (
    <section id="elbaz-directory" className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act III · Dynasty Tree & People" : "מערכה ג׳ · אילן הדורות ואלפון הדמויות"}
          </span>
          <h2 className={styles.sectionTitle}>
            {isEn ? "Lineage, Key Figures & Name Continuity" : "שושלת הדורות, דמויות המפתח והנצחת השמות"}
          </h2>
        </div>
      </div>

      {/* Interactive Lineage Diagram */}
      {lineageNode}

      {/* Unified People of the Dynasty Grid */}
      <div className="story-section-heading story-section-heading-row">
        <h3>{isEn ? "Figures & Personal Biographies" : "דמויות השושלת וביוגרפיות אישיות"}</h3>
        <span className="story-results-count">
          {isEn ? (
            <>
              Showing <bdi dir="ltr">{filteredFigures.length} / {figures.length}</bdi>
            </>
          ) : (
            <>
              מציג <bdi dir="ltr">{filteredFigures.length} / {figures.length}</bdi>
            </>
          )}
        </span>
      </div>

      <div className="story-filter-bar">
        <div className={styles.searchFieldWrap}>
          <input
            type="text"
            inputMode="search"
            className={`story-search-input ${styles.searchFieldInput}`}
            placeholder={t.stories.rosterSearchPlaceholder}
            value={figureSearch}
            onChange={(e) => setFigureSearch(e.target.value)}
            aria-label={t.stories.rosterSearchPlaceholder}
          />
          {figureSearch !== "" && (
            <button
              type="button"
              className={styles.searchClearBtn}
              onClick={() => setFigureSearch("")}
              aria-label={isEn ? "Clear search" : "נקה חיפוש"}
            >
              ✕
            </button>
          )}
        </div>
        <div className="branch-chips-scroll">
          {(
            [
              { id: "all", label: isEn ? `All (${figures.length})` : `הכל (${figures.length})` },
              { id: "with_bio", label: isEn ? `Full Biographies (${bioCount})` : `ביוגרפיות מלאות (${bioCount})` },
              { id: "founders", label: isEn ? "Demnate & Ghardaïa" : "דמנאת וגרדאיה" },
              { id: "algeria", label: isEn ? "Aflou Generation" : "דור אפלו" },
              { id: "aliyah_gen", label: isEn ? "Aliyah & Valor" : "דור העלייה והגבורה" },
              { id: "union_gen", label: isEn ? "Uniting Generation" : "דור האיחוד" },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`branch-chip ${groupFilter === chip.id ? "active" : ""}`}
              onClick={() => setGroupFilter(chip.id)}
              aria-pressed={groupFilter === chip.id}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {filteredFigures.length === 0 ? (
        <div className="story-empty-state">
          <p>{t.stories.rosterEmpty}</p>
          <button
            type="button"
            className="wing-cta"
            onClick={handleResetFilters}
          >
            {isEn ? "Clear search & filters" : "איפוס חיפוש וסינון"}
          </button>
        </div>
      ) : (
        <div className="roster-grid">
          {displayedFigures.map((f) => {
            const portrait = storyPortraits[f.key];
            const matchedInName =
              trimmedQuery !== "" && matchesSearchQuery(f.name, trimmedQuery);
            const matchedInBioOnly =
              trimmedQuery !== "" && !matchedInName && matchesSearchQuery(`${f.bio} ${f.rel}`, trimmedQuery);

            return (
              <article key={f.key} className={`member-card ${styles.memberCard}`}>
                <button
                  type="button"
                  className={styles.memberCardMain}
                  onClick={() => onSelectFigure(f)}
                >
                  <div className={styles.figureCardTop}>
                    {portrait && (
                      <img
                        src={portrait}
                        alt={f.name}
                        className={styles.figureAvatar}
                        loading="lazy"
                      />
                    )}
                    <div className={styles.figureCardTitles}>
                      <span className="wing-tag member-branch-tag">{renderBidiText(f.groupLabel, isRtl)}</span>
                      <h4>{renderHighlightedText(f.name, trimmedQuery, isRtl, styles.searchHighlight)}</h4>
                    </div>
                  </div>
                  <div className="member-dates">
                    {renderHighlightedText(f.dates, trimmedQuery, isRtl, styles.searchHighlight)}
                  </div>
                  {matchedInBioOnly && (
                    <span className={styles.bioMatchTag}>
                      {isEn ? "Matched in biography" : "נמצא בביוגרפיה"}
                    </span>
                  )}
                  <p className="member-bio">
                    {renderHighlightedText(f.bio, trimmedQuery, isRtl, styles.searchHighlight, true)}
                  </p>
                </button>

                <div className={`member-foot ${styles.memberCardFoot}`}>
                  <span className={styles.memberBurial}>
                    {f.burial === "יבדל״א" || f.burial === "May they live long lives" ? (
                      <>{renderBidiText(f.burial, isRtl)}</>
                    ) : (
                      <>
                        <UiIcon name="location" size="xs" />{" "}
                        {renderHighlightedText(f.burial, trimmedQuery, isRtl, styles.searchHighlight, true)}
                      </>
                    )}
                  </span>
                  {f.storySlug ? (
                    <Link
                      href={bioHref(f.storySlug)}
                      prefetch
                      className={styles.figureBioBadge}
                    >
                      <span>{isEn ? "Full Bio" : "לסיפור החיים"}</span>
                      <span aria-hidden="true">{isEn ? "→" : "←"}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={styles.figureProfileBtn}
                      onClick={() => onSelectFigure(f)}
                    >
                      <span>{isEn ? "Profile" : "לכרטיס"}</span>
                      <span aria-hidden="true">{isEn ? "→" : "←"}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!isFiltered && filteredFigures.length > 6 && (
        <div className={styles.showMoreWrap}>
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => setShowAllFigures((prev) => !prev)}
          >
            {showAllFigures
              ? isEn
                ? "Show fewer figures"
                : "הצג פחות דמויות"
              : isEn
                ? `Show all ${filteredFigures.length} figures`
                : `הצג את כל ${filteredFigures.length} הדמויות`}
          </button>
        </div>
      )}

      {/* Name Continuity Lab */}
      <div className="names-lab">
        <h3 className="names-lab-heading">{t.stories.nameChainsHeading}</h3>
        <p className="names-lab-sub">{t.stories.nameChainsSub}</p>
        <p className={styles.nameChainNote}>
          {isEn
            ? "Note: Generation numbers reflect Sephardic naming across grandparents/great-grandparents, so non-consecutive generations (e.g. Gen 1 → 3 → 4 → 6) appear naturally."
            : "הערה: מספרי הדורות משקפים את מנהג הקריאה ע״ש סבים וסבתות (לעיתים בדילוג של דור או שניים, למשל דור 1 ← 3 ← 4 ← 6)."}
        </p>

        <div ref={nameSelectorsRef} className={`name-selectors ${styles.nameSelectorsEdge}`}>
          {Object.keys(nameChains).map((k) => (
            <button
              key={k}
              type="button"
              data-chain-key={k}
              className={`name-btn ${styles.nameBtnTouch} ${activeNameChainKey === k ? "active" : ""}`}
              onClick={() => setActiveNameChainKey(k)}
              aria-pressed={activeNameChainKey === k}
            >
              {renderBidiText(nameChains[k].label, isRtl)}
            </button>
          ))}
        </div>

        {activeChain && (
          <div>
            <h4 className="chain-active-title">{renderBidiText(activeChain.title, isRtl)}</h4>
            <div className="chain-flow">
              {activeChain.nodes.map((node, nIdx) => (
                <div key={nIdx} className="chain-node">
                  <small>{renderBidiText(node.gen, isRtl)}</small>
                  <strong>{renderWithLinks(node.name, isRtl)}</strong>
                  <span>{renderWithLinks(node.info, isRtl)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Sources Accordion */}
      <details
        id="elbaz-sources"
        className={styles.sourcesDrawer}
        open={sourcesOpen}
        onToggle={(e) => onToggleSourcesOpen?.(e.currentTarget.open)}
      >
        <summary className={styles.sourcesSummary}>
          <span>
            {isEn
              ? `Verified Archival & Oral History Sources (${sources.length})`
              : `מקורות ארכיוניים ועדויות מתועדות (${sources.length})`}
          </span>
          <span className={styles.sourcesToggleHint}>
            {isEn ? "Expand / Collapse" : "הצג / הסתר"}
          </span>
        </summary>

        <div className={styles.sourcesDrawerBody}>
          <h4 className={styles.sourcesSubHead}>
            {isEn
              ? `Archival & Primary Records (${archiveSources.length})`
              : `תיעוד ארכיוני וראשוני (${archiveSources.length})`}
          </h4>
          <ol className={styles.sourcesCardList}>
            {archiveSources.map((src, sIdx) => (
              <li key={src.id} className={styles.sourceCard}>
                <span className={styles.sourceCardNum} dir="ltr">
                  {sIdx + 1}.
                </span>
                <div className={styles.sourceCardBody}>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.sourceCardLink}
                    >
                      {renderBidiText(`${src.title} ↗`, isRtl)}
                    </a>
                  ) : (
                    <span className={styles.sourceCardTitle}>{renderBidiText(src.title, isRtl)}</span>
                  )}
                  <span className={styles.sourceCardHost}>{renderBidiText(src.host, isRtl)}</span>
                </div>
              </li>
            ))}
          </ol>

          <h4 className={styles.sourcesSubHead}>
            {isEn
              ? `Oral Histories & Community Works (${oralSources.length})`
              : `עדויות מצולמות וספרי קהילה (${oralSources.length})`}
          </h4>
          <ol className={styles.sourcesCardList}>
            {oralSources.map((src, sIdx) => (
              <li key={src.id} className={styles.sourceCard}>
                <span className={styles.sourceCardNum} dir="ltr">
                  {archiveSources.length + sIdx + 1}.
                </span>
                <div className={styles.sourceCardBody}>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.sourceCardLink}
                    >
                      {renderBidiText(`${src.title} ↗`, isRtl)}
                    </a>
                  ) : (
                    <span className={styles.sourceCardTitle}>{renderBidiText(src.title, isRtl)}</span>
                  )}
                  <span className={styles.sourceCardHost}>{renderBidiText(src.host, isRtl)}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </section>
  );
}
