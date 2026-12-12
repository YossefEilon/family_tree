"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  podlowskiStoryHe,
  type PodlowskiFigure,
  type PodlowskiStoryData,
} from "@/lib/podlowski-story-data";
import { podlowskiStoryEn } from "@/lib/podlowski-story-data-en";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { ChapterReader, type ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { inferHeritageStampRegion } from "./components/story-chapter-ornament";
import { StoryModal } from "./components/story-modal";
import { renderBidiText, renderWithLinks } from "./components/render-links";
import { ResponsiveSvgScroll } from "./components/responsive-svg-scroll";
import { StoryTabBar, StorySectionFooter, type StoryTabItem } from "./components/story-tab-bar";

export type PodlowskiTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface PodlowskiStoryViewProps {
  locale: Locale;
  activeTab: PodlowskiTab;
  onChangeTab: (tab: PodlowskiTab) => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

export default function PodlowskiStoryView({
  locale,
  activeTab,
  onChangeTab,
  readingScale,
  onChangeReadingScale,
}: PodlowskiStoryViewProps) {
  const isEn = locale === "en";
  const story: PodlowskiStoryData = isEn ? podlowskiStoryEn : podlowskiStoryHe;

  const [chapterIdx, setChapterIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeStream, setActiveStream] = useState<"all" | "bund" | "zionism" | "hasidic">("all");
  const [activeRouteId, setActiveRouteId] = useState<string>("all");
  const [figureSearch, setFigureSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "survived" | "shoah" | "pre">("all");
  const [selectedFigure, setSelectedFigure] = useState<PodlowskiFigure | null>(null);

  const treeHref = (personQuery: string) => {
    const params = new URLSearchParams({ person: personQuery });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const filteredFigures = story.figures.filter((f) => {
    const matchesStatus = statusFilter === "all" || f.statusType === statusFilter;
    const matchesQuery = matchesSearchQuery(
      [f.name, f.maidenName, f.dates, f.origin, f.statusLabel, f.bio].filter(Boolean).join(" "),
      figureSearch
    );
    return matchesStatus && matchesQuery;
  });

  const visibleRoutes =
    activeRouteId === "all"
      ? story.survivalRoutes
      : story.survivalRoutes.filter((r) => r.id === activeRouteId);

  const tabs: StoryTabItem<PodlowskiTab>[] = [
    { id: "overview", icon: "🏛️", full: isEn ? "Overview & Lineage" : "מבט-על ושושלת", short: isEn ? "Overview" : "מבט-על" },
    { id: "chapters", icon: "📖", full: isEn ? "Story Chapters" : "פרקי הסיפור", short: isEn ? "Chapters" : "פרקים", badge: story.chapters.length },
    { id: "memorial", icon: "🕯️", full: isEn ? "Memorial & Visa #1981" : "קיר הזיכרון ואשרה #1981", short: isEn ? "Memorial" : "זיכרון", badge: story.victims.length },
    { id: "atlas", icon: "🗺️", full: isEn ? "Geographic Atlas" : "אטלס תחנות", short: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
    { id: "directory", icon: "📚", full: isEn ? "Figures & Sources" : "דמויות ומקורות", short: isEn ? "Index" : "אלפון", badge: story.figures.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className={`story-hero podlowski-hero ${activeTab !== "overview" ? "story-hero-compact" : ""}`}>
        <div className="hero-grid">
          <div>
            <span className="hero-badge">{renderBidiText(story.heroBadge)}</span>
            <h1>{renderBidiText(story.title)}</h1>
            <p>{renderBidiText(story.subtitle)}</p>
          </div>
          <div className="hero-stats" aria-label={story.title}>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.generations)}</b>
              <span>{renderBidiText(story.stats.generationsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.children)}</b>
              <span>{renderBidiText(story.stats.childrenDesc)}</span>
            </div>
            <div className="story-stat-box podlowski-stat-rust">
              <b>{renderBidiText(story.stats.victims)}</b>
              <span>{renderBidiText(story.stats.victimsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.sources)}</b>
              <span>{renderBidiText(story.stats.sourcesDesc)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY TAB NAVIGATION */}
      <StoryTabBar
        ariaLabel={isEn ? "Pudlowski story sections" : "פרקי סיפור משפחת פודלובסקי"}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="slate"
      />

      {/* TAB 1: OVERVIEW & LINEAGE */}
      {activeTab === "overview" && (
        <section className="podlowski-section story-tab-panel">
          {/* Editorial Hero Figure */}
          <figure className="podlowski-figure">
            <img src={story.heroImage.src} alt={story.heroImage.alt} className="podlowski-img" />
            <figcaption>{story.heroImage.caption}</figcaption>
          </figure>

          {/* Lead Verdict & Quick CTAs */}
          <div className="podlowski-verdict-card">
            <p>{renderBidiText(story.leadVerdict, !isEn)}</p>
            <div className="podlowski-cta-row">
              <button type="button" className="wing-cta podlowski-cta-primary" onClick={() => onChangeTab("chapters")}>
                {isEn ? "Read the 6 chapters →" : "לקריאת 6 פרקי הסיפור ←"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("memorial")}>
                {isEn ? "🕯️ Memorial Wall & Visa #1981" : "🕯️ קיר הזיכרון ואשרה #1981"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("directory")}>
                {isEn
                  ? `📚 ${story.figures.length} Figures & ${story.sources.length} Sources`
                  : `📚 ${story.figures.length} הדמויות ו־${story.sources.length} המקורות`}
              </button>
            </div>
          </div>

          {/* 3 Ideological Streams */}
          <div className="podlowski-block">
            <div className="podlowski-block-head">
              <h3>{isEn ? "One Household, Three Ideological Worlds" : "שולחן שבת אחד, שלושה עולמות אידיאולוגיים"}</h3>
              <div className="branch-chips-scroll">
                {(["all", "bund", "zionism", "hasidic"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`branch-chip ${activeStream === st ? "active" : ""}`}
                    onClick={() => setActiveStream(st)}
                    aria-pressed={activeStream === st}
                  >
                    {st === "all"
                      ? isEn
                        ? "All Streams"
                        : "כל הזרמים"
                      : story.streams.find((s) => s.id === st)?.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="podlowski-streams-grid">
              {story.streams.map((stream) => {
                const dimmed = activeStream !== "all" && activeStream !== stream.id;
                return (
                  <article
                    key={stream.id}
                    className={`wing-card podlowski-stream-card stream-${stream.id} ${dimmed ? "is-dimmed" : ""}`}
                  >
                    <div>
                      <span className="wing-tag podlowski-stream-tag">
                        {stream.id === "bund"
                          ? isEn
                            ? "Socialist Labor"
                            : "תנועת הפועלים"
                          : stream.id === "zionism"
                            ? isEn
                              ? "Observant Zionism"
                              : "מסורת וציונות"
                            : isEn
                              ? "Ger Hasidism"
                              : "חסידות גור"}
                      </span>
                      <h4>{renderBidiText(stream.title)}</h4>
                      <p>{renderBidiText(stream.desc)}</p>
                    </div>
                    <ul className="podlowski-member-pills">
                      {stream.members.map((m, idx) => (
                        <li key={idx}>{renderBidiText(m)}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>

          {/* 4-Generation Lineage Diagram */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Three Brothers Survived on Separate Paths — Parents & Three Sisters Perished in 1942"
                : "שלושה אחים שרדו את השואה בשלושה מסלולים שונים — שלוש אחיות ושני הוריהם נרצחו ב־1942"}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch swatch-surv" />
                {isEn ? "Survived / Pre-Shoah" : "שרדו / לפני השואה"}
              </span>
              <span>
                <i className="swatch swatch-shoah" />
                {isEn ? "Murdered in Shoah (1941–1944)" : renderBidiText("נרצחו בשואה (1941–1944)")}
              </span>
              <span>
                <i className="swatch swatch-pending" />
                {isEn ? "Name under research" : "שם טרם אותר"}
              </span>
            </div>
            <ResponsiveSvgScroll locale={locale} diagramDir="ltr">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 760 400"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Four-generation lineage diagram of the Pudlowski and Glazer family"
                    : "תרשים שושלת של ארבעה דורות במשפחת פודלובסקי וגלזר"
                }
              >
                <g stroke="#9AA4B2" strokeWidth="1.4" fill="none">
                  <path d="M565,56 L565,86 L505,86 L505,104" />
                  <path d="M235,56 L235,86 L255,86 L255,104" />
                  <line x1="235" y1="30" x2="150" y2="30" />
                  <line x1="350" y1="132" x2="410" y2="132" stroke="#1E4268" strokeWidth="2" />
                  <line x1="380" y1="132" x2="380" y2="180" />
                  <line x1="58" y1="180" x2="702" y2="180" />
                  <line x1="702" y1="180" x2="702" y2="202" />
                  <line x1="595" y1="180" x2="595" y2="202" />
                  <line x1="487" y1="180" x2="487" y2="202" />
                  <line x1="380" y1="180" x2="380" y2="202" />
                  <line x1="273" y1="180" x2="273" y2="202" />
                  <line x1="165" y1="180" x2="165" y2="202" />
                  <line x1="58" y1="180" x2="58" y2="202" />
                  <line x1="487" y1="268" x2="487" y2="298" />
                  <line x1="422" y1="298" x2="552" y2="298" />
                  <line x1="552" y1="298" x2="552" y2="316" />
                  <line x1="422" y1="298" x2="422" y2="316" />
                  <line x1="273" y1="268" x2="273" y2="316" />
                </g>

                {/* Gen +4 */}
                <g className="tree-node">
                  <rect x="490" y="10" width="150" height="46" rx="6" fill="#FFFFFF" stroke="#1E4268" strokeWidth="1.5" />
                  <text x="565" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Shlomo Zalman" : "שלמה זלמן"}
                  </text>
                  <text x="565" y="47" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Pudlowski · Łyszkowice" : "פודלובסקי · לישקוביץ"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="200" y="10" width="118" height="46" rx="6" fill="#FFFFFF" stroke="#1E4268" strokeWidth="1.5" />
                  <text x="259" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Simcha Glazer" : "שמחה גלזר"}
                  </text>
                  <text x="259" y="47" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Tomaszów" : "טומשוב"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="74" y="10" width="118" height="46" rx="6" fill="#FFFFFF" stroke="#1E4268" strokeWidth="1.5" />
                  <text x="133" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Rivka Glazer" : "רבקה גלזר"}
                  </text>
                  <text x="133" y="47" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Tomaszów" : "טומשוב"}
                  </text>
                </g>

                {/* Gen +3 */}
                <g className="tree-node">
                  <rect x="410" y="104" width="190" height="56" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="2" />
                  <text x="505" y="126" textAnchor="middle" fontSize="14" fontWeight="700" fill="#11161D">
                    {isEn ? "Moshe Eliezer Pudlowski" : "משה אליעזר פודלובסקי"}
                  </text>
                  <text x="505" y="146" textAnchor="middle" fontSize="12" fill="#6B2618">1872–1942</text>
                </g>
                <g className="tree-node">
                  <rect x="160" y="104" width="190" height="56" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="2" />
                  <text x="255" y="126" textAnchor="middle" fontSize="14" fontWeight="700" fill="#11161D">
                    {isEn ? "Rachel née Glazer" : "רחל לבית גלזר"}
                  </text>
                  <text x="255" y="146" textAnchor="middle" fontSize="12" fill="#6B2618">1870–1942</text>
                </g>

                {/* Gen +2 */}
                <g className="tree-node">
                  <rect x="655" y="202" width="94" height="66" rx="6" fill="#FFFFFF" stroke="#434B56" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="702" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#11161D">
                    {isEn ? "Eldest Son" : "בן בכור"}
                  </text>
                  <text x="702" y="242" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Drowned young" : "טבע בנעוריו"}
                  </text>
                  <text x="702" y="258" textAnchor="middle" fontSize="10.5" fill="#434B56">
                    {isEn ? "Researching" : "שם בבדיקה"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="202" width="94" height="66" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="1.6" />
                  <text x="595" y="224" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Lea Lejb" : "לאה לייב"}
                  </text>
                  <text x="595" y="242" textAnchor="middle" fontSize="11.5" fill="#6B2618">1892–1942</text>
                  <text x="595" y="258" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Chełmno" : "חלמנו"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="440" y="202" width="94" height="66" rx="6" fill="#EDF2F7" stroke="#1E4268" strokeWidth="2" />
                  <text x="487" y="224" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#11161D">
                    {isEn ? "Zalman" : "זלמן"}
                  </text>
                  <text x="487" y="242" textAnchor="middle" fontSize="11.5" fill="#142F4B">1893–1970</text>
                  <text x="487" y="258" textAnchor="middle" fontSize="11" fill="#142F4B">
                    {isEn ? "New York" : "ניו יורק"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="333" y="202" width="94" height="66" rx="6" fill="#EDF2F7" stroke="#1E4268" strokeWidth="1.6" />
                  <text x="380" y="224" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Elimelech" : "אלימלך"}
                  </text>
                  <text x="380" y="242" textAnchor="middle" fontSize="11.5" fill="#434B56">
                    {isEn ? "(Melech)" : "(מלך)"}
                  </text>
                  <text x="380" y="258" textAnchor="middle" fontSize="11" fill="#142F4B">
                    {isEn ? "Israel" : "ישראל"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="226" y="202" width="94" height="66" rx="6" fill="#EDF2F7" stroke="#1E4268" strokeWidth="1.6" />
                  <text x="273" y="224" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Leibl" : "לייבל"}
                  </text>
                  <text x="273" y="242" textAnchor="middle" fontSize="11.5" fill="#142F4B">1899–~1980</text>
                  <text x="273" y="258" textAnchor="middle" fontSize="11" fill="#142F4B">
                    {isEn ? "Holon" : "חולון"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="118" y="202" width="94" height="66" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="1.6" />
                  <text x="165" y="224" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Fajga Ajzen" : "פייגה אייזן"}
                  </text>
                  <text x="165" y="242" textAnchor="middle" fontSize="11.5" fill="#6B2618">1900–1942</text>
                  <text x="165" y="258" textAnchor="middle" fontSize="11" fill="#434B56">
                    {isEn ? "Piotrków" : "פיוטרקוב"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="11" y="202" width="94" height="66" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="58" y="224" textAnchor="middle" fontSize="12" fontWeight="700" fill="#11161D">
                    {isEn ? "3rd Sister" : "אחות שלישית"}
                  </text>
                  <text x="58" y="242" textAnchor="middle" fontSize="11" fill="#6B2618">
                    {isEn ? "Perished" : "נספתה"}
                  </text>
                  <text x="58" y="258" textAnchor="middle" fontSize="10.5" fill="#434B56">
                    {isEn ? "Researching" : "שם בבדיקה"}
                  </text>
                </g>

                {/* Gen +1 */}
                <g className="tree-node">
                  <rect x="492" y="316" width="120" height="64" rx="6" fill="#EDF2F7" stroke="#1E4268" strokeWidth="2" />
                  <text x="552" y="338" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Hersh Mendel" : "הרש מנדל"}
                  </text>
                  <text x="552" y="356" textAnchor="middle" fontSize="11.5" fill="#142F4B">1920–2008</text>
                  <text x="552" y="372" textAnchor="middle" fontSize="10.5" fill="#142F4B">
                    {isEn ? "Rachel's father" : "אבי רחל אייזנשטט"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="366" y="316" width="112" height="64" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="1.6" />
                  <text x="422" y="338" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Rivka (Rivche)" : "רבקה (ריבצ׳ה)"}
                  </text>
                  <text x="422" y="356" textAnchor="middle" fontSize="11.5" fill="#6B2618">1922–1944</text>
                  <text x="422" y="372" textAnchor="middle" fontSize="10.5" fill="#434B56">
                    {isEn ? "Stutthof" : "שטוטהוף"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="217" y="316" width="112" height="64" rx="6" fill="#FAF2F0" stroke="#8C3B2B" strokeWidth="1.6" />
                  <text x="273" y="338" textAnchor="middle" fontSize="13" fontWeight="700" fill="#11161D">
                    {isEn ? "Zysl" : "זיסל"}
                  </text>
                  <text x="273" y="356" textAnchor="middle" fontSize="11.5" fill="#6B2618">
                    {isEn ? "Age 2 · 1942" : "בת 2 · 1942"}
                  </text>
                  <text x="273" y="372" textAnchor="middle" fontSize="10.5" fill="#434B56">
                    {isEn ? "Chełmno" : "חלמנו"}
                  </text>
                </g>
              </svg>
            </ResponsiveSvgScroll>
          </div>

          {/* Lifespan Gantt Chart */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Nine Pillars of the Family Were Cut Short in Just Three Years (1941–1944)"
                : renderBidiText("תשעה מעמודי המשפחה נגדעו בחלון זמן של שלוש שנים בלבד (1941–1944)")}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch swatch-surv" />
                {isEn ? "Survived the Shoah" : "שרדו את השואה"}
              </span>
              <span>
                <i className="swatch swatch-shoah" />
                {isEn ? "Murdered in the Shoah" : "נרצחו בשואה"}
              </span>
              <span>
                <i className="swatch swatch-wwii" />
                {isEn ? "1939–1945 (WWII)" : renderBidiText("1939–1945 (מלחמת העולם השנייה)")}
              </span>
            </div>
            <ResponsiveSvgScroll locale={locale} diagramDir="ltr" defaultFitOnMobile>
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 740 430"
                direction="ltr"
                role="img"
                aria-label={isEn ? "Pudlowski family lifespan chart 1870–2008" : "תרשים ציר חיים במשפחת פודלובסקי 1870–2008"}
              >
                <g stroke="#D5DCE4" strokeWidth="1">
                  <line x1="38.4" y1="24" x2="38.4" y2="392" />
                  <line x1="112.2" y1="24" x2="112.2" y2="392" />
                  <line x1="186.0" y1="24" x2="186.0" y2="392" />
                  <line x1="259.8" y1="24" x2="259.8" y2="392" />
                  <line x1="333.6" y1="24" x2="333.6" y2="392" />
                  <line x1="407.4" y1="24" x2="407.4" y2="392" />
                  <line x1="481.2" y1="24" x2="481.2" y2="392" />
                  <line x1="555.0" y1="24" x2="555.0" y2="392" />
                </g>
                <rect x="293.0" y="24" width="22.2" height="368" fill="#8C3B2B" fillOpacity="0.16" />
                <text x="304.1" y="16" textAnchor="middle" fontSize="11" fill="#8C3B2B" fontWeight="600">
                  1939–45
                </text>
                <g fontSize="11.5" fill="#5a646a" textAnchor="middle">
                  <text x="38.4" y="412">1870</text>
                  <text x="112.2" y="412">1890</text>
                  <text x="186.0" y="412">1910</text>
                  <text x="259.8" y="412">1930</text>
                  <text x="333.6" y="412">1950</text>
                  <text x="407.4" y="412">1970</text>
                  <text x="481.2" y="412">1990</text>
                  <text x="555.0" y="412">2010</text>
                </g>

                {[
                  { he: "רחל לבית גלזר", en: "Rachel Glazer", x: 38.4, w: 265.7, age: "72", ageX: 311, shoah: true },
                  { he: "משה אליעזר", en: "Moshe Eliezer", x: 45.8, w: 258.3, age: "70", ageX: 311, shoah: true },
                  { he: "לאה לייב", en: "Lea Lejb", x: 119.6, w: 184.5, age: "50", ageX: 311, shoah: true },
                  { he: "רחל (אשת זלמן)", en: "Rachel (Zalman's)", x: 119.6, w: 184.5, age: "~50", ageX: 311, shoah: true, op: 0.72 },
                  { he: "זלמן פודלובסקי", en: "Zalman Pudlowski", x: 123.3, w: 284.1, age: "~77", ageX: 414, shoah: false, bold: true },
                  { he: "לייבל פודלובסקי", en: "Leibl Pudlowski", x: 145.4, w: 295.2, age: "~80", ageX: 447, shoah: false },
                  { he: "פייגה אייזן", en: "Fajga Ajzen", x: 149.1, w: 155.0, age: "42", ageX: 311, shoah: true },
                  { he: "איטה (אשת מלך)", en: "Yta (Melech's)", x: 156.5, w: 147.6, age: "40", ageX: 311, shoah: true },
                  { he: "הרש מנדל", en: "Hersh Mendel", x: 222.9, w: 324.7, age: "88", ageX: 553, shoah: false, bold: true },
                  { he: "רבקה (ריבצ׳ה)", en: "Rivka (Rivche)", x: 230.3, w: 81.2, age: "22", ageX: 318, shoah: true },
                ].map((row, idx) => {
                  const y = 38 + idx * 36;
                  return (
                    <g key={row.en} className="bar-row">
                      <rect
                        x={row.x}
                        y={y}
                        width={row.w}
                        height="16"
                        rx="3"
                        fill={row.shoah ? "#8C3B2B" : "#1E4268"}
                        fillOpacity={row.op ?? 1}
                      />
                      <text x={row.ageX} y={y + 13} fontSize="11" fill={row.shoah ? "#8C3B2B" : "#1E4268"} fontWeight="600">
                        {row.age}
                      </text>
                      <text
                        x="732"
                        y={y + 13}
                        direction={isEn ? "ltr" : "rtl"}
                        textAnchor={isEn ? "end" : "start"}
                        fontSize="13"
                        fontWeight={row.bold ? "700" : "500"}
                        fill="currentColor"
                      >
                        {isEn ? row.en : row.he}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </ResponsiveSvgScroll>
          </div>
        </section>
      )}

      {/* TAB 2: 6 STORY CHAPTERS */}
      {activeTab === "chapters" && (
        <section className="story-tab-panel">
          <ChapterReader
            locale={locale}
            heading={isEn ? "Pudlowski Family Chapters" : "פרקי סיפור משפחת פודלובסקי"}
            chapters={story.chapters}
            activeIndex={chapterIdx}
            onSelectIndex={setChapterIdx}
            readingScale={readingScale}
            onChangeReadingScale={onChangeReadingScale}
            chapterOfLabel={(curr, total) =>
              isEn ? `Chapter ${curr} of ${total}` : `פרק ${curr} מתוך ${total}`
            }
            prevLabel={isEn ? "← Previous" : "→ פרק קודם"}
            nextLabel={isEn ? "Next →" : "פרק הבא ←"}
            theme="slate"
            coverImageSrc="/assets/stories/cover-podolowski-belchatow.webp"
            coverAlt={isEn ? "The Pudlowski Family of Bełchatów" : "משפחת פודלובסקי מבלחטוב"}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "poland")}
            memorialCta={{
              label: isEn ? "🕯️ Open Full Memorial Wall (9 Victims) →" : "🕯️ לקיר הזיכרון המלא (9 הנספים) ←",
              onClick: () => onChangeTab("memorial"),
            }}
          />
        </section>
      )}

      {/* TAB 3: MEMORIAL WALL & SURVIVAL ROUTES */}
      {activeTab === "memorial" && (
        <section className="podlowski-section story-tab-panel">
          {/* Dark Memorial Band */}
          <div className="podlowski-memorial-band">
            <span className="wing-tag podlowski-memorial-tag">
              {isEn ? "🕯️ In Memoriam · 1941–1944" : renderBidiText("🕯️ לזכרם · 1941–1944")}
            </span>
            <h2>{isEn ? "The Memorial Wall — Pages of Testimony from Holon" : "קיר הזיכרון — דפי העד מחולון"}</h2>
            <p className="podlowski-memorial-intro">{renderBidiText(story.victimsIntro)}</p>

            <ul className="podlowski-memorial-grid">
              {story.victims.map((v) => (
                <li key={v.id} className="podlowski-victim-card">
                  <span className="victim-name">{renderBidiText(v.name)}</span>
                  <span className="victim-meta">{renderBidiText(v.meta)}</span>
                  <p>{renderBidiText(v.desc)}</p>
                  <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(v.sourceLabel)} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 Survival Routes */}
          <div className="podlowski-viz-card">
            <div className="podlowski-block-head">
              <div>
                <h3 className="podlowski-subhead">
                  {isEn
                    ? "Four Survivors, Four Separate Escape Routes"
                    : "ארבעה ניצולים ממשפחה אחת — ארבעה מסלולי הצלה נפרדים"}
                </h3>
                <p className="podlowski-subdesc">
                  {isEn
                    ? "Filter by survivor to inspect each wartime path from Bełchatów to America and Israel."
                    : "סננו לפי ניצול כדי לעקוב אחר מסלול ההצלה מבלחטוב לאמריקה ולישראל."}
                </p>
              </div>
              <div className="branch-chips-scroll">
                <button
                  type="button"
                  className={`branch-chip ${activeRouteId === "all" ? "active" : ""}`}
                  onClick={() => setActiveRouteId("all")}
                  aria-pressed={activeRouteId === "all"}
                >
                  {isEn ? "All 4 Routes" : "כל 4 המסלולים"}
                </button>
                {story.survivalRoutes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`branch-chip ${activeRouteId === r.id ? "active" : ""}`}
                    onClick={() => setActiveRouteId(r.id)}
                    aria-pressed={activeRouteId === r.id}
                  >
                    {r.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="podlowski-routes-list">
              {visibleRoutes.map((route) => (
                <article key={route.id} className="podlowski-route-card">
                  <div className="podlowski-route-head">
                    <strong>{renderBidiText(route.name)}</strong>
                    <span className="podlowski-route-years">{renderBidiText(route.years)}</span>
                  </div>
                  <div className="podlowski-route-stops">
                    {route.stops.map((stop, idx) => (
                      <span key={stop} className="route-stop-unit">
                        {idx > 0 && (
                          <span className="route-arrow" aria-hidden="true">
                            {isEn ? "→" : "←"}
                          </span>
                        )}
                        <span className={`route-stop-pill ${stop.includes("#1981") ? "is-visa" : ""}`}>
                          {renderBidiText(stop)}
                        </span>
                      </span>
                    ))}
                  </div>
                  <p className="podlowski-route-summary">{renderBidiText(route.summary)}</p>
                  {route.note && <small className="podlowski-route-note">{renderBidiText(route.note)}</small>}
                </article>
              ))}
            </div>

            <p className="podlowski-footnote">{renderWithLinks(story.survivalNote)}</p>
          </div>
        </section>
      )}

      {/* TAB 4: GEOGRAPHIC ATLAS */}
      {activeTab === "atlas" && (
        <section className="story-tab-panel">
          <GeoAtlas
            locale={locale}
            storyId="podlowski"
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={isEn ? "Key figures at this station:" : "דמויות מרכזיות בתחנה זו:"}
            memorialHeading={isEn ? "Archive & Memorial:" : "ארכיון ומורשת:"}
            theme="slate"
          />
        </section>
      )}

      {/* TAB 5: 21 FIGURES DIRECTORY & 32 ARCHIVAL SOURCES */}
      {activeTab === "directory" && (
        <section className="podlowski-section story-tab-panel">
          <div className="story-section-heading story-section-heading-row">
            <div>
              <h3>{isEn ? "Index of 21 Documented Historical Figures" : "אינדקס 21 הדמויות ההיסטוריות בענף"}</h3>
              <p className="podlowski-subdesc">{story.figuresNote}</p>
            </div>
            <span className="story-results-count">
              {isEn
                ? `Showing ${filteredFigures.length} of ${story.figures.length}`
                : `מציג ${filteredFigures.length} מתוך ${story.figures.length}`}
            </span>
          </div>

          <div className="story-filter-bar">
            <input
              type="search"
              className="story-search-input"
              placeholder={isEn ? "Search by name, year, town, or fate…" : "חיפוש לפי שם, שנה, עיירה או גורל…"}
              value={figureSearch}
              onChange={(e) => setFigureSearch(e.target.value)}
            />
            <div className="branch-chips-scroll">
              <button
                type="button"
                className={`branch-chip ${statusFilter === "all" ? "active" : ""}`}
                onClick={() => setStatusFilter("all")}
                aria-pressed={statusFilter === "all"}
              >
                {isEn ? `All (${story.figures.length})` : `הכול (${story.figures.length})`}
              </button>
              <button
                type="button"
                className={`branch-chip ${statusFilter === "survived" ? "active" : ""}`}
                onClick={() => setStatusFilter("survived")}
                aria-pressed={statusFilter === "survived"}
              >
                {isEn ? "Survived" : "שרדו"}
              </button>
              <button
                type="button"
                className={`branch-chip ${statusFilter === "shoah" ? "active" : ""}`}
                onClick={() => setStatusFilter("shoah")}
                aria-pressed={statusFilter === "shoah"}
              >
                {isEn ? "Shoah Victims" : "נספו בשואה"}
              </button>
              <button
                type="button"
                className={`branch-chip ${statusFilter === "pre" ? "active" : ""}`}
                onClick={() => setStatusFilter("pre")}
                aria-pressed={statusFilter === "pre"}
              >
                {isEn ? "Earlier / Spouses" : "דור קודם / בני זוג"}
              </button>
            </div>
          </div>

          {filteredFigures.length === 0 ? (
            <div className="story-empty-state">
              <p>{isEn ? "No figures match your search." : "לא נמצאו דמויות התואמות לחיפוש."}</p>
              <button
                type="button"
                className="wing-cta"
                onClick={() => {
                  setFigureSearch("");
                  setStatusFilter("all");
                }}
              >
                {isEn ? "Clear search & filters" : "איפוס חיפוש וסינון"}
              </button>
            </div>
          ) : (
            <div className="roster-grid">
              {filteredFigures.map((fig) => (
                <article
                  key={fig.key}
                  className="member-card"
                  onClick={() => setSelectedFigure(fig)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedFigure(fig);
                    }
                  }}
                >
                  <div>
                    <div className="member-top">
                      <h4>
                        {renderBidiText(fig.name)}
                        {fig.maidenName ? <small className="member-maiden-name">({renderBidiText(fig.maidenName)})</small> : null}
                      </h4>
                      <span className={`wing-tag member-branch-tag podlowski-status-${fig.statusType}`}>
                        {renderBidiText(fig.statusLabel)}
                      </span>
                    </div>
                    <div className="member-dates">
                      {renderBidiText(fig.dates)} · {renderBidiText(fig.origin)}
                    </div>
                    <p className="member-bio">{renderBidiText(fig.bio)}</p>
                  </div>
                  <div className="member-foot">
                    <span>📄 {renderBidiText(fig.sourceLabel)}</span>
                    <strong className="member-foot-cta member-foot-cta-slate">
                      {isEn ? "Full Profile →" : "לכרטיס המלא ←"}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Open Research Leads */}
          <div className="podlowski-viz-card">
            <h3>{isEn ? "Open Research Leads" : "פערים פתוחים והצעות השלמה במחקר"}</h3>
            <div className="podlowski-table-wrap">
              <table className="podlowski-table">
                <thead>
                  <tr>
                    <th>{isEn ? "Open Item" : "פריט פתוח"}</th>
                    <th>{isEn ? "Current Status" : "המצב הנוכחי"}</th>
                    <th>{isEn ? "Next Archival Lead" : "המקור המדויק להשלמה"}</th>
                  </tr>
                </thead>
                <tbody>
                  {story.openLeads.map((lead, idx) => (
                    <tr key={idx}>
                      <td>
                        <strong>{renderBidiText(lead.item)}</strong>
                      </td>
                      <td>{renderBidiText(lead.status)}</td>
                      <td>{renderWithLinks(lead.source)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 32 Archival Sources */}
          <div className="podlowski-viz-card">
            <h3>{isEn ? "32 Archival Sources & Primary Records" : "32 מקורות ותעודות ארכיון"}</h3>
            <ol className="podlowski-sources-list">
              {story.sources.map((src) => (
                <li key={src.id}>
                  <span>{renderBidiText(src.title)}: </span>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(src.linkLabel)} ↗
                  </a>
                </li>
              ))}
            </ol>
            <p className="podlowski-footnote">{renderBidiText(story.colophon)}</p>
          </div>
        </section>
      )}

      <StorySectionFooter
        locale={locale}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="slate"
      />

      {/* FIGURE DETAILS MODAL */}
      <StoryModal
        open={Boolean(selectedFigure)}
        onClose={() => setSelectedFigure(null)}
        title={
          selectedFigure
            ? `${selectedFigure.name}${selectedFigure.maidenName ? ` (${selectedFigure.maidenName})` : ""}`
            : undefined
        }
        badge={selectedFigure?.statusLabel}
        badgeClassName={selectedFigure ? `podlowski-status-${selectedFigure.statusType}` : undefined}
        closeLabel={isEn ? "Close" : "סגירה"}
      >
        {selectedFigure && (
          <>
            <p className="story-modal-dates story-modal-dates-slate">
              {renderBidiText(selectedFigure.dates)} · {renderBidiText(selectedFigure.origin)}
            </p>
            <p className="story-modal-bio">{renderBidiText(selectedFigure.bio)}</p>

            <div className="story-modal-info-box">
              <strong>{isEn ? "Family Relations:" : "קשרי משפחה:"}</strong>
              <span>{renderBidiText(selectedFigure.rel)}</span>
            </div>

            <div className="podlowski-modal-sources">
              <a
                href={selectedFigure.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="wing-cta story-link-cta"
              >
                📄 {selectedFigure.sourceLabel} ↗
              </a>
              {selectedFigure.secondSourceUrl && selectedFigure.secondSourceLabel && (
                <a
                  href={selectedFigure.secondSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wing-cta story-link-cta"
                >
                  📖 {selectedFigure.secondSourceLabel} ↗
                </a>
              )}
            </div>

            <div className="story-modal-footer-actions">
              <Link
                href={treeHref(selectedFigure.name)}
                prefetch
                className="wing-cta story-link-cta story-cta-dark"
              >
                {isEn ? "🌳 View in Family Tree" : "🌳 הצג בעץ המשפחה"}
              </Link>
            </div>
          </>
        )}
      </StoryModal>
    </>
  );
}
