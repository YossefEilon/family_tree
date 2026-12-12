"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
import { personName, personRole, personSearchText, withLocaleParam } from "@/lib/i18n";
import { getPersonStoryCatalogByPersonId } from "@/lib/person-stories";
import { matchesSearchQuery } from "@/lib/search";
import {
  buildPersonFamilyContext,
  buildPersonJourney,
  buildWorldMapData,
  countryDisplayName,
  isPersonDeceased,
  regionDisplayName,
  type CountryLocationStats,
  type GenerationRange,
  type LivingFilter,
  type LocationFlow,
  type LocationMode,
} from "@/lib/world-geo";
import {
  WORLD_TIMELINE_EVENTS,
  getActiveTimelineEvents,
  timelineEventDescription,
  timelineEventLabel,
  timelineEventShortLabel,
  timelineEventYearLabel,
} from "@/lib/world-timeline-events";
import { useLanguage } from "./language-provider";
import { PersonAvatar } from "./person-avatar";
import PersonSearchSheet from "./person-search-sheet";
import { CloseIcon, ResetViewIcon, UiIcon } from "./ui-icon";

type ProjectionMode = "globe" | "flat";
type SideTab = "insights" | "country" | "flow";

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
const DEFAULT_ROTATION: [number, number, number] = [25, -34, 0];
const MIN_GLOBE_ZOOM = 0.75;
const MAX_GLOBE_ZOOM = 30;
const GLOBE_ZOOM_BUTTON_FACTOR = 1.55;
const FLAT_ZOOM_BUTTON_FACTOR = 1.55;
const MIN_FLAT_ZOOM = 0.85;
const MAX_FLAT_ZOOM = 30;

function padIso(id: string | number | undefined): string {
  if (id === undefined || id === null) return "";
  return String(id).padStart(3, "0");
}

const GENERATION_RANGES: Array<{ key: string; range: GenerationRange }> = [
  { key: "1-2", range: [1, 2] },
  { key: "3-4", range: [3, 4] },
  { key: "5-6", range: [5, 6] },
  { key: "7-8", range: [7, 8] },
];

function buildFlatBezierArcPath(fromPt: [number, number], toPt: [number, number]): string {
  const [x1, y1] = fromPt;
  const [x2, y2] = toPt;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return `M ${x1} ${y1} L ${x2} ${y2}`;
  // Lift control point perpendicular to the chord (upward in screen space when possible)
  const curveLift = Math.min(95, Math.max(22, dist * 0.28));
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const cx = (x1 + x2) / 2 + nx * curveLift;
  const cy = (y1 + y2) / 2 + ny * curveLift * 0.85 - curveLift * 0.22;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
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

type FlatCamera = { z: number; tx: number; ty: number };

const DEFAULT_FLAT_CAM: FlatCamera = {
  z: 1.08,
  tx: (SVG_WIDTH * (1 - 1.08)) / 2,
  ty: (SVG_HEIGHT * (1 - 1.08)) / 2,
};

function clampFlatCam(z: number, tx: number, ty: number): FlatCamera {
  const clampedZ = clamp(z, MIN_FLAT_ZOOM, MAX_FLAT_ZOOM);
  const padX = 140;
  const padY = 100;
  const minTx = Math.min(SVG_WIDTH * (1 - clampedZ) - padX, SVG_WIDTH * (1 - clampedZ) / 2 - padX);
  const maxTx = Math.max(padX, SVG_WIDTH * (1 - clampedZ) / 2 + padX);
  const minTy = Math.min(SVG_HEIGHT * (1 - clampedZ) - padY, SVG_HEIGHT * (1 - clampedZ) / 2 - padY);
  const maxTy = Math.max(padY, SVG_HEIGHT * (1 - clampedZ) / 2 + padY);
  return {
    z: clampedZ,
    tx: clamp(tx, minTx, maxTx),
    ty: clamp(ty, minTy, maxTy),
  };
}

function clientToSvgCoords(
  svgEl: SVGSVGElement,
  clientX: number,
  clientY: number
): { x: number; y: number; scale: number } {
  const rect = svgEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2, scale: 1 };
  }
  const scale = Math.min(rect.width / SVG_WIDTH, rect.height / SVG_HEIGHT);
  const renderW = SVG_WIDTH * scale;
  const renderH = SVG_HEIGHT * scale;
  const offsetX = rect.left + (rect.width - renderW) / 2;
  const offsetY = rect.top + (rect.height - renderH) / 2;
  return {
    x: (clientX - offsetX) / scale,
    y: (clientY - offsetY) / scale,
    scale,
  };
}

function normalizeWheelDelta(e: WheelEvent): number {
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 16;
  else if (e.deltaMode === 2) dy *= 320;
  return clamp(dy, -75, 75);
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
  onSuggestEdit,
  generationRange: controlledGenRange,
  onGenerationRangeChange,
}: {
  graph: FamilyGraph;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
  onOpenExplorer: (id: string) => void;
  onSuggestEdit?: (person: Person) => void;
  generationRange?: GenerationRange | null;
  onGenerationRangeChange?: (range: GenerationRange | null) => void;
}) {
  const { locale, t } = useLanguage();
  const isRtl = locale === "he";

  const [locationMode, setLocationMode] = useState<LocationMode>("birth");
  const [projectionMode, setProjectionMode] = useState<ProjectionMode>("flat");
  const [showFlows, setShowFlows] = useState<boolean>(true);
  const [internalGenRange, setInternalGenRange] = useState<GenerationRange | null>(null);
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
  const [timelineEnabled, setTimelineEnabled] = useState<boolean>(false);
  const [timelineYear, setTimelineYear] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const generationRange = controlledGenRange !== undefined ? controlledGenRange : internalGenRange;
  const setGenerationRange = (next: GenerationRange | null) => {
    if (controlledGenRange === undefined) setInternalGenRange(next);
    onGenerationRangeChange?.(next);
  };

  const [rotation, setRotation] = useState<[number, number, number]>(DEFAULT_ROTATION);
  const [zoom, setZoom] = useState<number>(1.08);
  const [flatCam, setFlatCam] = useState<FlatCamera>(DEFAULT_FLAT_CAM);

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
  const [missingSearch, setMissingSearch] = useState<string>("");

  // Person Journey state (Feature 1)
  const [journeyPersonId, setJourneyPersonId] = useState<string | null>(null);
  const [journeySearchOpen, setJourneySearchOpen] = useState<boolean>(false);
  const [journeyShareCopied, setJourneyShareCopied] = useState<boolean>(false);
  const preJourneyCamRef = useRef<{
    flatCam: FlatCamera;
    rotation: [number, number, number];
    zoom: number;
  } | null>(null);
  const didInitJourneyParamRef = useRef<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const [svgRenderWidth, setSvgRenderWidth] = useState<number>(SVG_WIDTH);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const wheelAnimRef = useRef<number | null>(null);
  const zoomRef = useRef<number>(zoom);
  const flatCamRef = useRef<FlatCamera>(flatCam);
  const targetFlatCamRef = useRef<FlatCamera>(flatCam);
  const targetGlobeZoomRef = useRef<number>(zoom);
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
    flatCamRef.current = flatCam;
  }, [flatCam]);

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
        generationRange,
      }),
    [graph, locale, locationMode, timelineEnabled, timelineYear, generationRange]
  );

  // Track rendered SVG width so touch targets and marker radii stay >= 44px on small screens
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || typeof ResizeObserver === "undefined") return;
    const updateWidth = () => {
      const w = svgEl.getBoundingClientRect().width;
      if (w > 0) setSvgRenderWidth(w);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(svgEl);
    return () => observer.disconnect();
  }, []);

  // Reset horizontal filter bar scroll when switching language so first chip stays visible
  useEffect(() => {
    if (filterBarRef.current) {
      filterBarRef.current.scrollLeft = 0;
    }
  }, [locale]);

  const isCompactViewport = svgRenderWidth < 560;
  const svgCssScale = Math.max(0.28, svgRenderWidth / SVG_WIDTH);

  // Playback timer for timeline scrubber (1-year steps so single-year events are never skipped)
  useEffect(() => {
    if (!isPlaying || !timelineEnabled) return;
    const timer = window.setInterval(() => {
      setTimelineYear(prev => {
        const current = prev ?? data.yearBounds.minYear;
        if (current >= data.yearBounds.maxYear) {
          setIsPlaying(false);
          return data.yearBounds.maxYear;
        }
        return Math.min(data.yearBounds.maxYear, current + 1);
      });
    }, 95);
    return () => window.clearInterval(timer);
  }, [isPlaying, timelineEnabled, data.yearBounds.minYear, data.yearBounds.maxYear]);

  // Cancel rotation/zoom animations on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      if (wheelAnimRef.current !== null) cancelAnimationFrame(wheelAnimRef.current);
    };
  }, []);

  const setFlatCamImmediate = (next: FlatCamera) => {
    if (wheelAnimRef.current !== null) {
      cancelAnimationFrame(wheelAnimRef.current);
      wheelAnimRef.current = null;
    }
    flatCamRef.current = next;
    targetFlatCamRef.current = next;
    setFlatCam(next);
  };

  const animateFlatTo = (target: FlatCamera) => {
    if (wheelAnimRef.current !== null) {
      cancelAnimationFrame(wheelAnimRef.current);
      wheelAnimRef.current = null;
    }
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const start = flatCamRef.current;
    const clampedTarget = clampFlatCam(target.z, target.tx, target.ty);
    targetFlatCamRef.current = clampedTarget;
    const startTime = performance.now();
    const duration = 520;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next: FlatCamera = {
        z: start.z + (clampedTarget.z - start.z) * eased,
        tx: start.tx + (clampedTarget.tx - start.tx) * eased,
        ty: start.ty + (clampedTarget.ty - start.ty) * eased,
      };
      flatCamRef.current = next;
      setFlatCam(next);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  const zoomFlatAroundPoint = (svgX: number, svgY: number, factor: number, smooth = true) => {
    const base = smooth ? targetFlatCamRef.current : flatCamRef.current;
    const nextZ = clamp(base.z * factor, MIN_FLAT_ZOOM, MAX_FLAT_ZOOM);
    const ratio = nextZ / base.z;
    const nextCam = clampFlatCam(
      nextZ,
      svgX - (svgX - base.tx) * ratio,
      svgY - (svgY - base.ty) * ratio
    );

    if (!smooth) {
      setFlatCamImmediate(nextCam);
      return;
    }

    targetFlatCamRef.current = nextCam;
    if (wheelAnimRef.current !== null) return;

    const step = () => {
      const cur = flatCamRef.current;
      const tgt = targetFlatCamRef.current;
      const dz = tgt.z - cur.z;
      const dx = tgt.tx - cur.tx;
      const dy = tgt.ty - cur.ty;
      if (Math.abs(dz) < 0.002 && Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        flatCamRef.current = tgt;
        setFlatCam(tgt);
        wheelAnimRef.current = null;
        return;
      }
      const lerp = 0.26;
      const next: FlatCamera = {
        z: cur.z + dz * lerp,
        tx: cur.tx + dx * lerp,
        ty: cur.ty + dy * lerp,
      };
      flatCamRef.current = next;
      setFlatCam(next);
      wheelAnimRef.current = requestAnimationFrame(step);
    };

    wheelAnimRef.current = requestAnimationFrame(step);
  };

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
      else setFlatCamImmediate(DEFAULT_FLAT_CAM);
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
      setFlatCamImmediate(DEFAULT_FLAT_CAM);
    }
  };

  const handleSelectCountry = (iso: string) => {
    const stat = data.countryByIso.get(iso);
    if (!stat) return;
    setHoveredIso(null);
    setHoveredFlowId(null);
    setSelectedIso(iso);
    setPopoverOpen(true);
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
    const isDeselecting = activeFlowId === flow.id;
    setActiveFlowId(isDeselecting ? null : flow.id);
    if (isDeselecting) {
      if (activeTab === "flow") setActiveTab("insights");
      return;
    }
    setShowFlows(true);
    setPopoverOpen(false);
    setHoveredFlowId(null);
    setActiveTab("flow");
    if (projectionMode === "globe") {
      const mid = geoInterpolate(flow.from.coords, flow.to.coords)(0.5);
      animateGlobeTo(mid[0], mid[1], 1.15);
    }
  };

  const handleSwitchMode = (nextMode: LocationMode) => {
    if (nextMode === locationMode) return;
    setLocationMode(nextMode);
    setActiveFlowId(null);
    if (activeTab === "flow") setActiveTab("insights");
    setSelectedPlaceFilter(null);
    setIsPlaying(false);
    if (timelineEnabled) setTimelineYear(null);
  };

  // Precompute 2D flat map geometry ONCE so zoom/pan runs via GPU transform with zero re-projection
  const flatBase = useMemo(() => {
    // Crop empty Antarctica (-58 deg S) so inhabited continents fill the map frame
    const inhabitedBounds = {
      type: "Polygon",
      coordinates: [[
        [-179, -56],
        [179, -56],
        [179, 82],
        [-179, 82],
        [-179, -56],
      ]],
    } as unknown as GeoPermissibleObjects;
    const proj = geoNaturalEarth1().fitExtent(
      [
        [10, 10],
        [SVG_WIDTH - 10, SVG_HEIGHT - 10],
      ],
      inhabitedBounds
    );
    const path = geoPath(proj);
    const countries = worldFeatures
      .map((feat, idx) => ({
        iso: padIso(feat.id),
        idx,
        d: path(feat as unknown as GeoPermissibleObjects) ?? "",
      }))
      .filter(item => Boolean(item.d));
    const graticuleD = path(graticule) ?? "";
    return { projection: proj, pathGen: path, countries, graticuleD };
  }, [worldFeatures, graticule]);

  const renderedFlows = useMemo(() => {
    const top = data.flows.slice(0, 14);
    if (activeFlowId && !top.some(f => f.id === activeFlowId)) {
      const extra = data.flows.find(f => f.id === activeFlowId);
      if (extra) return [...top, extra];
    }
    return top;
  }, [data.flows, activeFlowId]);

  const flatFlowPaths = useMemo(() => {
    const map = new Map<string, string>();
    for (const flow of renderedFlows) {
      const fromPt = flatBase.projection(flow.from.coords);
      const toPt = flatBase.projection(flow.to.coords);
      if (fromPt && toPt) {
        map.set(flow.id, buildFlatBezierArcPath(fromPt, toPt));
      } else {
        const d = flatBase.pathGen(buildArcGeoJson(flow.from.coords, flow.to.coords));
        if (d) map.set(flow.id, d);
      }
    }
    return map;
  }, [renderedFlows, flatBase]);

  // Base globe projection & geometry memoized on rotation ONLY so zooming runs via GPU transform with zero re-projection
  const globeProj = useMemo(() => {
    const proj = geoOrthographic()
      .scale(246)
      .translate([SVG_WIDTH / 2, SVG_HEIGHT / 2])
      .rotate(rotation)
      .clipAngle(90);
    return { projection: proj, pathGen: geoPath(proj) };
  }, [rotation]);

  const globeBase = useMemo(() => {
    if (projectionMode !== "globe") {
      return { graticuleD: "", countries: [] as Array<{ iso: string; idx: number; d: string }> };
    }
    return {
      graticuleD: globeProj.pathGen(graticule) ?? "",
      countries: worldFeatures.map((feat, idx) => ({
        iso: padIso(feat.id),
        idx,
        d: globeProj.pathGen(feat as unknown as GeoPermissibleObjects) ?? "",
      })),
    };
  }, [globeProj, worldFeatures, graticule, projectionMode]);

  const animateGlobeZoomBy = (factor: number) => {
    const baseTarget = wheelAnimRef.current !== null ? targetGlobeZoomRef.current : zoomRef.current;
    const nextTarget = clamp(baseTarget * factor, MIN_GLOBE_ZOOM, MAX_GLOBE_ZOOM);
    targetGlobeZoomRef.current = nextTarget;
    if (wheelAnimRef.current !== null) return;

    const stepGlobe = () => {
      const cur = zoomRef.current;
      const tgt = targetGlobeZoomRef.current;
      if (Math.abs(tgt - cur) / Math.max(cur, 0.01) < 0.002) {
        zoomRef.current = tgt;
        setZoom(tgt);
        wheelAnimRef.current = null;
        return;
      }
      const next = Math.exp(Math.log(cur) + (Math.log(tgt) - Math.log(cur)) * 0.28);
      zoomRef.current = next;
      setZoom(next);
      wheelAnimRef.current = requestAnimationFrame(stepGlobe);
    };
    wheelAnimRef.current = requestAnimationFrame(stepGlobe);
  };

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

      const normDelta = normalizeWheelDelta(e);
      const factor = Math.exp(-normDelta * 0.0022);

      if (projectionModeRef.current === "flat") {
        const pt = clientToSvgCoords(svgEl, e.clientX, e.clientY);
        zoomFlatAroundPoint(pt.x, pt.y, factor, true);
        return;
      }

      animateGlobeZoomBy(factor);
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
    if (wheelAnimRef.current !== null) {
      cancelAnimationFrame(wheelAnimRef.current);
      wheelAnimRef.current = null;
      targetFlatCamRef.current = flatCamRef.current;
      targetGlobeZoomRef.current = zoomRef.current;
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
      const prevMidX = pinchStateRef.current.lastMidX;
      const prevMidY = pinchStateRef.current.lastMidY;

      pinchStateRef.current.lastDist = dist;
      pinchStateRef.current.lastMidX = midX;
      pinchStateRef.current.lastMidY = midY;

      if (prevDist > 8 && dist > 8) {
        const factor = clamp(dist / prevDist, 0.8, 1.25);
        if (projectionModeRef.current === "flat") {
          const cur = flatCamRef.current;
          const prevPt = clientToSvgCoords(e.currentTarget, prevMidX, prevMidY);
          const nextPt = clientToSvgCoords(e.currentTarget, midX, midY);
          const nextZ = clamp(cur.z * factor, MIN_FLAT_ZOOM, MAX_FLAT_ZOOM);
          const ratio = nextZ / cur.z;
          const nextCam = clampFlatCam(
            nextZ,
            nextPt.x - (prevPt.x - cur.tx) * ratio,
            nextPt.y - (prevPt.y - cur.ty) * ratio
          );
          setFlatCamImmediate(nextCam);
        } else {
          const nextZoom = clamp(zoomRef.current * factor, MIN_GLOBE_ZOOM, MAX_GLOBE_ZOOM);
          zoomRef.current = nextZoom;
          targetGlobeZoomRef.current = nextZoom;
          setZoom(nextZoom);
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
      const { scale } = clientToSvgCoords(e.currentTarget, e.clientX, e.clientY);
      const cur = flatCamRef.current;
      const nextCam = clampFlatCam(cur.z, cur.tx + dx / scale, cur.ty + dy / scale);
      setFlatCamImmediate(nextCam);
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
      // Double-tap zoom on touch devices (touch-action: none disables browser double-tap)
      if (!drag.moved && e.pointerType !== "mouse" && activePointersRef.current.size === 0) {
        const now = performance.now();
        const prevTap = lastTapRef.current;
        if (prevTap && now - prevTap.time < 320 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) < 32) {
          lastTapRef.current = null;
          if (projectionModeRef.current === "flat") {
            const pt = clientToSvgCoords(e.currentTarget, e.clientX, e.clientY);
            zoomFlatAroundPoint(pt.x, pt.y, FLAT_ZOOM_BUTTON_FACTOR, true);
          } else {
            animateGlobeZoomBy(GLOBE_ZOOM_BUTTON_FACTOR);
          }
        } else {
          lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
        }
      }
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
    const q = countrySearch.trim();
    const list = selectedCountry.people.filter(item => {
      if (selectedPlaceFilter && item.rawLocation !== selectedPlaceFilter) return false;
      if (locationMode === "birth") {
        const deceased = isPersonDeceased(item.person);
        if (countryLivingFilter === "alive" && deceased) return false;
        if (countryLivingFilter === "deceased" && !deceased) return false;
      }
      if (!q) return true;
      const haystack = [
        personSearchText(item.person),
        item.rawLocation,
        String(item.person.birthYear ?? ""),
      ]
        .filter(Boolean)
        .join(" ");
      return matchesSearchQuery(haystack, q);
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

  const hoveredFlow = hoveredFlowId
    ? data.flows.find(f => f.id === hoveredFlowId)
    : undefined;

  const activeFlow = activeFlowId
    ? data.flows.find(f => f.id === activeFlowId)
    : undefined;

  // Person Journey (Feature 1)
  const journeyPerson = useMemo(
    () => (journeyPersonId ? graph.people.find(p => p.id === journeyPersonId) ?? null : null),
    [graph.people, journeyPersonId]
  );

  const activeJourney = useMemo(
    () => (journeyPerson ? buildPersonJourney(journeyPerson, locale) : null),
    [journeyPerson, locale]
  );

  const journeyStory = useMemo(
    () => (journeyPerson ? getPersonStoryCatalogByPersonId(journeyPerson.id) : null),
    [journeyPerson]
  );

  const flyToJourney = (journey: ReturnType<typeof buildPersonJourney>, targetProj: ProjectionMode) => {
    if (journey.stops.length === 0) return;
    if (targetProj === "globe") {
      if (journey.stops.length === 1 || journey.sameCountry) {
        const c = journey.stops[0].country.coords;
        animateGlobeTo(c[0], c[1], 1.75);
      } else {
        const a = journey.stops[0].country.coords;
        const b = journey.stops[journey.stops.length - 1].country.coords;
        const mid = geoInterpolate(a, b)(0.5);
        const dist = geoDistance(a, b);
        const targetZoom = clamp(1.9 - dist * 0.45, 0.95, 1.85);
        animateGlobeTo(mid[0], mid[1], targetZoom);
      }
      return;
    }

    const pts = journey.stops
      .map(s => flatBase.projection(s.country.coords))
      .filter((p): p is [number, number] => Boolean(p));
    if (pts.length === 0) return;

    if (pts.length === 1 || journey.sameCountry) {
      const [px, py] = pts[0];
      const z = 2.4;
      const targetY = SVG_HEIGHT * 0.42;
      animateFlatTo({ z, tx: SVG_WIDTH / 2 - px * z, ty: targetY - py * z });
      return;
    }

    const xs = pts.map(p => p[0]);
    const ys = pts.map(p => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(48, maxX - minX);
    const spanY = Math.max(48, maxY - minY);
    const z = clamp(
      Math.min((SVG_WIDTH - 150) / spanX, (SVG_HEIGHT - 220) / spanY),
      1.12,
      3.4
    );
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const targetY = SVG_HEIGHT * 0.41;
    animateFlatTo({ z, tx: SVG_WIDTH / 2 - cx * z, ty: targetY - cy * z });
  };

  const syncJourneyUrl = (personId: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const current = url.searchParams.get("journey");
    if (personId === current) return;
    if (personId) url.searchParams.set("journey", personId);
    else url.searchParams.delete("journey");
    window.history.replaceState(null, "", url.toString());
  };

  const startJourney = (personId: string) => {
    const person = graph.people.find(p => p.id === personId);
    if (!person) return;
    if (!journeyPersonId) {
      preJourneyCamRef.current = {
        flatCam: flatCamRef.current,
        rotation,
        zoom: zoomRef.current,
      };
    }
    setJourneyPersonId(personId);
    setPopoverOpen(false);
    setHoveredIso(null);
    setHoveredFlowId(null);
    setActiveFlowId(null);
    if (activeTab === "flow") setActiveTab("insights");
    syncJourneyUrl(personId);
    const j = buildPersonJourney(person, locale);
    flyToJourney(j, projectionModeRef.current);
  };

  const closeJourney = () => {
    setJourneyPersonId(null);
    setJourneyShareCopied(false);
    syncJourneyUrl(null);
    const prev = preJourneyCamRef.current;
    preJourneyCamRef.current = null;
    if (prev) {
      if (projectionModeRef.current === "globe") {
        animateGlobeTo(-prev.rotation[0], -prev.rotation[1], prev.zoom);
      } else {
        animateFlatTo(prev.flatCam);
      }
    }
  };

  // Restore ?journey=<personId> from URL on initial load & popstate
  useEffect(() => {
    if (typeof window === "undefined" || graph.people.length === 0) return;
    const applyFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get("journey");
      if (!param) {
        if (didInitJourneyParamRef.current && journeyPersonId) {
          setJourneyPersonId(null);
        }
        didInitJourneyParamRef.current = true;
        return;
      }
      const person = graph.people.find(p => p.id === param);
      if (person) {
        if (!didInitJourneyParamRef.current) {
          preJourneyCamRef.current = {
            flatCam: flatCamRef.current,
            rotation,
            zoom: zoomRef.current,
          };
        }
        setJourneyPersonId(person.id);
        flyToJourney(buildPersonJourney(person, locale), projectionModeRef.current);
      }
      didInitJourneyParamRef.current = true;
    };

    if (!didInitJourneyParamRef.current) {
      applyFromUrl();
    }
    window.addEventListener("popstate", applyFromUrl);
    return () => window.removeEventListener("popstate", applyFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph.people]);

  // Timeline Historical Events (Feature 3)
  const visibleTimelineEvents = useMemo(() => {
    const { minYear, maxYear } = data.yearBounds;
    return WORLD_TIMELINE_EVENTS.filter(ev => {
      const end = ev.endYear ?? ev.year;
      return end >= minYear && ev.year <= maxYear;
    });
  }, [data.yearBounds]);

  const activeTimelineEvents = useMemo(
    () =>
      timelineEnabled
        ? getActiveTimelineEvents(timelineYear, visibleTimelineEvents, isPlaying ? 1 : 0)
        : [],
    [timelineEnabled, timelineYear, visibleTimelineEvents, isPlaying]
  );

  // Missing Birthplace/Burial Task List (Feature 4)
  const missingContextById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildPersonFamilyContext>>();
    if (!showMissingList) return map;
    for (const p of data.unknownPeople) {
      map.set(p.id, buildPersonFamilyContext(graph, p.id, locale));
    }
    for (const entry of data.unmappedEntries) {
      if (!map.has(entry.person.id)) {
        map.set(entry.person.id, buildPersonFamilyContext(graph, entry.person.id, locale));
      }
    }
    return map;
  }, [showMissingList, data.unknownPeople, data.unmappedEntries, graph, locale]);

  const filteredMissing = useMemo(() => {
    const q = missingSearch.trim();
    const matchesMissingItem = (person: Person, rawValue?: string) => {
      if (!q) return true;
      const ctx = missingContextById.get(person.id);
      const haystack = [
        personSearchText(person),
        String(person.birthYear ?? ""),
        rawValue ?? "",
        ...(ctx?.parents.map(p => personName(p, locale)) ?? []),
        ...(ctx?.spouses.map(s => personName(s, locale)) ?? []),
      ]
        .filter(Boolean)
        .join(" ");
      return matchesSearchQuery(haystack, q);
    };
    return {
      unmapped: data.unmappedEntries.filter(e => matchesMissingItem(e.person, e.rawValue)),
      unknown: data.unknownPeople.filter(p => matchesMissingItem(p)),
    };
  }, [missingSearch, data.unmappedEntries, data.unknownPeople, missingContextById, locale]);

  const countryFill = (stat: CountryLocationStats | undefined, isSelected: boolean, isHovered: boolean): string => {
    if (!stat) {
      return "#f8fafc";
    }
    const ratio = Math.sqrt(stat.count / maxCountryCount);
    if (isSelected) return "#4f46e5";
    if (isHovered) return "#6366f1";
    if (ratio > 0.72) return "#4f46e5";
    if (ratio > 0.42) return "#6366f1";
    if (ratio > 0.18) return "#818cf8";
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
              <UiIcon name="sprout" size="xs" eager /> <span>{t.world.modeBirth}</span>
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
                onClick={() => {
                  setProjectionMode("flat");
                  if (activeJourney && activeJourney.stops.length > 0) {
                    flyToJourney(activeJourney, "flat");
                  } else {
                    setFlatCamImmediate(DEFAULT_FLAT_CAM);
                  }
                }}
              >
                🗺️ <span>{t.world.projectionFlat}</span>
              </button>
              <button
                type="button"
                className={`world-seg-btn ${projectionMode === "globe" ? "active" : ""}`}
                onClick={() => {
                  setProjectionMode("globe");
                  if (activeJourney && activeJourney.stops.length > 0) {
                    flyToJourney(activeJourney, "globe");
                  } else {
                    setZoom(1.08);
                    targetGlobeZoomRef.current = 1.08;
                  }
                }}
              >
                🌐 <span>{t.world.projectionGlobe}</span>
              </button>
            </div>

            <button
              type="button"
              className={`world-pill-toggle ${activeJourney ? "active" : ""}`}
              onClick={() => setJourneySearchOpen(true)}
            >
              🧭 <span>{activeJourney ? personName(activeJourney.person, locale) : t.world.journeyButton}</span>
            </button>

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
                  setTimelineYear(null);
                  if (!next) setIsPlaying(false);
                  return next;
                });
              }}
            >
              <UiIcon name="hourglass" size="xs" eager /> <span>{t.world.toggleTimeline}</span>
            </button>
          </div>
        </div>

        {/* Generation-Range Filter Bar (docked below toolbar so it never covers the map) */}
        <div
          ref={filterBarRef}
          className="world-floating-filter-bar"
          role="group"
          aria-label={t.world.genFilterAria}
        >
          <button
            type="button"
            className={`world-gen-pill ${generationRange === null ? "active" : ""}`}
            onClick={() => setGenerationRange(null)}
          >
            {t.world.genFilterAll}
          </button>
          {GENERATION_RANGES.map(({ key, range }) => {
            const isActive =
              generationRange !== null &&
              generationRange[0] === range[0] &&
              generationRange[1] === range[1];
            return (
              <button
                key={key}
                type="button"
                className={`world-gen-pill ${isActive ? "active" : ""}`}
                onClick={() => setGenerationRange(isActive ? null : range)}
              >
                {t.world.genRangeLabel(range[0], range[1])}
              </button>
            );
          })}
        </div>

        {/* Optional Timeline Scrubber Bar (placed above map so it is immediately visible when toggled) */}
        {timelineEnabled && (
          <div className="world-timeline-bar">
            <div className="world-timeline-controls">
              <div className="world-timeline-scrubber" dir="ltr">
                <button
                  type="button"
                  className="world-timeline-play"
                  onClick={() => {
                    if (!isPlaying && (timelineYear === null || timelineYear >= data.yearBounds.maxYear)) {
                      setTimelineYear(data.yearBounds.minYear);
                    }
                    setIsPlaying(p => !p);
                  }}
                  aria-label={isPlaying ? t.world.timelinePause : t.world.timelinePlay}
                >
                  {isPlaying ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <rect x="2" y="2" width="3" height="8" rx="0.7" />
                      <rect x="7" y="2" width="3" height="8" rx="0.7" />
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <path d="M3 2.2L10 6L3 9.8V2.2Z" />
                    </svg>
                  )}
                </button>
                <div className="world-timeline-track-wrap">
                  <div className="world-timeline-markers-overlay" aria-hidden="true">
                    {(() => {
                      const span = Math.max(1, data.yearBounds.maxYear - data.yearBounds.minYear);
                      return visibleTimelineEvents.map(ev => {
                        const startPct = clamp(((ev.year - data.yearBounds.minYear) / span) * 100, 0, 100);
                        if (ev.endYear && ev.endYear > ev.year) {
                          const endPct = clamp(((ev.endYear - data.yearBounds.minYear) / span) * 100, 0, 100);
                          const isActive = activeTimelineEvents.some(a => a.id === ev.id);
                          return (
                            <span
                              key={ev.id}
                              className={`world-timeline-band ${isActive ? "active" : ""}`}
                              style={{ left: `${startPct}%`, width: `${Math.max(1.5, endPct - startPct)}%` }}
                            />
                          );
                        }
                        const isActive = activeTimelineEvents.some(a => a.id === ev.id);
                        return (
                          <span
                            key={ev.id}
                            className={`world-timeline-tick ${ev.category} ${isActive ? "active" : ""}`}
                            style={{ left: `${startPct}%` }}
                          />
                        );
                      });
                    })()}
                  </div>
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
                </div>
              </div>
              <span className="world-timeline-year">
                {timelineYear !== null
                  ? t.world.timelineUpTo(timelineYear)
                  : t.world.timelineAllYears}
              </span>
              <button
                type="button"
                className={`button ghost small-btn world-timeline-all-btn ${timelineYear === null ? "active" : ""}`}
                onClick={() => {
                  setIsPlaying(false);
                  setTimelineYear(null);
                }}
              >
                {t.world.timelineAllYears}
              </button>
            </div>

            {visibleTimelineEvents.length > 0 && (
              <div className="world-timeline-events-strip" role="group" aria-label={t.world.timelineEventsAria}>
                {visibleTimelineEvents.map(ev => {
                  const isActive = activeTimelineEvents.some(a => a.id === ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      className={`world-timeline-event-chip ${ev.category} ${isActive ? "active" : ""}`}
                      onClick={() => {
                        setIsPlaying(false);
                        setTimelineYear(ev.year);
                      }}
                      title={timelineEventDescription(ev, locale) ?? timelineEventLabel(ev, locale)}
                    >
                      <span className="world-timeline-event-year">{timelineEventYearLabel(ev)}</span>
                      <span className="world-timeline-event-label">{timelineEventShortLabel(ev, locale)}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTimelineEvents.length > 0 && (
              <div className="world-timeline-event-caption" role="status">
                {activeTimelineEvents.map(ev => {
                  const desc = timelineEventDescription(ev, locale);
                  return (
                    <div key={ev.id} className={`world-timeline-caption-item ${ev.category}`}>
                      <span className="world-timeline-caption-year">{timelineEventYearLabel(ev)}</span>
                      <strong>{timelineEventLabel(ev, locale)}</strong>
                      {desc && <span className="world-timeline-caption-desc">· {desc}</span>}
                    </div>
                  );
                })}
              </div>
            )}

            {timelineYear !== null && data.summary.undatedExcludedCount > 0 && (
              <div className="world-timeline-note">
                {t.world.timelineUndatedNote(data.summary.undatedExcludedCount, locationMode)}
              </div>
            )}
          </div>
        )}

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
            onDoubleClick={e => {
              if (projectionModeRef.current === "flat") {
                const pt = clientToSvgCoords(e.currentTarget, e.clientX, e.clientY);
                zoomFlatAroundPoint(pt.x, pt.y, FLAT_ZOOM_BUTTON_FACTOR, true);
              } else {
                animateGlobeZoomBy(GLOBE_ZOOM_BUTTON_FACTOR);
              }
            }}
          >
            <defs>
              <radialGradient id="world-ocean-birth" cx="38%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#f5f3ff" />
                <stop offset="55%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#e0e7ff" />
              </radialGradient>
              <radialGradient id="world-ocean-burial" cx="38%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#f5f3ff" />
                <stop offset="55%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#ddd6fe" />
              </radialGradient>
              <linearGradient id="world-flat-ocean" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5f3ff" />
                <stop offset="55%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#e0e7ff" />
              </linearGradient>
              <filter id="world-globe-shadow" x="-12%" y="-12%" width="124%" height="124%">
                <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#312e81" floodOpacity="0.14" />
              </filter>
              <filter id="world-gold-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#f59e0b" floodOpacity="0.65" />
              </filter>
              <filter id="world-pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#1e1b4b" floodOpacity="0.28" />
              </filter>
              {(() => {
                const activeZoom = projectionMode === "flat" ? flatCam.z : zoom;
                const arcArrowSize = (isCompactViewport ? 11 : 8.5) / Math.max(activeZoom, 0.5);
                return (
                  <>
                    <marker
                      id="world-arc-arrow"
                      viewBox="0 0 10 10"
                      refX="7.5"
                      refY="5"
                      markerUnits="userSpaceOnUse"
                      markerWidth={arcArrowSize}
                      markerHeight={arcArrowSize}
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#d97706" />
                    </marker>
                    <marker
                      id="world-journey-arrow"
                      viewBox="0 0 10 10"
                      refX="7.5"
                      refY="5"
                      markerUnits="userSpaceOnUse"
                      markerWidth={arcArrowSize * 1.15}
                      markerHeight={arcArrowSize * 1.15}
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#059669" />
                    </marker>
                  </>
                );
              })()}
            </defs>

            {/* Sphere Ocean Background */}
            {projectionMode === "globe" ? (
              <circle
                cx={SVG_WIDTH / 2}
                cy={SVG_HEIGHT / 2}
                r={246 * zoom}
                fill={locationMode === "burial" ? "url(#world-ocean-burial)" : "url(#world-ocean-birth)"}
                stroke="#c7d2fe"
                strokeWidth={1.5}
                filter={zoom <= 1.45 ? "url(#world-globe-shadow)" : undefined}
              />
            ) : (
              <rect
                x={0}
                y={0}
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                rx={18}
                fill="url(#world-flat-ocean)"
              />
            )}

            {/* Map Layers (GPU-transformed <g> in both Flat and Globe modes for smooth zoom) */}
            <g
              transform={
                projectionMode === "flat"
                  ? `translate(${flatCam.tx}, ${flatCam.ty}) scale(${flatCam.z})`
                  : `translate(${SVG_WIDTH / 2}, ${SVG_HEIGHT / 2}) scale(${zoom}) translate(${-SVG_WIDTH / 2}, ${-SVG_HEIGHT / 2})`
              }
            >
              {/* Graticule Grid */}
              <path
                d={projectionMode === "flat" ? flatBase.graticuleD : globeBase.graticuleD}
                fill="none"
                stroke="rgba(99, 102, 241, 0.14)"
                strokeWidth={0.7}
                vectorEffect="non-scaling-stroke"
              />

              {/* World Countries */}
              <g className="world-countries-layer">
                {(projectionMode === "flat"
                  ? flatBase.countries
                  : globeBase.countries
                ).map(({ iso, idx, d }) => {
                  if (!d) return null;
                  const stat = data.countryByIso.get(iso);
                  const isJourneyStop = Boolean(activeJourney?.stops.some(s => s.country.iso === iso));
                  const isSelected = selectedIso === iso || isJourneyStop;
                  const isHovered = hoveredIso === iso;
                  return (
                    <path
                      key={`${iso}-${idx}`}
                      d={d}
                      className={`world-country-path ${stat ? "has-data" : ""} ${isSelected ? "selected" : ""}`}
                      fill={isJourneyStop && !stat ? "#d1fae5" : countryFill(stat, isSelected, isHovered)}
                      stroke={isJourneyStop ? "#059669" : isSelected ? "#f59e0b" : isHovered && stat ? "#f59e0b" : stat ? "#eef2ff" : "#c7d2fe"}
                      strokeWidth={isSelected ? 1.8 : isHovered && stat ? 1.3 : stat ? 0.9 : 0.65}
                      filter={isSelected ? "url(#world-gold-glow)" : undefined}
                      vectorEffect="non-scaling-stroke"
                      onPointerEnter={e => { if (e.pointerType === "mouse" && stat) setHoveredIso(iso); }}
                      onPointerLeave={e => { if (e.pointerType === "mouse" && hoveredIso === iso) setHoveredIso(null); }}
                      onClick={() => {
                        if (dragStateRef.current.moved) return;
                        if (stat) handleSelectCountry(iso);
                      }}
                    />
                  );
                })}
              </g>

              {/* Migration / Life-Journey Curved Bézier Arcs (with >= 24px invisible hit target for mobile) */}
              {showFlows && renderedFlows.length > 0 && (
                <g className="world-flows-layer" opacity={activeJourney ? 0.16 : 1}>
                  {renderedFlows.map(flow => {
                    const arcPath =
                      projectionMode === "flat"
                        ? flatFlowPaths.get(flow.id)
                        : globeProj.pathGen(buildArcGeoJson(flow.from.coords, flow.to.coords));
                    if (!arcPath) return null;
                    const isHighlighted = activeFlowId === flow.id || hoveredFlowId === flow.id;
                    const dimmed = Boolean(activeFlowId && activeFlowId !== flow.id);
                    const strokeWidth = clamp(1.5 + Math.sqrt(flow.count) * 0.85, 1.7, 4.6);
                    return (
                      <g
                        key={flow.id}
                        className="world-flow-arc-group"
                        onPointerEnter={e => { if (e.pointerType === "mouse") setHoveredFlowId(flow.id); }}
                        onPointerLeave={e => { if (e.pointerType === "mouse") setHoveredFlowId(null); }}
                        onClick={e => {
                          e.stopPropagation();
                          if (!dragStateRef.current.moved) handleFocusFlow(flow);
                        }}
                      >
                        <path
                          d={arcPath}
                          fill="none"
                          stroke={isHighlighted ? "#d97706" : "#f59e0b"}
                          strokeWidth={isHighlighted ? strokeWidth + 1.4 : strokeWidth}
                          strokeLinecap="round"
                          strokeDasharray={isHighlighted ? "10 5" : "7 5"}
                          markerEnd="url(#world-arc-arrow)"
                          vectorEffect="non-scaling-stroke"
                          opacity={dimmed ? 0.14 : isHighlighted ? 1 : 0.82}
                          className={`world-flow-arc ${isHighlighted ? "highlighted" : ""}`}
                          style={{ pointerEvents: "none" }}
                        />
                        <path
                          d={arcPath}
                          fill="none"
                          stroke="transparent"
                          strokeWidth={28}
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                          style={{ cursor: "pointer" }}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Custom Heritage Indigo & Antique Gold Pins (collision-resolved & z-sorted) */}
              <g className="world-markers-layer" opacity={activeJourney ? 0.2 : 1}>
                {(() => {
                  const activeZoom = projectionMode === "flat" ? flatCam.z : zoom;
                  const markerInvScale = 1 / Math.pow(Math.max(activeZoom, 0.75), 0.78);
                  const minTouchRadius = isCompactViewport ? 22 / svgCssScale : 0;
                  const placed = data.countries
                    .map((stat, rankIdx) => {
                      if (!markerIsVisible(stat.country.coords)) return null;
                      const pt =
                        projectionMode === "flat"
                          ? flatBase.projection(stat.country.coords)
                          : globeProj.projection(stat.country.coords);
                      if (!pt) return null;
                      const radius = isCompactViewport
                        ? clamp(13.5 + Math.sqrt(stat.count) * 2.2, 14.5, 26)
                        : clamp(10 + Math.sqrt(stat.count) * 2.4, 11, 22);
                      return {
                        stat,
                        rankIdx,
                        origX: pt[0],
                        origY: pt[1],
                        x: pt[0],
                        y: pt[1],
                        radius,
                      };
                    })
                    .filter((item): item is NonNullable<typeof item> => item !== null)
                    .sort((a, b) => b.stat.count - a.stat.count);

                  // Iterative collision separation so dense Mediterranean/European bubbles don't overlap
                  const sepGap = isCompactViewport ? 5.5 : 3;
                  for (let pass = 0; pass < 12; pass += 1) {
                    for (let i = 0; i < placed.length; i += 1) {
                      for (let j = i + 1; j < placed.length; j += 1) {
                        const a = placed[i];
                        const b = placed[j];
                        const minDist = (a.radius + b.radius + sepGap) * markerInvScale;
                        const dx = b.x - a.x;
                        const dy = b.y - a.y;
                        const dist = Math.hypot(dx, dy);
                        if (dist < minDist) {
                          const angle = dist > 0.01 ? Math.atan2(dy, dx) : (j * 2.39996);
                          const overlap = minDist - dist;
                          const ux = Math.cos(angle);
                          const uy = Math.sin(angle);
                          // Keep higher-count anchor pins steady; push smaller pins outward
                          const aShare = i === 0 ? 0.05 : 0.18;
                          const bShare = 1 - aShare;
                          a.x -= ux * overlap * aShare;
                          a.y -= uy * overlap * aShare;
                          b.x += ux * overlap * bShare;
                          b.y += uy * overlap * bShare;
                        }
                      }
                    }
                  }

                  // Render smallest first, largest on top, selected/hovered always in front
                  const renderOrder = [...placed].sort((a, b) => {
                    const aHover = hoveredIso === a.stat.country.iso ? 2 : selectedIso === a.stat.country.iso ? 1 : 0;
                    const bHover = hoveredIso === b.stat.country.iso ? 2 : selectedIso === b.stat.country.iso ? 1 : 0;
                    if (aHover !== bHover) return aHover - bHover;
                    return a.stat.count - b.stat.count;
                  });

                  return renderOrder.map(({ stat, rankIdx, origX, origY, x, y, radius }) => {
                    const isSelected = selectedIso === stat.country.iso;
                    const isHovered = hoveredIso === stat.country.iso;
                    const wasDisplaced = Math.hypot(x - origX, y - origY) > 4 * markerInvScale;
                    const showLabel =
                      isSelected ||
                      isHovered ||
                      rankIdx < 5 ||
                      stat.count >= 12 ||
                      activeZoom >= 1.7;
                    const labelText = countryDisplayName(stat.country, locale);
                    const labelFontSize = isCompactViewport ? 11.5 : 9.8;
                    const labelWidth = Math.max(36, labelText.length * (labelFontSize * 0.62) + 12);
                    const hitRadius = Math.max(radius + 4, minTouchRadius);

                    return (
                      <g key={stat.country.iso}>
                        {wasDisplaced && (
                          <line
                            x1={origX}
                            y1={origY}
                            x2={x}
                            y2={y}
                            stroke="rgba(79, 70, 229, 0.36)"
                            strokeWidth={1.1 * markerInvScale}
                            strokeDasharray={`${2 * markerInvScale} ${2 * markerInvScale}`}
                            style={{ pointerEvents: "none" }}
                          />
                        )}
                        <g
                          transform={`translate(${x}, ${y}) scale(${markerInvScale})`}
                          className={`world-marker ${isSelected ? "selected" : ""}`}
                          style={{ transition: "none" }}
                          onPointerEnter={e => { if (e.pointerType === "mouse") setHoveredIso(stat.country.iso); }}
                          onPointerLeave={e => { if (e.pointerType === "mouse" && hoveredIso === stat.country.iso) setHoveredIso(null); }}
                          onClick={e => {
                            e.stopPropagation();
                            if (!dragStateRef.current.moved) handleSelectCountry(stat.country.iso);
                          }}
                        >
                          {/* Invisible >= 44px CSS touch target */}
                          <circle r={hitRadius} fill="transparent" />
                          {(isSelected || isHovered) && (
                            <circle
                              r={radius + 5.5}
                              fill="rgba(245, 158, 11, 0.16)"
                              stroke="#f59e0b"
                              strokeWidth={1.6}
                              className="world-marker-halo"
                            />
                          )}
                          <circle
                            r={isHovered || isSelected ? radius + 1.8 : radius}
                            fill={isSelected ? "#4338ca" : "#4f46e5"}
                            stroke="#f59e0b"
                            strokeWidth={isSelected ? 2.6 : 2}
                            filter="url(#world-pin-shadow)"
                          />
                          <circle
                            r={Math.max(4, (isHovered || isSelected ? radius + 1.8 : radius) - 2.4)}
                            fill="none"
                            stroke="rgba(238, 242, 255, 0.35)"
                            strokeWidth={0.8}
                          />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#ffffff"
                            fontSize={isCompactViewport ? (radius >= 19 ? 13.5 : 12) : (radius >= 16 ? 11.5 : 10)}
                            fontWeight={800}
                            style={{ pointerEvents: "none" }}
                          >
                            {stat.count}
                          </text>
                          {showLabel && (
                            <g transform={`translate(0, ${radius + 9})`} style={{ pointerEvents: "none" }}>
                              <rect
                                x={-labelWidth / 2}
                                y={-7.5}
                                width={labelWidth}
                                height={15}
                                rx={7.5}
                                fill={isSelected ? "#312e81" : "rgba(255, 255, 255, 0.92)"}
                                stroke={isSelected ? "#f59e0b" : "rgba(99, 102, 241, 0.35)"}
                                strokeWidth={0.9}
                              />
                              <text
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill={isSelected ? "#ffffff" : "#1e1b4b"}
                                fontSize={labelFontSize}
                                fontWeight={700}
                              >
                                {labelText}
                              </text>
                            </g>
                          )}
                        </g>
                      </g>
                    );
                  });
                })()}
              </g>

              {/* Person Journey Highlight Layer (Feature 1) */}
              {activeJourney && activeJourney.stops.length > 0 && (
                <g className="world-journey-layer">
                  {(() => {
                    const activeZoom = projectionMode === "flat" ? flatCam.z : zoom;
                    const invScale = 1 / Math.pow(Math.max(activeZoom, 0.75), 0.78);
                    const stops = activeJourney.stops;

                    const arcEl = (() => {
                      if (!activeJourney.hasArc || stops.length < 2) return null;
                      const fromStop = stops[0];
                      const toStop = stops[stops.length - 1];
                      let arcD: string | null = null;
                      if (projectionMode === "flat") {
                        const p1 = flatBase.projection(fromStop.country.coords);
                        const p2 = flatBase.projection(toStop.country.coords);
                        if (p1 && p2) arcD = buildFlatBezierArcPath(p1, p2);
                      } else {
                        arcD = globeProj.pathGen(buildArcGeoJson(fromStop.country.coords, toStop.country.coords)) ?? null;
                      }
                      if (!arcD) return null;
                      return (
                        <path
                          d={arcD}
                          fill="none"
                          stroke="#059669"
                          strokeWidth={3.2}
                          strokeLinecap="round"
                          strokeDasharray="8 5"
                          markerEnd="url(#world-journey-arrow)"
                          vectorEffect="non-scaling-stroke"
                          className="world-journey-arc"
                        />
                      );
                    })();

                    // If birth & burial are in the same country, render a single combined pin
                    const pinsToRender = activeJourney.sameCountry
                      ? [{
                          key: "combined",
                          coords: stops[0].country.coords,
                          country: stops[0].country,
                          badgeText: [
                            stops[0].year ? String(stops[0].year) : "",
                            stops[1]?.year ? String(stops[1].year) : "",
                          ].filter(Boolean).join("–") || countryDisplayName(stops[0].country, locale),
                          subLabel: countryDisplayName(stops[0].country, locale),
                          fill: "#059669",
                          icon: "🌱",
                        }]
                      : stops.map((stop, idx) => ({
                          key: `${stop.kind}-${idx}`,
                          coords: stop.country.coords,
                          country: stop.country,
                          badgeText: stop.year
                            ? `${stop.kind === "birth" ? t.world.journeyBirthLabel : stop.kind === "burial" ? t.world.journeyBurialLabel : t.world.journeyResidenceLabel} · ${stop.year}`
                            : `${stop.kind === "birth" ? t.world.journeyBirthLabel : stop.kind === "burial" ? t.world.journeyBurialLabel : t.world.journeyResidenceLabel}`,
                          subLabel: stop.rawLabel,
                          fill: stop.kind === "birth" ? "#059669" : "#d97706",
                          icon: stop.kind === "birth" ? "🌱" : stop.kind === "burial" ? "🕯️" : "🏠",
                        }));

                    return (
                      <>
                        {arcEl}
                        {pinsToRender.map(pin => {
                          if (!markerIsVisible(pin.coords)) return null;
                          const pt =
                            projectionMode === "flat"
                              ? flatBase.projection(pin.coords)
                              : globeProj.projection(pin.coords);
                          if (!pt) return null;
                          const labelW = Math.max(66, pin.badgeText.length * 6.6 + 18);
                          return (
                            <g
                              key={pin.key}
                              transform={`translate(${pt[0]}, ${pt[1]}) scale(${invScale})`}
                              className="world-journey-pin"
                              style={{ pointerEvents: "none" }}
                            >
                              <circle r={20} fill="rgba(5, 150, 105, 0.16)" stroke={pin.fill} strokeWidth={1.6} />
                              <circle r={12.5} fill={pin.fill} stroke="#ffffff" strokeWidth={2.5} filter="url(#world-pin-shadow)" />
                              <text textAnchor="middle" dominantBaseline="central" fontSize={11}>
                                {pin.icon}
                              </text>
                              <g transform="translate(0, 22)">
                                <rect
                                  x={-labelW / 2}
                                  y={-9}
                                  width={labelW}
                                  height={18}
                                  rx={9}
                                  fill="#1e1b4b"
                                  stroke="#ffffff"
                                  strokeWidth={1.2}
                                />
                                <text
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fill="#ffffff"
                                  fontSize={10}
                                  fontWeight={700}
                                >
                                  {pin.badgeText}
                                </text>
                              </g>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </g>
              )}
            </g>
          </svg>

          {/* Hover Tooltip Overlay (Country or Migration Arc) */}
          {hoveredCountry ? (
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
          ) : hoveredFlow ? (
            <div className="world-floating-tooltip" role="status">
              <span className="world-tooltip-flag">
                {hoveredFlow.from.flag} {arrowChar} {hoveredFlow.to.flag}
              </span>
              <div>
                <strong>
                  {countryDisplayName(hoveredFlow.from, locale)} {arrowChar}{" "}
                  {countryDisplayName(hoveredFlow.to, locale)}
                </strong>
                <span>
                  {t.world.flowTooltip(hoveredFlow.count)}
                  {hoveredFlow.examples[0] ? ` · ${hoveredFlow.examples[0].label}` : ""}
                </span>
              </div>
            </div>
          ) : null}

          {/* Interactive Pin / Country Popover Card (desktop) or Compact Banner (mobile) */}
          {popoverOpen && selectedCountry && (
            isCompactViewport ? (
              <div className="world-mobile-country-bar" role="status">
                <div className="world-mobile-country-info">
                  <span className="world-pin-popover-flag">{selectedCountry.country.flag}</span>
                  <div className="world-mobile-country-text">
                    <strong>{countryDisplayName(selectedCountry.country, locale)}</strong>
                    <small>
                      {locationMode === "birth"
                        ? t.world.bornHereCount(selectedCountry.count, selectedCountry.sharePct)
                        : t.world.buriedHereCount(selectedCountry.count, selectedCountry.sharePct)}
                    </small>
                  </div>
                </div>
                <div className="world-mobile-country-actions">
                  <button
                    type="button"
                    className="world-mobile-country-btn"
                    onClick={() => {
                      setActiveTab("country");
                      setPopoverOpen(false);
                      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    {t.world.viewCountryDetails} ↓
                  </button>
                  <button
                    type="button"
                    className="world-pin-popover-close"
                    onClick={() => { setPopoverOpen(false); setHoveredIso(null); }}
                    aria-label={t.world.closePopover}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            ) : (
            <div className="world-pin-popover" role="dialog" aria-label={countryDisplayName(selectedCountry.country, locale)}>
              <div className="world-pin-popover-head">
                <div className="world-pin-popover-title">
                  <span className="world-pin-popover-flag">{selectedCountry.country.flag}</span>
                  <div>
                    <strong>{countryDisplayName(selectedCountry.country, locale)}</strong>
                    <small>
                      {locationMode === "birth"
                        ? t.world.bornHereCount(selectedCountry.count, selectedCountry.sharePct)
                        : t.world.buriedHereCount(selectedCountry.count, selectedCountry.sharePct)}
                    </small>
                  </div>
                </div>
                <button
                  type="button"
                  className="world-pin-popover-close"
                  onClick={() => { setPopoverOpen(false); setHoveredIso(null); }}
                  aria-label={t.world.closePopover}
                  title={t.world.closePopover}
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="world-pin-popover-list">
                {selectedCountry.people.slice(0, 5).map(({ person }) => (
                  <div key={person.id} className="world-pin-popover-item">
                    <button
                      type="button"
                      className="world-pin-popover-person"
                      onClick={() => onSelectPerson(person.id)}
                    >
                      <PersonAvatar person={person} size="small" />
                      <div className="world-pin-popover-meta">
                        <span>{personName(person, locale)}</span>
                        {person.birthYear && <small>{person.birthYear}</small>}
                      </div>
                    </button>
                    <button
                      type="button"
                      className="world-action-chip"
                      onClick={() => onFocusOnMap(person.id)}
                      title={t.world.openInTree}
                      aria-label={t.world.openInTree}
                    >
                      🌳
                    </button>
                  </div>
                ))}
              </div>
              {selectedCountry.people.length > 5 && (
                <button
                  type="button"
                  className="world-pin-popover-more"
                  onClick={() => {
                    setActiveTab("country");
                    setPopoverOpen(false);
                  }}
                >
                  {t.world.viewAllInCountry} ({selectedCountry.people.length})
                </button>
              )}
            </div>
            )
          )}

          {/* Person Journey Bottom Card (Feature 1) */}
          {activeJourney && (
            <div className="world-journey-card" role="dialog" aria-label={personName(activeJourney.person, locale)}>
              <div className="world-journey-card-head">
                <div className="world-journey-person">
                  <PersonAvatar person={activeJourney.person} size="small" />
                  <div className="world-journey-person-meta">
                    <strong>{personName(activeJourney.person, locale)}</strong>
                    <div className="world-journey-stops-inline">
                      {activeJourney.stops.length === 0 ? (
                        <span className="world-journey-missing-note">{t.world.journeyNoLocations}</span>
                      ) : (
                        activeJourney.stops.map((stop, idx) => (
                          <span key={`${stop.kind}-${idx}`} className={`world-journey-stop-pill ${stop.kind}`}>
                            <span>{stop.kind === "birth" ? "🌱" : stop.kind === "burial" ? "🕯️" : "🏠"}</span>
                            <span>
                              {stop.kind === "birth"
                                ? t.world.journeyBirthLabel
                                : stop.kind === "burial"
                                  ? t.world.journeyBurialLabel
                                  : t.world.journeyResidenceLabel}
                              : {stop.country.flag} {stop.rawLabel}
                              {stop.year ? ` (${stop.year})` : ""}
                            </span>
                          </span>
                        ))
                      )}
                      {activeJourney.stops.length > 0 && activeJourney.missingBirth && (
                        <span className="world-journey-missing-note">
                          · {t.world.journeyMissingBirth}
                          {activeJourney.unmappedBirthRaw ? ` (${activeJourney.unmappedBirthRaw})` : ""}
                        </span>
                      )}
                      {activeJourney.stops.length > 0 && activeJourney.missingBurial && (
                        <span className="world-journey-missing-note">
                          · {t.world.journeyMissingBurial}
                          {activeJourney.unmappedBurialRaw ? ` (${activeJourney.unmappedBurialRaw})` : ""}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="world-pin-popover-close"
                  onClick={closeJourney}
                  aria-label={t.world.journeyReset}
                  title={t.world.journeyReset}
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="world-journey-card-actions">
                <button
                  type="button"
                  className="world-journey-action-btn primary"
                  onClick={() => onSelectPerson(activeJourney.person.id)}
                >
                  {t.world.journeyOpenProfile}
                </button>
                {journeyStory && (
                  <Link
                    href={(() => {
                      const params = new URLSearchParams();
                      withLocaleParam(params, locale);
                      const qs = params.toString();
                      return `/stories/people/${journeyStory.slug}${qs ? `?${qs}` : ""}`;
                    })()}
                    className="world-journey-action-btn story"
                  >
                    📖 {t.world.journeyOpenStory}
                  </Link>
                )}
                <button
                  type="button"
                  className="world-journey-action-btn"
                  onClick={() => {
                    if (typeof window === "undefined") return;
                    const url = new URL(window.location.href);
                    url.searchParams.set("journey", activeJourney.person.id);
                    withLocaleParam(url.searchParams, locale);
                    void navigator.clipboard?.writeText(url.toString());
                    setJourneyShareCopied(true);
                    window.setTimeout(() => setJourneyShareCopied(false), 2000);
                  }}
                >
                  🔗 {journeyShareCopied ? t.world.journeyShareCopied : t.world.journeyShare}
                </button>
              </div>
            </div>
          )}

          {/* Mobile Flow Banner when an arc is selected (Feature 2) */}
          {!activeJourney && isCompactViewport && activeFlow && activeTab === "flow" && (
            <div className="world-mobile-country-bar" role="status">
              <div className="world-mobile-country-info">
                <span className="world-pin-popover-flag">
                  {activeFlow.from.flag} {arrowChar} {activeFlow.to.flag}
                </span>
                <div className="world-mobile-country-text">
                  <strong>
                    {countryDisplayName(activeFlow.from, locale)} {arrowChar} {countryDisplayName(activeFlow.to, locale)}
                  </strong>
                  <small>{t.world.routesCount(activeFlow.count)}</small>
                </div>
              </div>
              <div className="world-mobile-country-actions">
                <button
                  type="button"
                  className="world-mobile-country-btn"
                  onClick={() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                >
                  {t.world.viewCountryDetails} ↓
                </button>
                <button
                  type="button"
                  className="world-pin-popover-close"
                  onClick={() => { setActiveFlowId(null); setActiveTab("insights"); }}
                  aria-label={t.world.closePopover}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
          )}

          {/* Map Zoom & Center Controls */}
          <div className="world-zoom-controls">
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => {
                if (projectionMode === "flat") {
                  zoomFlatAroundPoint(SVG_WIDTH / 2, SVG_HEIGHT / 2, FLAT_ZOOM_BUTTON_FACTOR, true);
                } else {
                  animateGlobeZoomBy(GLOBE_ZOOM_BUTTON_FACTOR);
                }
              }}
              aria-label={t.world.zoomIn}
              title={t.world.zoomIn}
            >
              +
            </button>
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => {
                if (projectionMode === "flat") {
                  zoomFlatAroundPoint(SVG_WIDTH / 2, SVG_HEIGHT / 2, 1 / FLAT_ZOOM_BUTTON_FACTOR, true);
                } else {
                  animateGlobeZoomBy(1 / GLOBE_ZOOM_BUTTON_FACTOR);
                }
              }}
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
              <UiIcon name="focus" size="xs" />
            </button>
            <button
              type="button"
              className="world-ctrl-btn"
              onClick={() => {
                setActiveFlowId(null);
                setPopoverOpen(false);
                if (projectionMode === "globe") {
                  animateGlobeTo(-DEFAULT_ROTATION[0], -DEFAULT_ROTATION[1], 1.08);
                  targetGlobeZoomRef.current = 1.08;
                } else {
                  setFlatCamImmediate(DEFAULT_FLAT_CAM);
                }
              }}
              aria-label={t.world.resetView}
              title={t.world.resetView}
            >
              <ResetViewIcon />
            </button>
          </div>

          {!(popoverOpen && selectedCountry) && !activeJourney && !(isCompactViewport && activeFlow && activeTab === "flow") && (
            <div className="world-stage-hint">
              {isCompactViewport
                ? (projectionMode === "globe" ? t.world.dragHintMobileGlobe : t.world.dragHintMobileFlat)
                : (projectionMode === "globe" ? t.world.dragHintGlobe : t.world.dragHintFlat)}
            </div>
          )}
        </div>

        {/* Compact Map Legend */}
        <div className="world-map-legend" aria-hidden="true">
          <div className="world-legend-scale">
            <span>{t.world.legendLess}</span>
            <span className="world-legend-swatches">
              <i style={{ backgroundColor: "#c7d2fe" }} />
              <i style={{ backgroundColor: "#818cf8" }} />
              <i style={{ backgroundColor: "#6366f1" }} />
              <i style={{ backgroundColor: "#4f46e5" }} />
            </span>
            <span>{t.world.legendMore}</span>
          </div>
          {showFlows && (
            <div className="world-legend-flow">
              <span className="world-legend-arc-sample" />
              <span>{locationMode === "birth" ? t.world.legendFlowsBirth : t.world.legendFlowsBurial}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right/Side Insights & Country Details Panel */}
      <aside ref={panelRef} className="world-panel">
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
            <UiIcon name="location" size="xs" />{" "}
            <span>
              {selectedCountry
                ? `${selectedCountry.country.flag} ${countryDisplayName(selectedCountry.country, locale)}`
                : t.world.tabCountry}
            </span>
          </button>
          {activeFlow && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "flow"}
              className={`world-panel-tab ${activeTab === "flow" ? "active" : ""}`}
              onClick={() => setActiveTab("flow")}
            >
              ✈️ <span>{t.world.flowTabTitle}</span>
            </button>
          )}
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
                {generationRange !== null && locationMode === "birth" && data.flows.length > 0 && (
                  <p className="world-flows-hint">{t.world.flowsGenFilterHint}</p>
                )}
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
                            <button
                              key={c.iso}
                              type="button"
                              className="world-gen-legend-btn"
                              onClick={() => handleSelectCountry(c.iso)}
                            >
                              {c.flag} {locale === "en" ? c.nameEn : c.nameHe} {c.sharePct}%
                            </button>
                          ))}
                          {gen.otherCount > 0 && (
                            <span className="world-gen-other">{t.world.genOtherLabel(gen.otherSharePct)}</span>
                          )}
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
                      <input
                        type="search"
                        className="world-missing-search"
                        placeholder={t.world.missingSearchPlaceholder}
                        value={missingSearch}
                        onChange={e => setMissingSearch(e.target.value)}
                      />
                      {filteredMissing.unmapped.length === 0 && filteredMissing.unknown.length === 0 ? (
                        <p className="world-empty-note">{t.world.missingNoResults}</p>
                      ) : (
                        <div className="world-missing-list">
                          {filteredMissing.unmapped.map(({ person, rawValue }) => {
                            const ctx = missingContextById.get(person.id);
                            const contextParts: string[] = [];
                            if (ctx && ctx.parents.length > 0) {
                              contextParts.push(`${t.world.missingParentsPrefix} ${ctx.parents.map(p => personName(p, locale)).join(", ")}`);
                            }
                            if (ctx && ctx.spouses.length > 0) {
                              contextParts.push(`${t.world.missingSpousePrefix} ${ctx.spouses.map(s => personName(s, locale)).join(", ")}`);
                            }
                            return (
                              <div key={`unmapped-${person.id}`} className="world-missing-row">
                                <button
                                  type="button"
                                  className="world-missing-person-btn"
                                  onClick={() => onSelectPerson(person.id)}
                                >
                                  <PersonAvatar person={person} size="small" />
                                  <div className="world-missing-person-meta">
                                    <div className="world-missing-person-head">
                                      <strong>{personName(person, locale)}</strong>
                                      {person.birthYear && (
                                        <span className="world-missing-year-badge">{t.world.missingBornYear(person.birthYear)}</span>
                                      )}
                                      <span className="world-missing-raw-badge">{rawValue}</span>
                                    </div>
                                    {contextParts.length > 0 && (
                                      <small>{contextParts.join(" · ")}</small>
                                    )}
                                  </div>
                                </button>
                                {onSuggestEdit && (
                                  <button
                                    type="button"
                                    className="world-missing-edit-btn"
                                    onClick={() => onSuggestEdit(person)}
                                  >
                                    ✏️ {t.world.missingSuggestEdit}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                          {filteredMissing.unknown.map(person => {
                            const ctx = missingContextById.get(person.id);
                            const contextParts: string[] = [];
                            if (ctx && ctx.parents.length > 0) {
                              contextParts.push(`${t.world.missingParentsPrefix} ${ctx.parents.map(p => personName(p, locale)).join(", ")}`);
                            }
                            if (ctx && ctx.spouses.length > 0) {
                              contextParts.push(`${t.world.missingSpousePrefix} ${ctx.spouses.map(s => personName(s, locale)).join(", ")}`);
                            }
                            return (
                              <div key={person.id} className="world-missing-row">
                                <button
                                  type="button"
                                  className="world-missing-person-btn"
                                  onClick={() => onSelectPerson(person.id)}
                                >
                                  <PersonAvatar person={person} size="small" />
                                  <div className="world-missing-person-meta">
                                    <div className="world-missing-person-head">
                                      <strong>{personName(person, locale)}</strong>
                                      {person.birthYear && (
                                        <span className="world-missing-year-badge">{t.world.missingBornYear(person.birthYear)}</span>
                                      )}
                                    </div>
                                    {contextParts.length > 0 && (
                                      <small>{contextParts.join(" · ")}</small>
                                    )}
                                  </div>
                                </button>
                                {onSuggestEdit && (
                                  <button
                                    type="button"
                                    className="world-missing-edit-btn"
                                    onClick={() => onSuggestEdit(person)}
                                  >
                                    ✏️ {t.world.missingSuggestEdit}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : activeTab === "flow" && activeFlow ? (
            <div className="world-flow-detail">
              <div className="world-country-hero">
                <div className="world-country-hero-top">
                  <div className="world-country-title-wrap">
                    <span className="world-country-flag">
                      {activeFlow.from.flag} {arrowChar} {activeFlow.to.flag}
                    </span>
                    <div>
                      <h3>
                        {countryDisplayName(activeFlow.from, locale)} {arrowChar}{" "}
                        {countryDisplayName(activeFlow.to, locale)}
                      </h3>
                      <p>{t.world.routesCount(activeFlow.count)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="button ghost small-btn"
                    onClick={() => { setActiveFlowId(null); setActiveTab("insights"); }}
                  >
                    {t.world.flowBackToInsights}
                  </button>
                </div>

                <div className="world-country-badges">
                  <span className="world-stat-pill alive">
                    {t.world.routesCount(activeFlow.count)}
                  </span>
                  {activeFlow.earliestYear !== undefined && activeFlow.latestYear !== undefined && (
                    <span className="world-stat-pill years">
                      <UiIcon name="calendar" size="xs" />{" "}
                      {t.world.yearSpan(activeFlow.earliestYear, activeFlow.latestYear)}
                    </span>
                  )}
                </div>

                {(generationRange !== null || (timelineEnabled && timelineYear !== null)) && (
                  <p className="world-flows-hint">
                    {t.world.flowFilterActiveNote(
                      generationRange ? t.world.genRangeLabel(generationRange[0], generationRange[1]) : undefined,
                      timelineEnabled ? timelineYear : null
                    )}
                  </p>
                )}
              </div>

              <div className="world-section-card">
                <h4 className="world-section-title">{t.world.flowMembersTitle} ({activeFlow.members.length})</h4>
                <div className="world-people-list">
                  {activeFlow.members.map((member, idx) => (
                    <article key={`${member.person.id}-${idx}`} className="world-person-card">
                      <button
                        type="button"
                        className="world-person-main"
                        onClick={() => onSelectPerson(member.person.id)}
                      >
                        <PersonAvatar person={member.person} size="small" />
                        <div className="world-person-info">
                          <strong>{personName(member.person, locale)}</strong>
                          <small>
                            {[
                              member.person.birthYear ? String(member.person.birthYear) : undefined,
                              locationMode === "birth" && member.parent
                                ? t.world.flowFromParentPrefix(personName(member.parent, locale))
                                : undefined,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        </div>
                      </button>
                      <div className="world-person-actions">
                        <button
                          type="button"
                          className="world-action-chip"
                          onClick={() => startJourney(member.person.id)}
                          title={t.world.flowViewJourney}
                        >
                          🧭
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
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
                      <UiIcon name="calendar" size="xs" /> {t.world.yearSpan(selectedCountry.earliestYear, selectedCountry.latestYear)}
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
                        <PersonAvatar person={person} size="small" />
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
                            <span className="world-person-subplace"><UiIcon name="location" size="xs" /> {rawLocation}</span>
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

      {journeySearchOpen && (
        <PersonSearchSheet
          graph={graph}
          title={t.world.journeySearchTitle}
          placeholder={t.world.journeySearchPlaceholder}
          onClose={() => setJourneySearchOpen(false)}
          onSelectPerson={id => startJourney(id)}
        />
      )}
    </section>
  );
}
