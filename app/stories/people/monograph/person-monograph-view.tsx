"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { withLocaleParam } from "@/lib/i18n";
import { getPersonStoryBySlug, hasPersonStoryTranslation } from "@/lib/person-stories";
import { getStoryCatalogEntry } from "@/lib/stories-catalog";
import { useLanguage } from "../../../language-provider";
import MobileBottomNav from "../../../mobile-nav";
import { UiIcon } from "../../../ui-icon";
import type { ReadingScale } from "../../components/chapter-reader";
import { renderBidiText, renderRichText } from "../../components/render-links";
import { StoriesHeader } from "../../components/stories-header";
import { StoryModal } from "../../components/story-modal";
import { PersonStorySuggestModal } from "../[slug]/person-story-suggest-modal";
import {
  PERSON_MONOGRAPH_SECTION_IDS,
  getHeroStatTarget,
  parseLegacyTabTarget,
  resolveHashTarget,
} from "./helpers";
import { PersonArchiveBand } from "./person-archive-band";
import { PersonClosingBand } from "./person-closing-band";
import { PersonFindingsBand } from "./person-findings-band";
import { PersonMonographRail, type PersonMonographSectionItem } from "./person-monograph-rail";
import { PersonNarrativeBand, type PersonLightboxDoc } from "./person-narrative-band";
import { PersonTimelineFamilyBand } from "./person-timeline-family-band";
import styles from "./person-monograph.module.css";

const READING_SCALE_KEY = "family_stories_reading_scale";

interface PersonMonographViewProps {
  slug: string;
}

export default function PersonMonographView({ slug }: PersonMonographViewProps) {
  const { locale, dir, t } = useLanguage();
  const isEn = locale === "en";
  const story = getPersonStoryBySlug(slug, locale);
  const isFallbackHebrew = isEn && !hasPersonStoryTranslation(slug, "en");
  const contentDir = isFallbackHebrew ? "rtl" : dir;
  const contentLocale = isFallbackHebrew ? "he" : locale;
  const isContentRtl = contentDir === "rtl";
  const rt = (text: string) => renderRichText(text, isContentRtl);

  const [readingScale, setReadingScale] = useState<ReadingScale>("md");
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [openDeepDives, setOpenDeepDives] = useState<Record<string, boolean>>(() => {
    const firstId = story?.deepDives[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });
  const [lightboxDoc, setLightboxDoc] = useState<PersonLightboxDoc | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedScale = localStorage.getItem(READING_SCALE_KEY);
    if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
      setReadingScale(savedScale);
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || !story) return;
    document.title = isEn
      ? `${story.hero.name} — Biography · Roots`
      : `${story.hero.name} — סיפור חיים · שורשים`;
  }, [isEn, story]);

  // Support legacy ?tab= and #hash deep links cleanly after mount
  useEffect(() => {
    if (typeof window === "undefined" || !story) return;
    const deepDiveIds = story.deepDives.map((d) => d.id);

    const scrollToTarget = (
      target: { elementId: string; openSources: boolean; openDeepDiveId?: string | null },
      behavior: ScrollBehavior,
    ) => {
      if (target.openSources) setSourcesOpen(true);
      if (target.openDeepDiveId) {
        const diveId = target.openDeepDiveId;
        setOpenDeepDives((prev) => ({ ...prev, [diveId]: true }));
      }
      const delay = target.openSources || target.openDeepDiveId ? 60 : 20;
      window.setTimeout(() => {
        document.getElementById(target.elementId)?.scrollIntoView({ behavior, block: "start" });
      }, delay);
    };

    const hashTarget = resolveHashTarget(window.location.hash, deepDiveIds);
    if (hashTarget) {
      scrollToTarget(hashTarget, "auto");
    } else {
      const params = new URLSearchParams(window.location.search);
      const tabTarget = parseLegacyTabTarget(params.get("tab"));
      if (tabTarget) {
        scrollToTarget(tabTarget, "smooth");
      }
    }

    const onHashChange = () => {
      const next = resolveHashTarget(window.location.hash, deepDiveIds);
      if (next) scrollToTarget(next, "smooth");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [story]);

  const handleChangeReadingScale = (scale: ReadingScale) => {
    setReadingScale(scale);
    if (typeof window !== "undefined") {
      localStorage.setItem(READING_SCALE_KEY, scale);
    }
  };

  const hasArchive = Boolean(story?.archivalDocuments && story.archivalDocuments.items.length > 0);

  const sections: PersonMonographSectionItem[] = useMemo(() => {
    if (!story) return [];
    const items: PersonMonographSectionItem[] = [
      {
        id: PERSON_MONOGRAPH_SECTION_IDS.story,
        label: isEn ? "Story" : "הסיפור",
      },
      {
        id: PERSON_MONOGRAPH_SECTION_IDS.timeline,
        label: isEn ? "Timeline" : "ציר זמן",
        badge: story.timeline.events.length,
      },
    ];
    if (story.archivalDocuments && story.archivalDocuments.items.length > 0) {
      items.push({
        id: PERSON_MONOGRAPH_SECTION_IDS.archive,
        label: isEn ? "Archive" : "ארכיון",
        badge: story.archivalDocuments.items.length,
      });
    }
    items.push(
      {
        id: PERSON_MONOGRAPH_SECTION_IDS.findings,
        label: isEn ? "Evidence" : "ממצאים",
        badge: story.findings.rows.length,
      },
      {
        id: PERSON_MONOGRAPH_SECTION_IDS.sources,
        label: isEn ? "Sources" : "מקורות",
        badge: story.sources.items.length,
      },
    );
    return items;
  }, [isEn, story]);

  if (!story) {
    return null;
  }

  const themeClass =
    story.theme === "warm"
      ? styles.themeWarm
      : story.theme === "slate"
        ? styles.themeSlate
        : story.theme === "emerald"
          ? styles.themeEmerald
          : styles.themeCobalt;

  const scaleClass =
    readingScale === "sm"
      ? styles.scaleSm
      : readingScale === "lg"
        ? styles.scaleLg
        : styles.scaleMd;

  const buildHref = (pathname: string, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  const relatedDynasty = story.relatedFamilyStoryId
    ? getStoryCatalogEntry(story.relatedFamilyStoryId)
    : null;

  const jumpToSection = (elementId: string, openSources = false) => {
    if (openSources) setSourcesOpen(true);
    window.setTimeout(() => {
      document.getElementById(elementId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, openSources ? 50 : 0);
  };

  return (
    <div className="stories-shell" dir={dir} lang={locale}>
      <div className="stories-heritage-backdrop" aria-hidden="true" />
      <StoriesHeader
        canEdit={false}
        isCurrentStoryEditable={false}
        hasUnsavedChanges={false}
        isSaving={false}
        onSaveChanges={() => {}}
        onResetData={() => {}}
        onToggleEdit={() => {}}
      />

      <main className="stories-content-wrap">
        {isFallbackHebrew && t.profile.lifeStoryFallbackNote && (
          <div className="story-fallback-note" style={{ marginBottom: 12 }}>
            {t.profile.lifeStoryFallbackNote}
          </div>
        )}

        <div
          dir={contentDir}
          lang={contentLocale}
          className={`${styles.monograph} ${themeClass} ${scaleClass}`}
        >
          {/* Breadcrumb & Quick Actions */}
          <div className={styles.actionBar}>
            <div className={styles.breadcrumbs}>
              <Link href={buildHref("/stories/people")} className={styles.pillLink}>
                <span aria-hidden="true">{isEn ? "←" : "→"}</span>
                <span>{isEn ? "Personal Biographies" : "סיפורי חיים אישיים"}</span>
              </Link>

              {relatedDynasty && (
                <Link
                  href={buildHref("/stories", { story: relatedDynasty.id })}
                  className={`${styles.pillLink} ${styles.pillLinkAccent}`}
                >
                  <UiIcon name="stories" size="xs" />
                  <span>{relatedDynasty.title[locale]}</span>
                </Link>
              )}

              <Link href={buildHref("/", { person: story.personId })} className={styles.pillLink}>
                <UiIcon name="tree" size="xs" />
                <span>{isEn ? "View in Family Tree" : "צפייה בעץ המשפחה"}</span>
              </Link>

              <button
                type="button"
                className={`${styles.pillLink} ${styles.pillLinkSuggest}`}
                onClick={() => setSuggestOpen(true)}
              >
                <span aria-hidden="true">+</span>
                <span>{isEn ? "Suggest Correction / Info" : "הצע תיקון / מידע"}</span>
              </button>
            </div>
          </div>

          {/* ACT 1: UNIFIED PARCHMENT HERO CARD */}
          <section className={styles.heroSpread}>
            <div className={styles.heroMainGrid}>
              <div className={styles.heroHeaderRow}>
                {story.hero.portraitSrc && (
                  <div className={styles.heroPortrait}>
                    <img
                      src={story.hero.portraitSrc}
                      alt={story.hero.portraitAlt ?? story.hero.name}
                      loading="eager"
                    />
                  </div>
                )}

                <div className={styles.heroCopyCol}>
                  <span className={styles.heroEyebrow}>
                    <span className={styles.heroEyebrowDot} aria-hidden="true" />
                    {renderBidiText(story.hero.badge, isContentRtl)}
                  </span>
                  <h1 className={styles.heroTitle}>{rt(story.hero.name)}</h1>
                  <p className={styles.heroDates}>{rt(story.hero.dates)}</p>
                  <p className={styles.heroSubtitle}>{rt(story.hero.role)}</p>
                </div>
              </div>

              <figure className={styles.heroMediaCol} style={{ margin: "0 auto" }}>
                <button
                  type="button"
                  className={styles.heroMediaBtn}
                  onClick={() =>
                    setLightboxDoc({
                      title: story.hero.name,
                      subtitle: story.hero.badge,
                      src: story.hero.imageSrc,
                      alt: story.hero.imageAlt,
                      caption: story.hero.imageCaption,
                    })
                  }
                  aria-label={isEn ? `Enlarge: ${story.hero.imageAlt}` : `הגדלה: ${story.hero.imageAlt}`}
                >
                  <img src={story.hero.imageSrc} alt={story.hero.imageAlt} loading="eager" />
                </button>
                <figcaption className={styles.heroMediaCaption}>
                  {rt(story.hero.imageCaption)}
                </figcaption>
              </figure>
            </div>

            {story.hero.stats.length > 0 && (
              <div className={styles.heroStatsLedger} aria-label={story.hero.name}>
                {story.hero.stats.map((stat, idx) => {
                  const target = getHeroStatTarget(idx, hasArchive);
                  return (
                    <button
                      key={stat.label}
                      type="button"
                      className={styles.heroStatCell}
                      onClick={() => jumpToSection(target.elementId, target.openSources)}
                    >
                      <b>{rt(stat.value)}</b>
                      <span>{rt(stat.label)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* STICKY MONOGRAPH RAIL */}
          <PersonMonographRail
            locale={contentLocale}
            sections={sections}
            readingScale={readingScale}
            onChangeReadingScale={handleChangeReadingScale}
            onSelectSection={(id) => {
              if (id === PERSON_MONOGRAPH_SECTION_IDS.sources) {
                setSourcesOpen(true);
              }
            }}
          />

          {/* ACT I: FACTS & NARRATIVE */}
          <PersonNarrativeBand
            isEn={!isContentRtl}
            isContentRtl={isContentRtl}
            facts={story.facts}
            narrative={story.narrative}
            onOpenLightbox={setLightboxDoc}
          />

          {/* ACT II: TIMELINE & FAMILY CIRCLE */}
          <PersonTimelineFamilyBand
            locale={contentLocale}
            isContentRtl={isContentRtl}
            timeline={story.timeline}
            family={story.family}
            onOpenLightbox={setLightboxDoc}
          />

          {/* ACT III: ARCHIVAL DOCUMENTS */}
          {story.archivalDocuments && story.archivalDocuments.items.length > 0 && (
            <PersonArchiveBand
              isEn={!isContentRtl}
              isContentRtl={isContentRtl}
              archivalDocuments={story.archivalDocuments}
              onOpenLightbox={setLightboxDoc}
            />
          )}

          {/* ACT IV: RESEARCH FINDINGS & DEEP DIVES */}
          <PersonFindingsBand
            isEn={!isContentRtl}
            isContentRtl={isContentRtl}
            findings={story.findings}
            deepDives={story.deepDives}
            openDeepDives={openDeepDives}
            onToggleDeepDive={(id, isOpen) =>
              setOpenDeepDives((prev) => ({ ...prev, [id]: isOpen }))
            }
          />

          {/* ACT V: OPEN QUESTIONS, COLLAPSIBLE SOURCES, DYNASTY BRIDGE & FOOTER */}
          <PersonClosingBand
            locale={contentLocale}
            isContentRtl={isContentRtl}
            personId={story.personId}
            relatedFamilyStoryId={story.relatedFamilyStoryId}
            openQuestions={story.openQuestions}
            sources={story.sources}
            footerNote={story.footerNote}
            sourcesOpen={sourcesOpen}
            onToggleSourcesOpen={setSourcesOpen}
            onOpenSuggest={() => setSuggestOpen(true)}
          />
        </div>
      </main>

      <StoryModal
        open={Boolean(lightboxDoc)}
        onClose={() => setLightboxDoc(null)}
        title={lightboxDoc?.title}
        subtitle={lightboxDoc?.subtitle}
        badge={lightboxDoc?.badge}
        closeLabel={isEn ? "Close" : "סגירה"}
        maxWidth="880px"
      >
        {lightboxDoc && (
          <div className="person-story-lightbox-body" dir={contentDir} lang={contentLocale}>
            <div className="person-story-lightbox-img-wrap">
              <img src={lightboxDoc.src} alt={lightboxDoc.alt} className="person-story-lightbox-img" />
            </div>
            <p className="person-story-lightbox-caption">{rt(lightboxDoc.caption)}</p>
            {lightboxDoc.excerpt && (
              <div className="person-story-lightbox-block">
                <strong>{isEn ? "Original Transcript:" : "תעתיק מקורי:"}</strong>
                <p dir="ltr" lang="fr">
                  {lightboxDoc.excerpt}
                </p>
              </div>
            )}
            {lightboxDoc.translation && (
              <div className="person-story-lightbox-block">
                <strong>{isEn ? "Translation / Notes:" : "תרגום והסבר:"}</strong>
                <p>{rt(lightboxDoc.translation)}</p>
              </div>
            )}
            {lightboxDoc.sourceUrl && (
              <div className="person-story-lightbox-actions">
                <a
                  href={lightboxDoc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  {isEn ? "Open Original Archive ↗" : "פתיחת המקור בארכיון ↗"}
                </a>
              </div>
            )}
          </div>
        )}
      </StoryModal>

      <PersonStorySuggestModal
        open={suggestOpen}
        slug={story.slug}
        personId={story.personId}
        personName={story.hero.name}
        locale={locale}
        onClose={() => setSuggestOpen(false)}
        onSubmitted={() => {
          setSuggestOpen(false);
          setToastMsg(
            isEn
              ? "Thank you! Your suggestion was sent for review."
              : "תודה! ההצעה נשלחה לבדיקת מנהלי העץ.",
          );
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />

      {toastMsg && (
        <div className="stories-toast" role="status">
          {toastMsg}
        </div>
      )}

      <MobileBottomNav active="stories" />
    </div>
  );
}
