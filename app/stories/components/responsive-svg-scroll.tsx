"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

interface ResponsiveSvgScrollProps {
  children: React.ReactNode;
  locale: Locale;
  /** Logical reading direction of the diagram's horizontal axis */
  diagramDir?: "ltr" | "rtl";
  /** Start in Fit-to-Screen mode on narrow mobile screens (ideal for Gantt charts with right-side labels) */
  defaultFitOnMobile?: boolean;
  className?: string;
}

/**
 * Wraps wide SVG diagrams/timelines so mobile users (~390px) never suffer
 * page-level overflow or clipped edges. Supports touch swipe, pointer drag,
 * initial scroll alignment to the diagram's logical start, and a Fit/Zoom toggle.
 */
export function ResponsiveSvgScroll({
  children,
  locale,
  diagramDir = "ltr",
  defaultFitOnMobile = false,
  className = "",
}: ResponsiveSvgScrollProps) {
  const isEn = locale === "en";
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [fitToScreen, setFitToScreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!defaultFitOnMobile || typeof window === "undefined") return;
    if (window.innerWidth <= 640) {
      setFitToScreen(true);
    }
  }, [defaultFitOnMobile]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || fitToScreen) return;
    // Always start at the logical beginning of the diagram:
    // LTR timelines (e.g. 1870 -> 2010) start at scrollLeft = 0;
    // RTL lineage trees start at the right edge (scrollLeft = 0 in RTL or max).
    el.scrollLeft = 0;
  }, [diagramDir, fitToScreen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fitToScreen || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
    el.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragRef.current.startX;
    el.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    scrollerRef.current?.releasePointerCapture?.(e.pointerId);
  };

  return (
    <div className={`responsive-svg-wrap ${className}`.trim()}>
      <div className="responsive-svg-toolbar">
        <span className="responsive-svg-hint">
          {fitToScreen
            ? isEn
              ? "Showing full diagram"
              : "תצוגה מותאמת למסך"
            : isEn
              ? "Swipe or drag horizontally to explore"
              : "החליקו או גררו לצדדים לצפייה בכל התרשים"}
        </span>
        <button
          type="button"
          className={`responsive-svg-toggle ${fitToScreen ? "active" : ""}`}
          onClick={() => setFitToScreen((prev) => !prev)}
          aria-pressed={fitToScreen}
        >
          {fitToScreen
            ? isEn
              ? "🔍 Readable Zoom"
              : "🔍 גודל קריא"
            : isEn
              ? "⛶ Fit to Screen"
              : "⛶ התאם למסך"}
        </button>
      </div>

      <div
        ref={scrollerRef}
        dir={diagramDir}
        className={`podlowski-svg-scroll ${fitToScreen ? "is-fit" : "is-scrollable"} ${isDragging ? "is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {children}
      </div>
    </div>
  );
}
