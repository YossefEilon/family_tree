"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

const ZOOM_STEPS = [1, 1.8, 2.6] as const;

export const StoriesAtlasMap: React.FC<StoriesAtlasMapProps> = ({
  stops,
  routes = [],
  activeStopId = null,
  onSelectStop,
  lang = "he",
  className = "",
}) => {
  const stopMap = useMemo(() => new Map(stops.map((s) => [s.id, s])), [stops]);
  const [zoomIdx, setZoomIdx] = useState(0);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const isEn = lang === "en";

  // Compute regional fit-bounds scale & center so regional stories (e.g. Morocco–Israel)
  // fill the viewport instead of showing empty Atlantic ocean at 1×.
  const bounds = useMemo(() => {
    if (stops.length === 0) {
      return { fitScale: 1, centerX: 50, centerY: 50 };
    }
    const xs = stops.map((s) => s.x);
    const ys = stops.map((s) => s.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(18, maxX - minX + 18);
    const spanY = Math.max(18, maxY - minY + 22);
    const fitScale = Math.min(2.0, Math.max(1, Math.min(100 / spanX, 100 / spanY)));
    return {
      fitScale: Number(fitScale.toFixed(2)),
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2,
    };
  }, [stops]);

  const effectiveZoom = Number((bounds.fitScale * ZOOM_STEPS[zoomIdx]).toFixed(2));
  const isPannable = effectiveZoom > 1.05;

  // Center on bounding box at default fit, or on the selected pin when zoomed in
  useEffect(() => {
    const wrap = scrollWrapRef.current;
    if (!wrap || !isPannable) return;

    const target =
      zoomIdx === 0
        ? { x: bounds.centerX, y: bounds.centerY }
        : ((activeStopId ? stopMap.get(activeStopId) : undefined) ?? stops[0] ?? { x: bounds.centerX, y: bounds.centerY });

    const rafId = window.requestAnimationFrame(() => {
      const targetLeft = (target.x / 100) * wrap.scrollWidth - wrap.clientWidth / 2;
      const targetTop = (target.y / 100) * wrap.scrollHeight - wrap.clientHeight / 2;
      wrap.scrollTo({
        left: Math.max(0, targetLeft),
        top: Math.max(0, targetTop),
        behavior: zoomIdx === 0 ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeStopId, zoomIdx, isPannable, bounds.centerX, bounds.centerY, stopMap, stops]);

  return (
    <div
      className={`stories-atlas-map ${className}`.trim()}
      dir="ltr"
      aria-label={isEn ? "Family Heritage Atlas Map" : "אטלס מסע המשפחות"}
    >
      <div className="stories-atlas-controls" dir={isEn ? "ltr" : "rtl"}>
        <span className="stories-atlas-controls-hint">
          {isPannable
            ? isEn
              ? "↔ Drag map to pan · Tap a pin"
              : "↔ גררו להזזת המפה · הקישו על סיכה"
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
          <span className="stories-atlas-zoom-readout">{ZOOM_STEPS[zoomIdx]}×</span>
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
              {isEn ? "Show all" : "הצג הכל"}
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollWrapRef}
        className={`stories-atlas-scroll-wrap ${isPannable ? "is-zoomed" : ""}`}
      >
        {/* Aspect-locked 16:9 container matching atlas-heritage-map.webp */}
        <div
          className="stories-atlas-viewport"
          style={isPannable ? { width: `${effectiveZoom * 100}%` } : undefined}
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
