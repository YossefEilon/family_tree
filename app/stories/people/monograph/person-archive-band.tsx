"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PersonStoryArchivalCategory, PersonStoryData } from "@/lib/person-stories";
import { renderBidiText, renderRichText } from "../../components/render-links";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import type { PersonLightboxDoc } from "./person-narrative-band";
import styles from "./person-monograph.module.css";

interface PersonArchiveBandProps {
  isEn: boolean;
  isContentRtl: boolean;
  archivalDocuments: NonNullable<PersonStoryData["archivalDocuments"]>;
  onOpenLightbox: (doc: PersonLightboxDoc) => void;
}

const CATEGORIES: readonly { id: PersonStoryArchivalCategory | "all"; he: string; en: string }[] = [
  { id: "all", he: "הכל", en: "All" },
  { id: "official_record", he: "רשומות רשמיות", en: "Official Records" },
  { id: "press", he: "עיתונות היסטורית", en: "Historical Press" },
  { id: "tombstone", he: "מצבות", en: "Tombstones" },
  { id: "historical_photo", he: "תצלומים היסטוריים", en: "Historical Photos" },
];

export function PersonArchiveBand({
  isEn,
  isContentRtl,
  archivalDocuments,
  onOpenLightbox,
}: PersonArchiveBandProps) {
  const [docCategory, setDocCategory] = useState<PersonStoryArchivalCategory | "all">("all");
  const [activeSlide, setActiveSlide] = useState(0);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const rt = (text: string) => renderRichText(text, isContentRtl);

  const filteredDocs = useMemo(
    () =>
      archivalDocuments.items.filter(
        (doc) => docCategory === "all" || doc.category === docCategory,
      ),
    [archivalDocuments.items, docCategory],
  );

  useEffect(() => {
    setActiveSlide(0);
    if (gridRef.current) {
      gridRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [docCategory]);

  const handleGridScroll = () => {
    const el = gridRef.current;
    if (!el || filteredDocs.length <= 1) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveSlide(closest);
  };

  const scrollToSlide = (idx: number) => {
    const el = gridRef.current;
    const card = el?.children[idx] as HTMLElement | undefined;
    if (!el || !card) return;
    const left = card.offsetLeft - el.clientWidth / 2 + card.offsetWidth / 2;
    el.scrollTo({ left, behavior: "smooth" });
    setActiveSlide(idx);
  };

  const chipClass = (grade?: "ok" | "prob" | "lead" | "nf") => {
    if (grade === "ok") return styles.chipOk;
    if (grade === "prob") return styles.chipProb;
    if (grade === "lead") return styles.chipLead;
    return styles.chipNf;
  };

  return (
    <section id={PERSON_MONOGRAPH_SECTION_IDS.archive} className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act III · Primary Records & Scans" : "מערכה ג׳ · מסמכים וארכיון"}
          </span>
          <h2 className={styles.sectionTitle}>{rt(archivalDocuments.heading)}</h2>
          <p className={styles.sectionIntro}>{rt(archivalDocuments.intro)}</p>
        </div>
      </div>

      <div className={styles.folioCard}>
        <div
          className={styles.filterBar}
          role="group"
          aria-label={isEn ? "Filter archival documents" : "סינון מסמכים ארכיוניים"}
        >
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === "all"
                ? archivalDocuments.items.length
                : archivalDocuments.items.filter((d) => d.category === cat.id).length;
            if (cat.id !== "all" && count === 0) return null;
            const active = docCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ""}`}
                onClick={() => setDocCategory(cat.id)}
                aria-pressed={active}
              >
                <span>{isEn ? cat.en : cat.he}</span>
                <span className={styles.filterCount}>{count}</span>
              </button>
            );
          })}
        </div>

        <div ref={gridRef} className={styles.docsGrid} onScroll={handleGridScroll}>
          {filteredDocs.map((doc) => {
            const openDoc = () =>
              onOpenLightbox({
                title: doc.title,
                subtitle: `${doc.date} · ${doc.archive} · ${doc.reference}`,
                badge: doc.certaintyLabel,
                src: doc.src,
                alt: doc.alt,
                caption: doc.caption,
                excerpt: doc.excerpt,
                translation: doc.translation,
                sourceUrl: doc.sourceUrl,
              });

            return (
              <article key={doc.id} className={styles.docCard}>
                <button
                  type="button"
                  className={styles.docThumbBtn}
                  onClick={openDoc}
                  aria-label={isEn ? `Open document: ${doc.title}` : `פתיחת מסמך: ${doc.title}`}
                >
                  <img src={doc.src} alt={doc.alt} loading="lazy" />
                </button>

                <div className={styles.docBody}>
                  <div className={styles.docMeta}>
                    <span className={styles.docDate}>
                      {renderBidiText(doc.date, isContentRtl)}
                    </span>
                    {doc.certainty && doc.certaintyLabel && (
                      <span className={`${styles.chip} ${chipClass(doc.certainty)}`}>
                        {doc.certaintyLabel}
                      </span>
                    )}
                  </div>
                  <h3>{rt(doc.title)}</h3>
                  <p className={styles.docRef}>
                    {rt(doc.archive)} · <span>{rt(doc.reference)}</span>
                  </p>
                  <p className={styles.docCaption}>{rt(doc.caption)}</p>
                  <div className={styles.docActions}>
                    <button type="button" className={styles.docActionBtn} onClick={openDoc}>
                      {isEn ? "Inspect Scan & Transcript" : "הגדלה ותעתיק"}
                    </button>
                    {doc.sourceUrl && (
                      <a
                        href={doc.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.docExtLink}
                      >
                        {isEn ? "Source ↗" : "מקור ↗"}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredDocs.length > 1 && (
          <div className={styles.carouselMeta}>
            <span>
              {activeSlide + 1} / {filteredDocs.length}
            </span>
            <div className={styles.carouselDots}>
              {filteredDocs.map((doc, idx) => (
                <button
                  key={doc.id}
                  type="button"
                  className={`${styles.carouselDot} ${idx === activeSlide ? styles.carouselDotActive : ""}`}
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`${idx + 1} / ${filteredDocs.length}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
