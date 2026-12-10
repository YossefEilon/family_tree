"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { withLocaleParam } from "@/lib/i18n";
import { getPersonStoryBySlug, hasPersonStoryTranslation } from "@/lib/person-stories";
import { getStoryCatalogEntry } from "@/lib/stories-catalog";
import { useLanguage } from "../../../language-provider";
import MobileBottomNav from "../../../mobile-nav";
import { StoriesHeader } from "../../components/stories-header";
import { StorySectionFooter, StoryTabBar, type StoryTabItem } from "../../components/story-tab-bar";
import type { ReadingScale } from "../../components/chapter-reader";
import { PersonStorySuggestModal } from "./person-story-suggest-modal";

const ARABIC_RUN_RE = /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+)*)/g;
const LATIN_RUN_RE =
  /([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9\-_]*(?:[./'’][A-Za-zÀ-ÖØ-öø-ÿ0-9\-_]+)*(?:[ \u00A0]+(?:\/[ \u00A0]+)?[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9\-_]*(?:[./'’][A-Za-zÀ-ÖØ-öø-ÿ0-9\-_]+)*)*)/g;

function renderLatinIsolated(text: string, keyPrefix: string): React.ReactNode {
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(text)) {
    return text;
  }
  const parts = text.split(LATIN_RUN_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <bdi key={`${keyPrefix}-bdi-${idx}`} dir="ltr">
        {part}
      </bdi>
    ) : (
      <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>
    )
  );
}

function renderRichText(text: string, isRtl = true): React.ReactNode {
  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
  const hasLatin = isRtl && /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(text);

  if (!hasArabic && !hasLatin) {
    return text;
  }

  if (!hasArabic) {
    return renderLatinIsolated(text, "rt");
  }

  const parts = text.split(ARABIC_RUN_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={`ar-${idx}`} lang="ar" dir="rtl" className="font-arabic">
        {part}
      </span>
    ) : (
      <React.Fragment key={`seg-${idx}`}>
        {isRtl ? renderLatinIsolated(part, `seg-${idx}`) : part}
      </React.Fragment>
    )
  );
}

const READING_SCALE_KEY = "family_stories_reading_scale";

export type PersonStoryTab = "story" | "timeline" | "findings" | "open" | "sources";

const PERSON_STORY_TABS: readonly PersonStoryTab[] = [
  "story",
  "timeline",
  "findings",
  "open",
  "sources",
];

function parsePersonStoryTab(value: string | null): PersonStoryTab {
  return value && (PERSON_STORY_TABS as readonly string[]).includes(value)
    ? (value as PersonStoryTab)
    : "story";
}

interface PersonStoryClientProps {
  slug: string;
}

export default function PersonStoryClient({ slug }: PersonStoryClientProps) {
  const { locale, dir, t } = useLanguage();
  const isEn = locale === "en";
  const story = getPersonStoryBySlug(slug, locale);
  const isFallbackHebrew = isEn && !hasPersonStoryTranslation(slug, "en");
  const contentDir = isFallbackHebrew ? "rtl" : dir;
  const contentLocale = isFallbackHebrew ? "he" : locale;
  const isContentRtl = contentDir === "rtl";
  const rt = (text: string) => renderRichText(text, isContentRtl);

  const [activeTab, setActiveTab] = useState<PersonStoryTab>("story");
  const [readingScale, setReadingScale] = useState<ReadingScale>("md");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setActiveTab(parsePersonStoryTab(params.get("tab")));

    const savedScale = localStorage.getItem(READING_SCALE_KEY);
    if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
      setReadingScale(savedScale);
    }
  }, []);

  const handleSelectTab = (tab: PersonStoryTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tab !== "story") {
        url.searchParams.set("tab", tab);
      } else {
        url.searchParams.delete("tab");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleChangeReadingScale = (scale: ReadingScale) => {
    setReadingScale(scale);
    if (typeof window !== "undefined") {
      localStorage.setItem(READING_SCALE_KEY, scale);
    }
  };

  const buildHref = (pathname: string, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  const tabs: StoryTabItem<PersonStoryTab>[] = useMemo(() => {
    if (!story) return [];
    return [
      {
        id: "story",
        icon: "📖",
        full: isEn ? "Life Story" : "סיפור החיים",
        short: isEn ? "Story" : "סיפור",
      },
      {
        id: "timeline",
        icon: "⏳",
        full: isEn ? "Timeline & Family" : "ציר זמן ומשפחה",
        short: isEn ? "Timeline" : "ציר זמן",
        badge: story.timeline.events.length,
      },
      {
        id: "findings",
        icon: "🔍",
        full: isEn ? "Research & Evidence" : "ממצאי מחקר",
        short: isEn ? "Evidence" : "ממצאים",
        badge: story.findings.rows.length,
      },
      {
        id: "open",
        icon: "❓",
        full: isEn ? "Open Questions" : "שאלות פתוחות",
        short: isEn ? "Questions" : "שאלות",
        badge: story.openQuestions.items.length,
      },
      {
        id: "sources",
        icon: "📚",
        full: isEn ? "Sources" : "מקורות",
        short: isEn ? "Sources" : "מקורות",
        badge: story.sources.items.length,
      },
    ];
  }, [isEn, story]);

  if (!story) {
    return null;
  }

  const relatedDynasty = story.relatedFamilyStoryId
    ? getStoryCatalogEntry(story.relatedFamilyStoryId)
    : null;
  const relatedDynastyQuery: Record<string, string> =
    story.relatedFamilyStoryId && story.relatedFamilyStoryId !== "elbaz_amzalag"
      ? { story: story.relatedFamilyStoryId }
      : {};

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

      <main
        className={`stories-content-wrap person-story-page person-story-scale-${readingScale}`}
        dir={contentDir}
        lang={contentLocale}
      >
        {isFallbackHebrew && t.profile.lifeStoryFallbackNote && (
          <div className="story-fallback-note" style={{ marginBottom: 12 }}>
            {t.profile.lifeStoryFallbackNote}
          </div>
        )}
        {/* Top Action & Breadcrumb Bar */}
        <div className="person-story-action-bar">
          <div className="person-story-breadcrumbs">
            <Link href={buildHref("/stories/people")} className="person-story-pill-link">
              <span aria-hidden="true">{isEn ? "←" : "→"}</span>
              <span>{isEn ? "Personal Biographies" : "סיפורי חיים אישיים"}</span>
            </Link>

            {relatedDynasty && (
              <Link
                href={buildHref("/stories", relatedDynastyQuery)}
                className="person-story-pill-link person-story-pill-dynasty"
              >
                <span aria-hidden="true">📜</span>
                <span>{relatedDynasty.title[locale]}</span>
              </Link>
            )}

            <Link
              href={buildHref("/", { person: story.personId })}
              className="person-story-pill-link person-story-pill-tree"
            >
              <span aria-hidden="true">🌳</span>
              <span>{isEn ? "View in Family Tree" : "צפייה בעץ המשפחה"}</span>
            </Link>

            <button
              type="button"
              className="person-story-pill-link person-story-pill-suggest"
              onClick={() => setSuggestOpen(true)}
            >
              <span aria-hidden="true">+</span>
              <span>{isEn ? "Suggest Correction / Info" : "הצע תיקון / מידע"}</span>
            </button>
          </div>

          <div
            className="reading-scale-group"
            role="group"
            aria-label={isEn ? "Text size" : "גודל טקסט"}
          >
            <button
              type="button"
              className={`reading-scale-btn ${readingScale === "sm" ? "active" : ""}`}
              onClick={() => handleChangeReadingScale("sm")}
              aria-pressed={readingScale === "sm"}
              title={isEn ? "Compact text" : "טקסט קטן"}
            >
              {isEn ? "A-" : "א-"}
            </button>
            <button
              type="button"
              className={`reading-scale-btn ${readingScale === "md" ? "active" : ""}`}
              onClick={() => handleChangeReadingScale("md")}
              aria-pressed={readingScale === "md"}
              title={isEn ? "Standard text" : "טקסט רגיל"}
            >
              {isEn ? "A" : "א"}
            </button>
            <button
              type="button"
              className={`reading-scale-btn ${readingScale === "lg" ? "active" : ""}`}
              onClick={() => handleChangeReadingScale("lg")}
              aria-pressed={readingScale === "lg"}
              title={isEn ? "Large text" : "טקסט גדול"}
            >
              {isEn ? "A+" : "א+"}
            </button>
          </div>
        </div>

        {/* Heritage Hero Banner */}
        <section className={`person-story-hero-wrap person-story-theme-${story.theme}`}>
          <div className="person-story-hero">
            <img
              src={story.hero.imageSrc}
              alt={story.hero.imageAlt}
              className="person-story-hero-img"
              loading="eager"
            />
            <div className="person-story-hero-scrim" aria-hidden="true" />
            <div className="person-story-hero-content">
              <div className="person-story-hero-top-row">
                {story.hero.portraitSrc && (
                  <div className="person-story-hero-portrait">
                    <img
                      src={story.hero.portraitSrc}
                      alt={story.hero.portraitAlt ?? story.hero.name}
                      loading="eager"
                    />
                  </div>
                )}
                <div className="person-story-hero-title-col">
                  <span className="person-story-hero-badge">{story.hero.badge}</span>
                  <h1>{story.hero.name}</h1>
                  <p className="person-story-hero-dates">{rt(story.hero.dates)}</p>
                </div>
              </div>
              <p className="person-story-hero-role">{rt(story.hero.role)}</p>

              {story.hero.stats.length > 0 && (
                <div className="person-story-hero-stats">
                  {story.hero.stats.map((stat) => (
                    <div key={stat.label} className="person-story-stat">
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <p className="person-story-hero-caption">{rt(story.hero.imageCaption)}</p>
        </section>

        {/* Sticky Section Tabs */}
        <StoryTabBar
          ariaLabel={isEn ? "Biography sections" : "מדורי סיפור החיים"}
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          theme={story.theme}
        />

        {/* Tab 1: Life Story */}
        {activeTab === "story" && (
          <div className="person-story-tab-panel">
            <dl className="person-story-facts">
              {story.facts.map((fact) => (
                <div key={fact.label} className="person-story-fact">
                  <dt>{fact.label}</dt>
                  <dd>
                    {rt(fact.value)}
                    {fact.note && <small>{rt(fact.note)}</small>}
                  </dd>
                </div>
              ))}
            </dl>

            <article className="person-story-card person-story-narrative">
              <h2 className="person-story-heading">
                {story.narrative.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>

              <div className="person-story-prose">
                {story.narrative.blocks.map((block, idx) => {
                  if (block.type === "paragraph") {
                    return (
                      <p key={idx}>
                        {rt(block.text)}
                        {block.unverifiedPrefix && (
                          <>
                            {" "}
                            <span
                              className="person-story-unv"
                              title={block.unverifiedTooltip}
                              aria-label={
                                block.unverifiedTooltip
                                  ? `${block.unverifiedPrefix}: ${block.unverifiedTooltip}`
                                  : undefined
                              }
                            >
                              {block.unverifiedPrefix}
                            </span>
                            {block.unverifiedSegment
                              ? <> {rt(block.unverifiedSegment)}</>
                              : ""}
                          </>
                        )}
                        {block.afterUnverified ? <> {rt(block.afterUnverified)}</> : ""}
                      </p>
                    );
                  }
                  if (block.type === "quote") {
                    return (
                      <blockquote key={idx} className="person-story-quote">
                        <p>{rt(block.text)}</p>
                        <footer className="person-story-quote-who">
                          {rt(block.attribution)}
                          {block.unverifiedNote && (
                            <span className="person-story-unv">{block.unverifiedNote}</span>
                          )}
                        </footer>
                      </blockquote>
                    );
                  }
                  return (
                    <figure key={idx} className="person-story-photo">
                      <img src={block.src} alt={block.alt} loading="lazy" />
                      <figcaption>{rt(block.caption)}</figcaption>
                    </figure>
                  );
                })}
              </div>

              {story.narrative.footnote && (
                <p className="person-story-footnote">{rt(story.narrative.footnote)}</p>
              )}
            </article>
          </div>
        )}

        {/* Tab 2: Timeline & Family */}
        {activeTab === "timeline" && (
          <div className="person-story-tab-panel">
            <section className="person-story-card">
              <h2 className="person-story-heading">
                {story.timeline.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>
              <ol className="person-story-timeline">
                {story.timeline.events.map((ev, idx) => (
                  <li key={`${ev.year}-${idx}`}>
                    <span className="person-story-yr">{rt(ev.year)}</span>
                    <span className="person-story-dot" aria-hidden="true" />
                    <div className="person-story-ev">
                      <strong>{rt(ev.title)}</strong>
                      <span>{rt(ev.detail)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="person-story-card">
              <h2 className="person-story-heading">
                {story.family.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>
              <p className="person-story-intro">{rt(story.family.intro)}</p>
              <ul className="person-story-family-list">
                {story.family.members.map((member) => (
                  <li key={member.name}>
                    <div className="person-story-member-head">
                      {member.personId ? (
                        <Link
                          href={buildHref("/", { person: member.personId })}
                          className="person-story-member-link"
                        >
                          {rt(member.name)}
                        </Link>
                      ) : (
                        <strong>{rt(member.name)}</strong>
                      )}
                      {member.dates && (
                        <span className="person-story-member-dates">({rt(member.dates)})</span>
                      )}
                    </div>
                    <p>{rt(member.note)}</p>
                  </li>
                ))}
              </ul>

              {story.family.photo && (
                <figure className="person-story-photo">
                  <img
                    src={story.family.photo.src}
                    alt={story.family.photo.alt}
                    loading="lazy"
                  />
                  <figcaption>{rt(story.family.photo.caption)}</figcaption>
                </figure>
              )}
            </section>
          </div>
        )}

        {/* Tab 3: Research & Evidence */}
        {activeTab === "findings" && (
          <div className="person-story-tab-panel">
            <section className="person-story-card">
              <h2 className="person-story-heading">
                {story.findings.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>
              <p className="person-story-intro">{story.findings.intro}</p>

              <div className="person-story-legend">
                {story.findings.legend.map((item) => (
                  <span key={item.grade} className="person-story-legend-item">
                    <span className={`person-story-chip chip-${item.grade}`}>{item.label}</span>
                    <span>{item.description}</span>
                  </span>
                ))}
              </div>

              <div className="person-story-table-wrap">
                <table className="person-story-findings-table">
                  <thead>
                    <tr>
                      <th>{isEn ? "Topic" : "נושא"}</th>
                      <th>{isEn ? "Detail" : "פרט"}</th>
                      <th>{isEn ? "Certainty" : "ודאות"}</th>
                      <th>{isEn ? "Source" : "מקור"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {story.findings.rows.map((row, idx) => (
                      <tr key={`${row.topic}-${idx}`}>
                        <td className="f-topic">
                          <strong>{rt(row.topic)}</strong>
                        </td>
                        <td className="f-detail">{rt(row.detail)}</td>
                        <td className="f-grade">
                          <span className={`person-story-chip chip-${row.grade}`}>
                            {row.gradeLabel}
                          </span>
                        </td>
                        <td className="f-src">{rt(row.source)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {story.deepDives.map((dive) => (
              <section key={dive.id} id={dive.id} className="person-story-card">
                <h2 className="person-story-heading">
                  {rt(dive.heading)}
                  <span className="person-story-rule" aria-hidden="true" />
                </h2>
                {dive.intro && <p className="person-story-intro">{rt(dive.intro)}</p>}

                {dive.bullets && dive.bullets.length > 0 && (
                  <ul className="person-story-clean-list">
                    {dive.bullets.map((b, idx) => (
                      <li key={idx}>
                        <strong>{rt(b.bold)}</strong> {rt(b.text)}
                      </li>
                    ))}
                  </ul>
                )}

                {dive.quotes &&
                  dive.quotes.map((q, idx) => (
                    <blockquote key={idx} className="person-story-quote">
                      <p>{rt(q.text)}</p>
                      <footer className="person-story-quote-who">
                        {rt(q.attribution)}
                        {q.unverifiedBadge && (
                          <>
                            {" "}
                            <span className="person-story-unv">{q.unverifiedBadge}</span>
                          </>
                        )}
                        {q.afterBadgeNote ? <> {rt(q.afterBadgeNote)}</> : ""}
                      </footer>
                    </blockquote>
                  ))}

                {dive.closingParagraphs &&
                  dive.closingParagraphs.map((para, idx) => (
                    <p key={idx} className="person-story-closing-p">
                      {rt(para)}
                    </p>
                  ))}
              </section>
            ))}
          </div>
        )}

        {/* Tab 4: Open Questions */}
        {activeTab === "open" && (
          <div className="person-story-tab-panel">
            <section className="person-story-card">
              <h2 className="person-story-heading">
                {story.openQuestions.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>
              <ul className="person-story-open-list">
                {story.openQuestions.items.map((item, idx) => (
                  <li key={idx}>
                    <strong>{rt(item.title)}</strong> — {rt(item.detail)}
                  </li>
                ))}
              </ul>

              <h3 className="person-story-subheading">{story.openQuestions.nextStepsHeading}</h3>
              <ul className="person-story-clean-list">
                {story.openQuestions.nextSteps.map((step, idx) => (
                  <li key={idx}>{rt(step)}</li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* Tab 5: Sources */}
        {activeTab === "sources" && (
          <div className="person-story-tab-panel">
            <section className="person-story-card">
              <h2 className="person-story-heading">
                {story.sources.heading}
                <span className="person-story-rule" aria-hidden="true" />
              </h2>
              <ol className="person-story-sources-list">
                {story.sources.items.map((item, idx) => (
                  <li key={idx}>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {rt(item.title)}
                      </a>
                    ) : (
                      <strong>{rt(item.title)}</strong>
                    )}{" "}
                    <span className="person-story-source-note">— {rt(item.note)}</span>
                    {item.extraLinks && item.extraLinks.length > 0 && (
                      <span className="person-story-source-extra">
                        {item.extraLinks.map((extra) => (
                          <span key={extra.url}>
                            {" "}
                            ·{" "}
                            <a href={extra.url} target="_blank" rel="noopener noreferrer">
                              {rt(extra.label)}
                            </a>
                            {extra.note ? (
                              <span className="person-story-source-note"> — {rt(extra.note)}</span>
                            ) : null}
                          </span>
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <footer className="person-story-footer-note">{rt(story.footerNote)}</footer>
          </div>
        )}

        <StorySectionFooter
          locale={locale}
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          theme={story.theme}
        />
      </main>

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
              : "תודה! ההצעה נשלחה לבדיקת מנהלי העץ."
          );
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />

      {toastMsg && <div className="stories-toast">{toastMsg}</div>}

      <MobileBottomNav active="stories" />
    </div>
  );
}
