"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  initialStoriesData,
  type StoriesData,
  type StoryChapter,
  type GeoStation,
  type NameChain,
  type RosterPerson,
} from "@/lib/stories-data";
import { initialStoriesDataEn } from "@/lib/stories-data-en";
import { storyPortraits } from "@/lib/stories-portraits";
import { useLanguage } from "../language-provider";
import { LanguageToggle } from "../language-toggle";
import { withLocaleParam } from "@/lib/i18n";
import MobileBottomNav from "../mobile-nav";

function localStorageKey(locale: "he" | "en"): string {
  return locale === "en" ? "family_stories_custom_data_en" : "family_stories_custom_data";
}

function renderWithLinks(text: string): React.ReactNode {
  if (!text || typeof text !== "string") return text;
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  if (!regex.test(text)) return text;

  regex.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <a
        key={`${match.index}-${url}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "#b86b28", textDecoration: "underline", wordBreak: "break-word" }}
        onClick={(e) => e.stopPropagation()}
      >
        {label}
      </a>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export default function StoriesPage() {
  const { locale, dir, t } = useLanguage();

  // Tree links keep the current language: this page's provider does not
  // mirror the language into the URL, so without this the tree would open
  // (and share) without ?lang= even in English mode. Returned as a
  // UrlObject so Next's typed routes accept it.
  const treeHref = (personId: string) => {
    const params = new URLSearchParams({ person: personId });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };
  const isEn = locale === "en";
  const defaultStories = isEn ? initialStoriesDataEn : initialStoriesData;
  const [data, setData] = useState<StoriesData>(defaultStories);
  const [activeTab, setActiveTab] = useState<"overview" | "elbaz" | "amzalag" | "atlas" | "generations">("overview");

  // Flow navigation index state
  const [elbazIdx, setElbazIdx] = useState(0);
  const [amzalagIdx, setAmzalagIdx] = useState(0);
  const [geoIdx, setGeoIdx] = useState(0);
  const [activeNameChainKey, setActiveNameChainKey] = useState("moshe");

  // Roster filtering
  const [rosterSearch, setRosterSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState<"all" | "elbaz" | "amzalag" | "eilon">("all");

  // Modals & Panels
  const [selectedPerson, setSelectedPerson] = useState<RosterPerson | null>(null);
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [managePasswordOpen, setManagePasswordOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  // Manager edit state
  const [canEdit, setCanEdit] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active item edit modal
  const [editingChapter, setEditingChapter] = useState<{ branch: "elbaz" | "amzalag"; index: number; draft: StoryChapter } | null>(null);
  const [editingStation, setEditingStation] = useState<{ index: number; draft: GeoStation } | null>(null);
  const [editingPerson, setEditingPerson] = useState<{ index: number; draft: RosterPerson } | null>(null);
  const [editingStats, setEditingStats] = useState(false);
  const [statsDraft, setStatsDraft] = useState(defaultStories.stats);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Check manage authorization on mount
  useEffect(() => {
    fetch("/api/manage")
      .then((res) => (res.ok ? res.json() : { authorized: false }))
      .then((json: { authorized?: boolean }) => {
        if (json.authorized) setCanEdit(true);
      })
      .catch(() => {});
  }, []);

  // Load locale-appropriate stories data when locale changes
  useEffect(() => {
    const fallback = locale === "en" ? initialStoriesDataEn : initialStoriesData;
    const storageKey = localStorageKey(locale);
    let cancelled = false;
    setData(fallback);
    setStatsDraft(fallback.stats);
    setHasUnsavedChanges(false);

    fetch(`/api/stories?lang=${locale}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((serverData: StoriesData | null) => {
        if (cancelled) return;
        if (serverData && serverData.elbazChapters) {
          setData(serverData);
          setStatsDraft(serverData.stats);
        } else {
          const local = localStorage.getItem(storageKey);
          if (local) {
            try {
              const parsed = JSON.parse(local) as StoriesData;
              setData(parsed);
              setStatsDraft(parsed.stats);
            } catch {
              // use default
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale]);

  // Manager password submit handler
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSubmitting(true);
    try {
      const res = await fetch("/api/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      if (res.ok) {
        setCanEdit(true);
        setManagePasswordOpen(false);
        setPasswordInput("");
        showToast(t.stories.toastEditOn);
      } else {
        const json = await res.json().catch(() => ({ error: t.stories.passwordWrong })) as { error?: string };
        setPasswordError(isEn ? t.stories.passwordWrong : (json.error || t.stories.passwordWrong));
      }
    } catch {
      setPasswordError(t.stories.passwordErr);
    } finally {
      setPasswordSubmitting(false);
    }
  };

  // Leave manager edit mode
  const handleLeaveEdit = async () => {
    await fetch("/api/manage", { method: "DELETE" }).catch(() => {});
    setCanEdit(false);
    showToast(t.stories.toastEditOff);
  };

  // Save all changes to server and local storage
  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem(localStorageKey(locale), JSON.stringify(data));
      const res = await fetch(`/api/stories?lang=${locale}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setHasUnsavedChanges(false);
        showToast(t.stories.toastSaved);
      } else {
        showToast(t.stories.toastSavedLocal);
      }
    } catch {
      showToast(t.stories.toastSaveErr);
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to initial stories data
  const handleResetData = async () => {
    if (!window.confirm(t.stories.resetConfirm)) return;
    try {
      await fetch(`/api/stories?lang=${locale}`, { method: "DELETE" }).catch(() => {});
      localStorage.removeItem(localStorageKey(locale));
      setData(defaultStories);
      setStatsDraft(defaultStories.stats);
      setHasUnsavedChanges(false);
      showToast(t.stories.toastReset);
    } catch {
      showToast(t.stories.toastResetErr);
    }
  };

  // Copy helper
  const copyToClipboard = (text: string, msg: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(msg);
  };

  // Filter roster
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
  const currentElbazChapter = data.elbazChapters[elbazIdx] || data.elbazChapters[0];
  const currentAmzalagChapter = data.amzalagChapters[amzalagIdx] || data.amzalagChapters[0];
  const currentStation = data.geoStations[geoIdx] || data.geoStations[0];

  return (
    <div className="stories-shell" dir={dir} lang={locale}>
      {/* Top Header Navigation */}
      <header className="stories-topbar">
        <div className="stories-topbar-nav">
          <div className="stories-topbar-header-row">
            <Link href="/" className="stories-brand">
              <span style={{ fontSize: "1.5rem" }}>🌳</span>
              <div>
                <strong style={{ fontSize: "1.05rem", display: "block", color: "var(--ink)", lineHeight: 1.2 }}>{t.brand.title}</strong>
                <small style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{t.brand.storiesSubtitle}</small>
              </div>
            </Link>

            <div className="stories-topbar-actions">
              <LanguageToggle />
              {canEdit && (
                <>
                  <span className="edit-badge">{t.stories.editBadge}</span>
                  {hasUnsavedChanges && (
                    <button
                      type="button"
                      className="button primary"
                      style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem", minHeight: "32px" }}
                      onClick={handleSaveChanges}
                      disabled={isSaving}
                      title={t.stories.saveTitle}
                    >
                      💾 {isSaving ? t.stories.saving : t.stories.save}
                    </button>
                  )}
                  <button
                    type="button"
                    className="button ghost"
                    style={{ padding: "0.35rem 0.55rem", fontSize: "0.78rem", minHeight: "32px" }}
                    onClick={handleResetData}
                    title={t.stories.resetTitle}
                  >
                    🔄
                  </button>
                </>
              )}

              <button
                type="button"
                className={`button ${canEdit ? "danger" : "ghost"}`}
                style={{ padding: "0.35rem 0.65rem", fontSize: "0.82rem", minHeight: "32px" }}
                onClick={() => (canEdit ? handleLeaveEdit() : setManagePasswordOpen(true))}
                title={canEdit ? t.stories.exitEditTitle : t.stories.enterEditTitle}
              >
                {canEdit ? t.stories.exitEdit : t.stories.enterEdit}
              </button>

              <button
                type="button"
                className="embed-trigger stories-header-export"
                onClick={() => setEmbedModalOpen(true)}
                title={t.stories.exportTitle}
              >
                {t.stories.exportJson}
              </button>
            </div>
          </div>

          <nav className="view-switcher stories-view-switcher" aria-label={t.nav.ariaLabel}>
            <Link href="/" prefetch className="view-tab">
              🌳 <span>{t.nav.canvas}</span>
            </Link>
            <Link href="/?view=explorer" prefetch className="view-tab">
              🧭 <span>{t.nav.explorer}</span>
            </Link>
            <Link href="/?view=directory" prefetch className="view-tab">
              📖 <span>{t.nav.directory}</span>
            </Link>
            <span className="view-tab active" aria-current="page">
              📜 <span>{t.nav.stories}</span>
            </span>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="stories-content-wrap">
        {/* HERO SECTION */}
        <section className="story-hero">
          <div className="hero-grid">
            <div>
              <span className="hero-badge">{data.heroBadge}</span>
              <h1>{data.title}</h1>
              <p>{data.subtitle}</p>
            </div>
            <div className="hero-stats" aria-label={data.title}>
              <div className="story-stat-box">
                <b>{data.stats.generations}</b>
                <span>{data.stats.generationsDesc}</span>
              </div>
              <div className="story-stat-box">
                <b>{data.stats.branches}</b>
                <span>{data.stats.branchesDesc}</span>
              </div>
              <div className="story-stat-box">
                <b>{data.stats.aliyahWaves}</b>
                <span>{data.stats.aliyahWavesDesc}</span>
              </div>
              <div className="story-stat-box">
                <b>{data.stats.figuresCount}</b>
                <span>{data.stats.figuresCountDesc}</span>
              </div>
              {canEdit && (
                <div style={{ gridColumn: "1 / -1", textAlign: isEn ? "right" : "left" }}>
                  <button
                    type="button"
                    className="edit-action-btn"
                    onClick={() => {
                      setStatsDraft(data.stats);
                      setEditingStats(true);
                    }}
                  >
                    {t.stories.editStatsBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* STICKY TAB NAVIGATION */}
        <nav className="flow-nav" aria-label={t.stories.tabsAria}>
          <div className="flow-tabs" role="tablist">
            <button
              type="button"
              className={`flow-tab ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
              role="tab"
              aria-selected={activeTab === "overview"}
            >
              <span className="flow-step-num">1</span>
              <span className="flow-tab-full">{t.stories.tabOverviewFull}</span>
              <span className="flow-tab-short">{t.stories.tabOverviewShort}</span>
            </button>
            <button
              type="button"
              className={`flow-tab ${activeTab === "elbaz" ? "active" : ""}`}
              onClick={() => setActiveTab("elbaz")}
              role="tab"
              aria-selected={activeTab === "elbaz"}
            >
              <span className="flow-step-num">2</span>
              <span className="flow-tab-full">{t.stories.tabElbazFull}</span>
              <span className="flow-tab-short">{t.stories.tabElbazShort}</span>
            </button>
            <button
              type="button"
              className={`flow-tab ${activeTab === "amzalag" ? "active" : ""}`}
              onClick={() => setActiveTab("amzalag")}
              role="tab"
              aria-selected={activeTab === "amzalag"}
            >
              <span className="flow-step-num">3</span>
              <span className="flow-tab-full">{t.stories.tabAmzalagFull}</span>
              <span className="flow-tab-short">{t.stories.tabAmzalagShort}</span>
            </button>
            <button
              type="button"
              className={`flow-tab ${activeTab === "atlas" ? "active" : ""}`}
              onClick={() => setActiveTab("atlas")}
              role="tab"
              aria-selected={activeTab === "atlas"}
            >
              <span className="flow-step-num">4</span>
              <span className="flow-tab-full">{t.stories.tabAtlasFull}</span>
              <span className="flow-tab-short">{t.stories.tabAtlasShort}</span>
            </button>
            <button
              type="button"
              className={`flow-tab ${activeTab === "generations" ? "active" : ""}`}
              onClick={() => setActiveTab("generations")}
              role="tab"
              aria-selected={activeTab === "generations"}
            >
              <span className="flow-step-num">5</span>
              <span className="flow-tab-full">{t.stories.tabGenerationsFull}</span>
              <span className="flow-tab-short">{t.stories.tabGenerationsShort}</span>
            </button>
          </div>
        </nav>

        {/* TAB 1: OVERVIEW & CONVERGENCE */}
        {activeTab === "overview" && (
          <section>
            <div className="convergence-banner">
              {/* Elbaz Wing */}
              <article className="wing-card elbaz-wing">
                <div>
                  <span className="wing-tag">{isEn ? "Eastern Branch · Demnate, Ghardaïa & Aflou" : "הענף המזרחי · דמנאת, גרדאיה ואפלו"}</span>
                  <h2>{isEn ? "House of Elbaz & Zenou" : "בית אלבז ובית זנו"}</h2>
                  {isEn ? (
                    <p>
                      From the kabbalistic dynasty of <strong>Demnate</strong> in the High Atlas (<strong>Rabbi Moshe Elbaz</strong> and his son{" "}
                      <strong>Kabbalist Rabbi Yosef Elbaz</strong>, who made Aliyah to Jerusalem in 1924 and rests on the Mount of Olives), through the oasis of{" "}
                      <strong>Ghardaïa</strong> and the union with the <strong>Zenou-Bihi family</strong>, to the community leadership of{" "}
                      <strong>Aflou</strong> under <strong>Rabbi Ben-Zion Elbaz</strong> (&ldquo;Al-Qaïd&rdquo;), the sacrifice of his son{" "}
                      <strong>Eliyahu Elbaz hy&quot;d</strong> (Martyr, 1956), and the union of cousins{" "}
                      <strong>Yaakov &amp; Miriam Elbaz</strong> in Kiryat Ata.
                    </p>
                  ) : (
                    <p>
                      משושלת המקובלים של <strong>דמנאת</strong> בהרי האטלס (<strong>רבי משה אלבז</strong> ובנו{" "}
                      <strong>המקובל רבי יוסף אלבז</strong> שעלה לירושלים ב־1924 ונטמן בהר הזיתים), דרך נווה המדבר{" "}
                      <strong>גַרְדָאיָה</strong> וברית החיתון עם <strong>משפחת זנו-ביהי</strong>, ועד הנהגת קהילת{" "}
                      <strong>אַפְלוּ</strong> על ידי <strong>הרב בן ציון אלבז</strong> (ה״אל-קאייד״), מסירות הנפש של בנו{" "}
                      <strong>אליהו אלבז הי״ד</strong> (הרוג מלכות, 1956), ואיחוד בני הדודים{" "}
                      <strong>יעקב ומרים אלבז</strong> בקריית אתא.
                    </p>
                  )}
                </div>
                <button className="wing-cta" type="button" onClick={() => setActiveTab("elbaz")}>
                  {isEn ? "Read the full Elbaz & Zenou story →" : "לסיפור המלא של אלבז וזנו ←"}
                </button>
              </article>

              {/* Union Bridge */}
              <div className="union-bridge">
                <div>
                  <span className="wing-tag">{isEn ? "Historic Point of Union" : "נקודת האיחוד ההיסטורית"}</span>
                  <h2>{isEn ? "Yitzhak Eilon (Amzallag) & Livnat Elbaz" : "יצחק אילון (אמזלג) & לבנת אלבז"}</h2>
                  <span className="union-date">{isEn ? "Married 23 Elul 5741 (1981)" : "נישאו בכ״ג באלול תשמ״א (1981)"}</span>
                  <p>
                    {isEn
                      ? "Uniting two North African journeys into the Eilon family dynasty in Israel — 9 children and dozens of grandchildren carrying the names of ancestors from Demnate, Aflou, and Casablanca."
                      : "איחוד שני הנתיבים מצפון אפריקה לשושלת משפחת אילון בישראל — 9 ילדים ועשרות נכדים הנושאים את שמות האבות והאמהות מדמנאת, אפלו וקזבלנקה."}
                  </p>
                </div>
                <Link
                  href={treeHref("yitzhak_livnat")}
                  prefetch
                  className="wing-cta"
                  style={{ textDecoration: "none" }}
                >
                  {t.stories.openInTree}
                </Link>
              </div>

              {/* Amzalag Wing */}
              <article className="wing-card amzalag-wing">
                <div>
                  <span className="wing-tag">{isEn ? "Western Branch · Morocco & Spain" : "הענף המערבי · מרוקו וספרד"}</span>
                  <h2>{isEn ? "House of Amzallag & Chriqui" : "בית אמזלג ובית שריקי"}</h2>
                  {isEn ? (
                    <p>
                      From the silversmiths of Morocco (<em>Amzallag</em>) and descendants of the Spanish exiles of Valencia and Jérica (<em>Chriqui</em>).
                      Both families settled in the port city of Casablanca, endured Vichy rule during World War II, united through the marriage of{" "}
                      <strong>Moshe (Maurice) Amzallag</strong> and <strong>Perla Chriqui</strong> in 1952, and made Aliyah to Israel in Operation Yachin in 1964.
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
                <button className="wing-cta" type="button" onClick={() => setActiveTab("amzalag")}>
                  {isEn ? "Read the full Amzallag & Chriqui story →" : "לסיפור המלא של אמזלג ושריקי ←"}
                </button>
              </article>
            </div>

            {/* Founding Portraits Strip */}
            <h3 style={{ margin: "0 0 16px", fontSize: "1.35rem" }}>
              {isEn ? "Portraits of the Founding Generations (from the Family Tree Album)" : "דיוקנאות הדורות המייסדים (מתוך אלבום עץ המשפחה)"}
            </h3>
            <div className="portraits-strip">
              {[
                { key: "bentzion", heName: "הרב בן ציון אלבז זצ״ל", enName: "Rabbi Ben-Zion Elbaz zt\"l", heSub: "יליד גרדאיה (1892) · ״אל-קאייד״ באפלו", enSub: "Born Ghardaïa (1892) · Al-Qaïd of Aflou" },
                { key: "nedjma", heName: "נג׳מה אלבז לבית זנו", enName: "Nedjma Elbaz née Zenou", heSub: "בת אברהם זנו · נפטרה כ״א באב תשמ״ב", enSub: "Daughter of Avraham Zenou · d. 1982" },
                { key: "yaakov", heName: "יעקב אלבז ז״ל", enName: "Yaakov Elbaz z\"l", heSub: "בן מרדכי ולבנה · 1946–1985", enSub: "Son of Mordechai & Levana · 1946–1985" },
                { key: "moshe_m", heName: "משה (מוריס) אמזלג ז״ל", enName: "Moshe (Maurice) Amzallag z\"l", heSub: "בן יוסף ורחל · 1925–2016", enSub: "Son of Yosef & Rachel · 1925–2016" },
                { key: "perla", heName: "פרלה אמזלג לבית שריקי ז״ל", enName: "Perla Amzallag née Chriqui z\"l", heSub: "בת שלום וסולטנה · 1930–2026", enSub: "Daughter of Shalom & Sultana · 1930–2026" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="portrait-pill"
                  onClick={() => {
                    const p = data.peopleRoster.find((r) => r.key === item.key);
                    if (p) setSelectedPerson(p);
                  }}
                >
                  {storyPortraits[item.key] && <img src={storyPortraits[item.key]} alt={isEn ? item.enName : item.heName} />}
                  <div>
                    <strong>{isEn ? item.enName : item.heName}</strong>
                    <span>{isEn ? item.enSub : item.heSub}</span>
                    <em>{isEn ? "View profile" : "לתעודת דמות"}</em>
                  </div>
                </button>
              ))}
            </div>

            {/* Etymology Heritage Cards */}
            {data.etymologies && data.etymologies.length > 0 && (
              <div className="etymology-grid">
                {data.etymologies.map((ety, i) => (
                  <div key={i} className="ety-card">
                    <h4>{ety.title}</h4>
                    <p>{ety.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: ELBAZ & ZENOU STORYBOARD */}
        {activeTab === "elbaz" && (
          <section>
            <div className="storyboard">
              {/* Chapters list */}
              <div className="chapter-list">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{isEn ? "Elbaz & Zenou Chapters" : "פרקי שושלת אלבז וזנו"}</strong>
                  {canEdit && (
                    <button
                      type="button"
                      className="edit-action-btn"
                      onClick={() => {
                        const newCh: StoryChapter = {
                          era: isEn ? "New Era" : "תקופה חדשה",
                          loc: isEn ? "Location" : "מיקום",
                          title: isEn ? "New Chapter Title" : "כותרת פרק חדש",
                          body: [isEn ? "Chapter content..." : "תוכן הפרק..."],
                          quote: isEn ? "Featured quote" : "ציטוט מרכזי",
                          cite: isEn ? "Quote source" : "מקור הציטוט",
                          highlights: [],
                        };
                        const next = { ...data, elbazChapters: [...data.elbazChapters, newCh] };
                        setData(next);
                        setHasUnsavedChanges(true);
                        setElbazIdx(data.elbazChapters.length);
                      }}
                    >
                      {t.stories.addChapterBtn}
                    </button>
                  )}
                </div>
                {data.elbazChapters.map((ch, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`chapter-btn ${elbazIdx === i ? "active" : ""}`}
                    onClick={() => setElbazIdx(i)}
                    aria-selected={elbazIdx === i}
                  >
                    <small>{ch.era}</small>
                    <strong>{ch.title}</strong>
                  </button>
                ))}
              </div>

              {/* Stage Card */}
              {currentElbazChapter && (
                <div className="chapter-stage">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                    <div className="stage-meta">
                      <span className="stage-era">{currentElbazChapter.era}</span>
                      <span className="stage-loc">{currentElbazChapter.loc}</span>
                    </div>
                    {canEdit && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="edit-action-btn"
                          onClick={() =>
                            setEditingChapter({ branch: "elbaz", index: elbazIdx, draft: { ...currentElbazChapter } })
                          }
                        >
                          {t.stories.editChapterBtn}
                        </button>
                        {data.elbazChapters.length > 1 && (
                          <button
                            type="button"
                            className="edit-action-btn"
                            style={{ color: "#b91c1c" }}
                            onClick={() => {
                              if (!window.confirm("למחוק פרק זה?")) return;
                              const nextChapters = data.elbazChapters.filter((_, idx) => idx !== elbazIdx);
                              setData({ ...data, elbazChapters: nextChapters });
                              setHasUnsavedChanges(true);
                              setElbazIdx(Math.max(0, elbazIdx - 1));
                            }}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <h3>{currentElbazChapter.title}</h3>

                  {currentElbazChapter.body.map((paragraph, pIdx) => (
                    <p key={pIdx}>{renderWithLinks(paragraph)}</p>
                  ))}

                  {currentElbazChapter.quote && (
                    <blockquote className="stage-quote">
                      {renderWithLinks(currentElbazChapter.quote)}
                      {currentElbazChapter.cite && <cite>— {renderWithLinks(currentElbazChapter.cite)}</cite>}
                    </blockquote>
                  )}

                  {currentElbazChapter.highlights && currentElbazChapter.highlights.length > 0 && (
                    <div className="stage-highlights">
                      {currentElbazChapter.highlights.map((h, hIdx) => (
                        <div key={hIdx} className="hi-box">
                          <span>{h.label}</span>
                          <strong>{renderWithLinks(h.val)}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="stage-nav">
                    <button
                      type="button"
                      className="stage-nav-btn"
                      disabled={elbazIdx === 0}
                      onClick={() => setElbazIdx(elbazIdx - 1)}
                    >
                      {t.stories.prevChapter}
                    </button>
                    <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                      {t.stories.chapterOf(elbazIdx + 1, data.elbazChapters.length)}
                    </span>
                    <button
                      type="button"
                      className="stage-nav-btn"
                      disabled={elbazIdx === data.elbazChapters.length - 1}
                      onClick={() => setElbazIdx(elbazIdx + 1)}
                    >
                      {t.stories.nextChapter}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: AMZALAG & SHERIKI STORYBOARD */}
        {activeTab === "amzalag" && (
          <section>
            <div className="storyboard">
              {/* Chapters list */}
              <div className="chapter-list">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{isEn ? "Amzallag & Chriqui Chapters" : "פרקי שושלת אמזלג ושריקי"}</strong>
                  {canEdit && (
                    <button
                      type="button"
                      className="edit-action-btn"
                      onClick={() => {
                        const newCh: StoryChapter = {
                          era: isEn ? "New Era" : "תקופה חדשה",
                          loc: isEn ? "Casablanca, Morocco" : "קזבלנקה, מרוקו",
                          title: isEn ? "New Chapter Title" : "כותרת פרק חדש",
                          body: [isEn ? "Chapter content..." : "תוכן הפרק..."],
                          quote: isEn ? "Featured quote" : "ציטוט מרכזי",
                          cite: isEn ? "Source" : "מקור",
                          highlights: [],
                        };
                        const next = { ...data, amzalagChapters: [...data.amzalagChapters, newCh] };
                        setData(next);
                        setHasUnsavedChanges(true);
                        setAmzalagIdx(data.amzalagChapters.length);
                      }}
                    >
                      {t.stories.addChapterBtn}
                    </button>
                  )}
                </div>
                {data.amzalagChapters.map((ch, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`chapter-btn ${amzalagIdx === i ? "active" : ""}`}
                    onClick={() => setAmzalagIdx(i)}
                    aria-selected={amzalagIdx === i}
                  >
                    <small>{ch.era}</small>
                    <strong>{ch.title}</strong>
                  </button>
                ))}
              </div>

              {/* Stage Card */}
              {currentAmzalagChapter && (
                <div className="chapter-stage">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                    <div className="stage-meta">
                      <span className="stage-era">{currentAmzalagChapter.era}</span>
                      <span className="stage-loc">{currentAmzalagChapter.loc}</span>
                    </div>
                    {canEdit && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="edit-action-btn"
                          onClick={() =>
                            setEditingChapter({ branch: "amzalag", index: amzalagIdx, draft: { ...currentAmzalagChapter } })
                          }
                        >
                          {t.stories.editChapterBtn}
                        </button>
                        {data.amzalagChapters.length > 1 && (
                          <button
                            type="button"
                            className="edit-action-btn"
                            style={{ color: "#b91c1c" }}
                            onClick={() => {
                              if (!window.confirm("למחוק פרק זה?")) return;
                              const nextChapters = data.amzalagChapters.filter((_, idx) => idx !== amzalagIdx);
                              setData({ ...data, amzalagChapters: nextChapters });
                              setHasUnsavedChanges(true);
                              setAmzalagIdx(Math.max(0, amzalagIdx - 1));
                            }}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <h3>{currentAmzalagChapter.title}</h3>

                  {currentAmzalagChapter.body.map((paragraph, pIdx) => (
                    <p key={pIdx}>{renderWithLinks(paragraph)}</p>
                  ))}

                  {currentAmzalagChapter.quote && (
                    <blockquote className="stage-quote">
                      {renderWithLinks(currentAmzalagChapter.quote)}
                      {currentAmzalagChapter.cite && <cite>— {renderWithLinks(currentAmzalagChapter.cite)}</cite>}
                    </blockquote>
                  )}

                  {currentAmzalagChapter.highlights && currentAmzalagChapter.highlights.length > 0 && (
                    <div className="stage-highlights">
                      {currentAmzalagChapter.highlights.map((h, hIdx) => (
                        <div key={hIdx} className="hi-box">
                          <span>{h.label}</span>
                          <strong>{renderWithLinks(h.val)}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="stage-nav">
                    <button
                      type="button"
                      className="stage-nav-btn"
                      disabled={amzalagIdx === 0}
                      onClick={() => setAmzalagIdx(amzalagIdx - 1)}
                    >
                      {t.stories.prevChapter}
                    </button>
                    <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                      {t.stories.chapterOf(amzalagIdx + 1, data.amzalagChapters.length)}
                    </span>
                    <button
                      type="button"
                      className="stage-nav-btn"
                      disabled={amzalagIdx === data.amzalagChapters.length - 1}
                      onClick={() => setAmzalagIdx(amzalagIdx + 1)}
                    >
                      {t.stories.nextChapter}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 4: HERITAGE ATLAS & GRAVES */}
        {activeTab === "atlas" && (
          <section>
            <div className="geo-layout">
              {/* Stations List */}
              <div className="geo-stations">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{isEn ? "Geographic Stations" : "תחנות גיאוגרפיות"}</strong>
                  {canEdit && (
                    <button
                      type="button"
                      className="edit-action-btn"
                      onClick={() => {
                        const newSt: GeoStation = {
                          id: `station_${Date.now()}`,
                          name: isEn ? "New Station" : "שם תחנה חדשה",
                          region: isEn ? "Region / Country" : "אזור / ארץ",
                          branch: isEn ? "Branch" : "ענף",
                          desc: isEn ? "Historical description..." : "תיאור היסטורי של התחנה...",
                          figures: [isEn ? "Key figures" : "דמויות שחיו כאן"],
                          memorial: isEn ? "Memorial sites & cemeteries" : "בתי עלמין וציוני זיכרון",
                        };
                        const next = { ...data, geoStations: [...data.geoStations, newSt] };
                        setData(next);
                        setHasUnsavedChanges(true);
                        setGeoIdx(data.geoStations.length);
                      }}
                    >
                      {isEn ? "+ Add Station" : "+ הוסף תחנה"}
                    </button>
                  )}
                </div>
                {data.geoStations.map((g, i) => (
                  <button
                    key={g.id || i}
                    type="button"
                    className={`geo-btn ${geoIdx === i ? "active" : ""}`}
                    onClick={() => setGeoIdx(i)}
                    aria-selected={geoIdx === i}
                  >
                    <div>
                      <strong>{g.name}</strong>
                      <span>{g.region}</span>
                    </div>
                    <span>{isEn ? "→" : "←"}</span>
                  </button>
                ))}
              </div>

              {/* Station Detail Stage */}
              {currentStation && (
                <div className="geo-detail">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span className="stage-era">{currentStation.branch}</span>
                    {canEdit && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="edit-action-btn"
                          onClick={() => setEditingStation({ index: geoIdx, draft: { ...currentStation } })}
                        >
                          {t.stories.editStationBtn}
                        </button>
                        {data.geoStations.length > 1 && (
                          <button
                            type="button"
                            className="edit-action-btn"
                            style={{ color: "#b91c1c" }}
                            onClick={() => {
                              if (!window.confirm(isEn ? "Delete this station?" : "למחוק תחנה זו?")) return;
                              const nextSt = data.geoStations.filter((_, idx) => idx !== geoIdx);
                              setData({ ...data, geoStations: nextSt });
                              setHasUnsavedChanges(true);
                              setGeoIdx(Math.max(0, geoIdx - 1));
                            }}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <h3 style={{ margin: "10px 0 6px", fontSize: "1.75rem" }}>{currentStation.name}</h3>
                  <p style={{ margin: "0 0 14px", color: "var(--amber, #b86b28)", fontWeight: 700, fontSize: "0.94rem" }}>
                    {currentStation.region}
                  </p>
                  <p style={{ margin: "0 0 18px" }}>{renderWithLinks(currentStation.desc)}</p>

                  <div style={{ background: "var(--bg-alt, #f2ebe0)", padding: "16px 20px", borderRadius: "14px", marginBottom: "16px" }}>
                    <strong style={{ display: "block", marginBottom: "8px" }}>{t.stories.figuresInStation}</strong>
                    <ul style={{ margin: 0, paddingInlineStart: "20px", color: "var(--muted)" }}>
                      {currentStation.figures.map((fig, fIdx) => (
                        <li key={fIdx}>{renderWithLinks(fig)}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ borderTop: "1px solid #e2d9c8", paddingTop: "14px", fontSize: "0.92rem" }}>
                    <strong>{t.stories.memorialLabel}</strong> {renderWithLinks(currentStation.memorial)}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: GENERATIONS & NAME CONTINUITY */}
        {activeTab === "generations" && (
          <section>
            {/* Names Lab */}
            <div className="names-lab">
              <h3 style={{ margin: "0 0 6px", fontSize: "1.5rem" }}>
                {t.stories.nameChainsHeading}
              </h3>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.94rem" }}>
                {t.stories.nameChainsSub}
              </p>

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
                  <h4 style={{ margin: "0 0 14px", fontSize: "1.15rem", color: "#163a47" }}>{activeChain.title}</h4>
                  <div className="chain-flow">
                    {activeChain.nodes.map((node, nIdx) => (
                      <div key={nIdx} className="chain-node">
                        <small>{node.gen}</small>
                        <strong>{renderWithLinks(node.name)}</strong>
                        <span>{renderWithLinks(node.info)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Roster of Family Figures */}
            <h3 style={{ margin: "0 0 12px", fontSize: "1.45rem" }}>
              {t.stories.rosterHeading}
            </h3>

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
                  className="button primary"
                  style={{ minHeight: "38px", fontSize: "0.85rem" }}
                  onClick={() => {
                    const newP: RosterPerson = {
                      key: `person_${Date.now()}`,
                      name: isEn ? "Figure Name" : "שם הדמות",
                      branch: "elbaz",
                      branchLabel: isEn ? "Elbaz Dynasty" : "שושלת אלבז",
                      dates: isEn ? "Years / City" : "שנים / עיר",
                      burial: isEn ? "Burial place" : "מקום קבורה",
                      bio: isEn ? "Biography..." : "ביוגרפיה ותיאור...",
                      rel: isEn ? "Family relations" : "קשרי משפחה",
                    };
                    const next = { ...data, peopleRoster: [newP, ...data.peopleRoster] };
                    setData(next);
                    setHasUnsavedChanges(true);
                    setEditingPerson({ index: 0, draft: newP });
                  }}
                >
                  {isEn ? "+ Add New Figure" : "+ הוסף דמות חדשה"}
                </button>
              )}
            </div>

            <div className="roster-grid">
              {filteredRoster.map((p, idx) => (
                <article
                  key={p.key || idx}
                  className="member-card"
                  onClick={() => setSelectedPerson(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelectedPerson(p);
                  }}
                >
                  <div>
                    <div className="member-top">
                      <h4>{p.name}</h4>
                      <span className="wing-tag" style={{ background: "#f2ebe0", color: "#163a47", margin: 0 }}>
                        {p.branchLabel}
                      </span>
                    </div>
                    <div className="member-dates">{p.dates}</div>
                    <p className="member-bio">{renderWithLinks(p.bio)}</p>
                  </div>
                  <div className="member-foot">
                    <span>📍 {renderWithLinks(p.burial)}</span>
                    <strong style={{ color: "#b86b28" }}>{isEn ? "Full Profile →" : "לכרטיס המלא ←"}</strong>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* PERSON DETAILS MODAL */}
      {selectedPerson && (
        <div className="stories-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedPerson(null)}>
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <div>
                <span className="wing-tag" style={{ background: "#f5e4d2", color: "#b86b28" }}>
                  {selectedPerson.branchLabel}
                </span>
                <h3 style={{ margin: "4px 0 0", fontSize: "1.5rem" }}>{selectedPerson.name}</h3>
              </div>
              <button
                type="button"
                className="stories-modal-close"
                onClick={() => setSelectedPerson(null)}
                aria-label={t.stories.close}
              >
                ✕
              </button>
            </div>

            {storyPortraits[selectedPerson.key] && (
              <div style={{ textAlign: "center", marginBottom: "16px" }}>
                <img
                  src={storyPortraits[selectedPerson.key]}
                  alt={selectedPerson.name}
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid #b86b28",
                    boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
                  }}
                />
              </div>
            )}

            <p style={{ color: "#b86b28", fontWeight: 700, margin: "0 0 12px" }}>{selectedPerson.dates}</p>
            <p style={{ margin: "0 0 16px", fontSize: "1rem", lineHeight: 1.6 }}>{renderWithLinks(selectedPerson.bio)}</p>

            <div style={{ background: "#f2ebe0", padding: "14px 16px", borderRadius: "12px", marginBottom: "12px" }}>
              <strong>{t.stories.relationLabel}</strong>
              <br />
              <span style={{ fontSize: "0.92rem", color: "var(--muted)" }}>{renderWithLinks(selectedPerson.rel)}</span>
            </div>

            <div style={{ background: "#f2ebe0", padding: "14px 16px", borderRadius: "12px", marginBottom: "18px" }}>
              <strong>{t.stories.burialLabel}</strong>
              <br />
              <span style={{ fontSize: "0.92rem", color: "var(--muted)" }}>{renderWithLinks(selectedPerson.burial)}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <Link
                href={treeHref(selectedPerson.key || selectedPerson.name)}
                prefetch
                className="wing-cta"
                style={{ textDecoration: "none", background: "#163a47", color: "#fff" }}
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
                      setEditingPerson({ index: idx, draft: { ...selectedPerson } });
                      setSelectedPerson(null);
                    }
                  }}
                >
                  {t.stories.editFigureBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EMBED & EXPORT MODAL */}
      {embedModalOpen && (
        <div className="stories-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEmbedModalOpen(false)}>
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <div>
                <span className="wing-tag" style={{ background: "#dce8ec", color: "#163a47" }}>
                  {isEn ? "Family Tree Export" : "שילוב בעץ המשפחתי"}
                </span>
                <h3 style={{ margin: "4px 0 0", fontSize: "1.4rem" }}>{t.stories.embedTitle}</h3>
              </div>
              <button
                type="button"
                className="stories-modal-close"
                onClick={() => setEmbedModalOpen(false)}
                aria-label={t.stories.close}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: "0 0 16px", color: "var(--muted)", fontSize: "0.92rem" }}>
              {t.stories.embedDesc}
            </p>

            <div style={{ display: "grid", gap: "12px" }}>
              <button
                type="button"
                className="wing-cta"
                style={{ width: "100%", textAlign: "center", background: "#163a47", color: "#fff" }}
                onClick={() => {
                  copyToClipboard(JSON.stringify(data, null, 2), t.stories.toastCopied);
                }}
              >
                {t.stories.copyJson}
              </button>

              <button
                type="button"
                className="wing-cta"
                style={{ width: "100%", textAlign: "center", background: "#b86b28", color: "#fff" }}
                onClick={() => {
                  const url = typeof window !== "undefined" ? window.location.href : "https://family-tree-kappa-wine.vercel.app/stories";
                  copyToClipboard(url, t.stories.toastCopied);
                }}
              >
                {isEn ? "🔗 Copy direct link to this page" : "🔗 העתק קישור ישיר לעמוד זה"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGER PASSCODE MODAL */}
      {managePasswordOpen && (
        <div
          className="stories-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setManagePasswordOpen(false)}
        >
          <div className="stories-modal-card" style={{ maxWidth: "440px" }} onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: "1.3rem" }}>{t.stories.passwordTitle}</h3>
                <small style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                  {t.stories.passwordSubtitle}
                </small>
              </div>
              <button
                type="button"
                className="stories-modal-close"
                onClick={() => setManagePasswordOpen(false)}
                aria-label={t.stories.close}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="edit-form-field">
                <label htmlFor="stories-passcode">{t.passwordModal.label}</label>
                <input
                  id="stories-passcode"
                  type="password"
                  autoFocus
                  placeholder={t.stories.passwordPlaceholder}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
              </div>

              {passwordError && (
                <p style={{ color: "#b91c1c", fontSize: "0.85rem", margin: "0 0 12px" }}>{passwordError}</p>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" className="button ghost" onClick={() => setManagePasswordOpen(false)}>
                  {t.stories.cancel}
                </button>
                <button
                  type="submit"
                  className="button primary"
                  disabled={passwordSubmitting || !passwordInput.trim()}
                >
                  {passwordSubmitting ? t.passwordModal.verifying : t.stories.passwordSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CHAPTER MODAL */}
      {editingChapter && (
        <div
          className="stories-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingChapter(null)}
        >
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <h3 style={{ margin: 0 }}>{t.stories.editChapterTitle}</h3>
              <button type="button" className="stories-modal-close" onClick={() => setEditingChapter(null)}>
                ✕
              </button>
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldEra}</label>
              <input
                type="text"
                value={editingChapter.draft.era}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: { ...editingChapter.draft, era: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldLoc}</label>
              <input
                type="text"
                value={editingChapter.draft.loc}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: { ...editingChapter.draft, loc: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldTitle}</label>
              <input
                type="text"
                value={editingChapter.draft.title}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: { ...editingChapter.draft, title: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldBody}</label>
              <textarea
                rows={6}
                value={editingChapter.draft.body.join("\n\n")}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: {
                      ...editingChapter.draft,
                      body: e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
                    },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldQuote}</label>
              <input
                type="text"
                value={editingChapter.draft.quote}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: { ...editingChapter.draft, quote: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldCite}</label>
              <input
                type="text"
                value={editingChapter.draft.cite}
                onChange={(e) =>
                  setEditingChapter({
                    ...editingChapter,
                    draft: { ...editingChapter.draft, cite: e.target.value },
                  })
                }
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button type="button" className="button ghost" onClick={() => setEditingChapter(null)}>
                {t.stories.cancel}
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  const branchKey = editingChapter.branch === "elbaz" ? "elbazChapters" : "amzalagChapters";
                  const nextChapters = [...data[branchKey]];
                  nextChapters[editingChapter.index] = editingChapter.draft;
                  setData({ ...data, [branchKey]: nextChapters });
                  setHasUnsavedChanges(true);
                  setEditingChapter(null);
                  showToast(isEn ? "Chapter updated! Remember to click Save." : "הפרק עודכן! זכור ללחוץ על 'שמור שינויים'.");
                }}
              >
                {t.stories.applyEdit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT STATION MODAL */}
      {editingStation && (
        <div
          className="stories-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingStation(null)}
        >
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <h3 style={{ margin: 0 }}>{t.stories.editStationTitle}</h3>
              <button type="button" className="stories-modal-close" onClick={() => setEditingStation(null)}>
                ✕
              </button>
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldStationName}</label>
              <input
                type="text"
                value={editingStation.draft.name}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: { ...editingStation.draft, name: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldRegion}</label>
              <input
                type="text"
                value={editingStation.draft.region}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: { ...editingStation.draft, region: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldBranch}</label>
              <input
                type="text"
                value={editingStation.draft.branch}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: { ...editingStation.draft, branch: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldDesc}</label>
              <textarea
                rows={5}
                value={editingStation.draft.desc}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: { ...editingStation.draft, desc: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{isEn ? "Key figures (one per line or comma-separated)" : "דמויות בתחנה זו (מופרדות בפסיקים או שורות חדשות)"}</label>
              <textarea
                rows={3}
                value={editingStation.draft.figures.join("\n")}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: {
                      ...editingStation.draft,
                      figures: e.target.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
                    },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldMemorial}</label>
              <input
                type="text"
                value={editingStation.draft.memorial}
                onChange={(e) =>
                  setEditingStation({
                    ...editingStation,
                    draft: { ...editingStation.draft, memorial: e.target.value },
                  })
                }
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button type="button" className="button ghost" onClick={() => setEditingStation(null)}>
                {t.stories.cancel}
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  const nextStations = [...data.geoStations];
                  nextStations[editingStation.index] = editingStation.draft;
                  setData({ ...data, geoStations: nextStations });
                  setHasUnsavedChanges(true);
                  setEditingStation(null);
                  showToast(isEn ? "Station updated! Remember to click Save." : "התחנה עודכנה! זכור ללחוץ על 'שמור שינויים'.");
                }}
              >
                {t.stories.applyEdit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PERSON MODAL */}
      {editingPerson && (
        <div
          className="stories-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingPerson(null)}
        >
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <h3 style={{ margin: 0 }}>{t.stories.editPersonTitle}</h3>
              <button type="button" className="stories-modal-close" onClick={() => setEditingPerson(null)}>
                ✕
              </button>
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldName}</label>
              <input
                type="text"
                value={editingPerson.draft.name}
                onChange={(e) =>
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, name: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldBranch}</label>
              <select
                value={editingPerson.draft.branch}
                onChange={(e) => {
                  const b = e.target.value as "elbaz" | "amzalag" | "eilon";
                  const bLabel =
                    b === "elbaz" ? t.stories.branchElbaz : b === "amzalag" ? t.stories.branchAmzalag : t.stories.branchEilon;
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, branch: b, branchLabel: bLabel },
                  });
                }}
              >
                <option value="elbaz">{t.stories.branchElbaz}</option>
                <option value="amzalag">{t.stories.branchAmzalag}</option>
                <option value="eilon">{t.stories.branchEilon}</option>
              </select>
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldDates}</label>
              <input
                type="text"
                value={editingPerson.draft.dates}
                onChange={(e) =>
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, dates: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldBurial}</label>
              <input
                type="text"
                value={editingPerson.draft.burial}
                onChange={(e) =>
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, burial: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldBio}</label>
              <textarea
                rows={5}
                value={editingPerson.draft.bio}
                onChange={(e) =>
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, bio: e.target.value },
                  })
                }
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldRel}</label>
              <input
                type="text"
                value={editingPerson.draft.rel}
                onChange={(e) =>
                  setEditingPerson({
                    ...editingPerson,
                    draft: { ...editingPerson.draft, rel: e.target.value },
                  })
                }
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button type="button" className="button ghost" onClick={() => setEditingPerson(null)}>
                {t.stories.cancel}
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  const nextRoster = [...data.peopleRoster];
                  nextRoster[editingPerson.index] = editingPerson.draft;
                  setData({ ...data, peopleRoster: nextRoster });
                  setHasUnsavedChanges(true);
                  setEditingPerson(null);
                  showToast(isEn ? "Figure updated! Remember to click Save." : "הדמות עודכנה! זכור ללחוץ על 'שמור שינויים'.");
                }}
              >
                {t.stories.applyEdit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT HERO STATS MODAL */}
      {editingStats && (
        <div className="stories-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingStats(false)}>
          <div className="stories-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stories-modal-header">
              <h3 style={{ margin: 0 }}>{t.stories.editStatsTitle}</h3>
              <button type="button" className="stories-modal-close" onClick={() => setEditingStats(false)}>
                ✕
              </button>
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldHeroTitle}</label>
              <input
                type="text"
                value={data.title}
                onChange={(e) => setData({ ...data, title: e.target.value })}
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldHeroSubtitle}</label>
              <textarea
                rows={3}
                value={data.subtitle}
                onChange={(e) => setData({ ...data, subtitle: e.target.value })}
              />
            </div>

            <div className="edit-form-field">
              <label>{t.stories.fieldHeroBadge}</label>
              <input
                type="text"
                value={data.heroBadge}
                onChange={(e) => setData({ ...data, heroBadge: e.target.value })}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div className="edit-form-field">
                <label>{t.stories.fieldGenerations}</label>
                <input
                  type="text"
                  value={statsDraft.generations}
                  onChange={(e) => setStatsDraft({ ...statsDraft, generations: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldGenerationsDesc}</label>
                <input
                  type="text"
                  value={statsDraft.generationsDesc}
                  onChange={(e) => setStatsDraft({ ...statsDraft, generationsDesc: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldBranches}</label>
                <input
                  type="text"
                  value={statsDraft.branches}
                  onChange={(e) => setStatsDraft({ ...statsDraft, branches: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldBranchesDesc}</label>
                <input
                  type="text"
                  value={statsDraft.branchesDesc}
                  onChange={(e) => setStatsDraft({ ...statsDraft, branchesDesc: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldAliyah}</label>
                <input
                  type="text"
                  value={statsDraft.aliyahWaves}
                  onChange={(e) => setStatsDraft({ ...statsDraft, aliyahWaves: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldAliyahDesc}</label>
                <input
                  type="text"
                  value={statsDraft.aliyahWavesDesc}
                  onChange={(e) => setStatsDraft({ ...statsDraft, aliyahWavesDesc: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldFigures}</label>
                <input
                  type="text"
                  value={statsDraft.figuresCount}
                  onChange={(e) => setStatsDraft({ ...statsDraft, figuresCount: e.target.value })}
                />
              </div>
              <div className="edit-form-field">
                <label>{t.stories.fieldFiguresDesc}</label>
                <input
                  type="text"
                  value={statsDraft.figuresCountDesc}
                  onChange={(e) => setStatsDraft({ ...statsDraft, figuresCountDesc: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button type="button" className="button ghost" onClick={() => setEditingStats(false)}>
                {t.stories.cancel}
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  setData({ ...data, stats: statsDraft });
                  setHasUnsavedChanges(true);
                  setEditingStats(false);
                  showToast(isEn ? "Stats updated! Remember to click Save." : "הנתונים עודכנו! זכור ללחוץ על 'שמור שינויים'.");
                }}
              >
                {t.stories.applyEdit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && <div className="stories-toast">{toastMessage}</div>}

      <MobileBottomNav active="stories" />
    </div>
  );
}
