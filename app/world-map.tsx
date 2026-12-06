"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
} from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import type { FamilyGraph, Person } from "@/lib/domain";
import { personName, personRole } from "@/lib/i18n";
import {
  buildWorldMapData,
  countryDisplayName,
  isPersonDeceased,
  regionDisplayName,
  type CountryLocationStats,
  type LivingFilter,
  type LocationFlow,
  type LocationMode,
} from "@/lib/world-geo";
import { useLanguage } from "./language-provider";
import { Avatar } from "./mobile-tree";

type ProjectionMode = "globe" | "flat";
type SideTab = "insights" | "country";

type WorldFeature = {
  type: "Feature";
  id?: string | number;
  properties?: { name?: string };
  geometry: GeoPermissibleObjects;
};

type WorldFeatureCollection = {
  type: "FeatureCollection";
  features: WorldFeature[];
};

const SVG_WIDTH = 860;
const SVG_HEIGHT = 560;
const DEFAULT_ROTATION: [number, number, number] = [-22, -30, 0];

function padIso(id: string | number | undefined): string {
  if (id === undefined || id === null) return "";
  return String(id).padStart(3, "0");
}

function buildArcGeoJson(from: [number, number], to: [number, number]): GeoPermissibleObjects {
  const interp = geoInterpolate(from, to);
  const steps = 24;
  const coordinates: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i += 1) {
    coordinates.push(interp(i / steps));
  }
  return {
    type: "LineString",
    coordinates,
  } as unknown as GeoPermissibleObjects;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeLonDelta(fromLon: number, toLon: number): number {
  let delta = toLon - fromLon;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return delta;
}

export default function WorldBirthMapView({
  graph,
  onSelectPerson,
  onFocusOnMap,
  onOpenExplorer,
}: {
  graph: FamilyGraph;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
  onOpenExplorer: (id: string) => void;
}) {
  const { locale, t } = useLanguage();
  const isRtl = locale === "he";

  const [locationMode, setLocationMode] = useState<LocationMode>("birth");
  const [projectionMode, setProjectionMode] = useState<ProjectionMode>("flat");
  const [showFlows, setShowFlows] = useState<boolean>(true);
  const [timelineEnabled, setTimelineEnabled] = useState<boolean>(false);
  const [timelineYear, setTimelineYear] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [rotation, setRotation] = useState<[number, number, number]>(DEFAULT_ROTATION);
  const [zoom, setZoom] = useState<number>(1);
  const [flatPan, setFlatPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SideTab>("insights");
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [hoveredFlowId, setHoveredFlowId] = useState<string | null>(null);
  const [activeFlowId, setActiveFlowId] = useState<string | null>(null);

  // Country drawer filters
  const [countrySearch, setCountrySearch] = useState<string>("");
  const [countryLivingFilter, setCountryLivingFilter] = useState<LivingFilter>("all");
  const [countrySort, setCountrySort] = useState<"year" | "name">("year");
  const [selectedPlaceFilter, setSelectedPlaceFilter] = useState<string | null>(null);
  const [showMissingList, setShowMissingList] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const zoomRef = useRef<number>(zoom);
  const projectionModeRef = useRef<ProjectionMode>(projectionMode);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef<{
    active: boolean;
    lastDist: number;
    lastMidX: number;
    lastMidY: number;
  }>({
    active: false,
    lastDist: 0,
    lastMidX: 0,
    lastMidY: 0,
  });
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    projectionModeRef.current = projectionMode;
  }, [projectionMode]);

  // Extract GeoJSON countries once from bundled world-atlas TopoJSON
  const worldFeatures = useMemo<WorldFeature[]>(() => {
    const topology = worldAtlas as unknown as Parameters<typeof feature>[0];
    const objects = (worldAtlas as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects;
    const fc = feature(topology, objects.countries) as unknown as WorldFeatureCollection;
    return fc.features ?? [];
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  // Build geographic & insights model
  const data = useMemo(
    () =>
      buildWorldMapData(graph, locale, {
        mode: locationMode,
        maxYear: timelineEnabled ? timelineYear : null,
      }),
    [graph, locale, locationMode, timelineEnabled, timelineYear]
  );

  // Keep timelineYear clamped to bounds when switching mode
  useEffect(() => {
    if (timelineEnabled && timelineYear === null) {
      setTimelineYear(data.yearBounds.maxYear);
    }
  }, [timelineEnabled, timelineYear, data.yearBounds.maxYear]);

  // Playback timer for timeline scrubber
  useEffect(() => {
    if (!isPlaying || !timelineEnabled) return;
    const timer = window.setInterval(() => {
      setTimelineYear(prev => {
        const current = prev ?? data.yearBounds.minYear;
        if (current >= data.yearBounds.maxYear) {
          setIsPlaying(false);
          return data.yearBounds.maxYear;
        }
        return Math.min(data.yearBounds.maxYear, current + 2);
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [isPlaying, timelineEnabled, data.yearBounds.minYear, data.yearBounds.maxYear]);

  // Cancel rotation animation on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const animateGlobeTo = (targetLon: number, targetLat: number, nextZoom?: number) => {
    if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    const startRot = rotation;
    const targetRot: [number, number, number] = [-targetLon, clamp(-targetLat, -65, 65), 0];
    const dLon = normalizeLonDelta(startRot[0], targetRot[0]);
    const dLat = targetRot[1] - startRot[1];
    const startZoom = zoom;
    const endZoom = nextZoom ?? zoom;
    const startTime = performance.now();
    const duration = 480;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setRotation([startRot[0] + dLon * eased, startRot[1] + dLat * eased, 0]);
      if (nextZoom !== undefined) {
        setZoom(startZoom + (endZoom - startZoom) * eased);
      }
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  const focusOnFamilyCentroid = () => {
    if (data.countries.length === 0) {
      if (projectionMode === "globe") animateGlobeTo(-DEFAULT_ROTATION[0], -DEFAULT_ROTATION[1], 1.08);
      else { setZoom(1); setFlatPan({ x: 0, y: 0 }); }
      return;
    }
    let totalWeight = 0;
    let sumLon = 0;
    let sumLat = 0;
    for (const stat of data.countries) {
      totalWeight += stat.count;
      sumLon += stat.country.coords[0] * stat.count;
      sumLat += stat.country.coords[1] * stat.count;
    }
    const avgLon = sumLon / totalWeight;
    const avgLat = sumLat / totalWeight;
    if (projectionMode === "globe") {
      animateGlobeTo(avgLon, avgLat, 1.15);
    } else {
      setZoom(1);
      setFlatPan({ x: 0, y: 0 });
    }
  };

  const handleSelectCountry = (iso: string) => {
    const stat = data.countryByIso.get(iso);
    if (!stat) return;
    setSelectedIso(iso);
    setActiveTab("country");
    setActiveFlowId(null);
    setCountrySearch("");
    setSelectedPlaceFilter(null);
    setCountryLivingFilter("all");
    if (projectionMode === "globe") {
      animateGlobeTo(stat.country.coords[0], stat.country.coords[1], Math.max(zoom, 1.28));
    }
  };

  const handleFocusFlow = (flow: LocationFlow) => {
    setActiveFlowId(prev => (prev === flow.id ? null : flow.id));
    setShowFlows(true);
    if (projectionMode === "globe") {
      const mid = geoInterpolate(flow.from.coords, flow.to.coords)(0.5);
      animateGlobeTo(mid[0], mid[1], 1.15);
    }
  };

  const handleSwitchMode = (nextMode: LocationMode) => {
    if (nextMode === locationMode) return;
    setLocationMode(nextMode);
    setActiveFlowId(null);
    setSelectedPlaceFilter(null);
    setIsPlaying(false);
    if (timelineEnabled) setTimelineYear(null);
  };

  // Projection & path generator
  const { projection, pathGen } = useMemo(() => {
    if (projectionMode === "globe") {
      const proj = geoOrthographic()
        .scale(230 * zoom)
        .translate([SVG_WIDTH / 2, SVG_HEIGHT / 2])
        .rotate(rotation)
        .clipAngle(90);
      return { projection: proj, pathGen: geoPath(proj) };
    }
    const proj = geoNaturalEarth1()
      .scale(152 * zoom)
      .translate([SVG_WIDTH / 2 + flatPan.x, SVG_HEIGHT / 2 + 18 + flatPan.y]);
    return { projection: proj, pathGen: geoPath(proj) };
  }, [projectionMode, rotation, zoom, flatPan]);

  const maxCountryCount = data.countries[0]?.count ?? 1;

  // Mouse wheel zoom (non-passive so scrolling the map never scrolls the page)
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      const prevZoom = zoomRef.current;
      const factor = Math.exp(-e.deltaY * 0.0018);
      const nextZoom = clamp(Number((prevZoom * factor).toFixed(3)), 0.75, 4);
      if (nextZoom === prevZoom) return;

      zoomRef.current = nextZoom;
      setZoom(nextZoom);

      if (projectionModeRef.current === "flat") {
        const rect = svgEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const svgX = ((e.clientX - rect.left) / rect.width) * SVG_WIDTH;
          const svgY = ((e.clientY - rect.top) / rect.height) * SVG_HEIGHT;
          const relX = svgX - SVG_WIDTH / 2;
          const relY = svgY - (SVG_HEIGHT / 2 + 18);
          const ratio = nextZoom / prevZoom;
          setFlatPan(prev => ({
            x: clamp(relX - (relX - prev.x) * ratio, -420 * nextZoom, 420 * nextZoom),
            y: clamp(relY - (relY - prev.y) * ratio, -260 * nextZoom, 260 * nextZoom),
          }));
        }
      }
    };

    svgEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => svgEl.removeEventListener("wheel", handleWheel);
  }, []);

  // Pointer drag + 2-finger pinch-to-zoom handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Start 2-finger pinch when a second touch pointer lands
    if (activePointersRef.current.size === 2) {
      const [p1, p2] = [...activePointersRef.current.values()];
      pinchStateRef.current = {
        active: true,
        lastDist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        lastMidX: (p1.x + p2.x) / 2,
        lastMidY: (p1.y + p2.y) / 2,
      };
      dragStateRef.current.active = false;
      dragStateRef.current.moved = true;
      return;
    }

    if (activePointersRef.current.size === 1) {
      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // 2-finger pinch-to-zoom (and pan in flat mode)
    if (pinchStateRef.current.active && activePointersRef.current.size >= 2) {
      const [p1, p2] = [...activePointersRef.current.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const prevDist = pinchStateRef.current.lastDist;
      const dx = midX - pinchStateRef.current.lastMidX;
      const dy = midY - pinchStateRef.current.lastMidY;

      pinchStateRef.current.lastDist = dist;
      pinchStateRef.current.lastMidX = midX;
      pinchStateRef.current.lastMidY = midY;

      if (prevDist > 8 && dist > 8) {
        const prevZoom = zoomRef.current;
        const nextZoom = clamp(Number((prevZoom * (dist / prevDist)).toFixed(3)), 0.75, 4);
        zoomRef.current = nextZoom;
        setZoom(nextZoom);

        if (projectionModeRef.current === "flat") {
          const rect = e.currentTarget.getBoundingClientRect();
          const scaleX = rect.width > 0 ? SVG_WIDTH / rect.width : 1;
          const scaleY = rect.height > 0 ? SVG_HEIGHT / rect.height : 1;
          const svgX = rect.width > 0 ? ((midX - rect.left) / rect.width) * SVG_WIDTH : SVG_WIDTH / 2;
          const svgY = rect.height > 0 ? ((midY - rect.top) / rect.height) * SVG_HEIGHT : SVG_HEIGHT / 2;
          const relX = svgX - SVG_WIDTH / 2;
          const relY = svgY - (SVG_HEIGHT / 2 + 18);
          const ratio = nextZoom / prevZoom;
          setFlatPan(prev => ({
            x: clamp(relX - (relX - prev.x) * ratio + dx * scaleX, -420 * nextZoom, 420 * nextZoom),
            y: clamp(relY - (relY - prev.y) * ratio + dy * scaleY, -260 * nextZoom, 260 * nextZoom),
          }));
        }
      }
      return;
    }

    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) <= 4) return;
      drag.moved = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (drag.pointerId !== null) {
        try {
          e.currentTarget.setPointerCapture(drag.pointerId);
        } catch {
          // Ignore if pointer cannot be captured
        }
      }
      return;
    }
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    if (projectionMode === "globe") {
      const sensitivity = 0.32 / Math.max(0.7, zoom * 0.75);
      setRotation(([lon, lat, roll]) => [
        lon + dx * sensitivity,
        clamp(lat - dy * sensitivity, -70, 70),
        roll,
      ]);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = rect.width > 0 ? SVG_WIDTH / rect.width : 1;
      const scaleY = rect.height > 0 ? SVG_HEIGHT / rect.height : 1;
      setFlatPan(prev => ({
        x: clamp(prev.x + dx * scaleX, -420 * zoom, 420 * zoom),
        y: clamp(prev.y + dy * scaleY, -260 * zoom, 260 * zoom),
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);

    if (pinchStateRef.current.active && activePointersRef.current.size < 2) {
      pinchStateRef.current.active = false;
      // If one finger remains down, seamlessly resume single-finger drag
      if (activePointersRef.current.size === 1) {
        const [remainingId, pos] = [...activePointersRef.current.entries()][0];
        dragStateRef.current = {
          active: true,
          pointerId: remainingId,
          startX: pos.x,
          startY: pos.y,
          lastX: pos.x,
          lastY: pos.y,
          moved: true,
        };
      }
    }

    const drag = dragStateRef.current;
    if (drag.active && drag.pointerId === e.pointerId) {
      drag.active = false;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
  };

  const selectedCountry: CountryLocationStats | undefined = selectedIso
    ? data.countryByIso.get(selectedIso)
    : undefined;

  const hoveredCountry: CountryLocationStats | undefined = hoveredIso
    ? data.countryByIso.get(hoveredIso)
    : undefined;

  const filteredCountryPeople = useMemo(() => {
    if (!selectedCountry) return [];
    const q = countrySearch.trim().toLowerCase();
    const list = selectedCountry.people.filter(item => {
      if (selectedPlaceFilter && item.rawLocation !== selectedPlaceFilter) return false;
      if (locationMode === "birth") {
        const deceased = isPersonDeceased(item.person);
        if (countryLivingFilter === "alive" && deceased) return false;
        if (countryLivingFilter === "deceased" && !deceased) return false;
      }
      if (!q) return true;
      const name = personName(item.person, locale).toLowerCase();
      const role = (personRole(item.person, locale) ?? "").toLowerCase();
      return (
        name.includes(q) ||
        role.includes(q) ||
        item.rawLocation.toLowerCase().includes(q) ||
        String(item.person.birthYear ?? "").includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (countrySort === "name") {
        return personName(a.person, locale).localeCompare(personName(b.person, locale), locale);
      }
      const ya = locationMode === "birth" ? (a.person.birthYear ?? 9999) : (a.person.deathYear ?? a.person.birthYear ?? 9999);
      const yb = locationMode === "birth" ? (b.person.birthYear ?? 9999) : (b.person.deathYear ?? b.person.birthYear ?? 9999);
      return ya - yb || personName(a.person, locale).localeCompare(personName(b.person, locale), locale);
    });
  }, [selectedCountry, countrySearch, countryLivingFilter, countrySort, selectedPlaceFilter, locationMode, locale]);

  const relatedFlows = useMemo(() => {
    if (!selectedCountry) return [];
    return data.flows.filter(
      f => f.from.iso === selectedCountry.country.iso || f.to.iso === selectedCountry.country.iso
    );
  }, [data.flows, selectedCountry]);

  const countryFill = (stat: CountryLocationStats | undefined, isSelected: boolean, isHovered: boolean): string => {
    if (!stat) {
      return locationMode === "burial" ? "#e5e7eb" : "#e2e8f0";
    }
    const ratio = Math.sqrt(stat.count / maxCountryCount);
    if (isSelected) return locationMode === "burial" ? "#0f766e" : "#4338ca";
    if (isHovered) return locationMode === "burial" ? "#14b8a6" : "#6366f1";
    if (locationMode === "burial") {
      if (ratio > 0.72) return "#0d9488";
      if (ratio > 0.42) return "#2dd4bf";
      return "#99f6e4";
    }
    if (ratio > 0.72) return "#4f46e5";
    if (ratio > 0.42) return "#818cf8";
    return "#c7d2fe";
  };

  const markerIsVisible = (coords: [number, number]): boolean => {
    if (projectionMode === "flat") return true;
    const center: [number, number] = [-rotation[0], -rotation[1]];
    return geoDistance(coords, center) < Math.PI / 2 - 0.04;
  };

  const arrowChar = isRtl ? "←" : "→";

  return (
    <section
      className={`world-view ${locationMode === "burial" ? "world-mode-burial" : "world-mode-birth"}`}
      aria-label={t.world.ariaLabel}
    >
      {/* Left/Main Interactive Globe & Map Stage */}
      <div className="world-stage">
        {/* Top Controls Bar */}
        <div className="world-stage-toolbar">
          <div className="world-segmented" role="tablist" aria-label={t.world.ariaLabel}>
            <button
              type="button"
              role="tab"
              aria-selected={locationMode === "birth"}
              className={`world-seg-btn ${locationMode === "birth" ? "active" : ""}`}
              onClick={() => handleSwitchMode("birth")}
            >
              👶 <span>{t.world.modeBirth}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={locationMode === "burial"}
              className={`world-seg-btn ${locationMode === "burial" ? "active" : ""}`}
              onClick={() => handleSwitchMode("burial")}
            >
              🕯️ <span>{t.world.modeBurial}</span>
            </button>
          </div>

          <div className="world-stage-actions">
            <div className="world-segmented compact" role="group">
              <button
                type="button"
                className={`world-seg-btn ${projectionMode === "flat" ? "active" : ""}`}
                onClick={() => { setProjectionMode("flat"); setZoom(1); setFlatPan({ x: 0, y: 0 }); }}
              >
                🗺️ <span>{t.world.projectionFlat}</span>
              </button>
              <button
                type="button"
                className={`world-seg-btn ${projectionMode === "globe" ? "active" : ""}`}
                onClick={() => { setProjectionMode("globe"); setZoom(1.08); }}
              >
                🌐 <span>{t.world.projectionGlobe}</span>
              </button>
            </div>

            <button
              type="button"
              className={`world-pill-toggle ${showFlows ? "active" : ""}`}
              onClick={() => setShowFlows(v => !v)}
            >
              ✈️ <span>{locationMode === "birth" ? t.world.toggleFlowsBirth : t.world.toggleFlowsBurial}</span>
            </button>

            <button
              type="button"
              className={`world-pill-toggle ${timelineEnabled ? "active" : ""}`}
              onClick={() => {
                setTimelineEnabled(prev => {
                  const next = !prev;
                  if (next) setTimelineYear(data.yearBounds.maxYear);
                  else { setTimelineYear(null); setIsPlaying(false); }
                  return next;
                });
              }}
            >
              ⏳ <span>{t.world.toggleTimeline}</span>
            </button>
          </div>
        </div>

        {/* SVG Globe / Flat Map */}
        <div className="world-canvas-wrap">
          <svg
            ref={svgRef}
            className="world-svg"
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <defs>
              <radialGradient id="world-ocean-birth" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#eff6ff" />
                <stop offset="55%" stopColor="#dbeafe" />
                <stop offset="100%" stopColor="#bfdbfe" />
              </radialGradient>
              <radialGradient id="world-ocean-burial" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#f0fdfa" />
                <stop offset="55%" stopColor="#ccfbf1" />
                <stop offset="100%" stopColor="#99f6e4" />
              </radialGradient>
              <filter id="world-globe-shadow" x="-12%" y="-12%" width="124%" height="124%">
                <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#1e293b" floodOpacity="0.16" />
              </filter>
            </defs>

            {/* Sphere Ocean Background */}
            {projectionMode === "globe" ? (
              <path
                d={pathGen({ type: "Sphere" }) ?? ""}
                fill={locationMode === "burial" ? "url(#world-ocean-burial)" : "url(#world-ocean-birth)"}
                stroke={locationMode === "burial" ? "#5eead4" : "#93c5fd"}
                strokeWidth={1.5}
                filter="url(#world-globe-shadow)"
              />
            ) : (
              <rect
                x={0}
                y={0}
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                rx={18}
                fill={locationMode === "burial" ? "#f0fdfa" : "#eff6ff"}
              />
            )}

            {/* Graticule Grid */}
            <path
              d={pathGen(graticule) ?? ""}
              fill="none"
              stroke={locationMode === "burial" ? "rgba(15, 118, 110, 0.1)" : "rgba(79, 70, 229, 0.1)"}
              strokeWidth={0.7}
            />

            {/* World Countries */}
            <g className="world-countries-layer">
              {worldFeatures.map((feat, idx) => {
                const iso = padIso(feat.id);
                const stat = data.countryByIso.get(iso);
                const isSelected = selectedIso === iso;
                const isHovered = hoveredIso === iso;
                const d = pathGen(feat as unknown as GeoPermissibleObjects);
                if (!d) return null;
                return (
                  <path
                    key={`${iso}-${idx}`}
                    d={d}
                    className={`world-country-path ${stat ? "has-data" : ""} ${isSelected ? "selected" : ""}`}
                    fill={countryFill(stat, isSelected, isHovered)}
                    stroke={isSelected ? "#ffffff" : stat ? "#ffffff" : "#cbd5e1"}
                    strokeWidth={isSelected ? 1.6 : stat ? 0.9 : 0.55}
                    onMouseEnter={() => { if (stat) setHoveredIso(iso); }}
                    onMouseLeave={() => { if (hoveredIso === iso) setHoveredIso(null); }}
                    onClick={() => {
                      if (dragStateRef.current.moved) return;
                      if (stat) handleSelectCountry(iso);
                    }}
                  />
                );
              })}
            </g>

            {/* Migration / Life-Journey Great-Circle Arcs */}
            {showFlows && data.flows.length > 0 && (
              <g className="world-flows-layer">
                {data.flows.slice(0, 14).map(flow => {
                  const arcPath = pathGen(buildArcGeoJson(flow.from.coords, flow.to.coords));
                  if (!arcPath) return null;
                  const isHighlighted = activeFlowId === flow.id || hoveredFlowId === flow.id;
                  const dimmed = Boolean(activeFlowId && activeFlowId !== flow.id);
                  const strokeWidth = clamp(1.6 + Math.sqrt(flow.count) * 0.9, 1.8, 5.2);
                  return (
                    <path
                      key={flow.id}
                      d={arcPath}
                      fill="none"
                      stroke={
                        isHighlighted
                          ? "#f59e0b"
                          : locationMode === "burial"
                            ? "#d97706"
                            : "#ec4899"
                      }
                      strokeWidth={isHighlighted ? strokeWidth + 1.2 : strokeWidth}
                      strokeLinecap="round"
                      strokeDasharray={isHighlighted ? "none" : "6 4"}
                      opacity={dimmed ? 0.18 : isHighlighted ? 1 : 0.78}
                      className="world-flow-arc"
                      onMouseEnter={() => setHoveredFlowId(flow.id)}
                      onMouseLeave={() => setHoveredFlowId(null)}
                      onClick={e => {
                        e.stopPropagation();
                        if (!dragStateRef.current.moved) handleFocusFlow(flow);
                      }}
                    />
                  );
                })}
              </g>
            )}

            {/* Proportional Country Markers */}
            <g className="world-markers-layer">
              {data.countries.map(stat => {
                if (!markerIsVisible(stat.country.coords)) return null;
                const pt = projection(stat.country.coords);
                if (!pt) return null;
                const [cx, cy] = pt;
                const isSelected = selectedIso === stat.country.iso;
                const isHovered = hoveredIso === stat.country.iso;
                const radius = clamp(9 + Math.sqrt(stat.count) * 2.6, 10, 22);
                return (
                  <g
                    key={stat.country.iso}
                    transform={`translate(${cx}, ${cy})`}
                    className={`world-marker ${isSelected ? "selected" : ""}`}
                    onMouseEnter={() => setHoveredIso(stat.country.iso)}
                    onMouseLeave={() => { if (hoveredIso === stat.country.iso) setHoveredIso(null); }}
                    onClick={e => {
                      e.stopPropagation();
                      if (!dragStateRef.current.moved) handleSelectCountry(stat.country.iso);
                    }}
                  >
                    {isSelected && (
                      <circle
                        r={radius + 6}
                        fill="none"
                        stroke={locationMode === "burial" ? "#0f766e" : "#4f46e5"}
                        strokeWidth={2}
                        opacity={0.55}
                      />
                    )}
                    <circle
                      r={isHovered || isSelected ? radius + 2 : radius}
                      fill={isSelected ? (locationMode === "burial" ? "#0f766e" : "#3730a3") : stat.color}
                      stroke="#ffffff"
                      strokeWidth={2.2}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      fontSize={radius >= 16 ? 12 : 10.5}
                      fontWeight={800}
                      style={{ pointerEvents: "none" }}
                    >
                      {stat.count}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Hover Tooltip Overlay */}
          {hoveredCountry && (
            <div className="world-floating-tooltip" role="status">
              <span className="world-tooltip-flag">{hoveredCountry.country.flag}</span>
              <div>
                <strong>{countryDisplayName(hoveredCountry.country, locale)}</strong>
                <span>
                  {locationMode === "birth"
                    ? t.world.bornHereCount(hoveredCountry.count, hoveredCountry.sharePct)
                    : t.world.buriedHereCount(hoveredCountry.count, hoveredCountry.sharePct)}
                </span>
              </div>
            </div>
          )}

          {/* Map Zoom & Center Controls */}
          <div className="world-zoom-controls">
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => setZoom(z => clamp(Number((z + 0.25).toFixed(2)), 0.75, 4))}
              aria-label={t.world.zoomIn}
              title={t.world.zoomIn}
            >
              +
            </button>
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => setZoom(z => clamp(Number((z - 0.25).toFixed(2)), 0.75, 4))}
              aria-label={t.world.zoomOut}
              title={t.world.zoomOut}
            >
              −
            </button>
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={focusOnFamilyCentroid}
              aria-label={t.world.focusFamily}
              title={t.world.focusFamily}
            >
              🎯
            </button>
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => {
                setSelectedIso(null);
                setActiveFlowId(null);
                if (projectionMode === "globe") {
                  animateGlobeTo(-DEFAULT_ROTATION[0], -DEFAULT_ROTATION[1], 1.08);
                } else {
                  setZoom(1);
                  setFlatPan({ x: 0, y: 0 });
                }
              }}
              aria-label={t.world.resetView}
              title={t.world.resetView}
            >
              ↺
            </button>
          </div>

          <div className="world-stage-hint">
            {projectionMode === "globe" ? t.world.dragHintGlobe : t.world.dragHintFlat}
          </div>
        </div>

        {/* Optional Timeline Scrubber Bar */}
        {timelineEnabled && (
          <div className="world-timeline-bar">
            <button
              type="button"
              className="world-timeline-play"
              onClick={() => {
                if (!isPlaying && (timelineYear ?? data.yearBounds.maxYear) >= data.yearBounds.maxYear) {
                  setTimelineYear(data.yearBounds.minYear);
                }
                setIsPlaying(p => !p);
              }}
              aria-label={isPlaying ? t.world.timelinePause : t.world.timelinePlay}
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            <span className="world-timeline-year">
              {timelineYear !== null
                ? t.world.timelineUpTo(timelineYear)
                : t.world.timelineAllYears}
            </span>
            <input
              type="range"
              className="world-timeline-slider"
              min={data.yearBounds.minYear}
              max={data.yearBounds.maxYear}
              value={timelineYear ?? data.yearBounds.maxYear}
              onChange={e => {
                setIsPlaying(false);
                setTimelineYear(Number(e.target.value));
              }}
            />
            <button
              type="button"
              className="button ghost small-btn"
              onClick={() => {
                setIsPlaying(false);
                setTimelineYear(data.yearBounds.maxYear);
              }}
            >
              {t.world.timelineAllYears}
            </button>
          </div>
        )}
      </div>

      {/* Right/Side Insights & Country Details Panel */}
      <aside className="world-panel">
        <div className="world-panel-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "insights"}
            className={`world-panel-tab ${activeTab === "insights" ? "active" : ""}`}
            onClick={() => setActiveTab("insights")}
          >
            📊 <span>{t.world.tabInsights}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "country"}
            className={`world-panel-tab ${activeTab === "country" ? "active" : ""}`}
            onClick={() => setActiveTab("country")}
          >
            📍{" "}
            <span>
              {selectedCountry
                ? `${selectedCountry.country.flag} ${countryDisplayName(selectedCountry.country, locale)}`
                : t.world.tabCountry}
            </span>
          </button>
        </div>

        <div className="world-panel-body">
          {activeTab === "insights" ? (
            <div className="world-insights">
              {/* KPI Grid */}
              <div className="world-kpi-grid">
                <div className="world-kpi-card">
                  <span className="world-kpi-value">{data.summary.countryCount}</span>
                  <span className="world-kpi-label">{t.world.kpiCountries}</span>
                </div>
                <div className="world-kpi-card">
                  <span className="world-kpi-value">{data.summary.regionCount}</span>
                  <span className="world-kpi-label">{t.world.kpiRegions}</span>
                </div>
                <div className="world-kpi-card">
                  <span className="world-kpi-value">{data.summary.coveragePct}%</span>
                  <span className="world-kpi-label">
                    {t.world.kpiCoverage} · {t.world.kpiOfPeople(data.summary.mappedCount, data.summary.totalScopedPeople)}
                  </span>
                </div>
                <div className="world-kpi-card">
                  <span className="world-kpi-value">{data.summary.flowCount}</span>
                  <span className="world-kpi-label">
                    {locationMode === "birth" ? t.world.kpiFlowsBirth : t.world.kpiFlowsBurial}
                  </span>
                </div>
              </div>

              {/* Ranked Country Distribution */}
              <div className="world-section-card">
                <h3 className="world-section-title">
                  {locationMode === "birth" ? t.world.topCountriesTitleBirth : t.world.topCountriesTitleBurial}
                </h3>
                {data.countries.length === 0 ? (
                  <p className="world-empty-note">
                    {locationMode === "birth" ? t.world.emptyStateBirth : t.world.emptyStateBurial}
                  </p>
                ) : (
                  <div className="world-bar-list">
                    {data.countries.map(stat => (
                      <button
                        key={stat.country.iso}
                        type="button"
                        className={`world-bar-row ${selectedIso === stat.country.iso ? "active" : ""}`}
                        onClick={() => handleSelectCountry(stat.country.iso)}
                      >
                        <div className="world-bar-row-head">
                          <span className="world-bar-name">
                            <span>{stat.country.flag}</span>
                            <strong>{countryDisplayName(stat.country, locale)}</strong>
                          </span>
                          <span className="world-bar-count">
                            {stat.count} <small>({stat.sharePct}%)</small>
                          </span>
                        </div>
                        <div className="world-bar-track">
                          <div
                            className="world-bar-fill"
                            style={{
                              width: `${Math.max(5, Math.round((stat.count / maxCountryCount) * 100))}%`,
                              backgroundColor: stat.color,
                            }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Migration / Life-Journey Flows */}
              <div className="world-section-card">
                <h3 className="world-section-title">
                  {locationMode === "birth" ? t.world.flowsTitleBirth : t.world.flowsTitleBurial}
                </h3>
                {data.flows.length === 0 ? (
                  <p className="world-empty-note">
                    {locationMode === "birth" ? t.world.flowsEmptyBirth : t.world.flowsEmptyBurial}
                  </p>
                ) : (
                  <div className="world-flow-list">
                    {data.flows.slice(0, 8).map(flow => {
                      const isActive = activeFlowId === flow.id;
                      return (
                        <button
                          key={flow.id}
                          type="button"
                          className={`world-flow-card ${isActive ? "active" : ""}`}
                          onClick={() => handleFocusFlow(flow)}
                          onMouseEnter={() => setHoveredFlowId(flow.id)}
                          onMouseLeave={() => setHoveredFlowId(null)}
                        >
                          <div className="world-flow-route">
                            <span>
                              {flow.from.flag} {countryDisplayName(flow.from, locale)}
                            </span>
                            <span className="world-flow-arrow">{arrowChar}</span>
                            <span>
                              {flow.to.flag} {countryDisplayName(flow.to, locale)}
                            </span>
                          </div>
                          <span className="world-flow-badge">{t.world.routesCount(flow.count)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Generational Geographic Shift */}
              {data.generationShifts.length > 0 && (
                <div className="world-section-card">
                  <h3 className="world-section-title">
                    {locationMode === "birth" ? t.world.generationsTitleBirth : t.world.generationsTitleBurial}
                  </h3>
                  <div className="world-gen-list">
                    {data.generationShifts.map(gen => (
                      <div key={gen.generationIndex} className="world-gen-row">
                        <div className="world-gen-meta">
                          <strong>{t.world.generationLabel(gen.generationIndex)}</strong>
                          <span>{t.world.peopleCount(gen.total)}</span>
                        </div>
                        <div className="world-gen-stack">
                          {gen.topCountries.map(c => (
                            <button
                              key={c.iso}
                              type="button"
                              className="world-gen-segment"
                              style={{ width: `${Math.max(8, c.sharePct)}%`, backgroundColor: c.color }}
                              title={`${c.flag} ${locale === "en" ? c.nameEn : c.nameHe}: ${c.count} (${c.sharePct}%)`}
                              onClick={() => handleSelectCountry(c.iso)}
                            />
                          ))}
                        </div>
                        <div className="world-gen-legend">
                          {gen.topCountries.slice(0, 3).map(c => (
                            <span key={c.iso}>
                              {c.flag} {locale === "en" ? c.nameEn : c.nameHe} {c.sharePct}%
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Regional Breakdown */}
              {data.regions.length > 1 && (
                <div className="world-section-card">
                  <h3 className="world-section-title">{t.world.regionsTitle}</h3>
                  <div className="world-region-chips">
                    {data.regions.map(region => (
                      <div key={region.regionEn} className="world-region-chip">
                        <strong>{regionDisplayName(region, locale)}</strong>
                        <span>
                          {region.count} ({region.sharePct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing / Unmapped Data Insight */}
              {(data.unknownPeople.length > 0 || data.unmappedEntries.length > 0) && (
                <div className="world-section-card world-missing-card">
                  <button
                    type="button"
                    className="world-missing-toggle"
                    onClick={() => setShowMissingList(v => !v)}
                    aria-expanded={showMissingList}
                  >
                    <span>
                      ⚠️{" "}
                      {locationMode === "birth"
                        ? t.world.missingTitleBirth(data.unknownPeople.length + data.unmappedEntries.length)
                        : t.world.missingTitleBurial(data.unknownPeople.length + data.unmappedEntries.length)}
                    </span>
                    <span>{showMissingList ? "▴" : "▾"}</span>
                  </button>
                  {showMissingList && (
                    <div className="world-missing-body">
                      <p className="world-empty-note">
                        {locationMode === "birth" ? t.world.missingHintBirth : t.world.missingHintBurial}
                      </p>
                      {data.unmappedEntries.length > 0 && (
                        <div className="world-unmapped-block">
                          <strong>{t.world.unmappedTitle(data.unmappedEntries.length)}</strong>
                          <div className="world-missing-chips">
                            {data.unmappedEntries.slice(0, 20).map(({ person, rawValue }) => (
                              <button
                                key={person.id}
                                type="button"
                                className="world-person-chip"
                                onClick={() => onSelectPerson(person.id)}
                              >
                                {personName(person, locale)} · <small>{rawValue}</small>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {data.unknownPeople.length > 0 && (
                        <div className="world-missing-chips">
                          {data.unknownPeople.slice(0, 24).map(person => (
                            <button
                              key={person.id}
                              type="button"
                              className="world-person-chip"
                              onClick={() => onSelectPerson(person.id)}
                            >
                              {personName(person, locale)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : !selectedCountry ? (
            <div className="world-empty-country">
              <span className="world-empty-icon" aria-hidden="true">🌍</span>
              <p>{t.world.selectCountryPrompt}</p>
              <button
                type="button"
                className="button ghost"
                onClick={() => setActiveTab("insights")}
              >
                {t.world.backToInsights}
              </button>
            </div>
          ) : (
            <div className="world-country-detail">
              <div className="world-country-hero">
                <div className="world-country-hero-top">
                  <div className="world-country-title-wrap">
                    <span className="world-country-flag">{selectedCountry.country.flag}</span>
                    <div>
                      <h3>{countryDisplayName(selectedCountry.country, locale)}</h3>
                      <p>
                        {regionDisplayName(selectedCountry.country, locale)} ·{" "}
                        {locationMode === "birth"
                          ? t.world.bornHereCount(selectedCountry.count, selectedCountry.sharePct)
                          : t.world.buriedHereCount(selectedCountry.count, selectedCountry.sharePct)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="button ghost small-btn"
                    onClick={() => setActiveTab("insights")}
                  >
                    {t.world.backToInsights}
                  </button>
                </div>

                <div className="world-country-badges">
                  {locationMode === "birth" && selectedCountry.livingCount > 0 && (
                    <span className="world-stat-pill alive">💚 {t.world.livingStat(selectedCountry.livingCount)}</span>
                  )}
                  {selectedCountry.deceasedCount > 0 && (
                    <span className="world-stat-pill deceased">🕯️ {t.world.deceasedStat(selectedCountry.deceasedCount)}</span>
                  )}
                  {selectedCountry.earliestYear !== undefined && selectedCountry.latestYear !== undefined && (
                    <span className="world-stat-pill years">
                      📅 {t.world.yearSpan(selectedCountry.earliestYear, selectedCountry.latestYear)}
                    </span>
                  )}
                </div>
              </div>

              {/* Notable Burial Sites / Specific Places */}
              {locationMode === "burial" && selectedCountry.topPlaces.length > 0 && (
                <div className="world-section-card">
                  <h4 className="world-section-title">{t.world.cemeteriesTitle}</h4>
                  <div className="world-place-chips">
                    {selectedCountry.topPlaces.map(place => {
                      const active = selectedPlaceFilter === place.label;
                      return (
                        <button
                          key={place.label}
                          type="button"
                          className={`world-place-chip ${active ? "active" : ""}`}
                          onClick={() => setSelectedPlaceFilter(active ? null : place.label)}
                        >
                          <span>{place.label}</span>
                          <strong>{place.count}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Related Flows */}
              {relatedFlows.length > 0 && (
                <div className="world-section-card">
                  <h4 className="world-section-title">{t.world.relatedFlowsTitle}</h4>
                  <div className="world-flow-list compact">
                    {relatedFlows.slice(0, 5).map(flow => (
                      <button
                        key={flow.id}
                        type="button"
                        className={`world-flow-card ${activeFlowId === flow.id ? "active" : ""}`}
                        onClick={() => handleFocusFlow(flow)}
                      >
                        <div className="world-flow-route">
                          <span>{flow.from.flag} {countryDisplayName(flow.from, locale)}</span>
                          <span className="world-flow-arrow">{arrowChar}</span>
                          <span>{flow.to.flag} {countryDisplayName(flow.to, locale)}</span>
                        </div>
                        <span className="world-flow-badge">{flow.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Search, Filter & Sort within Country */}
              <div className="world-country-controls">
                <input
                  type="search"
                  className="world-country-search"
                  placeholder={t.world.searchInCountryPlaceholder}
                  value={countrySearch}
                  onChange={e => setCountrySearch(e.target.value)}
                />
                <div className="world-country-filters">
                  {locationMode === "birth" && (
                    <div className="world-filter-pills">
                      {(["all", "alive", "deceased"] as LivingFilter[]).map(f => (
                        <button
                          key={f}
                          type="button"
                          className={`world-mini-pill ${countryLivingFilter === f ? "active" : ""}`}
                          onClick={() => setCountryLivingFilter(f)}
                        >
                          {f === "all" ? t.world.filterAll : f === "alive" ? t.world.filterAlive : t.world.filterDeceased}
                        </button>
                      ))}
                    </div>
                  )}
                  <select
                    className="world-sort-select"
                    value={countrySort}
                    onChange={e => setCountrySort(e.target.value as "year" | "name")}
                  >
                    <option value="year">{t.world.sortByYear}</option>
                    <option value="name">{t.world.sortByName}</option>
                  </select>
                </div>
              </div>

              {/* People List */}
              <div className="world-people-list">
                {filteredCountryPeople.map(({ person, rawLocation, generationIndex }) => {
                  const deceased = isPersonDeceased(person);
                  const role = personRole(person, locale);
                  const yearsText = person.birthYear
                    ? person.deathYear
                      ? `${person.birthYear}–${person.deathYear}`
                      : String(person.birthYear)
                    : person.deathYear
                      ? `–${person.deathYear}`
                      : undefined;
                  return (
                    <article key={person.id} className={`world-person-card ${deceased ? "deceased" : ""}`}>
                      <button
                        type="button"
                        className="world-person-main"
                        onClick={() => onSelectPerson(person.id)}
                      >
                        <Avatar person={person} size="small" />
                        <div className="world-person-info">
                          <strong>{personName(person, locale)}</strong>
                          <small>
                            {[
                              yearsText,
                              role,
                              generationIndex ? t.world.generationLabel(generationIndex) : undefined,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                          {rawLocation && rawLocation !== countryDisplayName(selectedCountry.country, locale) && (
                            <span className="world-person-subplace">📍 {rawLocation}</span>
                          )}
                        </div>
                      </button>
                      <div className="world-person-actions">
                        <button
                          type="button"
                          className="world-action-chip"
                          onClick={() => onFocusOnMap(person.id)}
                          title={t.world.openInTree}
                        >
                          🌳
                        </button>
                        <button
                          type="button"
                          className="world-action-chip"
                          onClick={() => onOpenExplorer(person.id)}
                          title={t.world.openInExplorer}
                        >
                          🧭
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </section>
  );
}
