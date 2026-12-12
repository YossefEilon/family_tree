"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  elbazStoryHe,
  type ElbazFigure,
  type ElbazStoryData,
} from "@/lib/elbaz-story-data";
import { elbazStoryEn } from "@/lib/elbaz-story-data-en";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { useLanguage } from "../language-provider";
import { UiIcon } from "../ui-icon";
import { ChapterReader, type ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { inferHeritageStampRegion } from "./components/story-chapter-ornament";
import { StoryModal } from "./components/story-modal";
import { renderBidiText, renderWithLinks } from "./components/render-links";
import { ResponsiveSvgScroll } from "./components/responsive-svg-scroll";
import { StoryTabBar, StorySectionFooter, type StoryTabItem } from "./components/story-tab-bar";

export type ElbazTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface ElbazStoryViewProps {
  locale: Locale;
  activeTab: ElbazTab;
  onChangeTab: (tab: ElbazTab) => void;
  onSwitchStory: (storyId: "amzalag") => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

const FOUNDING_PORTRAITS = [
  {
    key: "bentzion",
    heName: "הרב בן ציון אלבז זצ״ל",
    enName: 'Rabbi Ben-Zion Elbaz zt"l',
    heSub: "יליד גרדאיה (1892) · ״אל־קאייד״ באפלו",
    enSub: "Born Ghardaïa (1892) · Al-Qaïd of Aflou",
  },
  {
    key: "nedjma",
    heName: "נג׳מה אלבז לבית זנו",
    enName: "Nedjma Elbaz née Zenou",
    heSub: "בת אברהם זנו · נפטרה כ״א באב תשמ״ב",
    enSub: "Daughter of Avraham Zenou · d. 1982",
  },
  {
    key: "yaakov",
    heName: "יעקב אלבז ז״ל",
    enName: 'Yaakov Elbaz z"l',
    heSub: "בן מרדכי ולבנה · 1946–1985",
    enSub: "Son of Mordechai & Levana · 1946–1985",
  },
] as const;

export default function ElbazStoryView({
  locale,
  activeTab,
  onChangeTab,
  onSwitchStory,
  readingScale,
  onChangeReadingScale,
}: ElbazStoryViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const story: ElbazStoryData = isEn ? elbazStoryEn : elbazStoryHe;

  const [chapterIdx, setChapterIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeOrigin, setActiveOrigin] = useState<"all" | "demnate" | "ghardaia" | "aflou">("all");
  const [activeNameChainKey, setActiveNameChainKey] = useState("yosef");
  const [figureSearch, setFigureSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | "founders" | "algeria" | "aliyah_gen" | "union_gen">("all");
  const [selectedFigure, setSelectedFigure] = useState<ElbazFigure | null>(null);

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

  const filteredFigures = story.figures.filter((f) => {
    const matchesGroup = groupFilter === "all" || f.group === groupFilter;
    const matchesQuery = matchesSearchQuery(
      [f.name, f.dates, f.burial, f.bio, f.rel].filter(Boolean).join(" "),
      figureSearch
    );
    return matchesGroup && matchesQuery;
  });

  const activeChain = story.nameChains[activeNameChainKey] ?? story.nameChains.yosef;
  const archiveSources = story.sources.filter((s) => s.category === "archive");
  const oralSources = story.sources.filter((s) => s.category === "oral_history");

  const tabs: StoryTabItem<ElbazTab>[] = [
    { id: "overview", icon: "🏛️", full: isEn ? "Overview & Lineage" : "מבט-על ושושלת", short: isEn ? "Overview" : "מבט-על" },
    { id: "chapters", icon: "📜", full: isEn ? "Story Chapters" : "פרקי הסיפור", short: isEn ? "Chapters" : "פרקים", badge: story.chapters.length },
    { id: "memorial", icon: "🕯️", full: isEn ? "Memorial & Yahrzeits" : "זיכרון ובתי עלמין", short: isEn ? "Memorial" : "זיכרון", badge: story.yahrzeits.length },
    { id: "atlas", icon: "🗺️", full: isEn ? "Geographic Atlas" : "אטלס תחנות", short: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
    { id: "directory", icon: "📚", full: isEn ? "Names, Figures & Sources" : "שמות, דמויות ומקורות", short: isEn ? "Index" : "אלפון", badge: story.figures.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className={`story-hero elbaz-hero ${activeTab !== "overview" ? "story-hero-compact" : ""}`}>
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
              <b>{renderBidiText(story.stats.hubs)}</b>
              <span>{renderBidiText(story.stats.hubsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b dir="ltr">{story.stats.aliyahWaves}</b>
              <span>{renderBidiText(story.stats.aliyahWavesDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.sourcesCount)}</b>
              <span>{renderBidiText(story.stats.sourcesCountDesc)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY TAB NAVIGATION */}
      <StoryTabBar
        ariaLabel={isEn ? "Elbaz & Zenou story sections" : "מדורי סיפור שושלת אלבז וזנו"}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="warm"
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
          <div className="podlowski-verdict-card elbaz-verdict-card">
            <p>{renderBidiText(story.leadVerdict)}</p>
            <div className="podlowski-cta-row">
              <button type="button" className="wing-cta elbaz-cta-primary" onClick={() => onChangeTab("chapters")}>
                {isEn ? "Read the 6 chapters →" : "לקריאת 6 פרקי הסיפור ←"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("memorial")}>
                {isEn ? "🕯️ Eliyahu hy\"d & Cemeteries" : "🕯️ אליהו הי״ד, ימי זיכרון וקברים"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("directory")}>
                {isEn
                  ? `📚 ${story.figures.length} Figures & ${story.sources.length} Sources`
                  : `📚 ${story.figures.length} דמויות ו־${story.sources.length} מקורות`}
              </button>
            </div>
          </div>

          {/* 3 Ancestral Origin Hubs */}
          <div className="podlowski-block">
            <div className="podlowski-block-head">
              <h3>
                {isEn
                  ? "Three North African Hubs Leading to Jerusalem & Kiryat Ata"
                  : "שלושה מוקדי שורשים בצפון אפריקה בדרך לירושלים ולקריית אתא"}
              </h3>
              <div className="branch-chips-scroll">
                {(["all", "demnate", "ghardaia", "aflou"] as const).map((orig) => (
                  <button
                    key={orig}
                    type="button"
                    className={`branch-chip ${activeOrigin === orig ? "active" : ""}`}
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
            <div className="podlowski-streams-grid">
              {story.origins.map((origin) => {
                const dimmed = activeOrigin !== "all" && activeOrigin !== origin.id;
                return (
                  <article
                    key={origin.id}
                    className={`wing-card elbaz-origin-card origin-${origin.id} ${dimmed ? "is-dimmed" : ""}`}
                  >
                    <div>
                      <span className="wing-tag elbaz-origin-tag">{renderBidiText(origin.stat)}</span>
                      <h4>{renderBidiText(origin.title)}</h4>
                      <small className="elbaz-origin-region">{renderBidiText(origin.region)}</small>
                      <p>{renderBidiText(origin.desc)}</p>
                    </div>
                    <ul className="podlowski-member-pills">
                      {origin.members.map((m, idx) => (
                        <li key={idx}>{renderBidiText(m)}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>

          {/* SVG Lineage Convergence Diagram */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "From Demnate (1785) & Ghardaïa through Aflou to the Reunion of Cousins in Kiryat Ata"
                : "מדמנאת (1785) וגרדאיה דרך אפלו ועד איחוד בני הדודים בקריית אתא"}
            </h3>
            <ResponsiveSvgScroll locale={locale} diagramDir="rtl">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 340"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Elbaz and Zenou genealogical convergence diagram from Demnate to Israel"
                    : "תרשים השתלשלות שושלת אלבז וזנו מדמנאת וגרדאיה ועד ישראל"
                }
              >
                <text x="698" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
                  {isEn ? "Gen 1–2 · Demnate & Ghardaïa" : "דור 1–2 · דמנאת וגרדאיה"}
                </text>
                <text x="492" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
                  {isEn ? "Gen 3 · Aflou & Aliyah" : "דור 3 · אפלו והעלייה"}
                </text>
                <text x="292" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
                  {isEn ? "Gen 4 · Valor & Kiryat Ata" : "דור 4 · גבורה וקריית אתא"}
                </text>
                <text x="118" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
                  {isEn ? "Gen 5 · Union" : "דור 5 · איחוד"}
                </text>
                <line x1="20" y1="34" x2="700" y2="34" stroke="#E0CFC0" strokeWidth="1" />

                <g stroke="#B38D72" strokeWidth="1.6" fill="none">
                  {/* Col 1 -> Col 2 */}
                  <path d="M 550 86 L 522 86 L 522 80 L 496 80" />
                  <path d="M 522 86 L 522 152 L 496 152" />
                  <path d="M 522 86 L 522 222 L 496 222" />
                  <path d="M 550 264 L 522 264 L 522 152" strokeDasharray="4 3" />
                  {/* Col 2 -> Col 3 */}
                  <path d="M 340 80 L 296 80" />
                  <path d="M 340 152 L 318 152 L 318 142 L 296 142" />
                  <path d="M 318 152 L 318 212 L 296 212" />
                  <path d="M 340 222 L 318 222 L 318 282 L 296 282" />
                  {/* Col 3 -> Col 4 (Cousins Yaakov & Miriam -> Livnat & Yitzhak) */}
                  <path d="M 152 212 L 136 212 L 136 246 L 122 246" stroke="#b86b28" strokeWidth="2.2" />
                  <path d="M 152 282 L 136 282 L 136 246" stroke="#b86b28" strokeWidth="2.2" />
                </g>

                {/* Col 1 */}
                <g className="tree-node">
                  <rect x="550" y="52" width="150" height="68" rx="5" fill="#FFFFFF" stroke="#8C4A1C" strokeWidth="2" />
                  <text x="688" y="76" textAnchor="end" fontSize="13" fontWeight="700" fill="#2A1C12">
                    {isEn ? "R. Yosef & Gamra Elbaz" : "רבי יוסף וגמרא אלבז"}
                  </text>
                  <text x="688" y="95" textAnchor="end" fontSize="11" fill="#685243">
                    {isEn ? "Demnate → Ghardaïa" : "דמנאת ← גרדאיה"}
                  </text>
                  <text x="688" y="111" textAnchor="end" fontSize="10.5" fill="#8C4A1C">
                    {isEn ? "Aliyah 1924 · Mt. of Olives" : "עלה ב־1924 · הר הזיתים"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="550" y="228" width="150" height="68" rx="5" fill="#FFFFFF" stroke="#2D6A4F" strokeWidth="1.6" />
                  <text x="688" y="252" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "Avraham & Nina Zenou" : "אברהם ונינה זנו"}
                  </text>
                  <text x="688" y="271" textAnchor="end" fontSize="11" fill="#685243">
                    {isEn ? "Zenou-Bihi & Sebban-Babi" : "זנו־ביהי וסבן־בבי"}
                  </text>
                  <text x="688" y="287" textAnchor="end" fontSize="10.5" fill="#2D6A4F">
                    {isEn ? "Ghardaïa (1848–1935)" : "גרדאיה (\u20661848–1935\u2069)"}
                  </text>
                </g>

                {/* Col 2 */}
                <g className="tree-node">
                  <rect x="340" y="52" width="156" height="54" rx="5" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
                  <text x="484" y="75" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "Rabbi Avraham Elbaz" : "הרב אברהם אלבז"}
                  </text>
                  <text x="484" y="94" textAnchor="end" fontSize="11" fill="#685243">
                    {isEn ? "Aflou · Strasbourg · Jlem" : "אפלו · שטרסבורג · ירושלים"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="340" y="122" width="156" height="60" rx="5" fill="#FFF9F3" stroke="#8C4A1C" strokeWidth="2" />
                  <text x="484" y="146" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "R. Ben-Zion & Nedjma" : "הרב בן ציון ונג׳מה"}
                  </text>
                  <text x="484" y="166" textAnchor="end" fontSize="11" fill="#8C4A1C">
                    {isEn ? "Al-Qaïd of Aflou → 1957" : "אל־קאייד באפלו ← 1957"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="340" y="196" width="156" height="54" rx="5" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
                  <text x="484" y="219" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "Mordechai & Levana" : "מרדכי ולבנה אלבז"}
                  </text>
                  <text x="484" y="238" textAnchor="end" fontSize="11" fill="#685243">
                    {isEn ? "Aflou → Kiryat Ata (1957)" : "אפלו ← קריית אתא (1957)"}
                  </text>
                </g>

                {/* Col 3 */}
                <g className="tree-node">
                  <rect x="152" y="52" width="144" height="54" rx="5" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
                  <text x="284" y="75" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A1C12">
                    {isEn ? "R. Elazar Elbaz zt\"l" : "הרב אלעזר אלבז זצ״ל"}
                  </text>
                  <text x="284" y="94" textAnchor="end" fontSize="10.5" fill="#685243">
                    {isEn ? "Rabbi of Giv'at Shmuel" : "רבה של גבעת שמואל"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="152" y="116" width="144" height="54" rx="5" fill="#FDF2F2" stroke="#9B2C2C" strokeWidth="1.6" />
                  <text x="284" y="139" textAnchor="end" fontSize="12" fontWeight="700" fill="#742A2A">
                    {isEn ? "Eliyahu Elbaz hy\"d" : "אליהו אלבז הי״ד"}
                  </text>
                  <text x="284" y="158" textAnchor="end" fontSize="10.5" fill="#9B2C2C">
                    {isEn ? "Martyr (Aflou, 1956)" : "הרוג מלכות (אפלו, 1956)"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="152" y="184" width="144" height="54" rx="5" fill="#FFF9F3" stroke="#b86b28" strokeWidth="1.8" />
                  <text x="284" y="207" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "Miriam Elbaz z\"l" : "מרים אלבז ז״ל"}
                  </text>
                  <text x="284" y="226" textAnchor="end" fontSize="10.5" fill="#685243">
                    {isEn ? "Aflou → Kiryat Ata" : "אפלו ← קריית אתא"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="152" y="254" width="144" height="54" rx="5" fill="#FFF9F3" stroke="#b86b28" strokeWidth="1.8" />
                  <text x="284" y="277" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                    {isEn ? "Yaakov Elbaz z\"l" : "יעקב אלבז ז״ל"}
                  </text>
                  <text x="284" y="296" textAnchor="end" fontSize="10.5" fill="#685243">
                    {isEn ? "1946–1985 · Kiryat Ata" : "1946–1985 · קריית אתא"}
                  </text>
                </g>

                {/* Col 4 */}
                <g className="tree-node">
                  <rect x="18" y="212" width="104" height="68" rx="6" fill="#8C4A1C" />
                  <text x="112" y="238" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Livnat & Yitzhak" : "לבנת ויצחק"}
                  </text>
                  <text x="112" y="256" textAnchor="end" fontSize="11" fill="#FDE8D7">
                    {isEn ? "Eilon (1981)" : "אילון (1981)"}
                  </text>
                  <text x="112" y="271" textAnchor="end" fontSize="10" fill="#FDE8D7">
                    {isEn ? "9 children" : "9 ילדים"}
                  </text>
                </g>
              </svg>
            </ResponsiveSvgScroll>
          </div>

          {/* Founding Portraits Strip */}
          <div className="story-section-heading">
            <h3>
              {isEn
                ? "Portraits of the Elbaz & Zenou Generations"
                : "דיוקנאות דורות אלבז וזנו (מתוך אלבום עץ המשפחה)"}
            </h3>
          </div>
          <div className="portraits-strip">
            {FOUNDING_PORTRAITS.map((item) => (
              <button
                key={item.key}
                type="button"
                className="portrait-pill"
                onClick={() => {
                  const p = story.figures.find((r) => r.key === item.key);
                  if (p) setSelectedFigure(p);
                }}
              >
                {storyPortraits[item.key] && (
                  <img src={storyPortraits[item.key]} alt={isEn ? item.enName : item.heName} />
                )}
                <div>
                  <strong>{renderBidiText(isEn ? item.enName : item.heName)}</strong>
                  <span>{renderBidiText(isEn ? item.enSub : item.heSub)}</span>
                  <em>{isEn ? "View profile" : "לתעודת דמות"}</em>
                </div>
              </button>
            ))}
          </div>

          {/* Etymology Heritage Cards */}
          <div className="story-section-heading">
            <h3>{t.stories.etymologyHeading}</h3>
          </div>
          <div className="etymology-grid">
            {story.etymologies.map((ety, i) => (
              <div key={i} className="ety-card">
                <h4>{renderBidiText(ety.title)}</h4>
                <p>{renderBidiText(ety.desc)}</p>
              </div>
            ))}
          </div>

          {/* Cross-Story Union Bridge */}
          <div className="union-bridge story-cross-bridge">
            <div>
              <span className="wing-tag">
                {isEn ? "1981 Union · Connecting to the Partner Chronicle" : "נקודת האיחוד (1981) · קישור לכרוניקה המקבילה"}
              </span>
              <h2>{isEn ? "Livnat Elbaz & Yitzhak Eilon (Amzallag)" : "לבנת אלבז ויצחק אילון (אמזלג)"}</h2>
              <p>
                {isEn
                  ? "In 1981, Livnat Elbaz (granddaughter of Rabbi Ben-Zion & Mordechai Elbaz) married Yitzhak Eilon (Amzallag), uniting the Elbaz-Zenou dynasty with the Amzallag-Chriqui dynasty of Casablanca."
                  : "בשנת תשמ״א (1981) נישאה לבנת אלבז (נכדתם של הרב בן ציון ומרדכי אלבז) ליצחק אילון (אמזלג), ואיחדה את שושלת אלבז וזנו עם שושלת אמזלג ושריקי מקזבלנקה."}
              </p>
            </div>
            <div className="story-cross-bridge-actions">
              <button
                type="button"
                className="wing-cta elbaz-cta-primary"
                onClick={() => onSwitchStory("amzalag")}
              >
                {isEn ? "Read the Amzallag & Chriqui Chronicle →" : "לסיפור שושלת אמזלג ושריקי ←"}
              </button>
              <Link href={treeHref("yitzhak_livnat")} prefetch className="wing-cta story-link-cta">
                {t.stories.openInTree}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: CHAPTERS */}
      {activeTab === "chapters" && (
        <section className="story-tab-panel">
          <ChapterReader
            locale={locale}
            heading={isEn ? "Elbaz & Zenou Chapters" : "פרקי שושלת אלבז וזנו"}
            chapters={story.chapters}
            activeIndex={chapterIdx}
            onSelectIndex={setChapterIdx}
            readingScale={readingScale}
            onChangeReadingScale={onChangeReadingScale}
            chapterOfLabel={t.stories.chapterOf}
            prevLabel={t.stories.prevChapter}
            nextLabel={t.stories.nextChapter}
            theme="warm"
            coverImageSrc={story.heroImage.src}
            coverAlt={story.heroImage.alt}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "morocco")}
            memorialCta={{
              label: isEn ? "🕯️ Open Memorial & Cemeteries Tab" : "🕯️ למדור הזיכרון ובתי העלמין",
              onClick: () => onChangeTab("memorial"),
            }}
          />
        </section>
      )}

      {/* TAB 3: MEMORIAL, YAHRZEITS & CEMETERIES */}
      {activeTab === "memorial" && (
        <section className="podlowski-section story-tab-panel">
          <div className="podlowski-memorial-band">
            <span className="podlowski-memorial-tag">
              {isEn ? "Martyr (Harug Malchut) · 22 Kislev 5717" : "הרוג מלכות · אור לכ״ב בכסלו תשי״ז"}
            </span>
            <h2>
              {isEn
                ? "Eliyahu Elbaz hy\"d & the Underground of Aflou (Nov 25, 1956)"
                : "אליהו אלבז הי״ד והמחתרת הציונית באפלו (25.11.1956)"}
            </h2>
            <p>
              {isEn
                ? "Eliyahu Elbaz (1923–1956), eldest son of Rabbi Ben-Zion and Nedjma Elbaz, fought in the French Army in WWII and worked clandestinely in Aflou to fund arms for Israel's defense. Assassinated in the family shop on November 25, 1956 — and officially recognized as a Martyr (Harug Malchut) by the State of Israel in 2020 — he rests in Aflou beside his sister Louise (Saada) Elbaz z\"l."
                : renderBidiText(
                    "אליהו אלבז (1923–1956), בנם הבכור של הרב בן ציון ונג׳מה אלבז, נלחם בצבא הצרפתי במלחמת העולם השנייה ופעל במחתרת באפלו לגיוס כספים לרכישת נשק לצה״ל. הוא נרצח בחנות המשפחה במוצאי שבת, אור לכ״ב בכסלו תשי״ז, הוכר רשמית כהרוג מלכות בשנת 2020, ונטמן באפלו לצד אחותו לואיז (סעדה) אלבז ז״ל.",
                  )}
            </p>
            <div className="podlowski-cta-row">
              <Link href={personStoryHref("eliyahu-elbaz")} className="wing-cta elbaz-cta-primary">
                {isEn ? "Read Eliyahu Elbaz's Full Biography →" : "לסיפור החיים המלא של אליהו אלבז הי״ד ←"}
              </Link>
              <a
                href="https://www.btl.gov.il/SystemFiles/HarugueiMalchut/details.aspx?key=90"
                target="_blank"
                rel="noopener noreferrer"
                className="wing-cta"
              >
                {isEn ? "Official Harugei Malchut Page ↗" : "דף ההנצחה הרשמי בביטוח לאומי ↗"}
              </a>
            </div>
          </div>

          {/* Yahrzeit Calendar */}
          <div className="eissenstat-yahrzeit-block">
            <h3>{isEn ? "Yahrzeit & Memorial Calendar" : "לוח ימי הזיכרון (יארצייט) של שושלת אלבז וזנו"}</h3>
            <div className="podlowski-victims-grid">
              {story.yahrzeits.map((yz) => (
                <article key={yz.id} className="podlowski-victim-card eissenstat-yahrzeit-card">
                  <div className="eissenstat-yahrzeit-heb">{renderBidiText(yz.hebrewDate)}</div>
                  <h4>{renderBidiText(yz.name)}</h4>
                  <small>{renderBidiText(yz.gregorianDate)}</small>
                  <p>{renderBidiText(yz.plot)}</p>
                </article>
              ))}
            </div>
          </div>

          {/* Cemeteries */}
          <div className="podlowski-block">
            <h3>{isEn ? "Four Sacred Burial Grounds Across Three Lands" : "ארבעת בתי העלמין של השושלת"}</h3>
            <div className="eissenstat-address-grid">
              {story.cemeteries.map((cem) => (
                <article key={cem.id} className="eissenstat-address-card">
                  <div className="eissenstat-address-head">
                    <span className="eissenstat-addr-badge">{renderBidiText(cem.location)}</span>
                  </div>
                  <strong>{renderBidiText(cem.name)}</strong>
                  <p>{renderBidiText(cem.summary)}</p>
                  <ul className="podlowski-member-pills">
                    {cem.buriedNames.map((n, i) => (
                      <li key={i}>{renderBidiText(n)}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: GEOGRAPHIC ATLAS */}
      {activeTab === "atlas" && (
        <section className="story-tab-panel">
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
        </section>
      )}

      {/* TAB 5: DIRECTORY, NAME CHAINS & SOURCES */}
      {activeTab === "directory" && (
        <section className="story-tab-panel">
          {/* Name Continuity Lab */}
          <div className="names-lab">
            <h3 className="names-lab-heading">{t.stories.nameChainsHeading}</h3>
            <p className="names-lab-sub">{t.stories.nameChainsSub}</p>

            <div className="name-selectors">
              {Object.keys(story.nameChains).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`name-btn ${activeNameChainKey === k ? "active" : ""}`}
                  onClick={() => setActiveNameChainKey(k)}
                  aria-pressed={activeNameChainKey === k}
                >
                  {story.nameChains[k].label}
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

          {/* Figures Directory */}
          <div className="story-section-heading story-section-heading-row">
            <h3>{isEn ? "Figures of the Elbaz & Zenou Dynasty" : "אלפון דמויות שושלת אלבז וזנו"}</h3>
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
              placeholder={t.stories.rosterSearchPlaceholder}
              value={figureSearch}
              onChange={(e) => setFigureSearch(e.target.value)}
              aria-label={t.stories.rosterSearchPlaceholder}
            />
            <div className="branch-chips-scroll">
              {(
                [
                  { id: "all", label: isEn ? `All (${story.figures.length})` : `הכל (${story.figures.length})` },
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
              {filteredFigures.map((f) => (
                <article
                  key={f.key}
                  className="member-card"
                  onClick={() => setSelectedFigure(f)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedFigure(f);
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

          {/* Sources List */}
          <div className="podlowski-block" style={{ marginTop: 28 }}>
            <h3>{isEn ? "Verified Archival & Oral History Sources" : "מקורות ארכיוניים ועדויות מתועדות"}</h3>
            <h4 className="eissenstat-sub-sources-head">
              {isEn ? `Archival & Primary Records (${archiveSources.length})` : `תיעוד ארכיוני וראשוני (${archiveSources.length})`}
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
              {isEn ? `Oral Histories & Community Works (${oralSources.length})` : `עדויות מצולמות וספרי קהילה (${oralSources.length})`}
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
      )}

      <StorySectionFooter
        locale={locale}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="warm"
      />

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
    </>
  );
}
