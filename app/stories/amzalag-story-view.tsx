"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  amzalagStoryHe,
  type AmzalagFigure,
  type AmzalagStoryData,
} from "@/lib/amzalag-story-data";
import { amzalagStoryEn } from "@/lib/amzalag-story-data-en";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { useLanguage } from "../language-provider";
import { UiIcon } from "../ui-icon";
import { ChapterReader, type ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { inferHeritageStampRegion } from "./components/story-chapter-ornament";
import { StoryModal } from "./components/story-modal";
import { StoryHeroMedia } from "./components/story-hero-media";
import { renderBidiText, renderWithLinks } from "./components/render-links";
import { ResponsiveSvgScroll } from "./components/responsive-svg-scroll";
import { StoryTabBar, StorySectionFooter, type StoryTabItem } from "./components/story-tab-bar";

export type AmzalagTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface AmzalagStoryViewProps {
  locale: Locale;
  activeTab: AmzalagTab;
  onChangeTab: (tab: AmzalagTab) => void;
  onSwitchStory: (storyId: "elbaz") => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

const FOUNDING_PORTRAITS = [
  {
    key: "moshe_m",
    heName: "משה (מוריס) אמזלג ז״ל",
    enName: 'Moshe (Maurice) Amzallag z"l',
    heSub: "בן יוסף ורחל · 1925–2016",
    enSub: "Son of Yosef & Rachel · 1925–2016",
  },
  {
    key: "perla",
    heName: "פרלה אמזלג לבית שריקי ז״ל",
    enName: 'Perla Amzallag née Chriqui z"l',
    heSub: "בת שלום וסולטנה · 1930–2026",
    enSub: "Daughter of Shalom & Sultana · 1930–2026",
  },
] as const;

export default function AmzalagStoryView({
  locale,
  activeTab,
  onChangeTab,
  onSwitchStory,
  readingScale,
  onChangeReadingScale,
}: AmzalagStoryViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";
  const story: AmzalagStoryData = isEn ? amzalagStoryEn : amzalagStoryHe;

  const [chapterIdx, setChapterIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeOrigin, setActiveOrigin] = useState<"all" | "spain_jerica" | "morocco_silversmiths" | "casablanca">("all");
  const [activeNameChainKey, setActiveNameChainKey] = useState("moshe");
  const [figureSearch, setFigureSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | "roots" | "casablanca_gen" | "union_gen">("all");
  const [selectedFigure, setSelectedFigure] = useState<AmzalagFigure | null>(null);

  const treeHref = (personQuery: string) => {
    const params = new URLSearchParams({ person: personQuery });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const filteredFigures = story.figures.filter((f) => {
    const matchesGroup = groupFilter === "all" || f.group === groupFilter;
    const matchesQuery = matchesSearchQuery(
      [f.name, f.dates, f.burial, f.bio, f.rel].filter(Boolean).join(" "),
      figureSearch
    );
    return matchesGroup && matchesQuery;
  });

  const activeChain = story.nameChains[activeNameChainKey] ?? story.nameChains.moshe;

  const tabs: StoryTabItem<AmzalagTab>[] = [
    { id: "overview", icon: "🏛️", full: isEn ? "Overview & Heritage" : "מבט-על ושושלת", short: isEn ? "Overview" : "מבט-על" },
    { id: "chapters", icon: "✨", full: isEn ? "Story Chapters" : "פרקי הסיפור", short: isEn ? "Chapters" : "פרקים", badge: story.chapters.length },
    { id: "memorial", icon: "🕯️", full: isEn ? "Memoir & Cemeteries" : "זיכרון, יומן וקברים", short: isEn ? "Memorial" : "זיכרון", badge: story.yahrzeits.length },
    { id: "atlas", icon: "🗺️", full: isEn ? "Geographic Atlas" : "אטלס תחנות", short: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
    { id: "directory", icon: "📚", full: isEn ? "Names, Figures & Sources" : "שמות, דמויות ומקורות", short: isEn ? "Index" : "אלפון", badge: story.figures.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className={`story-hero amzalag-hero ${activeTab !== "overview" ? "story-hero-compact" : ""}`}>
        <div className="hero-grid">
          <div>
            <span className="hero-badge">{renderBidiText(story.heroBadge)}</span>
            <h1>{renderBidiText(story.title)}</h1>
            <p>{renderBidiText(story.subtitle)}</p>
          </div>
          <div className="hero-stats" aria-label={story.title}>
            <div className="story-stat-box amzalag-stat-gold">
              <b>{renderBidiText(story.stats.generations)}</b>
              <span>{renderBidiText(story.stats.generationsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.houses)}</b>
              <span>{renderBidiText(story.stats.housesDesc)}</span>
            </div>
            <div className="story-stat-box amzalag-stat-gold">
              <b dir="ltr">{story.stats.aliyahYear}</b>
              <span>{renderBidiText(story.stats.aliyahYearDesc)}</span>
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
        ariaLabel={isEn ? "Amzallag & Chriqui story sections" : "מדורי סיפור שושלת אמזלג ושריקי"}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="cobalt"
      />

      {/* TAB 1: OVERVIEW & HERITAGE */}
      {activeTab === "overview" && (
        <section className="podlowski-section story-tab-panel">
          {/* Editorial Hero Media */}
          <StoryHeroMedia heroImage={story.heroImage} heroVideo={story.heroVideo} />

          {/* Lead Verdict & Quick CTAs */}
          <div className="podlowski-verdict-card amzalag-verdict-card">
            <p>{renderBidiText(story.leadVerdict)}</p>
            <div className="podlowski-cta-row">
              <button type="button" className="wing-cta amzalag-cta-primary" onClick={() => onChangeTab("chapters")}>
                {isEn ? "Read the 5 chapters →" : "לקריאת 5 פרקי הסיפור ←"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("memorial")}>
                {isEn ? "🕯️ Perla's Diary & Burial Records" : "🕯️ יומן פרלה, ימי זיכרון וקברים"}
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
                  ? "From Valencia & Moroccan Silversmiths to Casablanca & Israel"
                  : "מוולנסיה וצורפי מרוקו אל קזבלנקה ומבצע יכין"}
              </h3>
              <div className="branch-chips-scroll">
                {(["all", "spain_jerica", "morocco_silversmiths", "casablanca"] as const).map((orig) => (
                  <button
                    key={orig}
                    type="button"
                    className={`branch-chip ${activeOrigin === orig ? "active" : ""}`}
                    onClick={() => setActiveOrigin(orig)}
                    aria-pressed={activeOrigin === orig}
                  >
                    {orig === "all"
                      ? isEn
                        ? "All 3 Origins"
                        : "כל 3 המקורות"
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
                    className={`wing-card amzalag-origin-card origin-${origin.id} ${dimmed ? "is-dimmed" : ""}`}
                  >
                    <div>
                      <span className="wing-tag amzalag-origin-tag">{renderBidiText(origin.stat)}</span>
                      <h4>{renderBidiText(origin.title)}</h4>
                      <small className="amzalag-origin-region">{renderBidiText(origin.region)}</small>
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
                ? "Convergence of House of Amzallag & House of Chriqui in Casablanca (1952) and Operation Yachin (1964)"
                : "התלכדות בית אמזלג ובית שריקי בקזבלנקה (1952) והעלייה במבצע יכין (1964)"}
            </h3>
            <ResponsiveSvgScroll locale={locale} diagramDir="rtl">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 280"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Amzallag and Chriqui genealogical convergence diagram from Spain and Morocco to Israel"
                    : "תרשים התלכדות שושלות אמזלג ושריקי מספרד ומרוקו אל ישראל"
                }
              >
                <text x="698" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A4058">
                  {isEn ? "Gen 1–2 · Roots" : "דור 1–2 · שורשים"}
                </text>
                <text x="488" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A4058">
                  {isEn ? "Gen 3 · Casablanca (1952)" : "דור 3 · קזבלנקה (1952)"}
                </text>
                <text x="292" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A4058">
                  {isEn ? "Gen 4 · Aliyah (1964)" : "דור 4 · עלייה (1964)"}
                </text>
                <text x="116" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A4058">
                  {isEn ? "Gen 5 · Union" : "דור 5 · איחוד"}
                </text>
                <line x1="20" y1="34" x2="700" y2="34" stroke="#CBD8E4" strokeWidth="1" />

                <g stroke="#6D87A3" strokeWidth="1.6" fill="none">
                  <path d="M 548 92 L 520 92 L 520 144 L 494 144" />
                  <path d="M 548 202 L 520 202 L 520 144" />
                  <path d="M 336 144 L 312 144 L 312 80 L 290 80" />
                  <path d="M 312 144 L 312 146 L 290 146" />
                  <path d="M 312 144 L 312 212 L 290 212" />
                  <path d="M 150 80 L 116 80" stroke="#1E4B7A" strokeWidth="2.2" />
                </g>

                {/* Col 1 */}
                <g className="tree-node">
                  <rect x="548" y="58" width="152" height="68" rx="5" fill="#FFFFFF" stroke="#1E4B7A" strokeWidth="1.8" />
                  <text x="688" y="82" textAnchor="end" fontSize="13" fontWeight="700" fill="#13263A">
                    {isEn ? "Yosef & Rachel Amzallag" : "יוסף ורחל אמזלג"}
                  </text>
                  <text x="688" y="101" textAnchor="end" fontSize="11" fill="#465D75">
                    {isEn ? "b. ~1893 · Son of Moshe z\"l" : "יליד ~1893 · בן משה ז״ל"}
                  </text>
                  <text x="688" y="117" textAnchor="end" fontSize="10.5" fill="#1E4B7A">
                    {isEn ? "d. 1982 (89) · Tirat Carmel" : "נפ׳ תשמ״ב (89) · טירת הכרמל"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="548" y="168" width="152" height="68" rx="5" fill="#FFFFFF" stroke="#A67C2E" strokeWidth="1.8" />
                  <text x="688" y="192" textAnchor="end" fontSize="13" fontWeight="700" fill="#13263A">
                    {isEn ? "Shalom & Sultana Chriqui" : "שלום וסולטנה שריקי"}
                  </text>
                  <text x="688" y="211" textAnchor="end" fontSize="10.5" fill="#465D75">
                    {isEn ? "Shalom (d. 1968) · Tirat Carmel" : "בן שלמה (נפ׳ 1968) · טירת הכרמל"}
                  </text>
                  <text x="688" y="227" textAnchor="end" fontSize="10.5" fill="#8A641E">
                    {isEn ? "Sultana (d. Dec 1948) · Casablanca" : "סולטנה (נפ׳ 12/1948) · קזבלנקה"}
                  </text>
                </g>

                {/* Col 2 */}
                <g className="tree-node">
                  <rect x="336" y="106" width="158" height="76" rx="5" fill="#F2F7FC" stroke="#1E4B7A" strokeWidth="2.2" />
                  <text x="482" y="131" textAnchor="end" fontSize="13" fontWeight="700" fill="#13263A">
                    {isEn ? "Moshe (Maurice) & Perla" : "משה (מוריס) ופרלה"}
                  </text>
                  <text x="482" y="150" textAnchor="end" fontSize="11" fill="#1E4B7A">
                    {isEn ? "Married 1952 · Casablanca" : "נישאו 1952 · קזבלנקה"}
                  </text>
                  <text x="482" y="169" textAnchor="end" fontSize="10.5" fill="#465D75">
                    {isEn ? "Operation Yachin (1964)" : "עלו במבצע יכין (1964)"}
                  </text>
                </g>

                {/* Col 3 */}
                <g className="tree-node">
                  <rect x="150" y="54" width="140" height="52" rx="5" fill="#F2F7FC" stroke="#1E4B7A" strokeWidth="1.8" />
                  <text x="278" y="76" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
                    {isEn ? "Yitzhak Eilon (b. 1960)" : "יצחק אילון (יליד 1960)"}
                  </text>
                  <text x="278" y="95" textAnchor="end" fontSize="10.5" fill="#465D75">
                    {isEn ? "Casablanca → Israel" : "קזבלנקה ← ישראל"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="150" y="120" width="140" height="52" rx="5" fill="#FFFFFF" stroke="#6D87A3" strokeWidth="1.5" />
                  <text x="278" y="142" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
                    {isEn ? "Irene & Patrick" : "אירן ופטריק אמזלג"}
                  </text>
                  <text x="278" y="161" textAnchor="end" fontSize="10.5" fill="#465D75">
                    {isEn ? "Born in Casablanca" : "ילידי קזבלנקה"}
                  </text>
                </g>

                <g className="tree-node">
                  <rect x="150" y="186" width="140" height="52" rx="5" fill="#FFFFFF" stroke="#6D87A3" strokeWidth="1.5" />
                  <text x="278" y="208" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
                    {isEn ? "Rachel Ben-Yosef" : "רחל בן יוסף"}
                  </text>
                  <text x="278" y="227" textAnchor="end" fontSize="10.5" fill="#465D75">
                    {isEn ? "Named after Rachel Amzallag" : "ע״ש סבתא רחל"}
                  </text>
                </g>

                {/* Col 4 */}
                <g className="tree-node">
                  <rect x="18" y="48" width="98" height="64" rx="6" fill="#1E4B7A" />
                  <text x="106" y="72" textAnchor="end" fontSize="12" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Yitzhak & Livnat" : "יצחק ולבנת"}
                  </text>
                  <text x="106" y="90" textAnchor="end" fontSize="10.5" fill="#DCE9F7">
                    {isEn ? "Eilon (1981)" : "אילון (1981)"}
                  </text>
                  <text x="106" y="104" textAnchor="end" fontSize="10" fill="#DCE9F7">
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
                ? "Portraits of the Amzallag & Chriqui Generations"
                : "דיוקנאות דורות אמזלג ושריקי (מתוך אלבום עץ המשפחה)"}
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
              <h2>{isEn ? "Yitzhak Eilon (Amzallag) & Livnat Elbaz" : "יצחק אילון (אמזלג) ולבנת אלבז"}</h2>
              <p>
                {isEn
                  ? "In 1981, Yitzhak Eilon (son of Moshe and Perla Amzallag from Casablanca) married Livnat Elbaz, uniting the Amzallag-Chriqui dynasty with the Elbaz-Zenou dynasty of Demnate, Ghardaïa, and Aflou."
                  : "בשנת תשמ״א (1981) נישא יצחק אילון (בנם של משה ופרלה אמזלג מקזבלנקה) ללבנת אלבז, ואיחד את שושלת אמזלג ושריקי עם שושלת אלבז וזנו מדמנאת, גרדאיה ואפלו."}
              </p>
            </div>
            <div className="story-cross-bridge-actions">
              <button
                type="button"
                className="wing-cta amzalag-cta-primary"
                onClick={() => onSwitchStory("elbaz")}
              >
                {isEn ? "Read the Elbaz & Zenou Chronicle →" : "לסיפור שושלת אלבז וזנו ←"}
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
            heading={isEn ? "Amzallag & Chriqui Chapters" : "פרקי שושלת אמזלג ושריקי"}
            chapters={story.chapters}
            activeIndex={chapterIdx}
            onSelectIndex={setChapterIdx}
            readingScale={readingScale}
            onChangeReadingScale={onChangeReadingScale}
            chapterOfLabel={t.stories.chapterOf}
            prevLabel={t.stories.prevChapter}
            nextLabel={t.stories.nextChapter}
            theme="cobalt"
            coverImageSrc={story.heroImage.src}
            coverAlt={story.heroImage.alt}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "morocco")}
            memorialCta={{
              label: isEn ? "🕯️ Open Memoir & Cemeteries Tab" : "🕯️ למדור הזיכרון, היומן ובתי העלמין",
              onClick: () => onChangeTab("memorial"),
            }}
          />
        </section>
      )}

      {/* TAB 3: MEMOIR, YAHRZEITS & CEMETERIES */}
      {activeTab === "memorial" && (
        <section className="podlowski-section story-tab-panel">
          <div className="podlowski-memorial-band amzalag-memorial-band">
            <span className="podlowski-memorial-tag amzalag-memorial-tag">
              {isEn ? "34 Years in Casablanca · 1930–1964" : "34 שנות חיים בקזבלנקה · 1930–1964"}
            </span>
            <h2>
              {isEn
                ? "Perla Amzallag's Life Diary & the Legacy of Moshe (Maurice) Amzallag"
                : "יומן החיים של פרלה אמזלג ז״ל ומורשת משה (מוריס) אמזלג ז״ל"}
            </h2>
            <p>
              {isEn
                ? "Perla Amzallag née Chriqui (1930–2026) preserved a vivid first-person memoir of Jewish life in Casablanca: childhood in the Chriqui household, expulsion from school under Vichy decrees, ration lines, the 1942 American landing, secretarial work at age 14, her 1952 marriage to Moshe (Maurice) Amzallag (1925–2016), and their 1964 Aliyah in Operation Yachin."
                : "פרלה אמזלג לבית שריקי (1930–2026) הותירה עדות גוף ראשון מרתקת על חיי יהדות קזבלנקה: הילדות בבית שריקי, הגזירות והגירוש מבית הספר תחת שלטון וישי, התורים לתלושי הקיצוב, הנחיתה האמריקאית ב־1942, העבודה במזכירות בגיל 14, נישואיה למשה (מוריס) אמזלג (1925–2016) ב־1952 והעלייה לישראל ב״מבצע יכין״ ב־1964."}
            </p>
          </div>

          {/* Yahrzeit Calendar */}
          <div className="eissenstat-yahrzeit-block">
            <h3>{isEn ? "Yahrzeit & Memorial Calendar" : "לוח ימי הזיכרון (יארצייט) של שושלת אמזלג ושריקי"}</h3>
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

          {/* Cemeteries & Documentary Anchors */}
          <div className="podlowski-block">
            <h3>{isEn ? "Verified Burial Plots & Documentary Anchors" : "בתי העלמין והעוגנים התיעודיים"}</h3>
            <div className="eissenstat-address-grid">
              {story.cemeteries.map((cem) => (
                <article key={cem.id} className="eissenstat-address-card">
                  <div className="eissenstat-address-head">
                    <span className="eissenstat-addr-badge">{renderBidiText(cem.location)}</span>
                  </div>
                  <strong>{renderBidiText(cem.name)}</strong>
                  <p>{renderBidiText(cem.summary)}</p>
                  {cem.tombstoneSrc && (
                    <a
                      href={cem.tombstoneSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "block", marginTop: "0.75rem", marginBottom: "0.5rem" }}
                    >
                      <img
                        src={cem.tombstoneSrc}
                        alt={cem.tombstoneAlt ?? cem.name}
                        loading="lazy"
                        style={{
                          width: "100%",
                          maxHeight: "220px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          border: "1px solid #cbd8e4",
                        }}
                      />
                    </a>
                  )}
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
            storyId="amzalag"
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={t.stories.figuresInStation}
            memorialHeading={t.stories.memorialLabel}
            theme="cobalt"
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
            <h3>{isEn ? "Figures of the Amzallag & Chriqui Dynasty" : "אלפון דמויות שושלת אמזלג ושריקי"}</h3>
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
                  { id: "roots", label: isEn ? "Founding Generation" : "דור המייסדים" },
                  { id: "casablanca_gen", label: isEn ? "Casablanca & Aliyah" : "דור קזבלנקה והעלייה" },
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
            <h3>{isEn ? "Documentary & Memoir Sources" : "מקורות ותיעוד היסטורי"}</h3>
            <ol className="podlowski-sources-list">
              {story.sources.map((src) => (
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
        theme="cobalt"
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
            </div>
          </>
        )}
      </StoryModal>
    </>
  );
}
