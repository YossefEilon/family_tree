"use client";

import React from "react";
import Link from "next/link";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import type { PersonStoryData } from "@/lib/person-stories";
import { getStoryCatalogEntry } from "@/lib/stories-catalog";
import { renderRichText } from "../../components/render-links";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import styles from "./person-monograph.module.css";

interface PersonClosingBandProps {
  locale: Locale;
  isContentRtl: boolean;
  personId: string;
  relatedFamilyStoryId?: PersonStoryData["relatedFamilyStoryId"];
  openQuestions: PersonStoryData["openQuestions"];
  sources: PersonStoryData["sources"];
  footerNote: string;
  sourcesOpen: boolean;
  onToggleSourcesOpen: (open: boolean) => void;
  onOpenSuggest: () => void;
}

export function PersonClosingBand({
  locale,
  isContentRtl,
  personId,
  relatedFamilyStoryId,
  openQuestions,
  sources,
  footerNote,
  sourcesOpen,
  onToggleSourcesOpen,
  onOpenSuggest,
}: PersonClosingBandProps) {
  const isEn = locale === "en";
  const rt = (text: string) => renderRichText(text, isContentRtl);
  const relatedDynasty = relatedFamilyStoryId ? getStoryCatalogEntry(relatedFamilyStoryId) : null;

  const buildHref = (pathname: string, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  return (
    <>
      <section id={PERSON_MONOGRAPH_SECTION_IDS.open} className={styles.sectionBand}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {isEn ? "Act V · Open Research & Sources" : "מערכה ה׳ · שאלות פתוחות ומקורות"}
            </span>
            <h2 className={styles.sectionTitle}>{rt(openQuestions.heading)}</h2>
          </div>
        </div>

        <div className={styles.openGrid}>
          <div className={styles.openCard}>
            <h3>{isEn ? "Open Questions" : "שאלות פתוחות"}</h3>
            <ul className={styles.cleanList}>
              {openQuestions.items.map((item, idx) => (
                <li key={idx}>
                  <strong>{rt(item.title)}</strong> — {rt(item.detail)}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.openCard}>
            <h3>{rt(openQuestions.nextStepsHeading)}</h3>
            <ul className={styles.cleanList}>
              {openQuestions.nextSteps.map((step, idx) => (
                <li key={idx}>{rt(step)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <details
        id={PERSON_MONOGRAPH_SECTION_IDS.sources}
        className={styles.sourcesDrawer}
        open={sourcesOpen}
        onToggle={(e) => onToggleSourcesOpen((e.currentTarget as HTMLDetailsElement).open)}
      >
        <summary className={styles.sourcesSummary}>
          <span className={styles.sourcesSummaryTitle}>{rt(sources.heading)}</span>
          <span className={styles.sourcesCountBadge}>
            <span>{sources.items.length}</span>
            <span>{isEn ? (sourcesOpen ? "Hide" : "Show") : sourcesOpen ? "הסתר" : "הצג"}</span>
          </span>
        </summary>

        <ol className={styles.sourcesCardList}>
          {sources.items.map((item, idx) => (
            <li key={idx} className={styles.sourcesCardItem}>
              <div>
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {rt(item.title)}
                  </a>
                ) : (
                  <strong>{rt(item.title)}</strong>
                )}{" "}
                <span>— {rt(item.note)}</span>
                {item.extraLinks && item.extraLinks.length > 0 && (
                  <span>
                    {item.extraLinks.map((extra) => (
                      <span key={extra.url}>
                        {" · "}
                        <a href={extra.url} target="_blank" rel="noopener noreferrer">
                          {rt(extra.label)}
                        </a>
                        {extra.note ? <span> — {rt(extra.note)}</span> : null}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </details>

      {relatedDynasty && (
        <section className={styles.unionEpilogue}>
          <div>
            <span className={styles.verdictKicker}>
              {isEn ? "Dynasty Connection · Family Chronicle" : "חיבור לשושלת · כרוניקת המשפחה"}
            </span>
            <h2>{relatedDynasty.title[locale]}</h2>
            <p>{relatedDynasty.subtitle[locale]}</p>
          </div>
          <div className={styles.actionRow}>
            <Link
              href={buildHref("/stories", { story: relatedDynasty.id })}
              className={styles.btnPrimary}
            >
              {isEn
                ? `Read ${relatedDynasty.title.en} →`
                : `לסיפור ${relatedDynasty.title.he} ←`}
            </Link>
            <Link href={buildHref("/", { person: personId })} className={styles.btnSecondary}>
              {isEn ? "Open in Family Tree" : "פתיחה בעץ המשפחה"}
            </Link>
          </div>
        </section>
      )}

      <p className={styles.footerNote}>{rt(footerNote)}</p>

      <footer className={styles.storyFooter}>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          {isEn ? "↑ Back to top" : "↑ חזרה לראש הסיפור"}
        </button>
        <button type="button" className={styles.btnSecondary} onClick={onOpenSuggest}>
          {isEn ? "Suggest Correction / Info" : "הצע תיקון / מידע"}
        </button>
      </footer>
    </>
  );
}
