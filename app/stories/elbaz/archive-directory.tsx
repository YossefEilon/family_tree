"use client";

import React, { useState } from "react";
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

interface ArchiveDirectoryProps {
  locale: Locale;
  nameChains: Record<string, NameChain>;
  figures: ElbazFigure[];
  sources: ElbazSource[];
  onSelectFigure: (figure: ElbazFigure) => void;
  lineageNode: React.ReactNode;
}

type GroupFilter = "all" | "with_bio" | "founders" | "algeria" | "aliyah_gen" | "union_gen";

export function ArchiveDirectory({
  locale,
  nameChains,
  figures,
  sources,
  onSelectFigure,
  lineageNode,
}: ArchiveDirectoryProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";

  const [activeNameChainKey, setActiveNameChainKey] = useState("yosef");
  const [figureSearch, setFigureSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");
  const [showAllFigures, setShowAllFigures] = useState(false);

  const activeChain = nameChains[activeNameChainKey] ?? nameChains.yosef;
  const archiveSources = sources.filter((s) => s.category === "archive");
  const oralSources = sources.filter((s) => s.category === "oral_history");
  const bioCount = figures.filter((f) => Boolean(f.storySlug)).length;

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

  const isFiltered = figureSearch.trim() !== "" || groupFilter !== "all";
  const displayedFigures =
    isFiltered || showAllFigures ? filteredFigures : filteredFigures.slice(0, 6);

  const bioHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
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
          {isEn
            ? `Showing ${filteredFigures.length} of ${figures.length}`
            : `מציג ${filteredFigures.length} מתוך ${figures.length}`}
        </span>
      </div>

      <div className="story-filter-bar">
        <input
          type="search"
          className="story-search-input"
          placeholder={t.stories.rosterSearchPlaceholder}
          value={figureSearch}
          onChange={(e) => setFigureSearch(e.target.value)}
          aria-label={t.stories.rosterSearchPlaceholder}
        />
        <div className="branch-chips-scroll">
          {(
            [
              { id: "all", label: isEn ? `All (${figures.length})` : `הכל (${figures.length})` },
              { id: "with_bio", label: isEn ? `📜 Full Biographies (${bioCount})` : `📜 ביוגרפיות מלאות (${bioCount})` },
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
            onClick={() => {
              setFigureSearch("");
              setGroupFilter("all");
            }}
          >
            {isEn ? "Clear search & filters" : "איפוס חיפוש וסינון"}
          </button>
        </div>
      ) : (
        <div className="roster-grid">
          {displayedFigures.map((f) => {
            const portrait = storyPortraits[f.key];
            return (
              <article
                key={f.key}
                className="member-card"
                onClick={() => onSelectFigure(f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectFigure(f);
                  }
                }}
              >
                <div>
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
                      <span className="wing-tag member-branch-tag">{renderBidiText(f.groupLabel)}</span>
                      <h4>{renderBidiText(f.name)}</h4>
                    </div>
                  </div>
                  <div className="member-dates">{renderBidiText(f.dates)}</div>
                  <p className="member-bio">{renderWithLinks(f.bio)}</p>
                </div>

                <div className="member-foot">
                  <span>
                    {f.burial === "יבדל״א" || f.burial === "May they live long lives" ? (
                      <>{renderBidiText(f.burial)}</>
                    ) : (
                      <>
                        <UiIcon name="location" size="xs" /> {renderWithLinks(f.burial)}
                      </>
                    )}
                  </span>
                  {f.storySlug ? (
                    <Link
                      href={bioHref(f.storySlug)}
                      prefetch
                      className={styles.figureBioBadge}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isEn ? "📜 Full Bio →" : "📜 סיפור חיים ←"}
                    </Link>
                  ) : (
                    <strong className="member-foot-cta">
                      {isEn ? "Profile →" : "לכרטיס ←"}
                    </strong>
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

        <div className="name-selectors">
          {Object.keys(nameChains).map((k) => (
            <button
              key={k}
              type="button"
              className={`name-btn ${activeNameChainKey === k ? "active" : ""}`}
              onClick={() => setActiveNameChainKey(k)}
              aria-pressed={activeNameChainKey === k}
            >
              {nameChains[k].label}
            </button>
          ))}
        </div>

        {activeChain && (
          <div>
            <h4 className="chain-active-title">{renderBidiText(activeChain.title)}</h4>
            <div className="chain-flow">
              {activeChain.nodes.map((node, nIdx) => (
                <div key={nIdx} className="chain-node">
                  <small>{renderBidiText(node.gen)}</small>
                  <strong>{renderWithLinks(node.name)}</strong>
                  <span>{renderWithLinks(node.info)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sources Accordion (open by default so all source links are immediately visible) */}
      <details className={styles.sourcesDrawer} open>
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
          <h4 className="eissenstat-sub-sources-head">
            {isEn
              ? `Archival & Primary Records (${archiveSources.length})`
              : `תיעוד ארכיוני וראשוני (${archiveSources.length})`}
          </h4>
          <ol className="podlowski-sources-list">
            {archiveSources.map((src) => (
              <li key={src.id}>
                {src.url ? (
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(src.title)} ↗
                  </a>
                ) : (
                  <span>{renderBidiText(src.title)}</span>
                )}
                <span className="eissenstat-src-host"> — {renderBidiText(src.host)}</span>
              </li>
            ))}
          </ol>

          <h4 className="eissenstat-sub-sources-head">
            {isEn
              ? `Oral Histories & Community Works (${oralSources.length})`
              : `עדויות מצולמות וספרי קהילה (${oralSources.length})`}
          </h4>
          <ol className="podlowski-sources-list" start={archiveSources.length + 1}>
            {oralSources.map((src) => (
              <li key={src.id}>
                {src.url ? (
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(src.title)} ↗
                  </a>
                ) : (
                  <span>{renderBidiText(src.title)}</span>
                )}
                <span className="eissenstat-src-host"> — {renderBidiText(src.host)}</span>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </section>
  );
}
