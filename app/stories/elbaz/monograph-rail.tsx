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
}

/**
 * Sticky editorial progress rail with IntersectionObserver section tracking,
 * smooth jump navigation, and inline text-size controls.
 */
export function MonographRail({
  locale,
  sections,
  readingScale,
  onChangeReadingScale,
}: MonographRailProps) {
  const isEn = locale === "en";
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const linksRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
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
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const cycleScale = () => {
    const next: ReadingScale =
      readingScale === "sm" ? "md" : readingScale === "md" ? "lg" : "sm";
    onChangeReadingScale(next);
  };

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

        <button
          type="button"
          className={styles.scaleCycleBtn}
          onClick={cycleScale}
          aria-label={isEn ? "Cycle text size" : "שינוי גודל טקסט"}
          title={isEn ? "Cycle text size" : "שינוי גודל טקסט"}
        >
          {readingScale === "sm" ? "א-" : readingScale === "md" ? "א" : "א+"}
        </button>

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
              {sz === "sm" ? "א-" : sz === "md" ? "א" : "א+"}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
