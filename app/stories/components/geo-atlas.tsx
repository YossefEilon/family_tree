"use client";

import React, { useRef } from "react";
import type { Locale } from "@/lib/i18n";
import type { GeoStation } from "@/lib/stories-data";
import { renderWithLinks } from "./render-links";

interface GeoAtlasProps {
  locale: Locale;
  stations: GeoStation[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  figuresHeading: string;
  memorialHeading: string;
  theme?: "warm" | "slate" | "emerald";
  editControls?: {
    addLabel: string;
    editLabel: string;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete?: (index: number) => void;
  };
}

export function GeoAtlas({
  locale,
  stations,
  activeIndex,
  onSelectIndex,
  figuresHeading,
  memorialHeading,
  theme = "warm",
  editControls,
}: GeoAtlasProps) {
  const isEn = locale === "en";
  const detailRef = useRef<HTMLDivElement | null>(null);
  const safeIdx = Math.min(Math.max(activeIndex, 0), Math.max(stations.length - 1, 0));
  const current = stations[safeIdx];

  const handleSelect = (idx: number) => {
    onSelectIndex(idx);
    if (detailRef.current && typeof window !== "undefined") {
      const rect = detailRef.current.getBoundingClientRect();
      if (rect.top < 110 || rect.top > window.innerHeight * 0.7) {
        detailRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  if (!current) return null;

  return (
    <div className={`geo-layout geo-theme-${theme}`}>
      {/* Numbered Journey Stations Rail */}
      <aside className="geo-stations" aria-label={isEn ? "Geographic Stations" : "תחנות גיאוגרפיות"}>
        <div className="geo-stations-head">
          <div className="chapter-list-title-wrap">
            <strong>{isEn ? "Geographic Stations" : "תחנות גיאוגרפיות"}</strong>
            <span className="chapter-count-pill">
              {safeIdx + 1}/{stations.length}
            </span>
          </div>
          {editControls && (
            <button type="button" className="edit-action-btn" onClick={editControls.onAdd}>
              {editControls.addLabel}
            </button>
          )}
        </div>

        <div className="geo-rail-list" role="tablist">
          {stations.map((g, i) => (
            <button
              key={g.id || i}
              type="button"
              role="tab"
              className={`geo-btn ${safeIdx === i ? "active" : ""}`}
              onClick={() => handleSelect(i)}
              aria-selected={safeIdx === i}
            >
              <span className="geo-step-dot">{i + 1}</span>
              <span className="geo-btn-copy">
                <strong>{g.name}</strong>
                <span>{g.region}</span>
              </span>
              <span className="geo-btn-arrow" aria-hidden="true">
                {isEn ? "→" : "←"}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Station Detail Stage */}
      <article ref={detailRef} className="geo-detail">
        <div className="geo-detail-head">
          <div className="stage-meta">
            <span className="stage-era">{current.branch}</span>
            <span className="stage-loc">
              {isEn
                ? `Station ${safeIdx + 1} of ${stations.length}`
                : `תחנה ${safeIdx + 1} מתוך ${stations.length}`}
            </span>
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
              {editControls.onDelete && stations.length > 1 && (
                <button
                  type="button"
                  className="edit-action-btn edit-action-danger"
                  onClick={() => editControls.onDelete?.(safeIdx)}
                  aria-label={isEn ? "Delete station" : "מחק תחנה"}
                >
                  🗑️
                </button>
              )}
            </div>
          )}
        </div>

        <h3 className="geo-detail-title">{current.name}</h3>
        <p className="geo-detail-region">📍 {current.region}</p>
        <p className="geo-detail-desc">{renderWithLinks(current.desc)}</p>

        <div className="geo-figures-box">
          <strong>{figuresHeading}</strong>
          <ul>
            {current.figures.map((fig, fIdx) => (
              <li key={fIdx}>{renderWithLinks(fig)}</li>
            ))}
          </ul>
        </div>

        <div className="geo-memorial-box">
          <strong>{memorialHeading}</strong>{" "}
          <span>{renderWithLinks(current.memorial)}</span>
        </div>

        <nav className="stage-nav geo-stage-nav" aria-label={isEn ? "Station navigation" : "ניווט בין תחנות"}>
          <button
            type="button"
            className="stage-nav-btn"
            disabled={safeIdx === 0}
            onClick={() => handleSelect(safeIdx - 1)}
          >
            {isEn ? "← Previous Station" : "→ תחנה קודמת"}
          </button>
          <span className="stage-nav-counter">
            {isEn
              ? `${safeIdx + 1} / ${stations.length}`
              : `${safeIdx + 1} מתוך ${stations.length}`}
          </span>
          <button
            type="button"
            className="stage-nav-btn"
            disabled={safeIdx === stations.length - 1}
            onClick={() => handleSelect(safeIdx + 1)}
          >
            {isEn ? "Next Station →" : "תחנה הבאה ←"}
          </button>
        </nav>
      </article>
    </div>
  );
}
