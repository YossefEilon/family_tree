"use client";

import React from "react";
import type { PersonStoryData } from "@/lib/person-stories";
import { renderRichText } from "../../components/render-links";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import styles from "./person-monograph.module.css";

export interface PersonLightboxDoc {
  title: string;
  subtitle?: string;
  badge?: string;
  src: string;
  alt: string;
  caption: string;
  excerpt?: string;
  translation?: string;
  sourceUrl?: string;
}

interface PersonNarrativeBandProps {
  isEn: boolean;
  isContentRtl: boolean;
  facts: PersonStoryData["facts"];
  narrative: PersonStoryData["narrative"];
  onOpenLightbox: (doc: PersonLightboxDoc) => void;
}

export function PersonNarrativeBand({
  isEn,
  isContentRtl,
  facts,
  narrative,
  onOpenLightbox,
}: PersonNarrativeBandProps) {
  const rt = (text: string) => renderRichText(text, isContentRtl);

  return (
    <section id={PERSON_MONOGRAPH_SECTION_IDS.story} className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act I · Biography & Context" : "מערכה א׳ · סיפור החיים"}
          </span>
          <h2 className={styles.sectionTitle}>{rt(narrative.heading)}</h2>
        </div>
      </div>

      <dl className={styles.factsGrid}>
        {facts.map((fact) => (
          <div key={fact.label} className={styles.factCard}>
            <dt>{rt(fact.label)}</dt>
            <dd>
              {rt(fact.value)}
              {fact.note && <small>{rt(fact.note)}</small>}
            </dd>
          </div>
        ))}
      </dl>

      <article className={styles.folioCard}>
        <div className={styles.proseFlow}>
          {narrative.blocks.map((block, idx) => {
            if (block.type === "paragraph") {
              return (
                <p key={idx}>
                  {rt(block.text)}
                  {block.unverifiedPrefix && (
                    <>
                      {" "}
                      <span
                        className={styles.unverifiedTag}
                        title={block.unverifiedTooltip}
                        aria-label={
                          block.unverifiedTooltip
                            ? `${block.unverifiedPrefix}: ${block.unverifiedTooltip}`
                            : undefined
                        }
                      >
                        {block.unverifiedPrefix}
                      </span>
                      {block.unverifiedSegment ? <> {rt(block.unverifiedSegment)}</> : ""}
                    </>
                  )}
                  {block.afterUnverified ? <> {rt(block.afterUnverified)}</> : ""}
                </p>
              );
            }

            if (block.type === "quote") {
              return (
                <blockquote key={idx} className={styles.pullQuote}>
                  <p>{rt(block.text)}</p>
                  <footer>
                    {rt(block.attribution)}
                    {block.unverifiedNote && (
                      <>
                        {" "}
                        <span className={styles.unverifiedTag}>{block.unverifiedNote}</span>
                      </>
                    )}
                  </footer>
                </blockquote>
              );
            }

            return (
              <figure key={idx} className={styles.inlinePhoto}>
                <button
                  type="button"
                  className={styles.inlinePhotoBtn}
                  onClick={() =>
                    onOpenLightbox({
                      title: block.alt,
                      src: block.src,
                      alt: block.alt,
                      caption: block.caption,
                    })
                  }
                  aria-label={isEn ? `Enlarge: ${block.alt}` : `הגדלה: ${block.alt}`}
                >
                  <img src={block.src} alt={block.alt} loading="lazy" />
                </button>
                <figcaption>{rt(block.caption)}</figcaption>
              </figure>
            );
          })}
        </div>

        {narrative.footnote && (
          <p className={styles.narrativeFootnote}>{rt(narrative.footnote)}</p>
        )}
      </article>
    </section>
  );
}
