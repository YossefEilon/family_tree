"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import type { ElbazCemetery, ElbazYahrzeit } from "@/lib/elbaz-story-data";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { UiIcon } from "../../ui-icon";
import { renderBidiText } from "../components/render-links";
import { StoryModal } from "../components/story-modal";
import { getElbazTombstones, type ArchivalTombstone } from "./elbaz-media-map";
import styles from "./elbaz-monograph.module.css";

interface MemorialSanctuaryProps {
  locale: Locale;
  yahrzeits: ElbazYahrzeit[];
  cemeteries: ElbazCemetery[];
}

function useCarouselIndex(count: number) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const handleScroll = () => {
    const el = ref.current;
    if (!el || count <= 1) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = Math.min(1, Math.max(0, Math.abs(el.scrollLeft) / maxScroll));
    setActiveIdx(Math.min(count - 1, Math.round(ratio * (count - 1))));
  };

  const scrollToIdx = (idx: number) => {
    const el = ref.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    }
    setActiveIdx(idx);
  };

  return { ref, activeIdx, handleScroll, scrollToIdx };
}

function CarouselIndicator({
  count,
  activeIdx,
  onSelect,
  label,
}: {
  count: number;
  activeIdx: number;
  onSelect: (idx: number) => void;
  label: string;
}) {
  if (count <= 1) return null;
  return (
    <div className={styles.carouselIndicator} aria-label={label}>
      <span className={styles.carouselCounter} dir="ltr">
        {activeIdx + 1} / {count}
      </span>
      <div className={styles.carouselDots} role="tablist">
        {Array.from({ length: count }, (_, idx) => (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={activeIdx === idx}
            aria-label={`${idx + 1} / ${count}`}
            className={`${styles.carouselDot} ${activeIdx === idx ? styles.carouselDotActive : ""}`}
            onClick={() => onSelect(idx)}
          />
        ))}
      </div>
    </div>
  );
}

export function MemorialSanctuary({
  locale,
  yahrzeits,
  cemeteries,
}: MemorialSanctuaryProps) {
  const isEn = locale === "en";
  const isRtl = !isEn;
  const tombstones = getElbazTombstones();
  const [lightboxItem, setLightboxItem] = useState<ArchivalTombstone | null>(null);

  const tombstoneCarousel = useCarouselIndex(tombstones.length);
  const yahrzeitCarousel = useCarouselIndex(yahrzeits.length);
  const cemeteryCarousel = useCarouselIndex(cemeteries.length);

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
            <UiIcon name="memorial" size="xs" />
            <span>{isEn ? 'Eliyahu Elbaz hy"d Biography' : "ביוגרפיית אליהו אלבז הי״ד"}</span>
            <span aria-hidden="true">{isEn ? "→" : "←"}</span>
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
          <div
            ref={tombstoneCarousel.ref}
            onScroll={tombstoneCarousel.handleScroll}
            className={styles.tombstoneGrid}
          >
            {tombstones.map((item) => (
              <article key={item.id} className={styles.tombstoneCard}>
                <button
                  type="button"
                  className={styles.tombstoneImgBtn}
                  onClick={() => setLightboxItem(item)}
                  aria-label={isEn ? `Enlarge ${item.title.en}` : `הגדל ${item.title.he}`}
                >
                  <img
                    src={item.src}
                    alt={item.alt[locale]}
                    className={styles.tombstoneImg}
                    loading="lazy"
                  />
                  <span className={styles.tombstoneZoomHint}>
                    {isEn ? "Enlarge" : "הגדלה"}
                  </span>
                </button>
                <div className={styles.tombstoneBody}>
                  <span className={styles.tombstoneMeta}>
                    {renderBidiText(`${item.location[locale]} · ${item.year}`, isRtl)}
                  </span>
                  <h4>{renderBidiText(item.title[locale], isRtl)}</h4>
                  <p>{renderBidiText(item.caption[locale], isRtl)}</p>
                </div>
              </article>
            ))}
          </div>
          <CarouselIndicator
            count={tombstones.length}
            activeIdx={tombstoneCarousel.activeIdx}
            onSelect={tombstoneCarousel.scrollToIdx}
            label={isEn ? "Tombstones carousel" : "ניווט במצבות"}
          />
        </div>
      )}

      {/* Yahrzeit Calendar */}
      <div>
        <h3 className={styles.memorialSubHeading}>
          {isEn ? `Yahrzeit Calendar (${yahrzeits.length})` : `לוח ימי הזיכרון — יארצייט (${yahrzeits.length})`}
        </h3>
        <div
          ref={yahrzeitCarousel.ref}
          onScroll={yahrzeitCarousel.handleScroll}
          className={styles.yahrzeitGrid}
        >
          {yahrzeits.map((yz) => (
            <article key={yz.id} className={styles.yahrzeitCard}>
              <div className={styles.yahrzeitHeb}>{renderBidiText(yz.hebrewDate, isRtl)}</div>
              <h4>{renderBidiText(yz.name, isRtl)}</h4>
              <small>{renderBidiText(yz.gregorianDate, isRtl)}</small>
              <p>{renderBidiText(yz.plot, isRtl)}</p>
            </article>
          ))}
        </div>
        <CarouselIndicator
          count={yahrzeits.length}
          activeIdx={yahrzeitCarousel.activeIdx}
          onSelect={yahrzeitCarousel.scrollToIdx}
          label={isEn ? "Yahrzeits carousel" : "ניווט בימי זיכרון"}
        />
      </div>

      {/* Compact Cemeteries Summary Strip */}
      <div>
        <div
          ref={cemeteryCarousel.ref}
          onScroll={cemeteryCarousel.handleScroll}
          className={styles.cemeteryStrip}
        >
          {cemeteries.map((cem) => (
            <div key={cem.id} className={styles.cemeteryPillCard}>
              <span className={styles.cemeteryLoc}>{renderBidiText(cem.location, isRtl)}</span>
              <strong>{renderBidiText(cem.name, isRtl)}</strong>
              <small>{renderBidiText(cem.buriedNames.join(" · "), isRtl)}</small>
            </div>
          ))}
        </div>
        <CarouselIndicator
          count={cemeteries.length}
          activeIdx={cemeteryCarousel.activeIdx}
          onSelect={cemeteryCarousel.scrollToIdx}
          label={isEn ? "Cemeteries carousel" : "ניווט בבתי עלמין"}
        />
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
              {renderBidiText(lightboxItem.caption[locale], isRtl)}
            </p>
            <div className="story-modal-footer-actions">
              <Link href={bioHref(lightboxItem.bioSlug)} prefetch className={styles.btnPrimary}>
                <span>{isEn ? "Open Full Biography" : "לסיפור החיים המלא"}</span>
                <span aria-hidden="true">{isEn ? "→" : "←"}</span>
              </Link>
            </div>
          </div>
        )}
      </StoryModal>
    </section>
  );
}
