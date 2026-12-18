"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  amzalagStoryHe,
  type AmzalagFigure,
  type AmzalagStoryData,
} from "@/lib/amzalag-story-data";
import { amzalagStoryEn } from "@/lib/amzalag-story-data-en";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { useLanguage } from "../language-provider";
import type { ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { renderBidiText, renderWithLinks } from "./components/render-links";
import { StoryHeroMedia } from "./components/story-hero-media";
import { StoryModal } from "./components/story-modal";
import { ArchiveDirectory, type AmzalagGroupFilter } from "./amzalag/archive-directory";
import { InteractiveLineage } from "./amzalag/interactive-lineage";
import { MemorialSanctuary } from "./amzalag/memorial-sanctuary";
import { MonographRail, type MonographSectionItem } from "./amzalag/monograph-rail";
import { NarrativeChapters } from "./amzalag/narrative-chapters";
import { PersonStorySuggestModal } from "./people/[slug]/person-story-suggest-modal";
import styles from "./amzalag/amzalag-monograph.module.css";

export type AmzalagTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface AmzalagStoryViewProps {
  locale: Locale;
  activeTab: AmzalagTab;
  onChangeTab: (tab: AmzalagTab) => void;
  onSwitchStory: (storyId: "elbaz") => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

const TAB_TO_SECTION_ID: Record<AmzalagTab, string> = {
  overview: "amzalag-chapters",
  chapters: "amzalag-chapters",
  memorial: "amzalag-memorial",
  atlas: "amzalag-atlas",
  directory: "amzalag-directory",
};

const AMZALAG_STATE_STORAGE_KEY = "story_state_amzalag";
const HEBREW_CHAPTER_NUMS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳"];

export default function AmzalagStoryView({
  locale,
  activeTab,
  onSwitchStory,
  readingScale,
  onChangeReadingScale,
}: AmzalagStoryViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const isRtl = !isEn;
  const story: AmzalagStoryData = isEn ? amzalagStoryEn : amzalagStoryHe;

  const [geoIdx, setGeoIdx] = useState(0);
  const [groupFilter, setGroupFilter] = useState<AmzalagGroupFilter>("all");
  const [figureSearch, setFigureSearch] = useState("");
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [selectedFigure, setSelectedFigure] = useState<AmzalagFigure | null>(null);
  const [suggestTarget, setSuggestTarget] = useState<{ id: string; name: string } | null>(null);
  const [suggestToast, setSuggestToast] = useState(false);

  // Restore station, filters, and scroll position when returning to the story
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(AMZALAG_STATE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        geoIdx?: number;
        groupFilter?: AmzalagGroupFilter;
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
          AMZALAG_STATE_STORAGE_KEY,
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

  // Preserve deep links (?story=amzalag&tab=memorial|chapters|atlas|directory)
  useEffect(() => {
    if (activeTab === "overview" || typeof window === "undefined") return;
    const targetId = TAB_TO_SECTION_ID[activeTab];
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  // Post-hydration URL hash scroll (#amzalag-ch2, #amzalag-atlas, #amzalag-sources, etc.)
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
      if (targetId === "amzalag-sources") {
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
      }, targetId === "amzalag-sources" ? 60 : 20);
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
      { id: "amzalag-chapters", label: isEn ? "Story" : "הסיפור", badge: story.chapters.length },
      { id: "amzalag-atlas", label: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
      { id: "amzalag-directory", label: isEn ? "Dynasty" : "שושלת", badge: story.figures.length },
      { id: "amzalag-sources", label: isEn ? "Sources" : "מקורות", badge: story.sources.length },
      { id: "amzalag-memorial", label: isEn ? "Memory" : "זיכרון", badge: story.yahrzeits.length },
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
    const params = new URLSearchParams({ person: personQuery, fromStory: "amzalag" });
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
            { from: 0, to: 0.25, text: "Jérica, Spain (1492) & Moroccan Silversmiths · Shlomo & Yamna Chriqui (1881)" },
            { from: 0.25, to: 0.5, text: "Casablanca Mellah · Birth of Maurice (1925) & Perla (1930)" },
            { from: 0.5, to: 0.75, text: "WWII Vichy Rationing, Operation Torch (1942) & 1952 Marriage" },
            { from: 0.75, to: 1.01, text: "Operation Yachin Flight (1964) · Tirat Carmel & 1981 Eilon Union" },
          ]
        : [
            { from: 0, to: 0.25, text: "שריקה שבספרד וצורפי מרוקו · שלמה ויאמנה שריקי במלאח קזבלנקה (1881)" },
            { from: 0.25, to: 0.5, text: "קזבלנקה · הולדת משה (מוריס, 1925) ופרלה שריקי (1930)" },
            { from: 0.5, to: 0.75, text: "ימי וישי, מבצע ״לפיד״ (1942) ונישואי 1952 בקזבלנקה" },
            { from: 0.75, to: 1.01, text: "טיסת העלייה ב״מבצע יכין״ (1964) · טירת הכרמל ואיחוד 1981" },
          ],
    [isEn],
  );

  const videoTranscript = isEn
    ? "Timeline overview: Jérica in Valencia & Moroccan silversmiths → Shlomo & Yamna Chriqui (1881, Casablanca Mellah) → Yosef & Rachel Amzallag and Shalom & Sultana Chriqui → Birth of Maurice (1925) & Perla (1930), Vichy years & Operation Torch (1942), 1952 marriage → Dec 27, 1964 Operation Yachin flight to Tirat Carmel & 1981 union with Livnat Elbaz."
    : "תקציר ציר הזמן בסרטון: שריקה בוולנסיה וצורפי הכסף במרוקו ← שלמה ויאמנה שריקי במלאח קזבלנקה (1881) ← יוסף ורחל אמזלג ושלום וסולטנה שריקי ← הולדת מוריס (1925) ופרלה (1930), ימי וישי והשחרור האמריקאי (1942), נישואי 1952 ← עלייה במטוס ב״מבצע יכין״ (27.12.1964) לטירת הכרמל ואיחוד 1981 עם משפחת אלבז.";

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
            onClick={() => jumpToSection("amzalag-lineage")}
          >
            <b>{renderBidiText(story.stats.generations, isRtl)}</b>
            <span>{renderBidiText(story.stats.generationsDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("amzalag-atlas")}
          >
            <b>{renderBidiText(story.stats.houses, isRtl)}</b>
            <span>{renderBidiText(story.stats.housesDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("amzalag-ch5")}
          >
            <b dir="ltr">{story.stats.aliyahYear}</b>
            <span>{renderBidiText(story.stats.aliyahYearDesc, isRtl)}</span>
          </button>
          <button
            type="button"
            className={styles.heroStatCell}
            onClick={() => jumpToSection("amzalag-sources", true)}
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
          if (id === "amzalag-sources") setSourcesOpen(true);
        }}
      />

      {/* ACT 2: THE STORY FIRST (5 CHAPTERS + INLINE ETYMOLOGIES & BIO PILLS) */}
      <NarrativeChapters
        locale={locale}
        chapters={story.chapters}
        etymologies={story.etymologies}
      />

      {/* ACT 3: UNIFIED GEOGRAPHIC JOURNEY & ATLAS */}
      <section id="amzalag-atlas" className={styles.sectionBand}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {isEn ? "Act II · Geographic Journey" : "מערכה ב׳ · אטלס המסע הגיאוגרפי"}
            </span>
            <h2 className={styles.sectionTitle}>
              {isEn
                ? "Four Historical Stations Across Spain, Morocco & Israel"
                : "ארבע תחנות המסע: מוולנסיה וצורפי מרוקו אל קזבלנקה וטירת הכרמל"}
            </h2>
          </div>
        </div>

        <div className={styles.atlasFrame}>
          <GeoAtlas
            locale={locale}
            storyId="amzalag"
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={t.stories.figuresInStation}
            memorialHeading={t.stories.memorialLabel}
            theme="cobalt"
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
              ? "Yitzhak Eilon (Amzallag) & Livnat Elbaz"
              : "יצחק אילון (אמזלג) ולבנת אלבז"}
          </h2>
          <p>
            {isEn
              ? "In 1981, Yitzhak Eilon (son of Moshe and Perla Amzallag from Casablanca) married Livnat Elbaz, uniting the Amzallag-Chriqui dynasty with the Elbaz-Zenou dynasty of Demnate, Ghardaïa, and Aflou."
              : "בשנת תשמ״א (1981) נישא יצחק אילון (בנם של משה ופרלה אמזלג מקזבלנקה) ללבנת אלבז, ואיחד את שושלת אמזלג ושריקי עם שושלת אלבז וזנו מדמנאת, גרדאיה ואפלו."}
          </p>
        </div>
        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => onSwitchStory("elbaz")}
          >
            {isEn ? "Read the Elbaz & Zenou Chronicle →" : "לסיפור שושלת אלבז וזנו ←"}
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
              id: "amzalag-chronicle",
              name: isEn ? "Amzallag & Chriqui Chronicle" : "כרוניקת אמזלג ושריקי",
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
                href={treeHref(selectedFigure.personId || selectedFigure.key || selectedFigure.name)}
                prefetch
                className="wing-cta story-link-cta story-cta-dark"
              >
                {t.stories.openInTree}
              </Link>
              {selectedFigure.storySlug && (
                <Link
                  href={personStoryHref(selectedFigure.storySlug)}
                  prefetch
                  className="wing-cta amzalag-cta-primary"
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
        slug="amzalag"
        personId={suggestTarget?.id ?? "amzalag-chronicle"}
        personName={suggestTarget?.name ?? (isEn ? "Amzallag & Chriqui Chronicle" : "כרוניקת אמזלג ושריקי")}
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
