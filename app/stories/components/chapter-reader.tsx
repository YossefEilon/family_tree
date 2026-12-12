"use client";

import React, { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n";
import type { StoryHighlight } from "@/lib/stories-data";
import { renderBidiText, renderWithLinks } from "./render-links";
import { UiIcon } from "../../ui-icon";
import {
  StoryChapterDivider,
  StoryChapterStamp,
  type HeritageStampRegion,
} from "./story-chapter-ornament";

export type ReadingScale = "sm" | "md" | "lg";

export interface ReadableChapter {
  id?: string;
  era: string;
  loc: string;
  title: string;
  body: string[];
  quote: string;
  cite: string;
  highlights: StoryHighlight[];
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
  emphasis?: {
    numeral: string;
    caption: string;
  };
  isMemorial?: boolean;
}

interface ChapterReaderProps {
  locale: Locale;
  heading: string;
  chapters: ReadableChapter[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  chapterOfLabel: (curr: number, total: number) => string;
  prevLabel: string;
  nextLabel: string;
  theme?: "warm" | "cobalt" | "slate" | "emerald";
  coverImageSrc?: string;
  coverAlt?: string;
  getStampRegion?: (chapter: ReadableChapter, index: number) => HeritageStampRegion;
  memorialCta?: {
    label: string;
    onClick: () => void;
  };
  editControls?: {
    addLabel: string;
    editLabel: string;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete?: (index: number) => void;
  };
}

export function ChapterReader({
  locale,
  heading,
  chapters,
  activeIndex,
  onSelectIndex,
  readingScale,
  onChangeReadingScale,
  chapterOfLabel,
  prevLabel,
  nextLabel,
  theme = "warm",
  coverImageSrc,
  coverAlt = "",
  getStampRegion,
  memorialCta,
  editControls,
}: ChapterReaderProps) {
  const isEn = locale === "en";
  const stageRef = useRef<HTMLDivElement | null>(null);
  const safeIdx = Math.min(Math.max(activeIndex, 0), Math.max(chapters.length - 1, 0));
  const current = chapters[safeIdx];
  const activeStampRegion = current && getStampRegion ? getStampRegion(current, safeIdx) : undefined;
  const prevChapter = safeIdx > 0 ? chapters[safeIdx - 1] : null;
  const nextChapter = safeIdx < chapters.length - 1 ? chapters[safeIdx + 1] : null;
  const progressPct = chapters.length > 0 ? ((safeIdx + 1) / chapters.length) * 100 : 0;

  // Keyboard navigation (ArrowLeft / ArrowRight respecting RTL/LTR)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector(".stories-modal-backdrop")) return;

      const isNextKey = isEn ? e.key === "ArrowRight" : e.key === "ArrowLeft";
      const isPrevKey = isEn ? e.key === "ArrowLeft" : e.key === "ArrowRight";

      if (isNextKey && safeIdx < chapters.length - 1) {
        e.preventDefault();
        onSelectIndex(safeIdx + 1);
      } else if (isPrevKey && safeIdx > 0) {
        e.preventDefault();
        onSelectIndex(safeIdx - 1);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isEn, safeIdx, chapters.length, onSelectIndex]);

  const handleSelect = (idx: number) => {
    onSelectIndex(idx);
    if (stageRef.current && typeof window !== "undefined") {
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.top < 110 || rect.top > window.innerHeight * 0.65) {
        stageRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  if (!current) return null;

  return (
    <div className={`storyboard storyboard-theme-${theme}`}>
      {/* Sticky Chapters Sidebar */}
      <aside className="chapter-list" aria-label={heading}>
        <div className="chapter-list-head">
          <div className="chapter-list-title-wrap">
            <strong>{heading}</strong>
            <span className="chapter-count-pill">
              {safeIdx + 1}/{chapters.length}
            </span>
          </div>
          {editControls && (
            <button type="button" className="edit-action-btn" onClick={editControls.onAdd}>
              {editControls.addLabel}
            </button>
          )}
        </div>

        <div className="chapter-list-items" role="tablist" aria-orientation="vertical">
          {chapters.map((ch, i) => (
            <button
              key={ch.id ?? i}
              type="button"
              role="tab"
              className={`chapter-btn ${safeIdx === i ? "active" : ""} ${i < safeIdx ? "is-read" : ""}`}
              onClick={() => handleSelect(i)}
              aria-selected={safeIdx === i}
            >
              <span className="chapter-btn-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="chapter-btn-copy">
                <small>{renderBidiText(ch.era)}</small>
                <strong>{renderBidiText(ch.title)}</strong>
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Editorial Reading Stage */}
      <article
        ref={stageRef}
        className={`chapter-stage reading-scale-${readingScale} ${current.isMemorial ? "podlowski-memorial-stage" : ""}`}
      >
        {/* Top reading progress rail */}
        <div className="chapter-progress-track" aria-hidden="true">
          <div className="chapter-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {(coverImageSrc || activeStampRegion) && (
          <div className="chapter-stage-hero">
            {coverImageSrc && (
              <div className="chapter-stage-cover">
                <img
                  src={coverImageSrc}
                  alt={coverAlt}
                  className="chapter-stage-cover-img"
                  draggable={false}
                />
                <div className="chapter-stage-cover-scrim" aria-hidden="true" />
              </div>
            )}
            {activeStampRegion && (
              <StoryChapterStamp
                region={activeStampRegion}
                className={coverImageSrc ? "chapter-stage-stamp-floating" : "chapter-stage-stamp-inline"}
              />
            )}
          </div>
        )}

        {/* Stage top toolbar: meta + font-size + edit actions */}
        <div className="chapter-stage-toolbar">
          <div className="stage-meta">
            <span className="stage-era">{renderBidiText(current.era)}</span>
            <span className="stage-loc"><UiIcon name="location" size="xs" /> {renderBidiText(current.loc)}</span>
          </div>

          <div className="chapter-stage-tools">
            <div
              className="reading-scale-group"
              role="group"
              aria-label={isEn ? "Text size" : "גודל טקסט"}
            >
              {(["sm", "md", "lg"] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`reading-scale-btn ${readingScale === sz ? "active" : ""}`}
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

            {editControls && (
              <div className="chapter-edit-actions">
                <button
                  type="button"
                  className="edit-action-btn"
                  onClick={() => editControls.onEdit(safeIdx)}
                >
                  {editControls.editLabel}
                </button>
                {editControls.onDelete && chapters.length > 1 && (
                  <button
                    type="button"
                    className="edit-action-btn edit-action-danger"
                    onClick={() => editControls.onDelete?.(safeIdx)}
                    aria-label={isEn ? "Delete chapter" : "מחק פרק"}
                  >
                    🗑️
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <h3 className="chapter-stage-heading">{renderBidiText(current.title)}</h3>

        {current.emphasis && (
          <div className="podlowski-emphasis-box">
            <span className="podlowski-emphasis-num" dir="ltr">{current.emphasis.numeral}</span>
            <p>{renderBidiText(current.emphasis.caption)}</p>
          </div>
        )}

        <div className="chapter-prose">
          {current.body.map((paragraph, pIdx) => (
            <p key={pIdx} className={pIdx === 0 ? "chapter-lead-paragraph" : undefined}>
              {renderWithLinks(paragraph)}
            </p>
          ))}
        </div>

        {current.image && (
          <figure className="podlowski-figure podlowski-inline-figure">
            <img src={current.image.src} alt={current.image.alt} className="podlowski-img" />
            <figcaption>{renderBidiText(current.image.caption)}</figcaption>
          </figure>
        )}

        {(current.quote || (current.highlights && current.highlights.length > 0)) && (
          <StoryChapterDivider />
        )}

        {current.quote && (
          <blockquote className="stage-quote">
            <span className="stage-quote-mark" aria-hidden="true">
              ״
            </span>
            <div className="stage-quote-body">
              {renderWithLinks(current.quote)}
              {current.cite && <cite>— {renderWithLinks(current.cite)}</cite>}
            </div>
          </blockquote>
        )}

        {current.isMemorial && memorialCta && (
          <div className="chapter-memorial-cta-wrap">
            <button type="button" className="wing-cta podlowski-cta-primary" onClick={memorialCta.onClick}>
              {memorialCta.label}
            </button>
          </div>
        )}

        {current.highlights && current.highlights.length > 0 && (
          <div className="stage-highlights">
            {current.highlights.map((h, hIdx) => (
              <div key={hIdx} className="hi-box">
                <span>{renderBidiText(h.label)}</span>
                <strong>{renderWithLinks(h.val)}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Rich Prev / Next Chapter Footer */}
        <nav className="stage-nav" aria-label={isEn ? "Chapter navigation" : "ניווט בין פרקים"}>
          <button
            type="button"
            className="stage-nav-card stage-nav-prev"
            disabled={!prevChapter}
            onClick={() => handleSelect(safeIdx - 1)}
          >
            <span className="stage-nav-dir">{prevLabel}</span>
            {prevChapter && <strong className="stage-nav-title">{renderBidiText(prevChapter.title)}</strong>}
          </button>

          <span className="stage-nav-counter">
            {chapterOfLabel(safeIdx + 1, chapters.length)}
          </span>

          <button
            type="button"
            className="stage-nav-card stage-nav-next"
            disabled={!nextChapter}
            onClick={() => handleSelect(safeIdx + 1)}
          >
            <span className="stage-nav-dir">{nextLabel}</span>
            {nextChapter && <strong className="stage-nav-title">{renderBidiText(nextChapter.title)}</strong>}
          </button>
        </nav>
      </article>
    </div>
  );
}
