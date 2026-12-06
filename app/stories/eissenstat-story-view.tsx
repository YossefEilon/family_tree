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
import { ChapterReader, type ReadingScale } from "./components/chapter-reader";
import { GeoAtlas } from "./components/geo-atlas";
import { StoryModal } from "./components/story-modal";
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
  { he: "אנה (רוגצ׳בסקי) אייזנשטט", en: "Anna (Rogachefsky) Eissenstat", age: "~84", x1: 85.0, x2: 288.5, y: 68, color: "#8A5A1E", bold: false, tipHe: "אנה (חנה) אייזנשטט: ~1867–29.7.1951 (~84), כ״ה בתמוז תשי״א, Range 9a", tipEn: "Anna (Chana) Eissenstat: ~1867–Jul 29, 1951 (~84), 25 Tammuz 5711, Range 9a" },
  { he: "לינה (אייזנשטט) רוגצ׳בסקי", en: "Lena (Eissenstat) Rogachefsky", age: "92", x1: 140.7, x2: 363.7, y: 109, color: "#8A5A1E", bold: false, tipHe: "לינה רוגצ׳בסקי: 10.1.1890–מרץ 1982 (92), 79 Nassau St., Range 9c", tipEn: "Lena Rogachefsky: Jan 10, 1890–Mar 1982 (92), 79 Nassau St., Range 9c" },
  { he: "בלאנש (קאדר) גורדון", en: "Blanche (Kader) Gordon", age: "94", x1: 150.4, x2: 380.6, y: 150, color: "#8A5A1E", bold: false, tipHe: "בלאנש גורדון: 15.5.1894–22.4.1989 (94), נפטרה בדיוק באותו תאריך כבתה ג׳ודי", tipEn: "Blanche Gordon: May 15, 1894–Apr 22, 1989 (94), died on the exact same calendar date as Judy" },
  { he: "הארי (הרש) אייזנשטט", en: "Harry (Hersh) Eissenstat", age: "67", x1: 152.8, x2: 315.2, y: 191, color: "#4A5D54", bold: false, tipHe: "הארי אייזנשטט: 1895–31.5.1962 (67), כ״ז באייר תשכ״ב, 11 Trenaman St.", tipEn: "Harry Eissenstat: 1895–May 31, 1962 (67), 27 Iyar 5722, 11 Trenaman St." },
  { he: "נלי (רובין) אייזנשטט", en: "Nellie (Rubin) Eissenstat", age: "80", x1: 164.9, x2: 361.2, y: 232, color: "#4A5D54", bold: false, tipHe: "נלי אייזנשטט: 1.8.1900–20.6.1981 (80), י״ח בסיוון תשמ״א, Range 9a", tipEn: "Nellie Eissenstat: Aug 1, 1900–Jun 20, 1981 (80), 18 Sivan 5741, Range 9a" },
  { he: "ויליאם פ. אייזנשטט", en: "William P. Eissenstat", age: "~83", x1: 164.9, x2: 366.1, y: 273, color: "#8A5A1E", bold: false, tipHe: "ויליאם פ. אייזנשטט: 1900–1983 (~83), 281 Avenue B, Range 9a", tipEn: "William P. Eissenstat: 1900–1983 (~83), 281 Avenue B, Range 9a" },
  { he: "פיליפ נתן רוגצ׳בסקי", en: "Philip Nathan Rogachefsky", age: "87", x1: 191.6, x2: 402.4, y: 314, color: "#8A5A1E", bold: false, tipHe: "פיליפ נתן רוגצ׳בסקי: 31.5.1911–18.9.1998 (87), איתקה, ניו יורק", tipEn: "Philip Nathan Rogachefsky: May 31, 1911–Sep 18, 1998 (87), Ithaca, NY" },
  { he: "הארי רוגצ׳בסקי", en: "Harry Rogachefsky", age: "95", x1: 208.6, x2: 438.8, y: 355, color: "#8A5A1E", bold: false, tipHe: "הארי רוגצ׳בסקי: 1918–30.8.2013 (95), Mount Hope Range 9c", tipEn: "Harry Rogachefsky: 1918–Aug 30, 2013 (95), Mount Hope Range 9c" },
  { he: "פול אייזנשטט", en: "Paul Eissenstat", age: "99", x1: 223.1, x2: 463.0, y: 396, color: "#1B5E4A", bold: true, tipHe: "פול אייזנשטט: 8.1.1924–3.8.2023 (99), ותיק חיל האוויר, 70 שנות נישואין לג׳ודי", tipEn: "Paul Eissenstat: Jan 8, 1924–Aug 3, 2023 (99), WWII Army Air Corps veteran, 70 yrs married to Judy" },
  { he: "ליליאן (אייזנשטט) פייס", en: "Lillian (Eissenstat) Pies", age: "86", x1: 225.5, x2: 434.0, y: 437, color: "#1B5E4A", bold: true, tipHe: "ליליאן פייס: 1925–23.5.2011 (86), מתווכת הנדל״ן המורשית הראשונה ברוצ׳סטר", tipEn: "Lillian Pies: 1925–May 23, 2011 (86), first licensed female real estate broker in Rochester" },
  { he: "ג׳ודית (גורדון) אייזנשטט", en: "Judith (Gordon) Eissenstat", age: "93", x1: 230.4, x2: 458.2, y: 478, color: "#1B5E4A", bold: true, tipHe: "ג׳ודי אייזנשטט: 2.9.1927–22.4.2021 (93), ספרנית תיכון Irondequoit", tipEn: "Judy Eissenstat: Sep 2, 1927–Apr 22, 2021 (93), Irondequoit High School librarian" },
  { he: "פרופ׳ ברנרד אייזנשטט", en: "Prof. Bernard Eissenstat", age: "96", x1: 230.4, x2: 465.5, y: 519, color: "#1B5E4A", bold: true, tipHe: "ברנרד (ברני) אייזנשטט: 9.12.1927–20.7.2024 (96), פרופ׳ להיסטוריה ב־OSU", tipEn: "Bernard (Bernie) Eissenstat: Dec 9, 1927–Jul 20, 2024 (96), OSU History Professor" },
  { he: "פיליפ אייזנשטט (בן ג׳ייקוב)", en: "Phillip Eissenstat (son of Jacob)", age: "95", x1: 235.2, x2: 467.9, y: 560, color: "#8A5A1E", bold: false, tipHe: "פיליפ אייזנשטט: 1929–11.5.2025 (95), בעלה של ניצולת השואה ז׳קלין", tipEn: "Phillip Eissenstat: 1929–May 11, 2025 (95), husband of Holocaust survivor Jacqueline" },
  { he: "סילביה (אייזנשטט) ויקר", en: "Sylvia (Eissenstat) Vicker", age: "86", x1: 242.5, x2: 450.9, y: 601, color: "#1B5E4A", bold: true, tipHe: "סילביה ויקר: 1932–12.4.2018 (86), בוגרת פרנקלין 1950, טורונטו", tipEn: "Sylvia Vicker: 1932–Apr 12, 2018 (86), Franklin HS 1950, Toronto" },
] as const;

const SUB_BRANCH_BARS = [
  { he: "הארי ונלי (פול וברנרד)", en: "Harry & Nellie (Paul & Bernie)", hist: 7, living: 15, total: 22, y: 58 },
  { he: "ליליאן ולסטר פייס", en: "Lillian & Lester Pies", hist: 4, living: 16, total: 20, y: 102 },
  { he: "לינה ונתן רוגצ׳בסקי", en: "Lena & Nathan Rogachefsky", hist: 7, living: 9, total: 16, y: 146 },
  { he: "גורדון–קאדר (ענף ג׳ודי)", en: "Gordon–Kader (Judy's Line)", hist: 11, living: 0, total: 11, y: 190 },
  { he: "ג׳ייקוב וסופי אייזנשטט", en: "Jacob & Sophie Eissenstat", hist: 7, living: 2, total: 9, y: 234 },
  { he: "מייסדים ואחים (פיליפ ואנה)", en: "Founders & Siblings (Philip & Anna)", hist: 6, living: 0, total: 6, y: 278 },
  { he: "אברהם ואנה רובין (נלי)", en: "Abraham & Anna Rubin (Nellie)", hist: 6, living: 0, total: 6, y: 322 },
  { he: "סילביה ופרד ויקר", en: "Sylvia & Fred Vicker", hist: 2, living: 3, total: 5, y: 366 },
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
    const q = figureSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.dates.toLowerCase().includes(q) ||
      f.rel.toLowerCase().includes(q) ||
      f.bio.toLowerCase().includes(q) ||
      f.certLabel.toLowerCase().includes(q);
    return matchesGroup && matchesQuery;
  });

  const archiveSources = story.sources.filter((s) => s.category === "archive");
  const shtetlSources = story.sources.filter((s) => s.category === "shtetl");

  const tabs: StoryTabItem<EissenstatTab>[] = [
    { id: "overview", icon: "🌳", full: isEn ? "Overview & Longevity" : "מבט-על ואריכות ימים", short: isEn ? "Overview" : "מבט-על" },
    { id: "chapters", icon: "📖", full: isEn ? "Story Chapters" : "פרקי הסיפור", short: isEn ? "Chapters" : "פרקים", badge: story.chapters.length },
    { id: "memorial", icon: "🕯️", full: isEn ? "Iteuil & Mount Hope" : "איטיי וחלקה 9", short: isEn ? "Memorial" : "זיכרון", badge: story.yahrzeits.length },
    { id: "atlas", icon: "🗺️", full: isEn ? "Geographic Atlas" : "אטלס תחנות", short: isEn ? "Atlas" : "אטלס", badge: story.geoStations.length },
    { id: "directory", icon: "📚", full: isEn ? "50 Figures & Sources" : "50 דמויות ומקורות", short: isEn ? "Index" : "אלפון", badge: story.figures.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="story-hero eissenstat-hero">
        <div className="hero-grid">
          <div>
            <span className="hero-badge">{story.heroBadge}</span>
            <h1>{story.title}</h1>
            <p>{story.subtitle}</p>
          </div>
          <div className="hero-stats" aria-label={story.title}>
            <div className="story-stat-box eissenstat-stat-gold">
              <b>{story.stats.marriageYears}</b>
              <span>{story.stats.marriageYearsDesc}</span>
            </div>
            <div className="story-stat-box">
              <b>{story.stats.people}</b>
              <span>{story.stats.peopleDesc}</span>
            </div>
            <div className="story-stat-box eissenstat-stat-gold">
              <b>{story.stats.longevity}</b>
              <span>{story.stats.longevityDesc}</span>
            </div>
            <div className="story-stat-box">
              <b>{story.stats.sources}</b>
              <span>{story.stats.sourcesDesc}</span>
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
                {isEn ? "🕯️ Iteuil Rescue & Mount Hope Range 9" : "🕯️ סיפור איטיי וחלקה 9"}
              </button>
              <button type="button" className="wing-cta" onClick={() => onChangeTab("directory")}>
                {isEn ? "📚 50 Figures & 64 Sources" : "📚 50 הדמויות ו־64 המקורות"}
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

          {/* SVG #1: 4-Root Convergence Diagram */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Four Eastern European Roots Converge in Rochester Through Three Key Marriages"
                : "ארבעה קווי מוצא ממזרח אירופה מתלכדים ברוצ׳סטר דרך שלושה נישואין מרכזיים"}
            </h3>
            <div className="podlowski-svg-scroll">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 390"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Four-root genealogical convergence diagram of the Eissenstat family"
                    : "תרשים התלכדות ארבעת קווי המוצא של משפחת אייזנשטט"
                }
              >
                <text x="698" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 1 · Founders (~1860)" : "דור 1 · מייסדים (~1860)"}
                </text>
                <text x="488" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 2 · Rochester Immigrants" : "דור 2 · מהגרים לרוצ׳סטר"}
                </text>
                <text x="278" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 3 · Core Anchor" : "דור 3 · ציר המשפחה"}
                </text>
                <text x="112" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#394A42">
                  {isEn ? "Gen 4 · Branches" : "דור 4 · התפצלות"}
                </text>
                <line x1="20" y1="34" x2="700" y2="34" stroke="#BFCBC4" strokeWidth="1" />

                <g stroke="#7C9186" strokeWidth="1.5" fill="none">
                  <path d="M 548 86 L 520 86 L 520 66 L 494 66" />
                  <path d="M 520 86 L 520 116 L 494 116" />
                  <path d="M 520 86 L 520 172 L 494 172" />
                  <path d="M 548 186 L 494 186" />
                  <path d="M 548 270 L 520 270 L 520 292 L 494 292" />
                  <path d="M 548 338 L 520 338 L 520 306 L 494 306" />
                  <path d="M 332 66 L 284 66" />
                  <path d="M 332 116 L 284 116" />
                  <path d="M 332 179 L 308 179 L 308 172 L 284 172" />
                  <path d="M 308 179 L 308 232 L 284 232" />
                  <path d="M 332 299 L 308 299 L 308 250 L 284 250" />
                  <path d="M 308 299 L 308 320 L 284 320" />
                  <path d="M 142 241 L 118 241" stroke="#1B5E4A" strokeWidth="2.2" />
                  <path d="M 142 172 L 118 172" stroke="#8A5A1E" strokeWidth="1.8" />
                  <path d="M 142 128 L 118 128" />
                </g>

                {/* Gen 1 */}
                <g className="tree-node">
                  <rect x="548" y="54" width="152" height="64" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="2" />
                  <text x="688" y="79" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Philip & Anna Eissenstat" : "פיליפ ואנה אייזנשטט"}
                  </text>
                  <text x="688" y="99" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Paryčy, Belarus · ~1860" : "פאריץ׳, בלארוס · ~1860"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="156" width="152" height="60" rx="5" fill="#FFFFFF" stroke="#1B5E4A" strokeWidth="1.6" />
                  <text x="688" y="180" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Abraham & Anna Rubin" : "אברהם ואנה רובין"}
                  </text>
                  <text x="688" y="200" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Radoshkovichi · 1915" : "רדושקוביצ׳י · 1915"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="242" width="152" height="56" rx="5" fill="#FFFFFF" stroke="#8A5A1E" strokeWidth="1.6" />
                  <text x="688" y="266" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Zeev & Hinda Gordon" : "זאב והינדה גורדון"}
                  </text>
                  <text x="688" y="285" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Zeev d. 1918" : "זאב נפטר 1918"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="548" y="310" width="152" height="56" rx="5" fill="#FFFFFF" stroke="#8A5A1E" strokeWidth="1.6" />
                  <text x="688" y="334" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Yudel Kader" : "יודל קאדר"}
                  </text>
                  <text x="688" y="353" textAnchor="end" fontSize="11.5" fill="#394A42">
                    {isEn ? "Pumpėnai, Lithuania" : "פומפיאן, ליטא"}
                  </text>
                </g>

                {/* Gen 2 */}
                <g className="tree-node">
                  <rect x="332" y="45" width="162" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="484" y="64" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Lena + Nathan Rogachefsky" : "לינה + נתן רוגצ׳בסקי"}
                  </text>
                  <text x="484" y="80" textAnchor="end" fontSize="11.5" fill="#394A42">79 Nassau St.</text>
                </g>
                <g className="tree-node">
                  <rect x="332" y="95" width="162" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="484" y="114" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#111C17">
                    {isEn ? "Jacob + Sophie Miller" : "ג׳ייקוב + סופי מילר"}
                  </text>
                  <text x="484" y="130" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "+ William, Sadie & Sophia" : "וגם ויליאם, סיידי וסופיה"}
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
                  <rect x="332" y="270" width="162" height="58" rx="5" fill="#704611" />
                  <text x="483" y="294" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Max + Blanche (Kader)" : "מקס + בלאנש (קאדר)"}
                  </text>
                  <text x="483" y="313" textAnchor="end" fontSize="11.5" fill="#F6E9D5">
                    {isEn ? "127 Hand St. · 4 children" : "127 Hand St. · 4 ילדים"}
                  </text>
                </g>

                {/* Gen 3 */}
                <g className="tree-node">
                  <rect x="142" y="45" width="142" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="64" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "3 Rogachefsky Sons" : "3 בני רוגצ׳בסקי"}
                  </text>
                  <text x="274" y="80" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Philip, Harry, Dr. Hyman" : "פיליפ, הארי, ד״ר היימן"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="95" width="142" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="114" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Phillip + Jacqueline" : "פיליפ + ז׳קלין הליס"}
                  </text>
                  <text x="274" y="130" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "+ Esther, Pearl, Bertha" : "+ אסתר, פרל וברטה"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="149" width="142" height="48" rx="5" fill="#FFFFFF" stroke="#8A5A1E" strokeWidth="1.6" />
                  <text x="274" y="169" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Bernie, Lillian & Sylvia" : "ברני, ליליאן וסילביה"}
                  </text>
                  <text x="274" y="186" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "OK · Rochester · Toronto" : "אוקלהומה · רוצ׳סטר · טורונטו"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="211" width="142" height="60" rx="5" fill="#111F1A" />
                  <text x="274" y="235" textAnchor="end" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Paul + Judy" : "פול + ג׳ודי"}
                  </text>
                  <text x="274" y="253" textAnchor="end" fontSize="11.5" fill="#E4B97A">
                    {isEn ? "m. 1950 · 70 Years" : "נישאו 1950 · 70 שנה"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="142" y="299" width="142" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.5" />
                  <text x="274" y="318" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Leonard, Lillian, Vivian" : "לאונרד, ליליאן וויויאן"}
                  </text>
                  <text x="274" y="334" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "Judy's siblings · 127 Hand" : "אחי ג׳ודי · 127 Hand"}
                  </text>
                </g>

                {/* Gen 4 */}
                <g className="tree-node">
                  <rect x="18" y="106" width="100" height="42" rx="5" fill="#FFFFFF" stroke="#BFCBC4" strokeWidth="1.4" />
                  <text x="110" y="125" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Pies & Vicker" : "פייס וויקר"}
                  </text>
                  <text x="110" y="140" textAnchor="end" fontSize="11" fill="#394A42">
                    {isEn ? "25 records" : "25 צאצאים"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="18" y="152" width="100" height="46" rx="5" fill="#FFFFFF" stroke="#8A5A1E" strokeWidth="1.6" />
                  <text x="110" y="171" textAnchor="end" fontSize="12" fontWeight="700" fill="#111C17">
                    {isEn ? "Bernie's 4 Sons" : "4 בני ברני"}
                  </text>
                  <text x="110" y="187" textAnchor="end" fontSize="11" fill="#59370B">
                    {isEn ? "incl. Everett (IDB)" : "כולל אוורט (IDB)"}
                  </text>
                </g>
                <g className="tree-node">
                  <rect x="18" y="211" width="100" height="60" rx="5" fill="#1B5E4A" />
                  <text x="110" y="232" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
                    {isEn ? "Paul's 4 Sons" : "4 בני פול"}
                  </text>
                  <text x="110" y="248" textAnchor="end" fontSize="11" fill="#DCE8E2">
                    {isEn ? "Michael · Rick" : "מייקל · ריצ׳ארד"}
                  </text>
                  <text x="110" y="262" textAnchor="end" fontSize="11" fill="#DCE8E2">
                    {isEn ? "David · Howard" : "דייוויד · הווארד"}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* SVG #2: SIGNATURE VISUAL — 1860–2025 Lifespan Dumbbell Chart */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "14 of 22 Figures With Complete Dates Passed Age 80 — Harry & Nellie's Children Averaged 91.8 Years"
                : "14 מתוך 22 דמויות בעלות תאריכים מלאים עברו את גיל 80 — וארבעת ילדי הארי ונלי הגיעו לממוצע של 91.8 שנה"}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch" style={{ background: "#1B5E4A" }} />
                {isEn ? "Paul, Judy & siblings (Gen 3 direct)" : "פול, ג׳ודי ואחיו (דור 3 ישיר)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#8A5A1E" }} />
                {isEn ? "Siblings & cousins (Rogachefsky, Gordon, Jacob, William)" : "אחים ובני דודים (רוגצ׳בסקי, גורדון, ג׳ייקוב, ויליאם)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#4A5D54" }} />
                {isEn ? "Harry & Nellie (Gen 2 parents)" : "הארי ונלי (דור 2 · הורים)"}
              </span>
            </div>
            <div className="podlowski-svg-scroll">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 676"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "1860-2025 lifespan dumbbell chart for 14 key figures in the Eissenstat branch"
                    : "תרשים טווחי חיים מ-1860 עד 2025 ל-14 דמויות מפתח בענף אייזנשטט"
                }
              >
                <g stroke="#CFD9D3" strokeWidth="1">
                  {[68, 116.5, 164.9, 213.4, 261.9, 310.4, 358.8, 407.3, 455.8].map((x) => (
                    <line key={x} x1={x} y1="42" x2={x} y2="634" />
                  ))}
                </g>
                <g stroke="#1B5E4A" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.55">
                  <line x1="194.0" y1="42" x2="194.0" y2="634" />
                  <line x1="286.1" y1="42" x2="286.1" y2="634" />
                </g>
                <text x="194.0" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F4334">
                  {isEn ? "1912 Migration" : "1912 הגירה"}
                </text>
                <text x="286.1" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F4334">
                  {isEn ? "1950 Paul & Judy" : "1950 נישואי פול וג׳ודי"}
                </text>
                <text x="58" y="38" textAnchor="end" fontSize="12" fill="#394A42">
                  {isEn ? "Age" : "גיל"}
                </text>
                <text x="494" y="38" textAnchor="start" fontSize="12" fontWeight="700" fill="#394A42">
                  {isEn ? "Figure" : "דמות"}
                </text>

                <g fontSize="11.5" fill="#394A42" textAnchor="middle">
                  {[
                    [68, "1860"],
                    [116.5, "1880"],
                    [164.9, "1900"],
                    [213.4, "1920"],
                    [261.9, "1940"],
                    [310.4, "1960"],
                    [358.8, "1980"],
                    [407.3, "2000"],
                    [455.8, "2020"],
                  ].map(([x, yr]) => (
                    <text key={String(yr)} x={Number(x)} y="654">
                      {yr}
                    </text>
                  ))}
                </g>

                {LIFESPAN_ROWS.map((row) => (
                  <g key={row.en} className="tree-node">
                    <title>{isEn ? row.tipEn : row.tipHe}</title>
                    <line x1="68" y1={row.y} x2="480" y2={row.y} stroke="#DCE3DF" strokeWidth="1" />
                    <line x1={row.x1} y1={row.y} x2={row.x2} y2={row.y} stroke={row.color} strokeWidth="6.5" strokeLinecap="round" />
                    <circle cx={row.x1} cy={row.y} r="4.8" fill="#EFF3F1" stroke={row.color} strokeWidth="2.2" />
                    <circle cx={row.x2} cy={row.y} r="5.2" fill={row.color} />
                    <text x={row.x1 - 8} y={row.y + 4.5} textAnchor="end" fontSize="12" fill="currentColor">
                      {row.age}
                    </text>
                    <text
                      x="494"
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
            </div>
          </div>

          {/* SVG #3: 8 Sub-Branches Stacked Bar Chart */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? "Three Core Sub-Branches Hold 61% of All 95 Records in the Eissenstat Tree"
                : "שלושה תת־ענפים מרכזיים מחזיקים ב־61% מכלל 95 הרשומות בעץ אייזנשטט"}
            </h3>
            <div className="podlowski-legend">
              <span>
                <i className="swatch" style={{ background: "#1B5E4A" }} />
                {isEn ? "Historical figures (50)" : "דמויות היסטוריות (50)"}
              </span>
              <span>
                <i className="swatch" style={{ background: "#704611" }} />
                {isEn ? "Living family members (45)" : "בני משפחה חיים (45)"}
              </span>
            </div>
            <div className="podlowski-svg-scroll">
              <svg
                className="podlowski-viz-svg"
                viewBox="0 0 720 436"
                direction="ltr"
                role="img"
                aria-label={
                  isEn
                    ? "Stacked bar chart of 95 family members across 8 sub-branches"
                    : "גרף עמודות מוערמות של 95 דמויות לפי 8 תת-ענפים"
                }
              >
                <g stroke="#CFD9D3" strokeWidth="1">
                  <line x1="468" y1="44" x2="468" y2="404" stroke="#24352D" strokeWidth="1.4" />
                  <line x1="386.8" y1="44" x2="386.8" y2="404" />
                  <line x1="305.5" y1="44" x2="305.5" y2="404" />
                  <line x1="224.2" y1="44" x2="224.2" y2="404" />
                  <line x1="143.0" y1="44" x2="143.0" y2="404" />
                </g>
                <g fontSize="12" fill="#394A42" textAnchor="middle">
                  <text x="468" y="422">0</text>
                  <text x="386.8" y="422">5</text>
                  <text x="305.5" y="422">10</text>
                  <text x="224.2" y="422">15</text>
                  <text x="143.0" y="422">20</text>
                </g>
                <text x="273" y="34" textAnchor="middle" fontSize="11.5" fill="#394A42">
                  {isEn ? "Database records (Total = 95)" : "מספר רשומות במסד הנתונים (סה״כ = 95)"}
                </text>
                <text x="482" y="34" textAnchor="start" fontSize="12" fontWeight="700" fill="#394A42">
                  {isEn ? "Sub-Branch" : "תת־ענף"}
                </text>

                {SUB_BRANCH_BARS.map((bar) => {
                  const unit = 16.25;
                  const wHist = bar.hist * unit;
                  const wLiv = bar.living * unit;
                  const xHist = 468 - wHist;
                  const xLiv = xHist - wLiv;
                  return (
                    <g key={bar.en} className="tree-node">
                      <line x1="78" y1={bar.y + 13} x2="468" y2={bar.y + 13} stroke="#DCE3DF" strokeWidth="1" />
                      <rect x={xHist} y={bar.y} width={wHist} height="26" fill="#1B5E4A" />
                      {bar.living > 0 && <rect x={xLiv} y={bar.y} width={wLiv} height="26" fill="#704611" />}
                      <text x={xHist + wHist / 2} y={bar.y + 17.5} textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">
                        {bar.hist}
                      </text>
                      {bar.living > 0 && (
                        <text x={xLiv + wLiv / 2} y={bar.y + 17.5} textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">
                          {bar.living}
                        </text>
                      )}
                      <text x={xLiv - 10} y={bar.y + 17.5} textAnchor="end" fontSize="13" fontWeight="700" fill="currentColor">
                        {bar.total}
                      </text>
                      <text x="482" y={bar.y + 17.5} textAnchor="start" fontSize="13" fontWeight="600" fill="currentColor">
                        {isEn ? bar.en : bar.he}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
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
            memorialCta={{
              label: isEn ? "🕯️ Open Iteuil Rescue & Mount Hope Range 9 →" : "🕯️ לסיפור איטיי ולוח היארצייט בחלקה 9 ←",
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
              {isEn ? "🕯️ Iteuil, France (1942–1976) & Mount Hope Range 9" : "🕯️ איטיי, צרפת (1942–1976) וחלקה 9 ב־Mount Hope"}
            </span>
            <h2>{story.iteuil.title}</h2>
            <p className="podlowski-memorial-intro">{story.iteuil.intro}</p>

            <div className="eissenstat-iteuil-body">
              {story.iteuil.storyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* 4-Step Rescue Timeline */}
            <div className="eissenstat-timeline-grid">
              {story.iteuil.timeline.map((step) => (
                <div key={step.year} className="eissenstat-timeline-card">
                  <span className="eissenstat-timeline-year">{step.year}</span>
                  <strong>{step.label}</strong>
                  <p>{step.desc}</p>
                </div>
              ))}
            </div>

            <figure className="eissenstat-band-figure">
              <img src={story.iteuil.image.src} alt={story.iteuil.image.alt} className="podlowski-img" />
              <figcaption>{story.iteuil.image.caption}</figcaption>
            </figure>

            <blockquote className="eissenstat-band-quote">
              <p>{story.iteuil.quote}</p>
              {!isEn && <p className="eissenstat-band-quote-en" dir="ltr">{story.iteuil.quoteOriginal}</p>}
              <cite>
                {story.iteuil.quoteCite} ·{" "}
                <a href={story.iteuil.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {story.iteuil.sourceLabel} ↗
                </a>
              </cite>
            </blockquote>

            {/* Verified Hebrew Yahrzeit Calendar */}
            <div className="eissenstat-yahrzeit-block">
              <h3>
                {isEn
                  ? "Verified Yahrzeit Calendar & Mount Hope Cemetery Range 9"
                  : "לוח היארצייט המאומת וחלקה 9 בבית העלמין Mount Hope"}
              </h3>
              <p className="podlowski-memorial-intro">{story.mountHopeSummary}</p>

              <ul className="podlowski-memorial-grid">
                {story.yahrzeits.map((y) => (
                  <li key={y.id} className="podlowski-victim-card eissenstat-yahrzeit-card">
                    <span className="eissenstat-yahrzeit-heb">{y.hebrewDate}</span>
                    <span className="victim-name">{y.name}</span>
                    <span className="victim-meta">{y.gregorianDate} · {y.plot}</span>
                    <a href={y.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {y.sourceLabel} ↗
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
                ? "Seven Documented Addresses in Rochester's Ward 8 (1931–1940)"
                : "שבע הכתובות המתועדות ברובע 8 של רוצ׳סטר (1931–1940)"}
            </h3>
            <p className="podlowski-subdesc">
              {isEn
                ? "All seven homes and workshops stood within walking distance around St. Paul, Clinton Ave. North, and Joseph Ave."
                : "כל שבעת הבתים ובתי המלאכה שכנו במרחק הליכה קצר זה מזה סביב צירי St. Paul, Clinton Ave. North ו־Joseph Ave."}
            </p>
            <div className="eissenstat-address-grid">
              {story.addresses.map((addr) => (
                <article key={addr.id} className="eissenstat-address-card">
                  <div className="eissenstat-address-head">
                    <span className="eissenstat-addr-badge" dir="ltr">{addr.address}</span>
                    <span className="eissenstat-addr-years">{addr.years}</span>
                  </div>
                  <strong>{addr.residents}</strong>
                  <span className="eissenstat-addr-occ">{addr.occupation}</span>
                  <p>{addr.details}</p>
                  <a href={addr.sourceUrl} target="_blank" rel="noopener noreferrer" className="eissenstat-inline-link">
                    📄 {addr.sourceLabel} ↗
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
            stations={story.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={isEn ? "Key figures at this station:" : "דמויות מרכזיות בתחנה זו:"}
            memorialHeading={isEn ? "Archive & Heritage:" : "ארכיון ומורשת:"}
            theme="emerald"
          />
        </section>
      )}

      {/* TAB 5: 50 FIGURES DIRECTORY, OPEN DISCREPANCIES & 64 SOURCES */}
      {activeTab === "directory" && (
        <section className="podlowski-section story-tab-panel">
          <div className="story-section-heading story-section-heading-row">
            <div>
              <h3>
                {isEn
                  ? "Index of 50 Documented Historical Figures"
                  : "אינדקס 50 הדמויות ההיסטוריות בענף"}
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
                  ["founders", isEn ? "Founders (7)" : "דור המייסדים (7)"],
                  ["immigrants", isEn ? "Immigrants (19)" : "דור המהגרים (19)"],
                  ["first_american", isEn ? "1st American Gen (20)" : "דור אמריקאי ראשון (20)"],
                  ["next_gen", isEn ? "Next Gen (4)" : "הדור הבא (4)"],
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
                      <h4>{fig.name}</h4>
                      <span className={`wing-tag member-branch-tag eissenstat-cert-${fig.certLevel}`}>
                        {fig.certLabel}
                      </span>
                    </div>
                    <div className="member-dates">
                      {fig.dates} · {fig.rel}
                    </div>
                    <p className="member-bio">{fig.bio}</p>
                  </div>
                  <div className="member-foot">
                    <span>
                      📄 {fig.links.length} {isEn ? (fig.links.length === 1 ? "source" : "sources") : "מקורות"}
                    </span>
                    <strong className="member-foot-cta-emerald">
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
                      <td><strong>{d.topic}</strong></td>
                      <td>{d.primaryRecord}</td>
                      <td>{d.treeGap}</td>
                      <td>
                        <span className={`eissenstat-status-pill eissenstat-cert-${d.statusType}`}>
                          {d.statusLabel}
                        </span>
                      </td>
                      <td>{d.nextStep}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 64 Archival & Historical Sources */}
          <div className="podlowski-viz-card">
            <h3>
              {isEn
                ? `64 Verified Archival & Historical Sources (${archiveSources.length} Primary + ${shtetlSources.length} Shtetl History)`
                : `64 מקורות ותעודות ארכיון (${archiveSources.length} תעודות ומקורות + ${shtetlSources.length} מקורות על עיירות המוצא)`}
            </h3>
            <ol className="podlowski-sources-list">
              {archiveSources.map((src) => (
                <li key={src.id} value={src.id}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.title} ↗
                  </a>{" "}
                  <span className="eissenstat-src-host" dir="ltr">({src.host})</span>
                </li>
              ))}
            </ol>

            <h4 className="eissenstat-sub-sources-head">
              {isEn ? "Supplementary Shtetl Historical Sources (61–64)" : "מקורות היסטוריים משלימים על עיירות המוצא (61–64)"}
            </h4>
            <ol className="podlowski-sources-list" start={61}>
              {shtetlSources.map((src) => (
                <li key={src.id} value={src.id}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.title} ↗
                  </a>{" "}
                  <span className="eissenstat-src-host" dir="ltr">({src.host})</span>
                </li>
              ))}
            </ol>

            <p className="podlowski-footnote">{story.colophon}</p>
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
              {selectedFigure.dates} · {selectedFigure.rel}
            </p>
            <p className="story-modal-bio">{selectedFigure.bio}</p>

            <div className="story-modal-info-box">
              <strong>{isEn ? "Generation Group:" : "קבוצת דור:"}</strong>
              <span>{selectedFigure.groupLabel}</span>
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
