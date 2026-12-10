"use client";

import React from "react";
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

export const StoriesAtlasMap: React.FC<StoriesAtlasMapProps> = ({
  stops,
  routes = [],
  activeStopId = null,
  onSelectStop,
  lang = "he",
  className = "",
}) => {
  const stopMap = new Map(stops.map((s) => [s.id, s]));

  return (
    <div
      className={`stories-atlas-map ${className}`.trim()}
      dir="ltr"
      aria-label={lang === "he" ? "אטלס מסע המשפחות" : "Family Heritage Atlas Map"}
    >
      {/* Aspect-locked 16:9 container matching atlas-heritage-map.webp */}
      <div className="stories-atlas-viewport">
        <img
          src="/assets/stories/atlas-heritage-map.webp"
          alt={lang === "he" ? "אטלס מסע המשפחות" : "Family Heritage Atlas Map"}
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
          const label = lang === "he" ? stop.labelHe : stop.labelEn;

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
                dir={lang === "he" ? "rtl" : "ltr"}
                className="stories-atlas-pin-label"
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StoriesAtlasMap;
