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
import { ArchiveDirectory, type ElbazGroupFilter } from "./elbaz/archive-directory";
import { InteractiveLineage } from "./elbaz/interactive-lineage";
import { MemorialSanctuary } from "./elbaz/memorial-sanctuary";
import { MonographRail, type MonographSectionItem } from "./elbaz/monograph-rail";
import { NarrativeChapters } from "./elbaz/narrative-chapters";
import { PersonStorySuggestModal } from "./people/[slug]/person-story-suggest-modal";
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
  overview: "elbaz-chapters",
  chapters: "elbaz-chapters",
  memorial: "elbaz-memorial",
  atlas: "elbaz-atlas",
  directory: "elbaz-directory",
};

const ELBAZ_STATE_STORAGE_KEY = "story_state_elbaz";
const HEBREW_CHAPTER_NUMS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳"];

export default function ElbazStoryView({
  locale,
  activeTab,
  onSwitchStory,
  readingScale,
  onChangeReadingScale,
}: ElbazStoryViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const isRtl = !isEn;
  const story: ElbazStoryData = isEn ? elbazStoryEn : elbazStoryHe;

  const [geoIdx, setGeoIdx] = useState(0);
  const [groupFilter, setGroupFilter] = useState<ElbazGroupFilter>("all");
  const [figureSearch, setFigureSearch] = useState("");
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [selectedFigure, setSelectedFigure] = useState<ElbazFigure | null>(null);
  const [suggestTarget, setSuggestTarget] = useState<{ id: string; name: string } | null>(null);
  const [suggestToast, setSuggestToast] = useState(false);

  // Restore station, filters, and scroll position when returning to the story
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(ELBAZ_STATE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        geoIdx?: number;
        groupFilter?: ElbazGroupFilter;
        figureSearch?: string;
        scrollY?: number;
      };
      if (typeof saved.geoIdx === "number") setGeoIdx(saved.geoIdx);
      if (saved.groupFilter) setGroupFilter(saved.groupFilter);
      if (typeof saved.figureSearch === "string") setFigureSearch(saved.figureSearch);
      if (
        activeTab === "overview" &&
        !window.location.hash &&
        typeof saved.scrollY === "number" &&
        saved.scrollY > 120
      ) {
        const y = saved.scrollY;
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: "auto" });
        });
      }
    } catch {
      // Ignore storage parse issues
    }
  }, [activeTab]);

  // Persist story state & scroll position
  useEffect(() => {
    if (typeof window === "undefined") return;
    const persist = () => {
      try {
        sessionStorage.setItem(
          ELBAZ_STATE_STORAGE_KEY,
          JSON.stringify({
            geoIdx,
            groupFilter,
            figureSearch,
            scrollY: window.scrollY,
          }),
        );
      } catch {
        // Ignore storage errors
      }
    };
    persist();
    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(persist, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [geoIdx, groupFilter, figureSearch]);

  // Preserve deep links (?story=elbaz&tab=memorial|chapters|atlas|directory)
  useEffect(() => {
    if (activeTab === "overview" || typeof window === "undefined") return;
    const targetId = TAB_TO_SECTION_ID[activeTab];
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  // Post-hydration URL hash scroll (#elbaz-ch2, #elbaz-atlas, etc.) and hashchange support
  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;
    let timerId = 0;

    const scrollToHash = (behavior: ScrollBehavior) => {
      const rawHash = window.location.hash;
      if (!rawHash || rawHash.length <= 1) return;
      let targetId = rawHash.slice(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch {
        // Keep raw hash if malformed
      }
      if (!targetId) return;
      if (targetId === "elbaz-sources") {
        setSourcesOpen(true);
      }

      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior, block: "start" });
          return;
        }
        attempts += 1;
        if (attempts < 4) {
          rafId = window.requestAnimationFrame(tryScroll);
        }
      };

      timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(tryScroll);
      }, targetId === "elbaz-sources" ? 60 : 20);
    };

    scrollToHash("auto");
    const onHashChange = () => scrollToHash("smooth");
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const scaleClass =
    readingScale === "sm"
      ? styles.scaleSm
      : readingScale === "lg"
        ? styles.scaleLg
        : styles.scaleMd;

  const sections: MonographSectionItem[] = useMemo(
    () => [
      { id: "elbaz-chapters", label: isEn ? "Story" : "הסיפור", badge: story.chapters.length },
      { id: "elbaz-atlas", label: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
      { id: "elbaz-directory", label: isEn ? "Dynasty" : "שושלת", badge: story.figures.length },
      { id: "elbaz-sources", label: isEn ? "Sources" : "מקורות", badge: story.sources.length },
      { id: "elbaz-memorial", label: isEn ? "Memory" : "זיכרון", badge: story.yahrzeits.length },
    ],
    [isEn, story.chapters.length, story.figures.length, story.geoStations.length, story.sources.length, story.yahrzeits.length],
  );

  const railChapters = useMemo(
    () =>
      story.chapters.map((ch, idx) => ({
        id: ch.id,
        shortLabel: isEn ? `Ch. ${idx + 1}` : `פרק ${HEBREW_CHAPTER_NUMS[idx] ?? idx + 1}`,
        title: ch.title,
      })),
    [isEn, story.chapters],
  );

  const jumpToSection = (id: string, openSources = false) => {
    if (openSources) setSourcesOpen(true);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, openSources ? 50 : 0);
  };

  const treeHref = (personQuery: string) => {
    const params = new URLSearchParams({ person: personQuery, fromStory: "elbaz" });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const personStoryHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
  };

  const videoCaptions = useMemo(
    () =>
      isEn
        ? [
            { from: 0, to: 0.25, text: "Demnate, High Atlas (~1785–1860) · Rabbi Moshe & Rabbi Yosef Elbaz" },
            { from: 0.25, to: 0.5, text: "Ghardaïa, M'zab Valley (1860–1924) · Elbaz & Zenou Alliance" },
            { from: 0.5, to: 0.75, text: "Aflou, Djebel Amour (1920–1957) · Al-Qaïd Ben-Zion & Eliyahu hy\"d" },
            { from: 0.75, to: 1.01, text: "Jerusalem (1924) & Kiryat Ata · Bnei Brak · 1981 Dynasty Union" },
          ]
        : [
            { from: 0, to: 0.25, text: "דמנאת, הרי האטלס (~1785–1860) · רבי משה ורבי יוסף אלבז" },
            { from: 0.25, to: 0.5, text: "גרדאיה, עמק המזאב (1860–1924) · ברית אלבז וזנו" },
            { from: 0.5, to: 0.75, text: "אפלו, ג׳בל עמור (1920–1957) · ה״אל־קאייד״ בן ציון ואליהו הי״ד" },
            { from: 0.75, to: 1.01, text: "ירושלים (1924) וקריית אתא · בני ברק · איחוד 1981" },
          ],
    [isEn],
  );

  const videoTranscript = isEn
    ? "Timeline overview: Demnate (~1785–1860, Rabbi Moshe & Rabbi Yosef Elbaz) → Ghardaïa M'zab Valley (1860–1924, Elbaz & Zenou alliance) → Aflou Djebel Amour (1920–1957, Al-Qaïd Rabbi Ben-Zion & Eliyahu hy\"d) → Jerusalem (1924, Mt. of Olives) → Kiryat Ata, Bnei Brak & Giv'at Shmuel (1957–1981 union)."
    : "תקציר ציר הזמן בסרטון: דמנאת (~1785–1860, רבי משה והמקובל רבי יוסף אלבז) ← גרדאיה בעמק המזאב (1860–1924, ברית אלבז וזנו) ← אפלו ברכס ג׳בל עמור (1920–1957, ה״אל־קאייד״ בן ציון ואליהו הי״ד) ← ירושלים (1924, הר הזיתים) ← קריית אתא, בני ברק וגבעת שמואל (1957–1981 איחוד השושלות).";

  return (
    <div dir={isEn ? "ltr" : "rtl"} className={`${styles.monograph} ${scaleClass}`}>
      {/* ACT 1: UNIFIED OPENING HERO CARD */}
      <section className={styles.heroSpread}>
        <div className={styles.heroMainGrid}>
          <div className={styles.heroCopyCol}>
            <span className={styles.heroEyebrow}>
              <span className={styles.heroEyebrowDot} aria-hidden="true" />
              {renderBidiText(story.heroBadge, isRtl)}
            </span>
            <h1 className={styles.heroTitle}>{renderBidiText(story.title, isRtl)}</h1>
            <p className={styles.heroSubtitle}>{renderBidiText(story.subtitle, isRtl)}</p>
          </div>

          <div className={styles.heroMediaCol}>
            <StoryHeroMedia
              heroImage={story.heroImage}
              heroVideo={story.heroVideo}
              captions={videoCaptions}
              transcriptTitle={isEn ? "Read video timeline summary" : "תקציר ציר הזמן בסרטון"}
              transcriptText={videoTranscript}
            />
          </div>
        </div>

        <div className={styles.heroStatsLedger} aria-label={story.title}>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("elbaz-lineage")}
          >
            <b>{renderBidiText(story.stats.generations, isRtl)}</b>
            <span>{renderBidiText(story.stats.generationsDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("elbaz-atlas")}
          >
            <b>{renderBidiText(story.stats.hubs, isRtl)}</b>
            <span>{renderBidiText(story.stats.hubsDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("elbaz-ch4")}
          >
            <b dir="ltr">{story.stats.aliyahWaves}</b>
            <span>{renderBidiText(story.stats.aliyahWavesDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("elbaz-sources", true)}
          >
            <b>{renderBidiText(story.stats.sourcesCount, isRtl)}</b>
            <span>{renderBidiText(story.stats.sourcesCountDesc, isRtl)}</span>
          </button>
        </div>
      </section>

      {/* STICKY MONOGRAPH RAIL */}
      <MonographRail
        locale={locale}
        sections={sections}
        chapters={railChapters}
        readingScale={readingScale}
        onChangeReadingScale={onChangeReadingScale}
        onSelectSection={(id) => {
          if (id === "elbaz-sources") setSourcesOpen(true);
        }}
      />

      {/* ACT 2: THE STORY FIRST (6 CHAPTERS + INLINE ETYMOLOGIES & BIO PILLS) */}
      <NarrativeChapters
        locale={locale}
        chapters={story.chapters}
        etymologies={story.etymologies}
      />

      {/* ACT 3: UNIFIED GEOGRAPHIC JOURNEY & ATLAS */}
      <section id="elbaz-atlas" className={styles.sectionBand}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {isEn ? "Act II · Geographic Journey" : "מערכה ב׳ · אטלס המסע הגיאוגרפי"}
            </span>
            <h2 className={styles.sectionTitle}>
              {isEn
                ? "Five Historical Stations Across Morocco, Algeria & Israel"
                : "חמש תחנות המסע: מדמנאת וגרדאיה אל אפלו, ירושלים וקריית אתא"}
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

      {/* ACT 4: DYNASTY TREE, UNIFIED PEOPLE, NAME CHAINS & SOURCES */}
      <ArchiveDirectory
        locale={locale}
        nameChains={story.nameChains}
        figures={story.figures}
        sources={story.sources}
        onSelectFigure={setSelectedFigure}
        sourcesOpen={sourcesOpen}
        onToggleSourcesOpen={setSourcesOpen}
        figureSearch={figureSearch}
        onChangeFigureSearch={setFigureSearch}
        groupFilter={groupFilter}
        onChangeGroupFilter={setGroupFilter}
        lineageNode={
          <InteractiveLineage
            locale={locale}
            figures={story.figures}
            onSelectFigure={setSelectedFigure}
          />
        }
      />

      {/* ACT 5: LIVING MEMORY (TOMBSTONES, YAHRZEITS, CEMETERIES) */}
      <MemorialSanctuary
        locale={locale}
        yahrzeits={story.yahrzeits}
        cemeteries={story.cemeteries}
      />

      {/* 1981 UNION BRIDGE EPILOGUE */}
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
              ? "In 1981, Livnat Elbaz (granddaughter of Ben-Zion & Mordechai Elbaz) married Yitzhak Eilon (Amzallag), uniting the Elbaz-Zenou dynasty with the Amzallag-Chriqui dynasty of Casablanca."
              : "בשנת תשמ״א (1981) נישאה לבנת אלבז (נכדתם של בן ציון ומרדכי אלבז) ליצחק אילון (אמזלג), ואיחדה את שושלת אלבז וזנו עם שושלת אמזלג ושריקי מקזבלנקה."}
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

      {/* STORY FOOTER: BACK TO TOP & SUGGEST CORRECTION */}
      <footer className={styles.storyFooter}>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          {isEn ? "↑ Back to top" : "↑ חזרה לראש הסיפור"}
        </button>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={() =>
            setSuggestTarget({
              id: "elbaz-chronicle",
              name: isEn ? "Elbaz & Zenou Chronicle" : "כרוניקת אלבז וזנו",
            })
          }
        >
          {isEn ? "Suggest Correction" : "הצע תיקון"}
        </button>
      </footer>

      {suggestToast && (
        <div className="stories-toast" role="status">
          {isEn
            ? "Thank you! Your correction suggestion was sent for review."
            : "תודה! הצעת התיקון נשלחה לבדיקת מנהלי העץ."}
        </div>
      )}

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

            <p className="story-modal-dates">{renderBidiText(selectedFigure.dates, isRtl)}</p>
            <p className="story-modal-bio">{renderWithLinks(selectedFigure.bio, isRtl)}</p>

            <div className="story-modal-info-box">
              <strong>{t.stories.relationLabel}</strong>
              <span>{renderWithLinks(selectedFigure.rel, isRtl)}</span>
            </div>

            <div className="story-modal-info-box">
              <strong>{t.stories.burialLabel}</strong>
              <span>{renderWithLinks(selectedFigure.burial, isRtl)}</span>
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
              <button
                type="button"
                className="wing-cta"
                onClick={() => {
                  const fig = selectedFigure;
                  setSelectedFigure(null);
                  setSuggestTarget({
                    id: fig.personId || fig.key,
                    name: fig.name,
                  });
                }}
              >
                {isEn ? "Suggest Correction" : "הצע תיקון"}
              </button>
            </div>
          </>
        )}
      </StoryModal>

      {/* IN-STORY SUGGEST CORRECTION MODAL */}
      <PersonStorySuggestModal
        open={Boolean(suggestTarget)}
        slug="elbaz"
        personId={suggestTarget?.id ?? "elbaz-chronicle"}
        personName={suggestTarget?.name ?? (isEn ? "Elbaz & Zenou Chronicle" : "כרוניקת אלבז וזנו")}
        locale={locale}
        onClose={() => setSuggestTarget(null)}
        onSubmitted={() => {
          setSuggestTarget(null);
          setSuggestToast(true);
          window.setTimeout(() => setSuggestToast(false), 3800);
        }}
      />
    </div>
  );
}
