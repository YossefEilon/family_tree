"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ElbazCemetery, ElbazYahrzeit } from "@/lib/elbaz-story-data";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { renderBidiText } from "../components/render-links";
import { StoryModal } from "../components/story-modal";
import { getElbazTombstones, type ArchivalTombstone } from "./elbaz-media-map";
import styles from "./elbaz-monograph.module.css";

interface MemorialSanctuaryProps {
  locale: Locale;
  yahrzeits: ElbazYahrzeit[];
  cemeteries: ElbazCemetery[];
}

export function MemorialSanctuary({
  locale,
  yahrzeits,
  cemeteries,
}: MemorialSanctuaryProps) {
  const isEn = locale === "en";
  const tombstones = getElbazTombstones();
  const [lightboxItem, setLightboxItem] = useState<ArchivalTombstone | null>(null);

  const bioHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
  };

  return (
    <section id="elbaz-memorial" className={styles.memorialSanctuary}>
      <div className={styles.memorialHeroBanner}>
        <span className={styles.memorialTag}>
          {isEn ? "Martyr (Harug Malchut) · 22 Kislev 5717" : "הרוג מלכות · אור לכ״ב בכסלו תשי״ז"}
        </span>
        <h2>
          {isEn
            ? 'Eliyahu Elbaz hy"d & the Underground of Aflou (Nov 25, 1956)'
            : "אליהו אלבז הי״ד והמחתרת הציונית באפלו (25.11.1956)"}
        </h2>
        <p>
          {isEn
            ? "Eliyahu Elbaz (1923–1956), eldest son of Rabbi Ben-Zion and Nedjma Elbaz, fought in the French Army in WWII and worked clandestinely in Aflou to fund arms for Israel's defense. Assassinated in the family shop on November 25, 1956 — and officially recognized as a Martyr (Harug Malchut) by the State of Israel in 2020 — he rests in Aflou beside his sister Louise (Saada) Elbaz z\"l."
            : renderBidiText(
                "אליהו אלבז (1923–1956), בנם הבכור של הרב בן ציון ונג׳מה אלבז, נלחם בצבא הצרפתי במלחמת העולם השנייה ופעל במחתרת באפלו לגיוס כספים לרכישת נשק לצה״ל. הוא נרצח בחנות המשפחה במוצאי שבת, אור לכ״ב בכסלו תשי״ז, הוכר רשמית כהרוג מלכות בשנת 2020, ונטמן באפלו לצד אחותו לואיז (סעדה) אלבז ז״ל.",
              )}
        </p>

        <div className={styles.actionRow}>
          <Link href={bioHref("eliyahu-elbaz")} prefetch className={styles.btnPrimary}>
            {isEn ? "Read Eliyahu Elbaz's Full Biography →" : "לסיפור החיים המלא של אליהו אלבז הי״ד ←"}
          </Link>
          <a
            href="https://www.btl.gov.il/SystemFiles/HarugueiMalchut/details.aspx?key=90"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.btnSecondary}
          >
            {isEn ? "Official Harugei Malchut Page ↗" : "דף ההנצחה הרשמי בביטוח לאומי ↗"}
          </a>
        </div>
      </div>

      {/* Archival Tombstones Gallery */}
      {tombstones.length > 0 && (
        <div>
          <h3 className={styles.memorialSubHeading}>
            {isEn ? "Documented Ancestral Tombstones" : "מצבות אבות ואמהות השושלת (תיעוד ארכיוני מצולם)"}
          </h3>
          <div className={styles.tombstoneGrid}>
            {tombstones.map((item) => (
              <article key={item.id} className={styles.tombstoneCard}>
                <button
                  type="button"
                  className={styles.tombstoneImgBtn}
                  onClick={() => setLightboxItem(item)}
                  aria-label={isEn ? `Zoom ${item.title.en}` : `הגדל ${item.title.he}`}
                >
                  <img
                    src={item.src}
                    alt={item.alt[locale]}
                    className={styles.tombstoneImg}
                    loading="lazy"
                  />
                  <span className={styles.tombstoneZoomHint}>
                    {isEn ? "🔍 Enlarge" : "🔍 הגדלה"}
                  </span>
                </button>
                <div className={styles.tombstoneBody}>
                  <span className={styles.tombstoneMeta}>
                    {renderBidiText(`${item.location[locale]} · ${item.year}`)}
                  </span>
                  <h4>{renderBidiText(item.title[locale])}</h4>
                  <p>{renderBidiText(item.caption[locale])}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Yahrzeit Calendar */}
      <div>
        <h3 className={styles.memorialSubHeading}>
          {isEn ? "Yahrzeit & Memorial Calendar" : "לוח ימי הזיכרון (יארצייט) של שושלת אלבז וזנו"}
        </h3>
        <div className={styles.yahrzeitGrid}>
          {yahrzeits.map((yz) => (
            <article key={yz.id} className={styles.yahrzeitCard}>
              <div className={styles.yahrzeitHeb}>{renderBidiText(yz.hebrewDate)}</div>
              <h4>{renderBidiText(yz.name)}</h4>
              <small>{renderBidiText(yz.gregorianDate)}</small>
              <p>{renderBidiText(yz.plot)}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Cemeteries */}
      <div>
        <h3 className={styles.memorialSubHeading}>
          {isEn ? "Four Sacred Burial Grounds Across Three Lands" : "ארבעת בתי העלמין של השושלת"}
        </h3>
        <div className={styles.cemeteriesGrid}>
          {cemeteries.map((cem) => (
            <article key={cem.id} className={styles.cemeteryCard}>
              <span className={styles.cemeteryLoc}>{renderBidiText(cem.location)}</span>
              <strong>{renderBidiText(cem.name)}</strong>
              <p>{renderBidiText(cem.summary)}</p>
              <ul className={styles.cemeteryPills}>
                {cem.buriedNames.map((n, i) => (
                  <li key={i}>{renderBidiText(n)}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      {/* Tombstone Lightbox */}
      <StoryModal
        open={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title[locale]}
        badge={lightboxItem ? `${lightboxItem.location[locale]} · ${lightboxItem.year}` : undefined}
        closeLabel={isEn ? "Close" : "סגירה"}
        maxWidth="760px"
      >
        {lightboxItem && (
          <div>
            <img
              src={lightboxItem.src}
              alt={lightboxItem.alt[locale]}
              className={styles.lightboxImg}
            />
            <p className={styles.lightboxCaption}>
              {renderBidiText(lightboxItem.caption[locale])}
            </p>
            <div className="story-modal-footer-actions">
              <Link href={bioHref(lightboxItem.bioSlug)} prefetch className={styles.btnPrimary}>
                {isEn ? "Open Full Biography →" : "לסיפור החיים המלא ←"}
              </Link>
            </div>
          </div>
        )}
      </StoryModal>
    </section>
  );
}
