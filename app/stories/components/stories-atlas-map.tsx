"use client";

import React, { useEffect, useRef, useState } from "react";
import type { AtlasRoute, AtlasStop } from "@/lib/stories-atlas-config";

export type { AtlasRoute, AtlasStop };

export interface StoriesAtlasMapProps {
  stops: AtlasStop[];
  routes?: AtlasRoute[];
  activeStopId?: string | null;
  onSelectStop?: (stopId: string) => void;
  lang?: "he" | "en";
  className?: string;
}

const ZOOM_STEPS = [1, 1.85, 2.6] as const;

export const StoriesAtlasMap: React.FC<StoriesAtlasMapProps> = ({
  stops,
  routes = [],
  activeStopId = null,
  onSelectStop,
  lang = "he",
  className = "",
}) => {
  const stopMap = new Map(stops.map((s) => [s.id, s]));
  const [zoomIdx, setZoomIdx] = useState(0);
  const zoom = ZOOM_STEPS[zoomIdx];
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const isEn = lang === "en";

  useEffect(() => {
    const wrap = scrollWrapRef.current;
    if (!wrap || zoom === 1) return;
    const active = (activeStopId ? stopMap.get(activeStopId) : undefined) ?? stops[0];
    if (!active) return;

    const rafId = window.requestAnimationFrame(() => {
      const targetLeft = (active.x / 100) * wrap.scrollWidth - wrap.clientWidth / 2;
      const targetTop = (active.y / 100) * wrap.scrollHeight - wrap.clientHeight / 2;
      wrap.scrollTo({
        left: Math.max(0, targetLeft),
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeStopId, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`stories-atlas-map ${className}`.trim()}
      dir="ltr"
      aria-label={isEn ? "Family Heritage Atlas Map" : "אטלס מסע המשפחות"}
    >
      <div className="stories-atlas-controls" dir={isEn ? "ltr" : "rtl"}>
        <span className="stories-atlas-controls-hint">
          {zoom > 1
            ? isEn
              ? "Drag map to pan · Tap a pin"
              : "גררו להזזת המפה · הקישו על סיכה"
            : isEn
              ? "Zoom in for clustered pins"
              : "הגדילו להפרדת סיכות קרובות"}
        </span>
        <div className="stories-atlas-zoom-btns" role="group" aria-label={isEn ? "Map zoom" : "זום במפה"}>
          <button
            type="button"
            className="stories-atlas-zoom-btn"
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            disabled={zoomIdx === 0}
            aria-label={isEn ? "Zoom out" : "הקטן"}
          >
            −
          </button>
          <span className="stories-atlas-zoom-readout">{zoom}×</span>
          <button
            type="button"
            className="stories-atlas-zoom-btn"
            onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
            disabled={zoomIdx === ZOOM_STEPS.length - 1}
            aria-label={isEn ? "Zoom in" : "הגדל"}
          >
            +
          </button>
          {zoomIdx > 0 && (
            <button
              type="button"
              className="stories-atlas-zoom-btn stories-atlas-zoom-reset"
              onClick={() => setZoomIdx(0)}
            >
              {isEn ? "Reset" : "איפוס"}
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollWrapRef}
        className={`stories-atlas-scroll-wrap ${zoom > 1 ? "is-zoomed" : ""}`}
      >
        {/* Aspect-locked 16:9 container matching atlas-heritage-map.webp */}
        <div
          className="stories-atlas-viewport"
          style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}
        >
          <img
            src="/assets/stories/atlas-heritage-map.webp"
            alt={isEn ? "Family Heritage Atlas Map" : "אטלס מסע המשפחות"}
            className="stories-atlas-bg"
            draggable={false}
          />

          {/* SVG curved golden migration routes */}
          <svg
            viewBox="0 0 100 56.25"
            className="stories-atlas-svg"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="atlasGoldRoute" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {routes.map((route) => {
              const from = stopMap.get(route.fromId);
              const to = stopMap.get(route.toId);
              if (!from || !to) return null;

              const x1 = from.x;
              const y1 = (from.y / 100) * 56.25;
              const x2 = to.x;
              const y2 = (to.y / 100) * 56.25;
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 + (route.curveLift ?? -10) * 0.5625;

              const isHighlighted =
                !activeStopId ||
                activeStopId === route.fromId ||
                activeStopId === route.toId;

              return (
                <path
                  key={`${route.fromId}-${route.toId}`}
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke="url(#atlasGoldRoute)"
                  strokeWidth={isHighlighted ? 0.55 : 0.3}
                  strokeDasharray="1.4 0.9"
                  strokeLinecap="round"
                  opacity={isHighlighted ? 0.95 : 0.3}
                  className="stories-atlas-route-path"
                />
              );
            })}
          </svg>

          {/* Interactive bilingual pins */}
          {stops.map((stop, index) => {
            const isActive = stop.id === activeStopId;
            const label = isEn ? stop.labelEn : stop.labelHe;
            const labelAlignClass =
              stop.x > 72 ? "label-align-right" : stop.x < 28 ? "label-align-left" : "";

            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onSelectStop?.(stop.id)}
                style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                className={`stories-atlas-pin ${isActive ? "is-active" : ""}`}
                aria-label={label}
                aria-pressed={isActive}
              >
                {isActive && <span className="stories-atlas-pin-pulse" aria-hidden="true" />}

                <span className="stories-atlas-pin-dot">{index + 1}</span>

                <span
                  dir={isEn ? "ltr" : "rtl"}
                  className={`stories-atlas-pin-label ${labelAlignClass}`.trim()}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StoriesAtlasMap;
