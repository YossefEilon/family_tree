"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { ReadingScale } from "../../components/chapter-reader";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import styles from "./person-monograph.module.css";

export interface PersonMonographSectionItem {
  id: string;
  label: string;
  badge?: number | string;
}

interface PersonMonographRailProps {
  locale: Locale;
  sections: PersonMonographSectionItem[];
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  onSelectSection?: (id: string) => void;
}

/**
 * Sticky editorial progress rail for personal biography monographs.
 * Syncs topbar offset via ResizeObserver, tracks scrollspy deterministically,
 * and collapses text-scale controls into a 44x44px popover on mobile.
 */
export function PersonMonographRail({
  locale,
  sections,
  readingScale,
  onChangeReadingScale,
  onSelectSection,
}: PersonMonographRailProps) {
  const isEn = locale === "en";
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scaleMenuOpen, setScaleMenuOpen] = useState(false);

  const railRef = useRef<HTMLElement | null>(null);
  const scrollLockUntilRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const railEl = railRef.current;
    const hostEl = railEl?.parentElement;
    if (!railEl || !hostEl) return;

    const topbarEl = document.querySelector<HTMLElement>(".stories-shell > .topbar");

    const syncStickyOffsets = () => {
      const topbarSticky =
        topbarEl && window.getComputedStyle(topbarEl).position === "sticky"
          ? Math.ceil(topbarEl.getBoundingClientRect().height)
          : 0;
      const stickyTop = topbarSticky > 0 ? topbarSticky : 0;
      const railHeight = Math.ceil(railEl.getBoundingClientRect().height) || 54;
      hostEl.style.setProperty("--mono-sticky-top", `${stickyTop}px`);
      hostEl.style.setProperty("--mono-rail-offset", `${stickyTop + railHeight + 12}px`);
    };

    syncStickyOffsets();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncStickyOffsets) : null;
    if (observer) {
      if (topbarEl) observer.observe(topbarEl);
      observer.observe(railEl);
    }
    window.addEventListener("resize", syncStickyOffsets, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncStickyOffsets);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));

      if (Date.now() < scrollLockUntilRef.current) {
        return;
      }

      const railBottom = railRef.current ? railRef.current.getBoundingClientRect().bottom : 60;
      const threshold = Math.max(80, railBottom + 28);

      let currentId = sections[0]?.id ?? "";
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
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

  useEffect(() => {
    if (!scaleMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (railRef.current && !railRef.current.contains(event.target as Node)) {
        setScaleMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setScaleMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [scaleMenuOpen]);

  const jumpTo = (id: string) => {
    scrollLockUntilRef.current = Date.now() + 700;
    setActiveId(id);
    setScaleMenuOpen(false);
    onSelectSection?.(id);
    const delay = id === PERSON_MONOGRAPH_SECTION_IDS.sources ? 50 : 0;
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, delay);
  };

  const scaleLabels = isEn
    ? { sm: "A-", md: "A", lg: "A+" }
    : { sm: "א-", md: "א", lg: "א+" };

  const scaleNames = isEn
    ? { sm: "Compact text", md: "Comfortable text", lg: "Large text" }
    : { sm: "טקסט קטן", md: "טקסט נוח", lg: "טקסט מוגדל" };

  return (
    <nav
      ref={railRef}
      className={styles.railWrap}
      aria-label={isEn ? "Biography sections" : "ניווט מהיר במדורי הסיפור"}
    >
      <div className={styles.railProgressTrack} aria-hidden="true">
        <div className={styles.railProgressFill} style={{ width: `${scrollProgress.toFixed(1)}%` }} />
      </div>

      <div className={styles.railInner}>
        <div className={styles.railLinks} role="navigation">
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
              title={scaleNames[sz]}
            >
              {scaleLabels[sz]}
            </button>
          ))}
        </div>

        <div className={styles.mobileScaleWrap}>
          <button
            type="button"
            className={`${styles.mobileScaleToggle} ${scaleMenuOpen ? styles.mobileScaleToggleActive : ""}`}
            onClick={() => setScaleMenuOpen((prev) => !prev)}
            aria-expanded={scaleMenuOpen}
            aria-haspopup="menu"
            aria-label={isEn ? "Text size" : "גודל טקסט"}
            title={isEn ? "Text size" : "גודל טקסט"}
          >
            <span>{scaleLabels[readingScale]}</span>
          </button>

          {scaleMenuOpen && (
            <div
              className={styles.scalePopover}
              role="menu"
              aria-label={isEn ? "Text size options" : "בחירת גודל טקסט"}
            >
              {(["sm", "md", "lg"] as const).map((sz) => {
                const active = readingScale === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    className={`${styles.scalePopoverBtn} ${active ? styles.scalePopoverBtnActive : ""}`}
                    onClick={() => {
                      onChangeReadingScale(sz);
                      setScaleMenuOpen(false);
                    }}
                  >
                    <span className={styles.scalePopoverGlyph}>{scaleLabels[sz]}</span>
                    <span>{scaleNames[sz]}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
