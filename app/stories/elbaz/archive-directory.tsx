"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ElbazFigure, ElbazSource } from "@/lib/elbaz-story-data";
import type { NameChain } from "@/lib/stories-data";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { useLanguage } from "../../language-provider";
import { UiIcon } from "../../ui-icon";
import { renderBidiText, renderWithLinks } from "../components/render-links";
import { getElbazPersonBios } from "./elbaz-media-map";
import styles from "./elbaz-monograph.module.css";

interface ArchiveDirectoryProps {
  locale: Locale;
  nameChains: Record<string, NameChain>;
  figures: ElbazFigure[];
  sources: ElbazSource[];
  onSelectFigure: (figure: ElbazFigure) => void;
}

export function ArchiveDirectory({
  locale,
  nameChains,
  figures,
  sources,
  onSelectFigure,
}: ArchiveDirectoryProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";

  const [activeNameChainKey, setActiveNameChainKey] = useState("yosef");
  const [figureSearch, setFigureSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<
    "all" | "founders" | "algeria" | "aliyah_gen" | "union_gen"
  >("all");
  const [showAllFigures, setShowAllFigures] = useState(false);

  const activeChain = nameChains[activeNameChainKey] ?? nameChains.yosef;
  const archiveSources = sources.filter((s) => s.category === "archive");
  const oralSources = sources.filter((s) => s.category === "oral_history");
  const personBios = getElbazPersonBios();

  const filteredFigures = figures.filter((f) => {
    const matchesGroup = groupFilter === "all" || f.group === groupFilter;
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
            {isEn ? "Section VI · Names, Figures & Archives" : "מדור ו׳ · שמות, ביוגרפיות ומקורות"}
          </span>
          <h2 className={styles.sectionTitle}>
            {isEn ? "Dynastic Index, Personal Biographies & Sources" : "אלפון הדמויות, שושלת השמות והמקורות"}
          </h2>
        </div>
      </div>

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

      {/* Personal Biographies Shelf */}
      {personBios.length > 0 && (
        <div>
          <div className="story-section-heading">
            <h3>
              {isEn
                ? `In-Depth Personal Biographies (${personBios.length})`
                : `סיפורי חיים מלאים של בנות ובני השושלת (${personBios.length})`}
            </h3>
          </div>
          <div className={styles.biosShelfGrid}>
            {personBios.map((bio) => (
              <Link
                key={bio.slug}
                href={bioHref(bio.slug)}
                prefetch
                className={styles.bioShelfCard}
              >
                <img
                  src={bio.coverSrc}
                  alt={bio.coverAlt[locale]}
                  className={styles.bioShelfImg}
                  loading="lazy"
                />
                <div className={styles.bioShelfBody}>
                  <span className={styles.bioShelfEyebrow}>
                    {renderBidiText(bio.eyebrow[locale])}
                  </span>
                  <strong>{renderBidiText(bio.title[locale])}</strong>
                  <p>{renderBidiText(bio.subtitle[locale])}</p>
                  <span className={styles.bioShelfCta}>
                    {isEn ? "Read biography →" : "לקריאת הביוגרפיה המלאה ←"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Figures Directory */}
      <div className="story-section-heading story-section-heading-row">
        <h3>{isEn ? "Figures of the Elbaz & Zenou Dynasty" : "אלפון דמויות שושלת אלבז וזנו"}</h3>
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
          {displayedFigures.map((f) => (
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
                <div className="member-top">
                  <h4>{renderBidiText(f.name)}</h4>
                  <span className="wing-tag member-branch-tag">{renderBidiText(f.groupLabel)}</span>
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
                <strong className="member-foot-cta">
                  {isEn ? "Full Profile →" : "לכרטיס המלא ←"}
                </strong>
              </div>
            </article>
          ))}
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

      {/* Sources List */}
      <div className="podlowski-block" style={{ marginTop: 12 }}>
        <h3>{isEn ? "Verified Archival & Oral History Sources" : "מקורות ארכיוניים ועדויות מתועדות"}</h3>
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
    </section>
  );
}
