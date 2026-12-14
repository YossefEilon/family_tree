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
  const dragRef = useRef<{
    pending: boolean;
    active: boolean;
    pointerId: number | null;
    startX: number;
    scrollLeft: number;
  }>({
    pending: false,
    active: false,
    pointerId: null,
    startX: 0,
    scrollLeft: 0,
  });
  const [fitOverride, setFitOverride] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const fitToScreen = fitOverride ?? (defaultFitOnMobile && isMobile);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || fitToScreen) return;
    el.scrollLeft = 0;
  }, [diagramDir, fitToScreen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fitToScreen || e.button !== 0) return;
    // Never intercept taps on interactive nodes inside the SVG
    if ((e.target as Element | null)?.closest('[role="button"], a, button')) {
      return;
    }
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    dragRef.current = {
      pending: true,
      active: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.pending && !drag.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - drag.startX;
    if (!drag.active) {
      if (Math.abs(dx) <= 8) return;
      drag.active = true;
      drag.pending = false;
      setIsDragging(true);
      if (drag.pointerId !== null) {
        el.setPointerCapture?.(drag.pointerId);
      }
    }
    el.scrollLeft = drag.scrollLeft - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.pending && !drag.active) return;
    const wasActive = drag.active;
    dragRef.current = {
      pending: false,
      active: false,
      pointerId: null,
      startX: 0,
      scrollLeft: 0,
    };
    if (wasActive) {
      setIsDragging(false);
      scrollerRef.current?.releasePointerCapture?.(e.pointerId);
    }
  };

  return (
    <div className={`responsive-svg-wrap ${className}`.trim()}>
      <div className="responsive-svg-toolbar">
        <span className="responsive-svg-hint">
          {fitToScreen
            ? isEn
              ? "Fitted to screen"
              : "מוצג בהתאמה למסך"
            : isEn
              ? "Swipe horizontally to explore"
              : "החליקו לצדדים לצפייה בכל התרשים"}
        </span>
        <button
          type="button"
          className={`responsive-svg-toggle ${fitToScreen ? "active" : ""}`}
          onClick={() => setFitOverride(!fitToScreen)}
          aria-pressed={fitToScreen}
        >
          {fitToScreen
            ? isEn
              ? "Zoom to readable"
              : "הגדל לקריאה"
            : isEn
              ? "Fit to screen"
              : "התאם למסך"}
        </button>
      </div>

      <div
        ref={scrollerRef}
        dir={diagramDir}
        className={`podlowski-svg-scroll ${defaultFitOnMobile ? "default-fit-mobile" : ""} ${fitToScreen ? "is-fit" : "is-scrollable is-zoomed"} ${isDragging ? "is-dragging" : ""}`}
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
