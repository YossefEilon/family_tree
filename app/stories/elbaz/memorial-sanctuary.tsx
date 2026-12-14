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
      <div className={styles.memorialCompactHead}>
        <div>
          <span className={styles.memorialTag}>
            {isEn ? "Living Memory · Yahrzeits & Tombstones" : "זיכרון חי · מצבות אבות ויארצייט"}
          </span>
          <h2>
            {isEn
              ? "Memorials, Yahrzeits & Sacred Burial Grounds"
              : "הנצחה, ימי זיכרון ובתי העלמין של השושלת"}
          </h2>
        </div>

        <div className={styles.actionRow}>
          <Link href={bioHref("eliyahu-elbaz")} prefetch className={styles.btnPrimary}>
            {isEn ? '🕯️ Eliyahu Elbaz hy"d Biography →' : "🕯️ ביוגרפיית אליהו אלבז הי״ד ←"}
          </Link>
          <a
            href="https://www.btl.gov.il/SystemFiles/HarugueiMalchut/details.aspx?key=90"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.btnSecondary}
          >
            {isEn ? "Harugei Malchut Dossier ↗" : "דף הרוגי מלכות ↗"}
          </a>
        </div>
      </div>

      {/* Archival Tombstones Gallery */}
      {tombstones.length > 0 && (
        <div>
          <h3 className={styles.memorialSubHeading}>
            {isEn ? "Documented Ancestral Tombstones" : "מצבות אבות ואמהות השושלת (תיעוד מצולם)"}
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
          {isEn ? `Yahrzeit Calendar (${yahrzeits.length})` : `לוח ימי הזיכרון — יארצייט (${yahrzeits.length})`}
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

      {/* Compact Cemeteries Summary Strip */}
      <div className={styles.cemeteryStrip}>
        {cemeteries.map((cem) => (
          <div key={cem.id} className={styles.cemeteryPillCard}>
            <span className={styles.cemeteryLoc}>{renderBidiText(cem.location)}</span>
            <strong>{renderBidiText(cem.name)}</strong>
            <small>{renderBidiText(cem.buriedNames.join(" · "))}</small>
          </div>
        ))}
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
