"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { ReadingScale } from "../components/chapter-reader";
import styles from "./amzalag-monograph.module.css";

export interface MonographSectionItem {
  id: string;
  label: string;
  badge?: number | string;
}

export interface MonographChapterItem {
  id: string;
  shortLabel: string;
  title: string;
}

interface MonographRailProps {
  locale: Locale;
  sections: MonographSectionItem[];
  chapters?: MonographChapterItem[];
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  onSelectSection?: (id: string) => void;
}

/**
 * Sticky editorial progress rail with deterministic scroll-position section tracking,
 * chapter-level quick picker, smooth jump navigation, and responsive text-size controls.
 */
export function MonographRail({
  locale,
  sections,
  chapters = [],
  readingScale,
  onChangeReadingScale,
  onSelectSection,
}: MonographRailProps) {
  const isEn = locale === "en";
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [activeChapterId, setActiveChapterId] = useState(chapters[0]?.id ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scaleMenuOpen, setScaleMenuOpen] = useState(false);
  const [chapterMenuOpen, setChapterMenuOpen] = useState(false);

  const railRef = useRef<HTMLElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const scrollLockUntilRef = useRef(0);

  // Keep sticky rail positioned cleanly below .stories-shell > .topbar when it is sticky (desktop >960px)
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
      const stickyTop = topbarSticky > 0 ? topbarSticky + 8 : 8;
      const railHeight = Math.ceil(railEl.getBoundingClientRect().height) || 54;
      hostEl.style.setProperty("--mono-sticky-top", `${stickyTop}px`);
      hostEl.style.setProperty("--mono-rail-offset", `${stickyTop + railHeight + 16}px`);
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

      // Deterministic scrollspy relative to the live sticky rail bottom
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

      if (chapters.length > 0) {
        let currentChapter = chapters[0]?.id ?? "";
        for (const ch of chapters) {
          const el = document.getElementById(ch.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= threshold) {
            currentChapter = ch.id;
          }
        }
        if (currentChapter) {
          setActiveChapterId((prev) => (prev === currentChapter ? prev : currentChapter));
        }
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
  }, [sections, chapters]);

  // Dismiss popovers on outside click or Escape
  useEffect(() => {
    if (!scaleMenuOpen && !chapterMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (railRef.current && !railRef.current.contains(event.target as Node)) {
        setScaleMenuOpen(false);
        setChapterMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setScaleMenuOpen(false);
        setChapterMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [scaleMenuOpen, chapterMenuOpen]);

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
    scrollLockUntilRef.current = Date.now() + 700;
    setActiveId(id);
    setChapterMenuOpen(false);
    setScaleMenuOpen(false);
    onSelectSection?.(id);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, id === "amzalag-sources" ? 50 : 0);
  };

  const jumpToChapter = (chapterId: string) => {
    scrollLockUntilRef.current = Date.now() + 700;
    setActiveId("amzalag-chapters");
    setActiveChapterId(chapterId);
    setChapterMenuOpen(false);
    setScaleMenuOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.hash = chapterId;
      window.history.replaceState(null, "", url.toString());
    }
    document.getElementById(chapterId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scaleLabels = isEn
    ? { sm: "A-", md: "A", lg: "A+" }
    : { sm: "א-", md: "א", lg: "א+" };

  const scaleNames = isEn
    ? { sm: "Compact text", md: "Comfortable text", lg: "Large text" }
    : { sm: "טקסט רגיל", md: "טקסט נוח", lg: "טקסט מוגדל" };

  const activeChapter = chapters.find((c) => c.id === activeChapterId) ?? chapters[0];
  const storySectionId = sections[0]?.id ?? "amzalag-chapters";

  return (
    <nav
      ref={railRef}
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
            const isStoryPill = sec.id === storySectionId && chapters.length > 0;

            if (isStoryPill && isActive && activeChapter) {
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-section-id={sec.id}
                  className={`${styles.railPill} ${styles.railPillActive}`}
                  onClick={() => {
                    setScaleMenuOpen(false);
                    setChapterMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={chapterMenuOpen}
                  aria-haspopup="menu"
                  aria-current="true"
                >
                  <span>{activeChapter.shortLabel}</span>
                  <span className={styles.railChevron} aria-hidden="true">
                    ▾
                  </span>
                </button>
              );
            }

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

        {/* Desktop inline segmented text-size control */}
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

        {/* Mobile compact text-size toggle button */}
        <div className={styles.mobileScaleWrap}>
          <button
            type="button"
            className={`${styles.mobileScaleToggle} ${scaleMenuOpen ? styles.mobileScaleToggleActive : ""}`}
            onClick={() => {
              setChapterMenuOpen(false);
              setScaleMenuOpen((prev) => !prev);
            }}
            aria-expanded={scaleMenuOpen}
            aria-haspopup="menu"
            aria-label={isEn ? "Text size" : "גודל טקסט"}
            title={isEn ? "Text size" : "גודל טקסט"}
          >
            <span>{scaleLabels[readingScale]}</span>
          </button>
        </div>
      </div>

      {/* Chapter Picker Popover */}
      {chapterMenuOpen && chapters.length > 0 && (
        <div
          className={styles.chapterPickerMenu}
          role="menu"
          aria-label={isEn ? "Jump to chapter" : "בחירת פרק"}
        >
          {chapters.map((ch) => {
            const isCurrent = ch.id === activeChapterId;
            return (
              <button
                key={ch.id}
                type="button"
                role="menuitem"
                className={`${styles.chapterPickerItem} ${isCurrent ? styles.chapterPickerItemActive : ""}`}
                onClick={() => jumpToChapter(ch.id)}
                aria-current={isCurrent ? "true" : undefined}
              >
                <span className={styles.chapterPickerBadge}>{ch.shortLabel}</span>
                <span className={styles.chapterPickerTitle}>{ch.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile Text-Scale Popover */}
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
    </nav>
  );
}
