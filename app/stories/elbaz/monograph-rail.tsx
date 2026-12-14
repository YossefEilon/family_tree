"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { ReadingScale } from "../components/chapter-reader";
import styles from "./elbaz-monograph.module.css";

export interface MonographSectionItem {
  id: string;
  label: string;
  badge?: number | string;
}

interface MonographRailProps {
  locale: Locale;
  sections: MonographSectionItem[];
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  onSelectSection?: (id: string) => void;
}

/**
 * Sticky editorial progress rail with deterministic scroll-position section tracking,
 * smooth jump navigation, and segmented text-size controls.
 */
export function MonographRail({
  locale,
  sections,
  readingScale,
  onChangeReadingScale,
  onSelectSection,
}: MonographRailProps) {
  const isEn = locale === "en";
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const linksRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));

      // Deterministic scrollspy: find the last section whose top has passed the sticky rail offset
      const threshold = 135;
      let currentId = sections[0]?.id ?? "";
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          currentId = sec.id;
        }
      }
      if (currentId) {
        setActiveId((prev) => (prev === currentId ? prev : currentId));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  const isFirstActiveRef = useRef(true);

  useEffect(() => {
    if (isFirstActiveRef.current) {
      isFirstActiveRef.current = false;
      return;
    }
    const container = linksRef.current;
    if (!container || !activeId) return;
    const activeBtn = container.querySelector<HTMLElement>(`[data-section-id="${activeId}"]`);
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
    container.scrollTo({ left: targetLeft, behavior: "smooth" });
  }, [activeId]);

  const jumpTo = (id: string) => {
    setActiveId(id);
    onSelectSection?.(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scaleLabels = isEn
    ? { sm: "A-", md: "A", lg: "A+" }
    : { sm: "א-", md: "א", lg: "א+" };

  return (
    <nav
      className={styles.railWrap}
      aria-label={isEn ? "Monograph sections" : "ניווט מהיר במדורי הסיפור"}
    >
      <div className={styles.railProgressTrack} aria-hidden="true">
        <div className={styles.railProgressFill} style={{ width: `${scrollProgress.toFixed(1)}%` }} />
      </div>

      <div className={styles.railInner}>
        <div ref={linksRef} className={styles.railLinks} role="navigation">
          {sections.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                data-section-id={sec.id}
                className={`${styles.railPill} ${isActive ? styles.railPillActive : ""}`}
                onClick={() => jumpTo(sec.id)}
                aria-current={isActive ? "true" : undefined}
              >
                <span>{sec.label}</span>
                {sec.badge !== undefined && <span className={styles.railBadge}>{sec.badge}</span>}
              </button>
            );
          })}
        </div>

        <div
          className={styles.scaleGroup}
          role="group"
          aria-label={isEn ? "Text size" : "גודל טקסט"}
        >
          {(["sm", "md", "lg"] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              className={`${styles.scaleBtn} ${readingScale === sz ? styles.scaleBtnActive : ""}`}
              onClick={() => onChangeReadingScale(sz)}
              aria-pressed={readingScale === sz}
              title={
                sz === "sm"
                  ? isEn
                    ? "Compact text"
                    : "טקסט רגיל"
                  : sz === "md"
                    ? isEn
                      ? "Comfortable text"
                      : "טקסט נוח"
                    : isEn
                      ? "Large text"
                      : "טקסט מוגדל"
              }
            >
              {scaleLabels[sz]}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
