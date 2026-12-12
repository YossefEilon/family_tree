"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  eissenstatStoryHe,
  type EissenstatFigure,
  type EissenstatStoryData,
} from "@/lib/eissenstat-story-data";
import { eissenstatStoryEn } from "@/lib/eissenstat-story-data-en";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { ChapterReader, type ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { inferHeritageStampRegion } from "./components/story-chapter-ornament";
import { StoryModal } from "./components/story-modal";
import { renderBidiText } from "./components/render-links";
import { ResponsiveSvgScroll } from "./components/responsive-svg-scroll";
import { StoryTabBar, StorySectionFooter, type StoryTabItem } from "./components/story-tab-bar";

export type EissenstatTab = "overview" | "chapters" | "memorial" | "atlas" | "directory";

interface EissenstatStoryViewProps {
  locale: Locale;
  activeTab: EissenstatTab;
  onChangeTab: (tab: EissenstatTab) => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
}

const LIFESPAN_ROWS = [
  { he: "משה מאיר שטארפה (אבי זאב)", en: "Moshe Meir Starpe (Zeev's father)", age: "~83", x1: 72.0, x2: 237.2, y: 64, color: "#704611", bold: false, tipHe: "משה מאיר שטארפה: ~1827–1910 (~83), בן ברוך שטארף ואבי זאב גורדון", tipEn: "Moshe Meir Starpe: ~1827–1910 (~83), son of Baruch Starf & father of Zeev Gordon" },
  { he: "אנה (רוגצ׳בסקי) אייזנשטט", en: "Anna (Rogachefsky) Eissenstat", age: "~84", x1: 151.6, x2: 318.8, y: 100, color: "#4A5D54", bold: false, tipHe: "אנה (חנה) אייזנשטט: ~1867–29.7.1951 (~84), כ״ה בתמוז תשי״א, Range 9a", tipEn: "Anna (Chana) Eissenstat: ~1867–Jul 29, 1951 (~84), 25 Tammuz 5711, Range 9a" },
  { he: "לינה (אייזנשטט) רוגצ׳בסקי", en: "Lena (Eissenstat) Rogachefsky", age: "92", x1: 197.4, x2: 380.5, y: 136, color: "#704611", bold: false, tipHe: "לינה רוגצ׳בסקי: 10.1.1890–מרץ 1982 (92), 79 Nassau St., Range 9c", tipEn: "Lena Rogachefsky: Jan 10, 1890–Mar 1982 (92), 79 Nassau St., Range 9c" },
  { he: "בקי (רבקה קאדר) סקלר", en: "Becky (Rebecca Kader) Sklar", age: "~94", x1: 201.3, x2: 388.4, y: 172, color: "#704611", bold: false, tipHe: "בקי סקלר: 1892–1986 (~94), אחות בלאנש, Britton Road Cemetery", tipEn: "Becky Sklar: 1892–1986 (~94), Blanche's sister, Britton Road Cemetery" },
  { he: "בלאנש (קאדר) גורדון", en: "Blanche (Kader) Gordon", age: "94", x1: 205.3, x2: 394.4, y: 208, color: "#704611", bold: false, tipHe: "בלאנש גורדון: 15.5.1894–22.4.1989 (94), נפטרה בדיוק באותו תאריך כבתה ג׳ודי", tipEn: "Blanche Gordon: May 15, 1894–Apr 22, 1989 (94), died on the exact same date as Judy" },
  { he: "לינה (לאה רובין) גריי", en: "Lena (Leah Rubin) Gray", age: "~95", x1: 209.3, x2: 398.4, y: 244, color: "#704611", bold: false, tipHe: "לינה גריי: 1896–1991 (~95), אחות נלי, אם ל־7, Mount Hope Range 10a", tipEn: "Lena Gray: 1896–1991 (~95), Nellie's sister, mother of 7, Mount Hope Range 10a" },
  { he: "סול גולדשטיין (בן סופי)", en: "Sol Goldstein (Sophie's son)", age: "103", x1: 253.1, x2: 460.1, y: 280, color: "#0E3A2D", bold: true, thick: true, tipHe: "סול גולדשטיין: 1918–28.4.2022 (בן 103!), היכל התהילה של הספורט היהודי ברוצ׳סטר, 68 שנות נישואין", tipEn: "Sol Goldstein: 1918–Apr 28, 2022 (age 103!), Rochester Jewish Sports Hall of Fame, 68 yrs married" },
  { he: "הארי רוגצ׳בסקי", en: "Harry Rogachefsky", age: "95", x1: 253.1, x2: 442.2, y: 316, color: "#704611", bold: false, tipHe: "הארי רוגצ׳בסקי: 1918–30.8.2013 (95), Mount Hope Range 9c", tipEn: "Harry Rogachefsky: 1918–Aug 30, 2013 (95), Mount Hope Range 9c" },
  { he: "בל (זקופסקי) גולדשטיין", en: "Belle (Zakofsky) Goldstein", age: "88", x1: 261.1, x2: 436.2, y: 352, color: "#704611", bold: false, tipHe: "בל גולדשטיין: ~1922–15.4.2010 (88), אשת סול 68 שנה, Britton Road", tipEn: "Belle Goldstein: ~1922–Apr 15, 2010 (88), Sol's wife of 68 yrs, Britton Road" },
  { he: "פול אייזנשטט", en: "Paul Eissenstat", age: "99", x1: 265.0, x2: 462.1, y: 388, color: "#1B5E4A", bold: true, tipHe: "פול אייזנשטט: 8.1.1924–3.8.2023 (99), ותיק חיל האוויר, 70 שנות נישואין לג׳ודי", tipEn: "Paul Eissenstat: Jan 8, 1924–Aug 3, 2023 (99), WWII Army Air Corps veteran, 70 yrs married to Judy" },
  { he: "סימור גריי (בן לינה רובין)", en: "Seymour Gray (Lena Rubin's son)", age: "~94", x1: 265.0, x2: 452.1, y: 424, color: "#704611", bold: false, tipHe: "סימור גריי: 1924–11.10.2018 (~94), 70 שנות נישואין לבוורלי, White Haven", tipEn: "Seymour Gray: 1924–Oct 11, 2018 (~94), 70 yrs married to Beverly, White Haven" },
  { he: "ליליאן (אייזנשטט) פייס", en: "Lillian (Eissenstat) Pies", age: "86", x1: 267.0, x2: 438.2, y: 460, color: "#1B5E4A", bold: true, tipHe: "ליליאן פייס: 1925–23.5.2011 (86), מתווכת הנדל״ן המורשית הראשונה ברוצ׳סטר", tipEn: "Lillian Pies: 1925–May 23, 2011 (86), first licensed female real estate broker in Rochester" },
  { he: "ג׳ודית (גורדון) אייזנשטט", en: "Judith (Gordon) Eissenstat", age: "93", x1: 271.0, x2: 458.1, y: 496, color: "#1B5E4A", bold: true, tipHe: "ג׳ודי אייזנשטט: 2.9.1927–22.4.2021 (93), ספרנית תיכון Irondequoit", tipEn: "Judy Eissenstat: Sep 2, 1927–Apr 22, 2021 (93), Irondequoit High School librarian" },
  { he: "פרופ׳ ברנרד אייזנשטט", en: "Prof. Bernard Eissenstat", age: "96", x1: 271.0, x2: 464.1, y: 532, color: "#1B5E4A", bold: true, tipHe: "ברנרד (ברני) אייזנשטט: 9.12.1927–20.7.2024 (96), פרופ׳ להיסטוריה ב־OSU", tipEn: "Bernard (Bernie) Eissenstat: Dec 9, 1927–Jul 20, 2024 (96), OSU History Professor" },
  { he: "בוורלי (כהן) גריי", en: "Beverly (Cohen) Gray", age: "96", x1: 271.0, x2: 464.1, y: 568, color: "#704611", bold: false, tipHe: "בוורלי גריי: 1927–1.4.2024 (96), אשת סימור 70 שנה, White Haven", tipEn: "Beverly Gray: 1927–Apr 1, 2024 (96), Seymour's wife of 70 yrs, White Haven" },
  { he: "פיליפ אייזנשטט (בן ג׳ייקוב)", en: "Phillip Eissenstat (Jacob's son)", age: "95", x1: 275.0, x2: 466.0, y: 604, color: "#704611", bold: false, tipHe: "פיליפ אייזנשטט: 1929–11.5.2025 (95), בעלה של ז׳קלין, Mount Hope", tipEn: "Phillip Eissenstat: 1929–May 11, 2025 (95), husband of Jacqueline, Mount Hope" },
  { he: "דולורס (גריי) שוורץ", en: "Dolores (Gray) Schwartz", age: "94", x1: 277.0, x2: 464.1, y: 640, color: "#704611", bold: false, tipHe: "דולורס שוורץ: 1930–17.10.2024 (94), מורה ויועצת, Gold Life Master בברידג׳, 7 יבשות", tipEn: "Dolores Schwartz: 1930–Oct 17, 2024 (94), teacher & counselor, Gold Life Master bridge, 7 continents" },
  { he: "סילביה (אייזנשטט) ויקר", en: "Sylvia (Eissenstat) Vicker", age: "86", x1: 281.0, x2: 452.1, y: 676, color: "#1B5E4A", bold: true, tipHe: "סילביה ויקר: 1932–12.4.2018 (86), בוגרת פרנקלין 1950, טורונטו", tipEn: "Sylvia Vicker: 1932–Apr 12, 2018 (86), Franklin HS 1950, Toronto" },
] as const;

export default function EissenstatStoryView({
  locale,
  activeTab,
  onChangeTab,
  readingScale,
  onChangeReadingScale,
}: EissenstatStoryViewProps) {
  const isEn = locale === "en";
  const story: EissenstatStoryData = isEn ? eissenstatStoryEn : eissenstatStoryHe;

  const [chapterIdx, setChapterIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeShtetl, setActiveShtetl] = useState<"all" | "parycy" | "radoshkovichi" | "pumpenai">("all");
  const [figureSearch, setFigureSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | "founders" | "immigrants" | "first_american" | "next_gen">("all");
  const [selectedFigure, setSelectedFigure] = useState<EissenstatFigure | null>(null);

  const treeHref = (personQuery: string) => {
    const params = new URLSearchParams({ person: personQuery });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const filteredFigures = story.figures.filter((f) => {
    const matchesGroup = groupFilter === "all" || f.group === groupFilter;
    const matchesQuery = matchesSearchQuery(
      [f.name, f.dates, f.rel, f.bio, f.certLabel].filter(Boolean).join(" "),
      figureSearch
    );
    return matchesGroup && matchesQuery;
  });

  const archiveSources = story.sources.filter((s) => s.category === "archive");
  const shtetlSources = story.sources.filter((s) => s.category === "shtetl");

  const tabs: StoryTabItem<EissenstatTab>[] = [
    { id: "overview", icon: "🌳", full: isEn ? "Overview & Longevity" : "מבט-על ואריכות ימים", short: isEn ? "Overview" : "מבט-על" },
    { id: "chapters", icon: "📖", full: isEn ? "Story Chapters" : "פרקי הסיפור", short: isEn ? "Chapters" : "פרקים", badge: story.chapters.length },
    { id: "memorial", icon: "🕯️", full: isEn ? "Iteuil & 39 Burials" : "איטיי ו־39 הקברים", short: isEn ? "Memorial" : "זיכרון", badge: story.yahrzeits.length },
    { id: "atlas", icon: "🗺️", full: isEn ? "Geographic Atlas" : "אטלס תחנות", short: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
    { id: "directory", icon: "📚", full: isEn ? "11 Branches, 70 Figures & 81 Sources" : "11 הענפים, 70 דמויות ו־81 מקורות", short: isEn ? "Index" : "אלפון", badge: story.figures.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className={`story-hero eissenstat-hero ${activeTab !== "overview" ? "story-hero-compact" : ""}`}>
        <div className="hero-grid">
          <div>
            <span className="hero-badge">{renderBidiText(story.heroBadge)}</span>
            <h1>{renderBidiText(story.title)}</h1>
            <p>{renderBidiText(story.subtitle)}</p>
          </div>
          <div className="hero-stats" aria-label={story.title}>
            <div className="story-stat-box eissenstat-stat-gold">
              <b>{renderBidiText(story.stats.marriageYears)}</b>
              <span>{renderBidiText(story.stats.marriageYearsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(story.stats.people)}</b>
              <span>{renderBidiText(story.stats.peopleDesc)}</span>
            </div>
            <div className="story-stat-box eissenstat-stat-gold">
              <b>{renderBidiText(story.stats.longevity)}</b>
              <span>{renderBidiText(story.stats.longevityDesc)}</span>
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
        ariaLabel={isEn ? "Eissenstat story sections" : "פרקי סיפור משפחת אייזנשטט"}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="emerald"
      />

      {/* TAB 1: OVERVIEW & LONGEVITY */}
      {activeTab === "overview" && (
        <section className="podlowski-section story-tab-panel">
          {/* Editorial Hero Figure */}
          <figure className="podlowski-figure">
            <img src={story.heroImage.src} alt={story.heroImage.alt} className="podlowski-img" />
            <figcaption>{story.heroImage.caption}</figcaption>
          </figure>

          {/* Lead Verdict & Quick CTAs */}
          <div className="podlowski-verdict-card eissenstat-verdict-card">
            <p>{story.leadVerdict}</p>
            <div className="podlowski-cta-row">
              <button type="button" className="wing-cta eissenstat-cta-primary" onClick={() => onChangeTab("chapters")}>
                {isEn ? "Read the 5 chapters →" : "לקריאת 5 פרקי הסיפור ←"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("memorial")}>
                {isEn ? "🕯️ Iteuil Rescue & 39 Rochester Burials" : "🕯️ סיפור איטיי ו־39 הקברים"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("directory")}>
                {isEn ? `📚 11 Sub-Branches, ${story.figures.length} Figures & ${story.sources.length} Sources` : `📚 11 הענפים, ${story.figures.length} דמויות ו־${story.sources.length} מקורות`}
              </button>
            </div>
          </div>

          {/* 3 Ancestral Shtetls */}
          <div className="podlowski-block">
            <div className="podlowski-block-head">
              <h3>
                {isEn
                  ? "Three Shtetls in the Russian Empire Converging in Rochester"
                  : "שלוש עיירות באימפריה הרוסית מתנקזות למחוז מונרו"}
              </h3>
              <div className="branch-chips-scroll">
                {(["all", "parycy", "radoshkovichi", "pumpenai"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`branch-chip ${activeShtetl === st ? "active" : ""}`}
                    onClick={() => setActiveShtetl(st)}
                    aria-pressed={activeShtetl === st}
                  >
                    {st === "all"
                      ? isEn
                        ? "All 3 Shtetls"
                        : "כל 3 העיירות"
                      : story.shtetls.find((s) => s.id === st)?.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="podlowski-streams-grid">
              {story.shtetls.map((shtetl) => {
                const dimmed = activeShtetl !== "all" && activeShtetl !== shtetl.id;
                return (
                  <article
                    key={shtetl.id}
                    className={`wing-card eissenstat-shtetl-card shtetl-${shtetl.id} ${dimmed ? "is-dimmed" : ""}`}
                  >
                    <div>
                      <span className="wing-tag eissenstat-shtetl-tag">{shtetl.stat}</span>
                      <h4>{shtetl.title}</h4>
                      <small className="eissenstat-shtetl-region">{shtetl.region}</small>
                      <p>{shtetl.desc}</p>
                    </div>
                    <ul className="podlowski-member-pills">
                      {shtetl.members.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                    <a
                      href={shtetl.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="eissenstat-inline-link"
                    >
                      📄 {shtetl.sourceLabel} ↗
                    </a>
                  </article>
                );
              })}
            </div>
          </div>

          {/* SVG #1: 4-Root Convergence Diagram (1827–1914 -> 11 sub-branches & 197 people) */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Four Roots (1827–1914) Converge in Rochester & Branch Into 11 Sub-Branches and 197 People"
                : "ארבעה קווי מוצא (1827–1914) מתלכדים ברוצ׳סטר ומתפצלים ל־11 תת־ענפים ו־197 דמויות"}
            </h3>
            <ResponsiveSvgScroll locale={locale} diagramDir="rtl">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 430"
                direction="rtl"
                role="img"
                aria-label={
                  isEn
                    ? "Four-root genealogical convergence diagram of the expanded Eissenstat family (1827–2026)"
                    : "תרשים התלכדות ארבעת קווי המוצא של משפחת אייזנשטט המורחבת"
                }
              >
                <text x="698" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 0–1 · Founders (1827–1875)" : "דור 0–1 · מייסדים (1827–1875)"}
                </text>
                <text x="488" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 2 · Rochester Immigrants" : "דור 2 · דור ההגירה לרוצ׳סטר"}
                </text>
                <text x="278" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 3 · Core & Cousins" : "דור 3 · ציר המשפחה והדודנים"}
                </text>
                <text x="112" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 4 · Next Gen" : "דור 4 · דור ההמשך"}
                </text>
                <line x1="20" y1="34" x2="700" y2="34" stroke="#BFCBC4" strokeWidth="1" />

                <g stroke="#7C9186" strokeWidth="1.5" fill="none">
                  <path d="M 548 84 L 520 84 L 520 64 L 494 64" />
                  <path d="M 520 84 L 520 112 L 494 112" />
                  <path d="M 520 84 L 520 174 L 494 174" />
                  <path d="M 548 192 L 520 192 L 520 186 L 494 186" />
                  <path d="M 520 192 L 520 236 L 494 236" />
                  <path d="M 548 290 L 520 290 L 520 310 L 494 310" />
                  <path d="M 548 368 L 520 368 L 520 326 L 494 326" />
                  <path d="M 520 368 L 520 382 L 494 382" />
                  <path d="M 332 64 L 284 64" />
                  <path d="M 332 112 L 284 112" />
                  <path d="M 332 180 L 308 180 L 308 172 L 284 172" />
                  <path d="M 308 180 L 308 262 L 284 262" />
                  <path d="M 332 236 L 284 236" />
                  <path d="M 332 318 L 308 318 L 308 278 L 284 278" />
                  <path d="M 308 318 L 308 334 L 284 334" />
                  <path d="M 332 382 L 284 382" />
                  <path d="M 142 270 L 118 270" stroke="#1B5E4A" strokeWidth="2.2" />
                  <path d="M 142 172 L 118 172" stroke="#704611" strokeWidth="1.8" />
                  <path d="M 142 112 L 118 112" />
                </g>

                {/* Col 1 */}
                <g className="tree-node">
                  <rect x="548" y="52" width="152" height="64" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="2" />
                  <text x="688" y="77" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Philip & Anna Eissenstat" : "פיליפ ואנה אייזנשטט"}
                  </text>
                  <text x="688" y="97" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Paryčy · ~1860 · 6 kids" : "פאריץ׳ · ~1860 · 6 ילדים"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="162" width="152" height="60" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="1.6" />
                  <text x="688" y="186" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Abraham & Anna Rubin" : "אברהם ואנה רובין"}
                  </text>
                  <text x="688" y="206" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Radoshkovichi · 6 kids" : "רדושקוביצ׳י · 6 ילדים"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="256" width="152" height="68" rx="5" fill="#FFFFFF" stroke="#704611" strokeWidth="1.6" />
                  <text x="688" y="279" textAnchor="end" fontSize="13" fontWeight="700" fill="#111C17">
                    {isEn ? "Starpe → Zeev & Hinda" : "שטארפה ← זאב והינדה"}
                  </text>
                  <text x="688" y="298" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "1827–1940 · 5 kids" : "1827–1940 · 5 ילדים"}
                  </text>
                  <text x="688" y="314" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "incl. Zavel, Max, Charles" : "כולל זבל, מקס, צ׳ארלס"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="338" width="152" height="62" rx="5" fill="#FFFFFF" stroke="#704611" strokeWidth="1.6" />
                  <text x="688" y="362" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Yudel & Yenta Kader" : "יודל וינטה קאדר"}
                  </text>
                  <text x="688" y="382" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Pumpėnai · + Leib & Starf" : "פומפיאן · + לייב ושטארף"}
                  </text>
                </g>

                {/* Col 2 */}
                <g className="tree-node">
                  <rect x="332" y="44" width="162" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="484" y="63" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Goldstein, Rogachefsky, Kaplan" : "גולדשטיין, רוגצ׳בסקי, קפלן"}
                  </text>
                  <text x="484" y="79" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "47 people in 3 sister lines" : "47 דמויות ב־3 ענפי אחיות"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="92" width="162" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="484" y="111" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Jacob + Sophie (& William)" : "ג׳ייקוב + סופי (ו־ויליאם)"}
                  </text>
                  <text x="484" y="127" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Phillip+Jacq. · Lopatin · Epstein" : "פיליפ+ז׳קלין · לופטין · אפשטיין"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="150" width="162" height="58" rx="5" fill="#1B5E4A" />
                  <text x="483" y="174" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Harry + Nellie (Rubin)" : "הארי + נלי (רובין)"}
                  </text>
                  <text x="483" y="193" textAnchor="end" fontSize="11.5" fill="#DCE8E2">
                    {isEn ? "m. 1923 · 11 Trenaman" : "נישאו 1923 · 11 Trenaman"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="216" width="162" height="42" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="1.5" />
                  <text x="484" y="235" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Lena (Rubin) + Isaac Gray" : "לינה (רובין) + אייזיק גריי"}
                  </text>
                  <text x="484" y="251" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "17 people (+ Rubin: 15)" : "17 דמויות (+ אחי נלי: 15)"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="288" width="162" height="58" rx="5" fill="#704611" />
                  <text x="483" y="312" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Max + Blanche (Kader)" : "מקס + בלאנש (קאדר)"}
                  </text>
                  <text x="483" y="331" textAnchor="end" fontSize="11.5" fill="#F6E9D5">
                    {isEn ? "127 Hand St. · 4 children" : "127 Hand St. · 4 ילדים"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="360" width="162" height="44" rx="5" fill="#FFFFFF" stroke="#704611" strokeWidth="1.5" />
                  <text x="484" y="379" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Becky Sklar + Lesser/Irving" : "בקי סקלר + לסר/אירבינג"}
                  </text>
                  <text x="484" y="396" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "18 people at Britton Rd" : "18 דמויות ב־Britton Rd"}
                  </text>
                </g>

                {/* Col 3 */}
                <g className="tree-node">
                  <rect x="142" y="44" width="142" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="63" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Sol (103) & Siblings" : "סול (103) ואחיו"}
                  </text>
                  <text x="274" y="79" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Goldstein · Marcus · Goldberg" : "גולדשטיין · מרקוס · גולדברג"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="92" width="142" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="111" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Phillip + Jacqueline" : "פיליפ + ז׳קלין הליס"}
                  </text>
                  <text x="274" y="127" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "+ Lopatin · Epstein · Altman" : "+ לופטין · אפשטיין · אלטמן"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="149" width="142" height="48" rx="5" fill="#FFFFFF" stroke="#704611" strokeWidth="1.6" />
                  <text x="274" y="169" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Bernie, Lillian & Sylvia" : "ברני, ליליאן וסילביה"}
                  </text>
                  <text x="274" y="186" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "OK · Rochester · Toronto" : "אוקלהומה · רוצ׳סטר · טורונטו"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="209" width="142" height="36" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="1.4" />
                  <text x="274" y="232" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Dolores & Seymour Gray" : "דולורס וסימור גריי"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="252" width="142" height="58" rx="5" fill="#111F1A" />
                  <text x="274" y="276" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Paul + Judy" : "פול + ג׳ודי"}
                  </text>
                  <text x="274" y="294" textAnchor="end" fontSize="11.5" fill="#E4B97A">
                    {isEn ? "m. 1950 · 70 Years" : "נישאו 1950 · 70 שנה"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="318" width="142" height="40" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="336" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Leonard, Goodman, Vivian" : "לאונרד, גודמן וויויאן"}
                  </text>
                  <text x="274" y="352" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Judy's siblings · 127 Hand" : "אחי ג׳ודי · 127 Hand"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="366" width="142" height="38" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="389" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Sklar & Lesser Gordon" : "בני סקלר ולסר גורדון"}
                  </text>
                </g>

                {/* Col 4 */}
                <g className="tree-node">
                  <rect x="18" y="92" width="100" height="44" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.4" />
                  <text x="110" y="111" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Cousin Lines" : "ענפי דודנים"}
                  </text>
                  <text x="110" y="127" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "80+ descendants" : "80+ צאצאים"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="18" y="150" width="100" height="46" rx="5" fill="#FFFFFF" stroke="#704611" strokeWidth="1.6" />
                  <text x="110" y="169" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Bernie's 4 Sons" : "4 בני ברני"}
                  </text>
                  <text x="110" y="185" textAnchor="end" fontSize="11" fill="#59370B">
                    {isEn ? "incl. Everett (IDB)" : "כולל אוורט (IDB)"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="18" y="252" width="100" height="58" rx="5" fill="#1B5E4A" />
                  <text x="110" y="273" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Paul's 4 Sons" : "4 בני פול"}
                  </text>
                  <text x="110" y="289" textAnchor="end" fontSize="11" fill="#DCE8E2">
                    {isEn ? "Michael · Rick" : "מייקל · ריק"}
                  </text>
                  <text x="110" y="303" textAnchor="end" fontSize="11" fill="#DCE8E2">
                    {isEn ? "David · Howard" : "דייוויד · הווארד"}
                  </text>
                </g>
              </svg>
            </ResponsiveSvgScroll>
          </div>

          {/* SVG #2: SIGNATURE VISUAL — 1827–2025 Lifespan Dumbbell Chart (18 landmark figures) */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "18 Landmark Figures Span Two Centuries — 12 Lived Between Ages 92 and 103"
                : "18 דמויות מפתח בענף חוצות שתי מאות — מהן 12 שהגיעו לגיל 92 עד 103"}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch" style={{ background: "#0E3A2D" }} />
                {isEn ? "Branch record: Sol Goldstein (103)" : "שיא הענף: סול גולדשטיין (103)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#1B5E4A" }} />
                {isEn ? "Paul, Judy & siblings (91.8 avg)" : "פול, ג׳ודי ואחיו (ממוצע 91.8)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#704611" }} />
                {isEn ? "Cousins & elders (Gray, Rogachefsky, Gordon, Sklar, Starpe)" : "דודנים ואחים (גריי, רוגצ׳בסקי, גורדון, סקלר, שטארפה)"}
              </span>
            </div>
            <ResponsiveSvgScroll locale={locale} diagramDir="ltr">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 742"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "1827-2025 lifespan dumbbell chart for 18 landmark figures in the Eissenstat branch"
                    : "תרשים טווחי חיים מ-1827 עד 2025 ל-18 דמויות מפתח בענף אייזנשטט"
                }
              >
                <g stroke="#CFD9D3" strokeWidth="1">
                  {[68.0, 117.8, 167.5, 217.3, 267.0, 316.8, 366.5, 416.3, 466.0].map((x) => (
                    <line key={x} x1={x} y1="40" x2={x} y2="696" />
                  ))}
                </g>
                <g stroke="#1B5E4A" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.55">
                  <line x1="241.2" y1="40" x2="241.2" y2="696" />
                  <line x1="316.8" y1="40" x2="316.8" y2="696" />
                </g>
                <text x="241.2" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F4334">
                  {isEn ? "1912 Migration" : "1912 הגירה"}
                </text>
                <text x="316.8" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F4334">
                  {isEn ? "1950 Paul & Judy" : "1950 נישואי פול וג׳ודי"}
                </text>
                <text x="58" y="38" textAnchor="end" fontSize="12" fill="#394A42">
                  {isEn ? "Age" : "גיל"}
                </text>
                <text x="490" y="38" textAnchor="start" fontSize="12" fontWeight="700" fill="#394A42">
                  {isEn ? "Figure" : "דמות"}
                </text>

                <g fontSize="11.5" fill="#394A42" textAnchor="middle">
                  {[
                    [68.0, "1825"],
                    [117.8, "1850"],
                    [167.5, "1875"],
                    [217.3, "1900"],
                    [267.0, "1925"],
                    [316.8, "1950"],
                    [366.5, "1975"],
                    [416.3, "2000"],
                    [466.0, "2025"],
                  ].map(([x, yr]) => (
                    <text key={String(yr)} x={Number(x)} y="714">
                      {yr}
                    </text>
                  ))}
                </g>

                {LIFESPAN_ROWS.map((row) => (
                  <g key={row.en} className="tree-node">
                    <title>{isEn ? row.tipEn : row.tipHe}</title>
                    <line x1="68" y1={row.y} x2="476" y2={row.y} stroke="#DCE3DF" strokeWidth="1" />
                    <line
                      x1={row.x1}
                      y1={row.y}
                      x2={row.x2}
                      y2={row.y}
                      stroke={row.color}
                      strokeWidth={"thick" in row && row.thick ? "8" : "6"}
                      strokeLinecap="round"
                    />
                    <circle cx={row.x1} cy={row.y} r="4.5" fill="#EFF3F1" stroke={row.color} strokeWidth="2.2" />
                    <circle cx={row.x2} cy={row.y} r="4.8" fill={row.color} />
                    <text x={row.x1 - 8} y={row.y + 4.5} textAnchor="end" fontSize="12" fontWeight={"thick" in row && row.thick ? "700" : "500"} fill="currentColor">
                      {row.age}
                    </text>
                    <text
                      x="490"
                      y={row.y + 4.5}
                      textAnchor="start"
                      fontSize="13"
                      fontWeight={row.bold ? "700" : "500"}
                      fill="currentColor"
                    >
                      {isEn ? row.en : row.he}
                    </text>
                  </g>
                ))}
              </svg>
            </ResponsiveSvgScroll>
          </div>

          {/* SVG #3: 11 Sub-Branches Stacked Bar Chart (197 records) */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Judy's Line (46) & Sisters Goldstein, Rogachefsky, and Gray (56) Doubled the Tree to 197 Records"
                : "ענף ג׳ודי (46 דמויות) והאחיות גולדשטיין, רוגצ׳בסקי וגריי (56 יחד) הכפילו את היקף המשפחה ל־197 רשומות"}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch" style={{ background: "#1B5E4A" }} />
                {isEn ? "Historical figures (107)" : "דמויות היסטוריות (107)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#704611" }} />
                {isEn ? "Living family members (90)" : "בני משפחה חיים (90)"}
              </span>
            </div>
            <ResponsiveSvgScroll locale={locale} diagramDir="ltr">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 508"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Stacked bar chart of 197 family members across 11 sub-branches"
                    : "גרף עמודות מוערמות של 197 דמויות לפי 11 תת-ענפים"
                }
              >
                <g stroke="#CFD9D3" strokeWidth="1">
                  <line x1="466" y1="42" x2="466" y2="474" stroke="#24352D" strokeWidth="1.4" />
                  <line x1="389.0" y1="42" x2="389.0" y2="474" />
                  <line x1="312.0" y1="42" x2="312.0" y2="474" />
                  <line x1="235.0" y1="42" x2="235.0" y2="474" />
                  <line x1="158.0" y1="42" x2="158.0" y2="474" />
                </g>
                <g fontSize="12" fill="#394A42" textAnchor="middle">
                  <text x="466" y="492">0</text>
                  <text x="389.0" y="492">10</text>
                  <text x="312.0" y="492">20</text>
                  <text x="235.0" y="492">30</text>
                  <text x="158.0" y="492">40</text>
                </g>
                <text x="273" y="32" textAnchor="middle" fontSize="11.5" fill="#394A42">
                  {isEn ? "Database records (Total = 197)" : "מספר רשומות במסד הנתונים (סה״כ = 197)"}
                </text>
                <text x="480" y="32" textAnchor="start" fontSize="12" fontWeight="700" fill="#394A42">
                  {isEn ? "Sub-Branch" : "תת־ענף"}
                </text>

                {story.subBranches.map((bar, idx) => {
                  const y = 54 + idx * 38;
                  const unit = 7.7;
                  const wHist = bar.historical * unit;
                  const wLiv = bar.living * unit;
                  const xHist = 466 - wHist;
                  const xLiv = xHist - wLiv;
                  return (
                    <g key={bar.id} className="tree-node">
                      <title>{`${bar.name}: ${bar.historical} / ${bar.living} (${bar.total})`}</title>
                      <line x1="81" y1={y + 12} x2="466" y2={y + 12} stroke="#DCE3DF" strokeWidth="1" />
                      <rect x={xHist} y={y} width={wHist} height="24" fill="#1B5E4A" />
                      {bar.living > 0 && <rect x={xLiv} y={y} width={wLiv} height="24" fill="#704611" />}
                      {wHist >= 24 && (
                        <text x={xHist + wHist / 2} y={y + 16.5} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#FFFFFF">
                          {bar.historical}
                        </text>
                      )}
                      {bar.living > 0 && wLiv >= 24 && (
                        <text x={xLiv + wLiv / 2} y={y + 16.5} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#FFFFFF">
                          {bar.living}
                        </text>
                      )}
                      <text x={xLiv - 8} y={y + 16.5} textAnchor="end" fontSize="12.5" fontWeight="700" fill="currentColor">
                        {bar.total}
                      </text>
                      <text x="480" y={y + 16.5} textAnchor="start" fontSize="13" fontWeight="600" fill="currentColor">
                        {bar.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </ResponsiveSvgScroll>
          </div>
        </section>
      )}

      {/* TAB 2: 5 STORY CHAPTERS */}
      {activeTab === "chapters" && (
        <section className="story-tab-panel">
          <ChapterReader
            locale={locale}
            heading={isEn ? "Eissenstat Family Chapters" : "פרקי סיפור משפחת אייזנשטט"}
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
            theme="emerald"
            coverImageSrc="/assets/stories/cover-eissenstat-rochester.webp"
            coverAlt={isEn ? "The Eissenstat Family of Rochester" : "משפחת אייזנשטט מרוצ׳סטר"}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "rochester")}
            memorialCta={{
              label: isEn ? "🕯️ Open Iteuil Rescue & 39 Rochester Burials →" : "🕯️ לסיפור איטיי ו־39 הקברים ברוצ׳סטר ←",
              onClick: () => onChangeTab("memorial"),
            }}
          />
        </section>
      )}

      {/* TAB 3: ITEUIL RESCUE, MOUNT HOPE RANGE 9 & WARD 8 ADDRESSES */}
      {activeTab === "memorial" && (
        <section className="podlowski-section story-tab-panel">
          {/* Dark Evergreen Memorial Band */}
          <div className="podlowski-memorial-band eissenstat-memorial-band">
            <span className="wing-tag eissenstat-memorial-tag">
              {isEn ? "🕯️ Iteuil, France (1942–1976) & 39 Rochester Burials" : renderBidiText("🕯️ איטיי, צרפת (1942–1976) ו־39 קברים ברוצ׳סטר")}
            </span>
            <h2>{renderBidiText(story.iteuil.title)}</h2>
            <p className="podlowski-memorial-intro">{renderBidiText(story.iteuil.intro)}</p>

            <div className="eissenstat-iteuil-body">
              {story.iteuil.storyParagraphs.map((para, idx) => (
                <p key={idx}>{renderBidiText(para)}</p>
              ))}
            </div>

            {/* 4-Step Rescue Timeline */}
            <div className="eissenstat-timeline-grid">
              {story.iteuil.timeline.map((step) => (
                <div key={step.year} className="eissenstat-timeline-card">
                  <span className="eissenstat-timeline-year" dir="ltr">{step.year}</span>
                  <strong>{renderBidiText(step.label)}</strong>
                  <p>{renderBidiText(step.desc)}</p>
                </div>
              ))}
            </div>

            <figure className="eissenstat-band-figure">
              <img src={story.iteuil.image.src} alt={story.iteuil.image.alt} className="podlowski-img" />
              <figcaption>{renderBidiText(story.iteuil.image.caption)}</figcaption>
            </figure>

            <blockquote className="eissenstat-band-quote">
              <p>{renderBidiText(story.iteuil.quote)}</p>
              {!isEn && <p className="eissenstat-band-quote-en" dir="ltr">{story.iteuil.quoteOriginal}</p>}
              <cite>
                {renderBidiText(story.iteuil.quoteCite)} ·{" "}
                <a href={story.iteuil.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {renderBidiText(story.iteuil.sourceLabel)} ↗
                </a>
              </cite>
            </blockquote>

            {/* Verified Hebrew Yahrzeit Calendar */}
            <div className="eissenstat-yahrzeit-block">
              <h3>
                {isEn
                  ? "39 Burials Across Three Rochester Cemeteries & Verified Yahrzeit Calendar"
                  : "39 קברים בשלושה בתי עלמין ברוצ׳סטר ולוח היארצייט המאומת"}
              </h3>
              <p className="podlowski-memorial-intro">{renderBidiText(story.mountHopeSummary)}</p>

              <ul className="podlowski-memorial-grid">
                {story.yahrzeits.map((y) => (
                  <li key={y.id} className="podlowski-victim-card eissenstat-yahrzeit-card">
                    <span className="eissenstat-yahrzeit-heb">{renderBidiText(y.hebrewDate)}</span>
                    <span className="victim-name">{renderBidiText(y.name)}</span>
                    <span className="victim-meta">{renderBidiText(y.gregorianDate)} · {renderBidiText(y.plot)}</span>
                    <a href={y.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {renderBidiText(y.sourceLabel)} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 7 Documented Ward 8 Rochester Addresses */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Seven Documented Addresses in Rochester's Ward 8 (1931–1946)"
                : renderBidiText("שבע הכתובות המתועדות ברובע 8 של רוצ׳סטר (1931–1946)")}
            </h3>
            <p className="podlowski-subdesc">
              {isEn
                ? "All seven homes and workshops stood within walking distance around St. Paul, Clinton Ave. North, and Joseph Ave."
                : renderBidiText("כל שבעת הבתים ובתי המלאכה שכנו במרחק הליכה קצר זה מזה סביב צירי St. Paul, Clinton Ave. North ו־Joseph Ave.")}
            </p>
            <div className="eissenstat-address-grid">
              {story.addresses.map((addr) => (
                <article key={addr.id} className="eissenstat-address-card">
                  <div className="eissenstat-address-head">
                    <span className="eissenstat-addr-badge" dir="ltr">{addr.address}</span>
                    <span className="eissenstat-addr-years" dir="ltr">{addr.years}</span>
                  </div>
                  <strong>{renderBidiText(addr.residents)}</strong>
                  <span className="eissenstat-addr-occ">{renderBidiText(addr.occupation)}</span>
                  <p>{renderBidiText(addr.details)}</p>
                  <a href={addr.sourceUrl} target="_blank" rel="noopener noreferrer" className="eissenstat-inline-link">
                    📄 {renderBidiText(addr.sourceLabel)} ↗
                  </a>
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
            storyId="eissenstat"
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={isEn ? "Key figures at this station:" : "דמויות מרכזיות בתחנה זו:"}
            memorialHeading={isEn ? "Archive & Heritage:" : "ארכיון ומורשת:"}
            theme="emerald"
          />
        </section>
      )}

      {/* TAB 5: 11 SUB-BRANCHES, 70 LANDMARK FIGURES, OPEN DISCREPANCIES & 81 SOURCES */}
      {activeTab === "directory" && (
        <section className="podlowski-section story-tab-panel">
          {/* 11 Sub-Branches Directory Table */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? `Map of ${story.subBranches.length} Sub-Branches & Key Figures (197 Records)`
                : `מפת ${story.subBranches.length} תת־הענפים והדמויות המרכזיות (197 רשומות)`}
            </h3>
            <p className="podlowski-subdesc">
              {isEn
                ? "Summary of all 11 connected sub-branches in the Eissenstat tree (historical / living), documented year spans, key figures, and cemeteries."
                : "סיכום מרוכז של כל 11 תת־הענפים בעץ אייזנשטט (בסוגריים: היסטוריות / חיות), טווחי השנים המתועדים, הדמויות המרכזיות ובתי העלמין."}
            </p>
            <div className="podlowski-table-wrap">
              <table className="podlowski-table">
                <thead>
                  <tr>
                    <th>{isEn ? "Sub-Branch" : "תת־ענף"}</th>
                    <th>{isEn ? "Records" : "דמויות"}</th>
                    <th>{isEn ? "Years" : "טווח שנים"}</th>
                    <th>{isEn ? "Key Figures" : "דמויות מפתח"}</th>
                    <th>{isEn ? "Cemeteries" : "בתי עלמין"}</th>
                  </tr>
                </thead>
                <tbody>
                  {story.subBranches.map((sb) => (
                    <tr key={sb.id}>
                      <td><strong>{renderBidiText(sb.name)}</strong></td>
                      <td dir="ltr" className="whitespace-nowrap">{`${sb.total} (${sb.historical} / ${sb.living})`}</td>
                      <td dir="ltr" className="whitespace-nowrap">{sb.years}</td>
                      <td>{renderBidiText(sb.summary)}</td>
                      <td>{renderBidiText(sb.cemeteries)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="story-section-heading story-section-heading-row">
            <div>
              <h3>
                {isEn
                  ? `Index of ${story.figures.length} Landmark Historical Figures`
                  : `אינדקס ${story.figures.length} הדמויות ההיסטוריות המרכזיות בענף`}
              </h3>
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
              placeholder={isEn ? "Search by name, year, street, or role…" : "חיפוש לפי שם, שנה, כתובת או תפקיד…"}
              value={figureSearch}
              onChange={(e) => setFigureSearch(e.target.value)}
            />
            <div className="branch-chips-scroll">
              {(
                [
                  ["all", isEn ? `All (${story.figures.length})` : `הכול (${story.figures.length})`],
                  ["founders", isEn ? `Founders (${story.figures.filter((f) => f.group === "founders").length})` : `דור המייסדים (${story.figures.filter((f) => f.group === "founders").length})`],
                  ["immigrants", isEn ? `Immigrants (${story.figures.filter((f) => f.group === "immigrants").length})` : `דור המהגרים (${story.figures.filter((f) => f.group === "immigrants").length})`],
                  ["first_american", isEn ? `1st American Gen (${story.figures.filter((f) => f.group === "first_american").length})` : `דור אמריקאי ראשון (${story.figures.filter((f) => f.group === "first_american").length})`],
                  ["next_gen", isEn ? `Next Gen (${story.figures.filter((f) => f.group === "next_gen").length})` : `הדור הבא (${story.figures.filter((f) => f.group === "next_gen").length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`branch-chip ${groupFilter === key ? "active" : ""}`}
                  onClick={() => setGroupFilter(key)}
                  aria-pressed={groupFilter === key}
                >
                  {label}
                </button>
              ))}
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
                  setGroupFilter("all");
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
                      <h4>{renderBidiText(fig.name)}</h4>
                      <span className={`wing-tag member-branch-tag eissenstat-cert-${fig.certLevel}`}>
                        {renderBidiText(fig.certLabel)}
                      </span>
                    </div>
                    <div className="member-dates">
                      {renderBidiText(fig.dates)} · {renderBidiText(fig.rel)}
                    </div>
                    <p className="member-bio">{renderBidiText(fig.bio)}</p>
                  </div>
                  <div className="member-foot">
                    <span>
                      📄 {fig.links.length} {isEn ? (fig.links.length === 1 ? "source" : "sources") : "מקורות"}
                    </span>
                    <strong className="member-foot-cta member-foot-cta-emerald">
                      {isEn ? "Full Profile →" : "לכרטיס המלא ←"}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Open Discrepancies Table */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Open Discrepancies & Follow-Ups (With Rick Eissenstat)"
                : "פערים פתוחים ומחלוקות לבדיקה מול ריק אייזנשטט"}
            </h3>
            <div className="podlowski-table-wrap">
              <table className="podlowski-table">
                <thead>
                  <tr>
                    <th>{isEn ? "Topic / Figure" : "נושא / דמות"}</th>
                    <th>{isEn ? "Primary Records / DB" : "מקורות ראשוניים / DB"}</th>
                    <th>{isEn ? "Family Tree / Gap" : "אילן ריק / פער"}</th>
                    <th>{isEn ? "Status" : "סטטוס"}</th>
                    <th>{isEn ? "Recommended Next Step" : "צעד מומלץ"}</th>
                  </tr>
                </thead>
                <tbody>
                  {story.discrepancies.map((d, idx) => (
                    <tr key={idx}>
                      <td><strong>{renderBidiText(d.topic)}</strong></td>
                      <td>{renderBidiText(d.primaryRecord)}</td>
                      <td>{renderBidiText(d.treeGap)}</td>
                      <td>
                        <span className={`eissenstat-status-pill eissenstat-cert-${d.statusType}`}>
                          {renderBidiText(d.statusLabel)}
                        </span>
                      </td>
                      <td>{renderBidiText(d.nextStep)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 81 Archival & Historical Sources */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? `${story.sources.length} Verified Archival & Historical Sources (${archiveSources.length} Primary + ${shtetlSources.length} Shtetl History)`
                : `${story.sources.length} מקורות ותעודות ארכיון (${archiveSources.length} תעודות ומקורות + ${shtetlSources.length} מקורות על עיירות המוצא)`}
            </h3>
            <ol className="podlowski-sources-list">
              {archiveSources.map((src) => (
                <li key={src.id} value={src.id}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(src.title)} ↗
                  </a>{" "}
                  <span className="eissenstat-src-host" dir="ltr">({src.host})</span>
                </li>
              ))}
            </ol>

            <h4 className="eissenstat-sub-sources-head">
              {isEn
                ? `Supplementary Shtetl Historical Sources (${archiveSources.length + 1}–${story.sources.length})`
                : renderBidiText(`מקורות היסטוריים משלימים על עיירות המוצא (${archiveSources.length + 1}–${story.sources.length})`)}
            </h4>
            <ol className="podlowski-sources-list" start={archiveSources.length + 1}>
              {shtetlSources.map((src) => (
                <li key={src.id} value={src.id}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {renderBidiText(src.title)} ↗
                  </a>{" "}
                  <span className="eissenstat-src-host" dir="ltr">({src.host})</span>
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
        theme="emerald"
      />

      {/* FIGURE DETAILS MODAL */}
      <StoryModal
        open={Boolean(selectedFigure)}
        onClose={() => setSelectedFigure(null)}
        title={selectedFigure?.name}
        badge={selectedFigure?.certLabel}
        badgeClassName={selectedFigure ? `eissenstat-cert-${selectedFigure.certLevel}` : undefined}
        closeLabel={isEn ? "Close" : "סגירה"}
      >
        {selectedFigure && (
          <>
            <p className="story-modal-dates story-modal-dates-emerald">
              {renderBidiText(selectedFigure.dates)} · {renderBidiText(selectedFigure.rel)}
            </p>
            <p className="story-modal-bio">{renderBidiText(selectedFigure.bio)}</p>

            <div className="story-modal-info-box">
              <strong>{isEn ? "Generation Group:" : "קבוצת דור:"}</strong>
              <span>{renderBidiText(selectedFigure.groupLabel)}</span>
            </div>

            {selectedFigure.links.length > 0 && (
              <div className="podlowski-modal-sources">
                {selectedFigure.links.map((lnk) => (
                  <a
                    key={`${selectedFigure.key}-${lnk.num}`}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wing-cta story-link-cta"
                  >
                    📄 [{lnk.num}] {lnk.title} ↗
                  </a>
                ))}
              </div>
            )}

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
