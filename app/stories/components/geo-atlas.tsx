"use client";

import React, { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n";
import type { GeoStation } from "@/lib/stories-data";
import type { StoryId } from "@/lib/stories-catalog";
import { buildAtlasForStory } from "@/lib/stories-atlas-config";
import { renderBidiText, renderWithLinks } from "./render-links";
import { UiIcon } from "../../ui-icon";
import { StoriesAtlasMap } from "./stories-atlas-map";
import { StoryChapterStamp, inferHeritageStampRegion } from "./story-chapter-ornament";

interface GeoAtlasProps {
  locale: Locale;
  storyId?: StoryId;
  stations: GeoStation[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  figuresHeading: string;
  memorialHeading: string;
  theme?: "warm" | "cobalt" | "slate" | "emerald";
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
  storyId,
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
  const railListRef = useRef<HTMLDivElement | null>(null);
  const safeIdx = Math.min(Math.max(activeIndex, 0), Math.max(stations.length - 1, 0));
  const current = stations[safeIdx];

  const isFirstMountRef = useRef(true);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    const rail = railListRef.current;
    if (!rail) return;
    const activeBtn = rail.querySelector<HTMLElement>(".geo-btn.active");
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - rail.clientWidth / 2 + activeBtn.clientWidth / 2;
    rail.scrollTo({ left: targetLeft, behavior: "smooth" });
  }, [safeIdx]);
  const atlas = storyId ? buildAtlasForStory(storyId, stations) : null;
  const activeStop = atlas?.stops[safeIdx];
  const activeStampRegion =
    activeStop?.region ??
    (current
      ? inferHeritageStampRegion(
          `${current.name} ${current.region}`,
          storyId === "podlowski" ? "poland" : storyId === "eissenstat" ? "rochester" : "morocco",
        )
      : "israel");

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
    <div className={`geo-atlas-stack geo-theme-${theme}`}>
      {atlas && atlas.stops.length > 0 && (
        <StoriesAtlasMap
          stops={atlas.stops}
          routes={atlas.routes}
          activeStopId={current.id}
          onSelectStop={(stopId) => {
            const idx = stations.findIndex((s) => s.id === stopId);
            if (idx >= 0) handleSelect(idx);
          }}
          lang={locale}
        />
      )}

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

        <div ref={railListRef} className="geo-rail-list" role="tablist">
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
                <strong>{renderBidiText(g.name, !isEn)}</strong>
                <span>{renderBidiText(g.region, !isEn)}</span>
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
            <span className="stage-era">{renderBidiText(current.branch, !isEn)}</span>
            <span className="stage-loc">
              {isEn
                ? `Station ${safeIdx + 1} of ${stations.length}`
                : `תחנה ${safeIdx + 1} מתוך ${stations.length}`}
            </span>
          </div>

          <div className="geo-detail-head-actions">
            <StoryChapterStamp region={activeStampRegion} size="sm" />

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
        </div>

        <h3 className="geo-detail-title">{renderBidiText(current.name, !isEn)}</h3>
        <p className="geo-detail-region"><UiIcon name="location" size="xs" /> {renderBidiText(current.region, !isEn)}</p>
        <p className="geo-detail-desc">{renderWithLinks(current.desc, !isEn)}</p>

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
    </div>
  );
}
