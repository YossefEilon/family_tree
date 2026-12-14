"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  elbazStoryHe,
  type ElbazFigure,
  type ElbazStoryData,
} from "@/lib/elbaz-story-data";
import { elbazStoryEn } from "@/lib/elbaz-story-data-en";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { useLanguage } from "../language-provider";
import type { ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { renderBidiText, renderWithLinks } from "./components/render-links";
import { StoryHeroMedia } from "./components/story-hero-media";
import { StoryModal } from "./components/story-modal";
import { ArchiveDirectory } from "./elbaz/archive-directory";
import { InteractiveLineage } from "./elbaz/interactive-lineage";
import { MemorialSanctuary } from "./elbaz/memorial-sanctuary";
import { MonographRail, type MonographSectionItem } from "./elbaz/monograph-rail";
import { NarrativeChapters } from "./elbaz/narrative-chapters";
import styles from "./elbaz/elbaz-monograph.module.css";

export type ElbazTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface ElbazStoryViewProps {
  locale: Locale;
  activeTab: ElbazTab;
  onChangeTab: (tab: ElbazTab) => void;
  onSwitchStory: (storyId: "amzalag") => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

const TAB_TO_SECTION_ID: Record<ElbazTab, string> = {
  overview: "elbaz-origins",
  chapters: "elbaz-chapters",
  memorial: "elbaz-memorial",
  atlas: "elbaz-atlas",
  directory: "elbaz-directory",
};

export default function ElbazStoryView({
  locale,
  activeTab,
  onSwitchStory,
  readingScale,
  onChangeReadingScale,
}: ElbazStoryViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const story: ElbazStoryData = isEn ? elbazStoryEn : elbazStoryHe;

  const [geoIdx, setGeoIdx] = useState(0);
  const [activeOrigin, setActiveOrigin] = useState<"all" | "demnate" | "ghardaia" | "aflou">("all");
  const [selectedFigure, setSelectedFigure] = useState<ElbazFigure | null>(null);

  // Preserve deep links (?story=elbaz&tab=memorial|chapters|atlas|directory)
  useEffect(() => {
    if (activeTab === "overview" || typeof window === "undefined") return;
    const targetId = TAB_TO_SECTION_ID[activeTab];
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  const scaleClass =
    readingScale === "sm"
      ? styles.scaleSm
      : readingScale === "lg"
        ? styles.scaleLg
        : styles.scaleMd;

  const sections: MonographSectionItem[] = useMemo(
    () => [
      { id: "elbaz-origins", label: isEn ? "Origins" : "מוצא ושורשים", badge: story.origins.length },
      { id: "elbaz-lineage", label: isEn ? "Lineage" : "תרשים השושלת" },
      { id: "elbaz-chapters", label: isEn ? "Chronicles" : "פרקי הסיפור", badge: story.chapters.length },
      { id: "elbaz-atlas", label: isEn ? "Atlas" : "אטלס תחנות", badge: story.geoStations.length },
      { id: "elbaz-memorial", label: isEn ? "Memorial" : "זיכרון ובתי עלמין", badge: story.yahrzeits.length },
      { id: "elbaz-directory", label: isEn ? "Index & Sources" : "אלפון ומקורות", badge: story.figures.length },
    ],
    [isEn, story.chapters.length, story.figures.length, story.geoStations.length, story.origins.length, story.yahrzeits.length],
  );

  const treeHref = (personQuery: string) => {
    const params = new URLSearchParams({ person: personQuery });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const personStoryHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
  };

  const jumpToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={`${styles.monograph} ${scaleClass}`}>
      {/* 1. OPENING HERO SPREAD */}
      <section className={styles.heroSpread}>
        <div className={styles.heroGrid}>
          <div>
            <span className={styles.heroEyebrow}>{renderBidiText(story.heroBadge)}</span>
            <h1 className={styles.heroTitle}>{renderBidiText(story.title)}</h1>
            <p className={styles.heroSubtitle}>{renderBidiText(story.subtitle)}</p>
          </div>
          <div className={styles.heroStatsGrid} aria-label={story.title}>
            <div className={styles.heroStatCard}>
              <b>{renderBidiText(story.stats.generations)}</b>
              <span>{renderBidiText(story.stats.generationsDesc)}</span>
            </div>
            <div className={styles.heroStatCard}>
              <b>{renderBidiText(story.stats.hubs)}</b>
              <span>{renderBidiText(story.stats.hubsDesc)}</span>
            </div>
            <div className={styles.heroStatCard}>
              <b dir="ltr">{story.stats.aliyahWaves}</b>
              <span>{renderBidiText(story.stats.aliyahWavesDesc)}</span>
            </div>
            <div className={styles.heroStatCard}>
              <b>{renderBidiText(story.stats.sourcesCount)}</b>
              <span>{renderBidiText(story.stats.sourcesCountDesc)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* OPENING MEDIA & VERDICT */}
      <section className={styles.openingMediaBand}>
        <div className={styles.openingVideoFrame}>
          <StoryHeroMedia heroImage={story.heroImage} heroVideo={story.heroVideo} />
        </div>
        <div className={styles.verdictFolio}>
          <div>
            <span className={styles.verdictKicker}>
              {isEn ? "Archival Synthesis" : "תמצית הכרוניקה"}
            </span>
            <p className={styles.verdictLead}>{renderBidiText(story.leadVerdict)}</p>
          </div>
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => jumpToSection("elbaz-chapters")}
            >
              {isEn ? "Begin reading (6 chapters) →" : "לקריאת 6 פרקי הסיפור ←"}
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => jumpToSection("elbaz-memorial")}
            >
              {isEn ? '🕯️ Eliyahu hy"d & Tombstones' : "🕯️ אליהו הי״ד ומצבות אבות"}
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => jumpToSection("elbaz-directory")}
            >
              {isEn ? "📜 6 Personal Biographies" : "📜 6 ביוגרפיות אישיות"}
            </button>
          </div>
        </div>
      </section>

      {/* 2. STICKY MONOGRAPH PROGRESS & NAVIGATION RAIL */}
      <MonographRail
        locale={locale}
        sections={sections}
        readingScale={readingScale}
        onChangeReadingScale={onChangeReadingScale}
      />

      {/* 3. THREE NORTH AFRICAN HUBS & ETYMOLOGY */}
      <section id="elbaz-origins" className={styles.sectionBand}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {isEn ? "Section I · Ancestral Geography & Names" : "מדור א׳ · מוקדי השורשים ושמות המשפחה"}
            </span>
            <h2 className={styles.sectionTitle}>
              {isEn
                ? "Three North African Hubs Leading to Jerusalem & Kiryat Ata"
                : "שלושה מוקדי שורשים בצפון אפריקה בדרך לירושלים ולקריית אתא"}
            </h2>
          </div>

          <div className={styles.filterChips}>
            {(["all", "demnate", "ghardaia", "aflou"] as const).map((orig) => (
              <button
                key={orig}
                type="button"
                className={`${styles.filterChip} ${activeOrigin === orig ? styles.filterChipActive : ""}`}
                onClick={() => setActiveOrigin(orig)}
                aria-pressed={activeOrigin === orig}
              >
                {orig === "all"
                  ? isEn
                    ? "All 3 Hubs"
                    : "כל 3 המוקדים"
                  : story.origins.find((o) => o.id === orig)?.title}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.originsGrid}>
          {story.origins.map((origin) => {
            const dimmed = activeOrigin !== "all" && activeOrigin !== origin.id;
            return (
              <article
                key={origin.id}
                data-origin={origin.id}
                className={`${styles.originCard} ${dimmed ? styles.originCardDimmed : ""}`}
              >
                <div>
                  <span className={styles.originStat}>{renderBidiText(origin.stat)}</span>
                  <h3>{renderBidiText(origin.title)}</h3>
                  <small className={styles.originRegion}>{renderBidiText(origin.region)}</small>
                  <p className={styles.originDesc}>{renderBidiText(origin.desc)}</p>
                </div>
                <ul className={styles.pillList}>
                  {origin.members.map((m, idx) => (
                    <li key={idx}>{renderBidiText(m)}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className={styles.etymologyGrid}>
          {story.etymologies.map((ety, i) => (
            <div key={i} className={styles.etymologyCard}>
              <h4>{renderBidiText(ety.title)}</h4>
              <p>{renderBidiText(ety.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE LINEAGE & FOUNDING PORTRAITS */}
      <InteractiveLineage
        locale={locale}
        figures={story.figures}
        onSelectFigure={setSelectedFigure}
      />

      {/* 5. SIX CONTINUOUS NARRATIVE CHAPTERS */}
      <NarrativeChapters locale={locale} chapters={story.chapters} />

      {/* 6. GEOGRAPHIC ATLAS */}
      <section id="elbaz-atlas" className={styles.sectionBand}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {isEn ? "Section IV · Geographic Atlas" : "מדור ד׳ · אטלס המסע הגיאוגרפי"}
            </span>
            <h2 className={styles.sectionTitle}>
              {isEn
                ? "Five Historical Stations Across Morocco, Algeria & Israel"
                : "חמש תחנות המסע: ממרוקו ואלג׳יריה אל ירושלים וקריית אתא"}
            </h2>
          </div>
        </div>
        <div className={styles.atlasFrame}>
          <GeoAtlas
            locale={locale}
            storyId="elbaz"
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={t.stories.figuresInStation}
            memorialHeading={t.stories.memorialLabel}
            theme="warm"
          />
        </div>
      </section>

      {/* 7. MEMORIAL SANCTUARY & ARCHIVAL TOMBSTONES */}
      <MemorialSanctuary
        locale={locale}
        yahrzeits={story.yahrzeits}
        cemeteries={story.cemeteries}
      />

      {/* 8. ARCHIVE DIRECTORY: NAME CHAINS, PERSONAL BIOS, FIGURES, SOURCES */}
      <ArchiveDirectory
        locale={locale}
        nameChains={story.nameChains}
        figures={story.figures}
        sources={story.sources}
        onSelectFigure={setSelectedFigure}
      />

      {/* 9. 1981 UNION BRIDGE EPILOGUE */}
      <section className={styles.unionEpilogue}>
        <div>
          <span className={styles.verdictKicker}>
            {isEn
              ? "1981 Union · Connecting to the Partner Chronicle"
              : "נקודת האיחוד (1981) · המשך לכרוניקה המקבילה"}
          </span>
          <h2>
            {isEn
              ? "Livnat Elbaz & Yitzhak Eilon (Amzallag)"
              : "לבנת אלבז ויצחק אילון (אמזלג)"}
          </h2>
          <p>
            {isEn
              ? "In 1981, Livnat Elbaz (granddaughter of Rabbi Ben-Zion & Mordechai Elbaz) married Yitzhak Eilon (Amzallag), uniting the Elbaz-Zenou dynasty with the Amzallag-Chriqui dynasty of Casablanca."
              : "בשנת תשמ״א (1981) נישאה לבנת אלבז (נכדתם של הרב בן ציון ומרדכי אלבז) ליצחק אילון (אמזלג), ואיחדה את שושלת אלבז וזנו עם שושלת אמזלג ושריקי מקזבלנקה."}
          </p>
        </div>
        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => onSwitchStory("amzalag")}
          >
            {isEn ? "Read the Amzallag & Chriqui Chronicle →" : "לסיפור שושלת אמזלג ושריקי ←"}
          </button>
          <Link href={treeHref("yitzhak_livnat")} prefetch className={styles.btnSecondary}>
            {t.stories.openInTree}
          </Link>
        </div>
      </section>

      {/* PERSON DETAILS MODAL */}
      <StoryModal
        open={Boolean(selectedFigure)}
        onClose={() => setSelectedFigure(null)}
        title={selectedFigure?.name}
        badge={selectedFigure?.groupLabel}
        closeLabel={t.stories.close}
      >
        {selectedFigure && (
          <>
            {storyPortraits[selectedFigure.key] && (
              <div className="story-modal-portrait-wrap">
                <img
                  src={storyPortraits[selectedFigure.key]}
                  alt={selectedFigure.name}
                  className="story-modal-portrait"
                />
              </div>
            )}

            <p className="story-modal-dates">{renderBidiText(selectedFigure.dates)}</p>
            <p className="story-modal-bio">{renderWithLinks(selectedFigure.bio)}</p>

            <div className="story-modal-info-box">
              <strong>{t.stories.relationLabel}</strong>
              <span>{renderWithLinks(selectedFigure.rel)}</span>
            </div>

            <div className="story-modal-info-box">
              <strong>{t.stories.burialLabel}</strong>
              <span>{renderWithLinks(selectedFigure.burial)}</span>
            </div>

            <div className="story-modal-footer-actions">
              <Link
                href={treeHref(selectedFigure.key || selectedFigure.name)}
                prefetch
                className="wing-cta story-link-cta story-cta-dark"
              >
                {t.stories.openInTree}
              </Link>
              {selectedFigure.storySlug && (
                <Link
                  href={personStoryHref(selectedFigure.storySlug)}
                  prefetch
                  className="wing-cta elbaz-cta-primary"
                >
                  {isEn ? "Full Biography →" : "לסיפור החיים המלא ←"}
                </Link>
              )}
            </div>
          </>
        )}
      </StoryModal>
    </div>
  );
}
