"use client";

import React, { useState } from "react";
import Link from "next/link";
import type {
  StoriesData,
  StoryChapter,
  GeoStation,
  RosterPerson,
} from "@/lib/stories-data";
import { storyPortraits } from "@/lib/stories-portraits";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { useLanguage } from "../../language-provider";
import { UiIcon } from "../../ui-icon";
import { ChapterReader, type ReadingScale } from "./chapter-reader";
import { GeoAtlas } from "./geo-atlas";
import { inferHeritageStampRegion } from "./story-chapter-ornament";
import { StoryModal } from "./story-modal";
import { renderBidiText, renderWithLinks } from "./render-links";
import { StoryTabBar, StorySectionFooter, type StoryTabItem } from "./story-tab-bar";

export type ElbazTab = "overview" | "elbaz" | "amzalag" | "atlas" | "generations";

interface ElbazAmzalagViewProps {
  locale: Locale;
  data: StoriesData;
  activeTab: ElbazTab;
  onChangeTab: (tab: ElbazTab) => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  canEdit: boolean;
  onEditStats: () => void;
  onAddChapter: (branch: "elbaz" | "amzalag", newChapter: StoryChapter) => number;
  onEditChapter: (branch: "elbaz" | "amzalag", index: number, chapter: StoryChapter) => void;
  onDeleteChapter: (branch: "elbaz" | "amzalag", index: number) => void;
  onAddStation: (station: GeoStation) => number;
  onEditStation: (index: number, station: GeoStation) => void;
  onDeleteStation: (index: number) => void;
  onAddPerson: (person: RosterPerson) => void;
  onEditPerson: (index: number, person: RosterPerson) => void;
}

const FOUNDING_PORTRAITS = [
  {
    key: "bentzion",
    heName: "הרב בן ציון אלבז זצ״ל",
    enName: 'Rabbi Ben-Zion Elbaz zt"l',
    heSub: "יליד גרדאיה (1892) · ״אל-קאייד״ באפלו",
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

export function ElbazAmzalagView({
  locale,
  data,
  activeTab,
  onChangeTab,
  readingScale,
  onChangeReadingScale,
  canEdit,
  onEditStats,
  onAddChapter,
  onEditChapter,
  onDeleteChapter,
  onAddStation,
  onEditStation,
  onDeleteStation,
  onAddPerson,
  onEditPerson,
}: ElbazAmzalagViewProps) {
  const { t } = useLanguage();
  const isEn = locale === "en";

  const [elbazIdx, setElbazIdx] = useState(0);
  const [amzalagIdx, setAmzalagIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeNameChainKey, setActiveNameChainKey] = useState("moshe");
  const [rosterSearch, setRosterSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState<"all" | "elbaz" | "amzalag" | "eilon">("all");
  const [selectedPerson, setSelectedPerson] = useState<RosterPerson | null>(null);

  const treeHref = (personId: string) => {
    const params = new URLSearchParams({ person: personId });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  const filteredRoster = data.peopleRoster.filter((p) => {
    const matchesBranch = branchFilter === "all" || p.branch === branchFilter;
    const q = rosterSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.dates.toLowerCase().includes(q) ||
      p.burial.toLowerCase().includes(q) ||
      p.bio.toLowerCase().includes(q) ||
      p.rel.toLowerCase().includes(q);
    return matchesBranch && matchesQuery;
  });

  const activeChain = data.nameChains[activeNameChainKey] ?? data.nameChains.moshe;

  const tabs: StoryTabItem<ElbazTab>[] = [
    { id: "overview", icon: "🏛️", full: t.stories.tabOverviewFull, short: t.stories.tabOverviewShort },
    { id: "elbaz", icon: "📜", full: t.stories.tabElbazFull, short: t.stories.tabElbazShort, badge: data.elbazChapters.length },
    { id: "amzalag", icon: "✨", full: t.stories.tabAmzalagFull, short: t.stories.tabAmzalagShort, badge: data.amzalagChapters.length },
    { id: "atlas", icon: "🗺️", full: t.stories.tabAtlasFull, short: t.stories.tabAtlasShort, badge: data.geoStations.length },
    { id: "generations", icon: "👥", full: t.stories.tabGenerationsFull, short: t.stories.tabGenerationsShort, badge: data.peopleRoster.length },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="story-hero">
        <div className="hero-grid">
          <div>
            <span className="hero-badge">{renderBidiText(data.heroBadge)}</span>
            <h1>{renderBidiText(data.title)}</h1>
            <p>{renderBidiText(data.subtitle)}</p>
          </div>
          <div className="hero-stats" aria-label={data.title}>
            <div className="story-stat-box">
              <b>{renderBidiText(data.stats.generations)}</b>
              <span>{renderBidiText(data.stats.generationsDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(data.stats.branches)}</b>
              <span>{renderBidiText(data.stats.branchesDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b dir="ltr">{data.stats.aliyahWaves}</b>
              <span>{renderBidiText(data.stats.aliyahWavesDesc)}</span>
            </div>
            <div className="story-stat-box">
              <b>{renderBidiText(data.stats.figuresCount)}</b>
              <span>{renderBidiText(data.stats.figuresCountDesc)}</span>
            </div>
            {canEdit && (
              <div className="hero-stats-edit-row">
                <button type="button" className="edit-action-btn" onClick={onEditStats}>
                  {t.stories.editStatsBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STICKY TAB NAVIGATION */}
      <StoryTabBar
        ariaLabel={t.stories.tabsAria}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onChangeTab}
        theme="warm"
      />

      {/* TAB 1: OVERVIEW & CONVERGENCE */}
      {activeTab === "overview" && (
        <section className="story-tab-panel">
          <div className="convergence-banner">
            {/* Elbaz Wing */}
            <article className="wing-card elbaz-wing">
              <div>
                <span className="wing-tag">
                  {isEn ? "Eastern Branch · Demnate, Ghardaïa & Aflou" : "הענף המזרחי · דמנאת, גרדאיה ואפלו"}
                </span>
                <h2>{isEn ? "House of Elbaz & Zenou" : "בית אלבז ובית זנו"}</h2>
                {isEn ? (
                  <p>
                    From the kabbalistic dynasty of <strong>Demnate</strong> in the High Atlas (
                    <strong>Rabbi Moshe Elbaz</strong> and his son{" "}
                    <strong>Kabbalist Rabbi Yosef Elbaz</strong>, who made Aliyah to Jerusalem in 1924 and rests on the
                    Mount of Olives), through the oasis of <strong>Ghardaïa</strong> and the union with the{" "}
                    <strong>Zenou-Bihi family</strong>, to the community leadership of <strong>Aflou</strong> under{" "}
                    <strong>Rabbi Ben-Zion Elbaz</strong> (&ldquo;Al-Qaïd&rdquo;), the sacrifice of his son{" "}
                    <strong>Eliyahu Elbaz hy&quot;d</strong> (Martyr, 1956), and the union of cousins{" "}
                    <strong>Yaakov &amp; Miriam Elbaz</strong> in Kiryat Ata.
                  </p>
                ) : (
                  <p>
                    משושלת המקובלים של <strong>דמנאת</strong> בהרי האטלס (<strong>רבי משה אלבז</strong> ובנו{" "}
                    <strong>המקובל רבי יוסף אלבז</strong> שעלה לירושלים ב־1924 ונטמן בהר הזיתים), דרך נווה המדבר{" "}
                    <strong>גַרְדָאיָה</strong> וברית החיתון עם <strong>משפחת זנו-ביהי</strong>, ועד הנהגת קהילת{" "}
                    <strong>אַפְלוּ</strong> על ידי <strong>הרב בן ציון אלבז</strong> (ה״אל-קאייד״), מסירות הנפש של
                    בנו <strong>אליהו אלבז הי״ד</strong> (הרוג מלכות, 1956), ואיחוד בני הדודים{" "}
                    <strong>יעקב ומרים אלבז</strong> בקריית אתא.
                  </p>
                )}
              </div>
              <button className="wing-cta" type="button" onClick={() => onChangeTab("elbaz")}>
                {isEn ? "Read the full Elbaz & Zenou story →" : "לסיפור המלא של אלבז וזנו ←"}
              </button>
            </article>

            {/* Union Bridge */}
            <div className="union-bridge">
              <div>
                <span className="wing-tag">
                  {isEn ? "Historic Point of Union" : "נקודת האיחוד ההיסטורית"}
                </span>
                <h2>{isEn ? "Yitzhak Eilon (Amzallag) & Livnat Elbaz" : "יצחק אילון (אמזלג) ולבנת אלבז"}</h2>
                <span className="union-date">
                  {isEn ? "Married 23 Elul 5741 (1981)" : "נישאו בכ״ג באלול תשמ״א (1981)"}
                </span>
                <p>
                  {isEn
                    ? "Uniting two North African journeys into the Eilon family dynasty in Israel — 9 children and dozens of grandchildren carrying the names of ancestors from Demnate, Aflou, and Casablanca."
                    : "איחוד שני הנתיבים מצפון אפריקה לשושלת משפחת אילון בישראל — 9 ילדים ועשרות נכדים הנושאים את שמות האבות והאמהות מדמנאת, אפלו וקזבלנקה."}
                </p>
              </div>
              <Link href={treeHref("yitzhak_livnat")} prefetch className="wing-cta story-link-cta">
                {t.stories.openInTree}
              </Link>
            </div>

            {/* Amzalag Wing */}
            <article className="wing-card amzalag-wing">
              <div>
                <span className="wing-tag">
                  {isEn ? "Western Branch · Morocco & Spain" : "הענף המערבי · מרוקו וספרד"}
                </span>
                <h2>{isEn ? "House of Amzallag & Chriqui" : "בית אמזלג ובית שריקי"}</h2>
                {isEn ? (
                  <p>
                    From the silversmiths of Morocco (<em>Amzallag</em>) and descendants of the Spanish exiles of
                    Valencia and Jérica (<em>Chriqui</em>). Both families settled in the port city of Casablanca,
                    endured Vichy rule during World War II, united through the marriage of{" "}
                    <strong>Moshe (Maurice) Amzallag</strong> and <strong>Perla Chriqui</strong> in 1952, and made
                    Aliyah to Israel in Operation Yachin in 1964.
                  </p>
                ) : (
                  <p>
                    משורשי הצורפים וחרשי הכסף של מרוקו (<em>Amzallag</em>) וצאצאי מגורשי ולנסיה ומבצר שֶׁרִיקָה (
                    <em>Chriqui</em>). שתי משפחות שהתבססו בעיר הנמל קזבלנקה, צלחו את תקופת שלטון וישי במלחמת העולם
                    השנייה, התאחדו בנישואי <strong>משה (מוריס) אמזלג</strong> ו<strong>פרלה שריקי</strong> ב־1952, ועלו
                    לישראל ב״מבצע יכין״ בשנת 1964.
                  </p>
                )}
              </div>
              <button className="wing-cta" type="button" onClick={() => onChangeTab("amzalag")}>
                {isEn ? "Read the full Amzallag & Chriqui story →" : "לסיפור המלא של אמזלג ושריקי ←"}
              </button>
            </article>
          </div>

          {/* Founding Portraits Strip */}
          <div className="story-section-heading">
            <h3>
              {isEn
                ? "Portraits of the Founding Generations (from the Family Tree Album)"
                : "דיוקנאות הדורות המייסדים (מתוך אלבום עץ המשפחה)"}
            </h3>
          </div>
          <div className="portraits-strip">
            {FOUNDING_PORTRAITS.map((item) => (
              <button
                key={item.key}
                type="button"
                className="portrait-pill"
                onClick={() => {
                  const p = data.peopleRoster.find((r) => r.key === item.key);
                  if (p) setSelectedPerson(p);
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
          {data.etymologies && data.etymologies.length > 0 && (
            <>
              <div className="story-section-heading">
                <h3>{t.stories.etymologyHeading}</h3>
              </div>
              <div className="etymology-grid">
                {data.etymologies.map((ety, i) => (
                  <div key={i} className="ety-card">
                    <h4>{renderBidiText(ety.title)}</h4>
                    <p>{renderBidiText(ety.desc)}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 2: ELBAZ & ZENOU STORYBOARD */}
      {activeTab === "elbaz" && (
        <section className="story-tab-panel">
          <ChapterReader
            locale={locale}
            heading={isEn ? "Elbaz & Zenou Chapters" : "פרקי שושלת אלבז וזנו"}
            chapters={data.elbazChapters}
            activeIndex={elbazIdx}
            onSelectIndex={setElbazIdx}
            readingScale={readingScale}
            onChangeReadingScale={onChangeReadingScale}
            chapterOfLabel={t.stories.chapterOf}
            prevLabel={t.stories.prevChapter}
            nextLabel={t.stories.nextChapter}
            theme="warm"
            coverImageSrc="/assets/stories/cover-elbaz-amzaleg.webp"
            coverAlt={isEn ? "Elbaz & Amzallag Dynasties" : "שושלות אלבז ואמזלג"}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "morocco")}
            editControls={
              canEdit
                ? {
                    addLabel: t.stories.addChapterBtn,
                    editLabel: t.stories.editChapterBtn,
                    onAdd: () => {
                      const newIdx = onAddChapter("elbaz", {
                        era: isEn ? "New Era" : "תקופה חדשה",
                        loc: isEn ? "Location" : "מיקום",
                        title: isEn ? "New Chapter Title" : "כותרת פרק חדש",
                        body: [isEn ? "Chapter content..." : "תוכן הפרק..."],
                        quote: isEn ? "Featured quote" : "ציטוט מרכזי",
                        cite: isEn ? "Quote source" : "מקור הציטוט",
                        highlights: [],
                      });
                      setElbazIdx(newIdx);
                    },
                    onEdit: (idx) => {
                      const ch = data.elbazChapters[idx];
                      if (ch) onEditChapter("elbaz", idx, ch);
                    },
                    onDelete: (idx) => {
                      if (!window.confirm(isEn ? "Delete this chapter?" : "למחוק פרק זה?")) return;
                      onDeleteChapter("elbaz", idx);
                      setElbazIdx(Math.max(0, idx - 1));
                    },
                  }
                : undefined
            }
          />
        </section>
      )}

      {/* TAB 3: AMZALAG & CHRIQUI STORYBOARD */}
      {activeTab === "amzalag" && (
        <section className="story-tab-panel">
          <ChapterReader
            locale={locale}
            heading={isEn ? "Amzallag & Chriqui Chapters" : "פרקי שושלת אמזלג ושריקי"}
            chapters={data.amzalagChapters}
            activeIndex={amzalagIdx}
            onSelectIndex={setAmzalagIdx}
            readingScale={readingScale}
            onChangeReadingScale={onChangeReadingScale}
            chapterOfLabel={t.stories.chapterOf}
            prevLabel={t.stories.prevChapter}
            nextLabel={t.stories.nextChapter}
            theme="warm"
            coverImageSrc="/assets/stories/cover-elbaz-amzaleg.webp"
            coverAlt={isEn ? "Elbaz & Amzallag Dynasties" : "שושלות אלבז ואמזלג"}
            getStampRegion={(ch) => inferHeritageStampRegion(`${ch.loc} ${ch.title}`, "morocco")}
            editControls={
              canEdit
                ? {
                    addLabel: t.stories.addChapterBtn,
                    editLabel: t.stories.editChapterBtn,
                    onAdd: () => {
                      const newIdx = onAddChapter("amzalag", {
                        era: isEn ? "New Era" : "תקופה חדשה",
                        loc: isEn ? "Casablanca, Morocco" : "קזבלנקה, מרוקו",
                        title: isEn ? "New Chapter Title" : "כותרת פרק חדש",
                        body: [isEn ? "Chapter content..." : "תוכן הפרק..."],
                        quote: isEn ? "Featured quote" : "ציטוט מרכזי",
                        cite: isEn ? "Source" : "מקור",
                        highlights: [],
                      });
                      setAmzalagIdx(newIdx);
                    },
                    onEdit: (idx) => {
                      const ch = data.amzalagChapters[idx];
                      if (ch) onEditChapter("amzalag", idx, ch);
                    },
                    onDelete: (idx) => {
                      if (!window.confirm(isEn ? "Delete this chapter?" : "למחוק פרק זה?")) return;
                      onDeleteChapter("amzalag", idx);
                      setAmzalagIdx(Math.max(0, idx - 1));
                    },
                  }
                : undefined
            }
          />
        </section>
      )}

      {/* TAB 4: HERITAGE ATLAS & GRAVES */}
      {activeTab === "atlas" && (
        <section className="story-tab-panel">
          <GeoAtlas
            locale={locale}
            storyId="elbaz_amzalag"
            stations={data.geoStations}
            activeIndex={geoIdx}
            onSelectIndex={setGeoIdx}
            figuresHeading={t.stories.figuresInStation}
            memorialHeading={t.stories.memorialLabel}
            theme="warm"
            editControls={
              canEdit
                ? {
                    addLabel: isEn ? "+ Add Station" : "+ הוסף תחנה",
                    editLabel: t.stories.editStationBtn,
                    onAdd: () => {
                      const newIdx = onAddStation({
                        id: `station_${Date.now()}`,
                        name: isEn ? "New Station" : "שם תחנה חדשה",
                        region: isEn ? "Region / Country" : "אזור / ארץ",
                        branch: isEn ? "Branch" : "ענף",
                        desc: isEn ? "Historical description..." : "תיאור היסטורי של התחנה...",
                        figures: [isEn ? "Key figures" : "דמויות שחיו כאן"],
                        memorial: isEn ? "Memorial sites & cemeteries" : "בתי עלמין וציוני זיכרון",
                      });
                      setGeoIdx(newIdx);
                    },
                    onEdit: (idx) => {
                      const st = data.geoStations[idx];
                      if (st) onEditStation(idx, st);
                    },
                    onDelete: (idx) => {
                      if (!window.confirm(isEn ? "Delete this station?" : "למחוק תחנה זו?")) return;
                      onDeleteStation(idx);
                      setGeoIdx(Math.max(0, idx - 1));
                    },
                  }
                : undefined
            }
          />
        </section>
      )}

      {/* TAB 5: GENERATIONS & NAME CONTINUITY */}
      {activeTab === "generations" && (
        <section className="story-tab-panel">
          {/* Names Lab */}
          <div className="names-lab">
            <h3 className="names-lab-heading">{t.stories.nameChainsHeading}</h3>
            <p className="names-lab-sub">{t.stories.nameChainsSub}</p>

            <div className="name-selectors">
              {Object.keys(data.nameChains).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`name-btn ${activeNameChainKey === k ? "active" : ""}`}
                  onClick={() => setActiveNameChainKey(k)}
                  aria-pressed={activeNameChainKey === k}
                >
                  {data.nameChains[k].label}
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

          {/* Roster of Family Figures */}
          <div className="story-section-heading story-section-heading-row">
            <h3>{t.stories.rosterHeading}</h3>
            <span className="story-results-count">
              {isEn
                ? `Showing ${filteredRoster.length} of ${data.peopleRoster.length}`
                : `מציג ${filteredRoster.length} מתוך ${data.peopleRoster.length}`}
            </span>
          </div>

          <div className="story-filter-bar">
            <input
              type="search"
              className="story-search-input"
              placeholder={t.stories.rosterSearchPlaceholder}
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              aria-label={t.stories.rosterSearchPlaceholder}
            />
            <div className="branch-chips-scroll">
              <button
                type="button"
                className={`branch-chip ${branchFilter === "all" ? "active" : ""}`}
                onClick={() => setBranchFilter("all")}
                aria-pressed={branchFilter === "all"}
              >
                {t.stories.branchAll} ({data.peopleRoster.length})
              </button>
              <button
                type="button"
                className={`branch-chip ${branchFilter === "elbaz" ? "active" : ""}`}
                onClick={() => setBranchFilter("elbaz")}
                aria-pressed={branchFilter === "elbaz"}
              >
                {t.stories.branchElbaz}
              </button>
              <button
                type="button"
                className={`branch-chip ${branchFilter === "amzalag" ? "active" : ""}`}
                onClick={() => setBranchFilter("amzalag")}
                aria-pressed={branchFilter === "amzalag"}
              >
                {t.stories.branchAmzalag}
              </button>
              <button
                type="button"
                className={`branch-chip ${branchFilter === "eilon" ? "active" : ""}`}
                onClick={() => setBranchFilter("eilon")}
                aria-pressed={branchFilter === "eilon"}
              >
                {t.stories.branchEilon}
              </button>
            </div>

            {canEdit && (
              <button
                type="button"
                className="button primary stories-compact-btn"
                onClick={() =>
                  onAddPerson({
                    key: `person_${Date.now()}`,
                    name: isEn ? "Figure Name" : "שם הדמות",
                    branch: "elbaz",
                    branchLabel: isEn ? "Elbaz Dynasty" : "שושלת אלבז",
                    dates: isEn ? "Years / City" : "שנים / עיר",
                    burial: isEn ? "Burial place" : "מקום קבורה",
                    bio: isEn ? "Biography..." : "ביוגרפיה ותיאור...",
                    rel: isEn ? "Family relations" : "קשרי משפחה",
                  })
                }
              >
                {isEn ? "+ Add New Figure" : "+ הוסף דמות חדשה"}
              </button>
            )}
          </div>

          {filteredRoster.length === 0 ? (
            <div className="story-empty-state">
              <p>{t.stories.rosterEmpty}</p>
              <button
                type="button"
                className="wing-cta"
                onClick={() => {
                  setRosterSearch("");
                  setBranchFilter("all");
                }}
              >
                {isEn ? "Clear search & filters" : "איפוס חיפוש וסינון"}
              </button>
            </div>
          ) : (
            <div className="roster-grid">
              {filteredRoster.map((p, idx) => (
                <article
                  key={p.key || idx}
                  className="member-card"
                  onClick={() => setSelectedPerson(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedPerson(p);
                    }
                  }}
                >
                  <div>
                    <div className="member-top">
                      <h4>{renderBidiText(p.name)}</h4>
                      <span className="wing-tag member-branch-tag">{renderBidiText(p.branchLabel)}</span>
                    </div>
                    <div className="member-dates">{renderBidiText(p.dates)}</div>
                    <p className="member-bio">{renderWithLinks(p.bio)}</p>
                  </div>
                  <div className="member-foot">
                    <span>
                      {p.burial === "יבדל״א" ? (
                        <>{renderBidiText(p.burial)}</>
                      ) : (
                        <>
                          <UiIcon name="location" size="xs" /> {renderWithLinks(p.burial)}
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
        open={Boolean(selectedPerson)}
        onClose={() => setSelectedPerson(null)}
        title={selectedPerson?.name}
        badge={selectedPerson?.branchLabel}
        closeLabel={t.stories.close}
      >
        {selectedPerson && (
          <>
            {storyPortraits[selectedPerson.key] && (
              <div className="story-modal-portrait-wrap">
                <img
                  src={storyPortraits[selectedPerson.key]}
                  alt={selectedPerson.name}
                  className="story-modal-portrait"
                />
              </div>
            )}

            <p className="story-modal-dates">{renderBidiText(selectedPerson.dates)}</p>
            <p className="story-modal-bio">{renderWithLinks(selectedPerson.bio)}</p>

            <div className="story-modal-info-box">
              <strong>{t.stories.relationLabel}</strong>
              <span>{renderWithLinks(selectedPerson.rel)}</span>
            </div>

            <div className="story-modal-info-box">
              <strong>{t.stories.burialLabel}</strong>
              <span>{renderWithLinks(selectedPerson.burial)}</span>
            </div>

            <div className="story-modal-footer-actions">
              <Link
                href={treeHref(selectedPerson.key || selectedPerson.name)}
                prefetch
                className="wing-cta story-link-cta story-cta-dark"
              >
                {t.stories.openInTree}
              </Link>

              {canEdit && (
                <button
                  type="button"
                  className="edit-action-btn"
                  onClick={() => {
                    const idx = data.peopleRoster.findIndex((p) => p.key === selectedPerson.key);
                    if (idx !== -1) {
                      onEditPerson(idx, selectedPerson);
                      setSelectedPerson(null);
                    }
                  }}
                >
                  {t.stories.editFigureBtn}
                </button>
              )}
            </div>
          </>
        )}
      </StoryModal>
    </>
  );
}
