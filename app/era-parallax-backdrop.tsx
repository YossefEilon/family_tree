"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type EraIndex = 0 | 1 | 2 | 3;

export interface EraParallaxBackdropProps {
  /** Active generation number (1 through 8). */
  activeGeneration?: number | null;
  /** Optional year override (e.g., from Time Travel scrubber). Takes precedence over activeGeneration. */
  activeYear?: number | null;
  /** Visual prominence: "subtle" for dense tree canvas, "vivid" for Time Travel. */
  intensity?: "subtle" | "vivid";
  /** Optional extra CSS classes for the outer container. */
  className?: string;
}

const ERA_IMAGES: readonly string[] = [
  "/assets/parallax/era-1-roots.webp",
  "/assets/parallax/era-2-aliyah.webp",
  "/assets/parallax/era-3-growing.webp",
  "/assets/parallax/era-4-present.webp",
];

/** Map generation 1..8 to one of the 4 historical eras. */
export function generationToEraIndex(generation?: number | null): EraIndex {
  if (!generation || generation >= 7) return 3;
  if (generation >= 5) return 2;
  if (generation >= 3) return 1;
  return 0;
}

/** Map a calendar year (for Time Travel mode) to one of the 4 historical eras. */
export function yearToEraIndex(year?: number | null): EraIndex {
  if (!year || year >= 2000) return 3;
  if (year >= 1960) return 2;
  if (year >= 1915) return 1;
  return 0;
}

/**
 * 3-layer 2.5D parallax backdrop synchronized to active generation or Time Travel year.
 * Uses CSS custom properties (--px, --py) updated in rAF so pointer movement causes zero React re-renders.
 */
export function EraParallaxBackdrop({
  activeGeneration = null,
  activeYear = null,
  intensity = "subtle",
  className = "",
}: EraParallaxBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const eraIndex: EraIndex = useMemo(() => {
    if (typeof activeYear === "number") return yearToEraIndex(activeYear);
    return generationToEraIndex(activeGeneration);
  }, [activeGeneration, activeYear]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (typeof window === "undefined" || !el) return;
    if (reducedMotion) {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
      return;
    }

    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.setProperty("--px", nx.toFixed(4));
        el.style.setProperty("--py", ny.toFixed(4));
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-era={eraIndex + 1}
      data-active-generation={activeGeneration ?? ""}
      data-active-year={activeYear ?? ""}
      className={`era-parallax era-parallax-${intensity}${className ? ` ${className}` : ""}`}
    >
      {ERA_IMAGES.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          data-era-index={idx + 1}
          data-active={idx === eraIndex ? "true" : "false"}
          className={`era-parallax-layer era-parallax-era${idx === eraIndex ? " active" : ""}`}
        />
      ))}
      <div
        className="era-parallax-layer era-parallax-mid"
        style={{ backgroundImage: "url('/assets/parallax/parallax-mid-leaves.webp')" }}
      />
      <div
        className="era-parallax-layer era-parallax-fg"
        style={{ backgroundImage: "url('/assets/parallax/parallax-fg-branches.webp')" }}
      />
    </div>
  );
}

export default EraParallaxBackdrop;
