"use client";

import React from "react";
import Link from "next/link";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import type { PersonStoryData } from "@/lib/person-stories";
import { renderRichText } from "../../components/render-links";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import type { PersonLightboxDoc } from "./person-narrative-band";
import styles from "./person-monograph.module.css";

interface PersonTimelineFamilyBandProps {
  locale: Locale;
  isContentRtl: boolean;
  timeline: PersonStoryData["timeline"];
  family: PersonStoryData["family"];
  onOpenLightbox: (doc: PersonLightboxDoc) => void;
}

export function PersonTimelineFamilyBand({
  locale,
  isContentRtl,
  timeline,
  family,
  onOpenLightbox,
}: PersonTimelineFamilyBandProps) {
  const isEn = locale === "en";
  const rt = (text: string) => renderRichText(text, isContentRtl);

  const treeHref = (personId: string) => {
    const params = new URLSearchParams({ person: personId });
    withLocaleParam(params, locale);
    return { pathname: "/", search: `?${params.toString()}` };
  };

  return (
    <section id={PERSON_MONOGRAPH_SECTION_IDS.timeline} className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act II · Chronology & Family Circle" : "מערכה ב׳ · ציר זמן ומשפחה"}
          </span>
          <h2 className={styles.sectionTitle}>{rt(timeline.heading)}</h2>
        </div>
      </div>

      <article className={styles.folioCard}>
        <ol className={styles.timelineList}>
          {timeline.events.map((ev, idx) => (
            <li key={`${ev.year}-${idx}`} className={styles.timelineItem}>
              <span className={styles.timelineYear} dir="ltr">
                {rt(ev.year)}
              </span>
              <span className={styles.timelineDot} aria-hidden="true" />
              <div className={styles.timelineContent}>
                <strong>{rt(ev.title)}</strong>
                <span>{rt(ev.detail)}</span>
              </div>
            </li>
          ))}
        </ol>
      </article>

      <article id={PERSON_MONOGRAPH_SECTION_IDS.family} className={styles.folioCard}>
        <h3 className={styles.folioSubheading}>
          <span>{rt(family.heading)}</span>
          <span className={styles.folioRule} aria-hidden="true" />
        </h3>
        <p className={styles.sectionIntro} style={{ marginBottom: "1rem" }}>
          {rt(family.intro)}
        </p>

        <ul className={styles.familyGrid}>
          {family.members.map((member) => (
            <li key={member.name} className={styles.familyCard}>
              <div className={styles.familyHead}>
                {member.personId ? (
                  <Link href={treeHref(member.personId)} className={styles.familyLink}>
                    {rt(member.name)}
                  </Link>
                ) : (
                  <span className={styles.familyNamePlain}>{rt(member.name)}</span>
                )}
                {member.dates && (
                  <span className={styles.familyDates}>({rt(member.dates)})</span>
                )}
              </div>
              <p className={styles.familyNote}>{rt(member.note)}</p>
            </li>
          ))}
        </ul>

        {family.photo && (
          <figure className={styles.inlinePhoto} style={{ marginTop: "1.1rem" }}>
            <button
              type="button"
              className={styles.inlinePhotoBtn}
              onClick={() =>
                onOpenLightbox({
                  title: family.photo!.alt,
                  src: family.photo!.src,
                  alt: family.photo!.alt,
                  caption: family.photo!.caption,
                })
              }
              aria-label={isEn ? `Enlarge: ${family.photo.alt}` : `הגדלה: ${family.photo.alt}`}
            >
              <img src={family.photo.src} alt={family.photo.alt} loading="lazy" />
            </button>
            <figcaption>{rt(family.photo.caption)}</figcaption>
          </figure>
        )}
      </article>
    </section>
  );
}
