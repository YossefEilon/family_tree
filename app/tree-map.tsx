"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ageLabel,
  descendants,
  isBirthdayInCurrentHebrewMonth,
  spouses,
  type FamilyGraph,
  type Person,
} from "@/lib/domain";
import {
  personBirthCountry,
  personName,
  personPreviousLastName,
  personRole,
} from "@/lib/i18n";
import { hasPersonFullStory } from "@/lib/person-stories";
import { resolveInitialFocusPerson } from "@/lib/perspective";
import { buildBranchShareUrl, type BranchSummary } from "@/lib/branches";
import { copyTextToClipboard } from "@/lib/relationship-share";
import {
  calculateFamilyLayout,
  edgePath,
  NODE_HEIGHT,
  NODE_WIDTH,
  spouseConnectorMidpoint,
  type EdgeStyle,
  type PositionedPerson,
} from "@/lib/layout";
import {
  computeBoundsCamera,
  computeGenerationCamera,
  computeGenerations,
  computeTreeBounds,
  extractBirthCountries,
  GENERATION_PALETTE,
  generationLevelForYear,
  lineageOf,
  pruneCollapsedSubtrees,
  semanticLodForScale,
  timelineStatusForYear,
  timelineYearBounds,
  zoomCameraAtPoint,
  type MapLens,
  type MapTheme,
  type SemanticLod,
  type TimelineStatus,
} from "@/lib/map-utils";
import { useLanguage } from "./language-provider";
import { PersonAvatar } from "./person-avatar";
import { CloseIcon, FitAllIcon, FocusRootIcon, UiIcon } from "./ui-icon";
import { EraParallaxBackdrop } from "./era-parallax-backdrop";

// With a 1:1 screen-pixel SVG viewBox, scale = 1.0 renders each 250x132 card
// at its exact 250x132 CSS pixel size regardless of total tree width.
export const MAX_MAP_SCALE = 5;
const MOBILE_MAX_MAP_SCALE = 2;
const ABSOLUTE_MIN_SCALE = 0.03;
const MOBILE_MIN_SCALE = 0.12;
const ZOOM_BUTTON_FACTOR = 1.45;

export type PersonStats = { children: number; descendants: number };

export type HighlightedPathState = {
  fromId: string;
  toId: string;
  personIds: Set<string>;
  edgeKeys: Set<string>;
  summary: string;
};

export type MapFocusRequest = {
  personId?: string;
  fitAll?: boolean;
  pathIds?: string[];
  initialMode?: "root-default" | "direct-person";
  nonce: number;
};

type CameraState = { scale: number; x: number; y: number };

type TreeMapProps = {
  graph: FamilyGraph;
  personStats: Map<string, PersonStats>;
  selectedId: string | null;
  myPersonId?: string | null;
  branches?: BranchSummary[];
  focusRequest: MapFocusRequest | null;
  filter: string | null;
  onSetFilter: (personId: string | null) => void;
  highlightedPath: HighlightedPathState | null;
  onClearHighlightedPath: () => void;
  onOpenRelationshipFinder: (fromId?: string | null, toId?: string | null) => void;
  onOpenFullProfile: (personId: string) => void;
  onAddMember: (personId: string) => void;
  onFocusChange?: (personId: string | null) => void;
  canEdit: boolean;
  pendingNewPersonIds?: Set<string>;
  pendingPersonIds?: Set<string>;
  pendingRelationshipKeys?: Set<string>;
  viewportWidth: number;
  isMobile: boolean;
  saveError: string | null;
  onClearSaveError: () => void;
};

function clampScale(value: number, minScale = ABSOLUTE_MIN_SCALE, maxScale = MAX_MAP_SCALE): number {
  return Math.max(minScale, Math.min(maxScale, value));
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type MapNodeProps = {
  person: PositionedPerson;
  stats: PersonStats;
  lod: SemanticLod;
  lens: MapLens;
  accentColor: string;
  isFocused: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  isAncestor: boolean;
  isDescendant: boolean;
  pathState?: "highlighted" | "dimmed";
  timelineStatus?: TimelineStatus;
  hiddenCount: number;
  isCollapsed: boolean;
  allowCollapseChip: boolean;
  canEdit: boolean;
  pendingKind?: "new" | "edit";
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onToggleCollapse: () => void;
  onAddMember: () => void;
};

function MapPersonNode({
  person,
  stats,
  lod,
  lens,
  accentColor,
  isFocused,
  isHovered,
  isDimmed,
  isAncestor,
  isDescendant,
  pathState,
  timelineStatus,
  hiddenCount,
  isCollapsed,
  allowCollapseChip,
  canEdit,
  pendingKind,
  onSelect,
  onHoverStart,
  onHoverEnd,
  onToggleCollapse,
  onAddMember,
}: MapNodeProps) {
  const { locale, t } = useLanguage();
  const isDeceased = !person.isAlive || person.deathYear !== undefined;
  const fullDisplayName = personName(person, locale);
  const hasBirthdayThisMonth = !isDeceased && isBirthdayInCurrentHebrewMonth(person);
  const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim() || hasPersonFullStory(person.id));
  const birthCountry = personBirthCountry(person, locale);
  const roleText = personRole(person, locale);
  const prevLast = personPreviousLastName(person, locale);
  const yearsText = person.birthYear
    ? `${person.birthYear}${person.deathYear ? `–${person.deathYear}` : ""}`
    : "";
  const personAge = ageLabel(person, new Date(), locale);
  const statusText = isDeceased
    ? t.canvas.cardDeceased(person.deathYear !== undefined ? personAge : undefined)
    : (personAge ?? "");
  const statusLine = [statusText, yearsText].filter(Boolean).join(" · ") || t.canvas.cardClickPrompt;
  const subTitle = roleText ? roleText : prevLast ? t.canvas.maidenPrefix(prevLast) : "";
  const displayName = fullDisplayName.length > 18 ? `${fullDisplayName.slice(0, 17)}…` : fullDisplayName;
  const overviewName = fullDisplayName.length > 14 ? `${fullDisplayName.slice(0, 13)}…` : fullDisplayName;
  const displaySubTitle = subTitle.length > 22 ? `${subTitle.slice(0, 21)}…` : subTitle;
  const familyMeta = stats.children > 0
    ? t.canvas.cardChildren(stats.children, stats.descendants)
    : t.canvas.cardClickFull;

  const isTimelineUnborn = timelineStatus === "unborn";
  const isTimelineDeceased = timelineStatus === "deceased";
  const effectiveDeceased = timelineStatus ? isTimelineDeceased : isDeceased;

  const cardClasses = [
    "person-card",
    "studio-node",
    `lod-${lod}`,
    isFocused ? "selected" : "",
    isHovered ? "hovered" : "",
    isDimmed ? "lineage-dimmed" : "",
    isAncestor ? "lineage-ancestor" : "",
    isDescendant ? "lineage-descendant" : "",
    pathState ? `path-${pathState}` : "",
    effectiveDeceased ? "deceased" : "",
    isTimelineUnborn ? "timeline-unborn" : "",
    pendingKind === "new" ? "pending-node" : "",
    pendingKind === "edit" ? "pending-edit" : "",
    lens !== "default" ? `lens-${lens}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const showCollapseButton = allowCollapseChip && stats.children > 0 && (isCollapsed || isFocused || isHovered);

  // Bird's-eye semantic LOD: bold, high-contrast tile that stays unmistakably visible even at 8%–35% zoom
  if (lod === "overview") {
    return (
      <g
        className={cardClasses}
        transform={`translate(${person.x - NODE_WIDTH / 2},${person.y - NODE_HEIGHT / 2})`}
        onClick={onSelect}
        onPointerEnter={onHoverStart}
        onPointerLeave={onHoverEnd}
        role="button"
        tabIndex={0}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
      >
        <title>{fullDisplayName}{yearsText ? ` (${yearsText})` : ""}</title>
        <rect
          className="person-card-bg studio-overview-bg"
          x="2"
          y="4"
          width={NODE_WIDTH - 4}
          height={NODE_HEIGHT - 8}
          rx="28"
          style={{
            fill: accentColor,
            stroke: isFocused ? "#f59e0b" : "#ffffff",
            strokeWidth: isFocused ? 10 : 6,
          }}
        />
        <rect
          x="10"
          y="12"
          width={NODE_WIDTH - 20}
          height={NODE_HEIGHT - 24}
          rx="22"
          fill="rgba(15, 23, 42, 0.22)"
        />
        <text
          className="studio-overview-name-solid"
          x={NODE_WIDTH / 2}
          y={yearsText ? "62" : "74"}
          textAnchor="middle"
          direction="ltr"
          unicodeBidi="plaintext"
        >
          {overviewName}
        </text>
        {yearsText && (
          <text
            className="studio-overview-years-solid"
            x={NODE_WIDTH / 2}
            y="96"
            textAnchor="middle"
            direction="ltr"
            unicodeBidi="plaintext"
          >
            {yearsText}
          </text>
        )}
        {isCollapsed && hiddenCount > 0 && (
          <g
            className="studio-collapse-pill collapsed"
            transform={`translate(${NODE_WIDTH / 2}, ${NODE_HEIGHT - 4})`}
            onClick={e => { e.stopPropagation(); onToggleCollapse(); }}
          >
            <rect x="-38" y="-16" width="76" height="32" rx="16" />
            <text x="0" y="6" textAnchor="middle" style={{ fontSize: "16px" }}>+{hiddenCount}</text>
          </g>
        )}
      </g>
    );
  }

  return (
    <g
      className={cardClasses}
      transform={`translate(${person.x - NODE_WIDTH / 2},${person.y - NODE_HEIGHT / 2})`}
      onClick={onSelect}
      onPointerEnter={onHoverStart}
      onPointerLeave={onHoverEnd}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
    >
      <rect className="person-card-bg" width={NODE_WIDTH} height={NODE_HEIGHT} rx="18" />
      <path
        className={`person-card-accent ${person.gender}`}
        style={lens !== "default" ? { fill: accentColor, opacity: 0.95 } : undefined}
        d="M 18 2 H 232 A 16 16 0 0 1 248 18 V 12 H 2 V 18 A 16 16 0 0 1 18 2 Z"
      />
      <path className="person-card-footer-bg" d="M 2 92 H 248 V 114 A 16 16 0 0 1 232 130 H 18 A 16 16 0 0 1 2 114 Z" />

      {hasBirthdayThisMonth && (
        <g className="birthday-card-balloons" aria-hidden="true">
          <g className="card-balloon card-balloon-pink"><ellipse cx="218" cy="20" rx="7" ry="9" /><path d="M218 29v18" /></g>
          <g className="card-balloon card-balloon-blue"><ellipse cx="235" cy="31" rx="7" ry="9" /><path d="M235 40v15" /></g>
          <g className="card-balloon card-balloon-yellow"><ellipse cx="202" cy="35" rx="7" ry="9" /><path d="M202 44v12" /></g>
        </g>
      )}

      {effectiveDeceased && lens === "default" && (
        <g className="studio-memorial-mark" transform="translate(226, 21)" aria-hidden="true">
          <circle cx="10" cy="10" r="9" />
          <path d="M10 5.2c1.2 1.5 1.8 2.6 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1 .6-2.1 1.8-3.6Z" className="memorial-flame" />
          <rect x="8.3" y="11" width="3.4" height="4.2" rx="0.8" className="memorial-candle" />
        </g>
      )}

      <circle
        className={`person-card-ring ${person.gender}`}
        style={
          lens !== "default"
            ? { stroke: accentColor, strokeWidth: 2 }
            : undefined
        }
        cx="39"
        cy="48"
        r="24"
      />
      <PersonAvatar person={person} generation={Math.max(1, person.level + 1)} variant="svg" />

      <text className="name" x="72" y="38" textAnchor="start" direction="ltr" unicodeBidi="plaintext">
        <title>{fullDisplayName}</title>
        {displayName}
      </text>

      {displaySubTitle ? (
        <text className={`meta ${roleText ? "role" : ""}`} x="72" y="56" textAnchor="start" direction="ltr" unicodeBidi="plaintext">
          {displaySubTitle}
        </text>
      ) : null}

      <text
        className="meta status-line"
        x="72"
        y={displaySubTitle ? "74" : "60"}
        textAnchor="start"
        direction="ltr"
        unicodeBidi="plaintext"
      >
        {statusLine}
      </text>

      {lod === "detail" && birthCountry && (
        <g className="studio-country-tag" transform="translate(72, 77)">
          <image href="/assets/ui/icon-location-pin.webp" x="0" y="0" width="12" height="12" preserveAspectRatio="xMidYMid meet" />
          <text className="meta studio-detail-country" x="15" y="10" textAnchor="start" direction="ltr" unicodeBidi="plaintext">
            {birthCountry.length > 18 ? `${birthCountry.slice(0, 17)}…` : birthCountry}
          </text>
        </g>
      )}

      <line className="studio-card-divider" x1="12" y1="92" x2="238" y2="92" strokeWidth="1" />

      {pendingKind && (
        <g className={`pending-svg-badge ${pendingKind === "new" ? "is-new" : "is-edit"}`}>
          <title>{t.changes.pendingBadgeFull}</title>
          <rect x="150" y="-11" width="92" height="22" rx="11" />
          <text x="196" y="4" textAnchor="middle">{t.changes.pendingBadgeShort}</text>
        </g>
      )}

      {hasBirthdayThisMonth && (
        <g className="birthday-badge">
          <title>{t.canvas.cardBirthdayTitle}</title>
          <rect x="150" y="99" width="88" height="24" rx="12" />
          <text x="194" y="115" textAnchor="middle">{t.canvas.cardBirthdayPill}</text>
        </g>
      )}

      {!hasBirthdayThisMonth && hasStory && (
        <g className="studio-story-pill">
          <title>{t.canvas.hasStoryLabel}</title>
          <rect x="206" y="100" width="32" height="22" rx="11" />
          <text x="222" y="115" textAnchor="middle">📖</text>
        </g>
      )}

      {!canEdit && (
        <text
          className={`meta family-meta ${stats.children > 0 ? "has-children" : ""}`}
          x="16"
          y="115"
          textAnchor="start"
          direction="ltr"
          unicodeBidi="plaintext"
        >
          {familyMeta}
        </text>
      )}

      {canEdit && (
        <g
          className="add-member-button"
          role="button"
          tabIndex={0}
          onClick={event => { event.stopPropagation(); onAddMember(); }}
          onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.stopPropagation(); onAddMember(); } }}
        >
          <rect x="14" y="99" width="110" height="24" rx="12" />
          <text x="69" y="115" textAnchor="middle">{t.canvas.cardAddRelation}</text>
        </g>
      )}

      {showCollapseButton && (
        <g
          className={`studio-collapse-pill ${isCollapsed ? "collapsed" : ""}`}
          transform={`translate(${NODE_WIDTH / 2}, ${NODE_HEIGHT + 2})`}
          role="button"
          tabIndex={0}
          onClick={event => { event.stopPropagation(); onToggleCollapse(); }}
          onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.stopPropagation(); onToggleCollapse(); } }}
        >
          <title>{isCollapsed ? t.canvas.expandBranchTitle(hiddenCount) : t.canvas.collapseBranchTitle}</title>
          <rect x={isCollapsed ? -24 : -13} y="-12" width={isCollapsed ? 48 : 26} height="24" rx="12" />
          <text x="0" y="4" textAnchor="middle">{isCollapsed ? `+${hiddenCount}` : "−"}</text>
        </g>
      )}
    </g>
  );
}

export default function TreeMap({
  graph,
  personStats,
  selectedId,
  myPersonId,
  branches,
  focusRequest,
  filter,
  onSetFilter,
  highlightedPath,
  onClearHighlightedPath,
  onOpenRelationshipFinder,
  onOpenFullProfile,
  onAddMember,
  onFocusChange,
  canEdit,
  pendingNewPersonIds,
  pendingPersonIds,
  pendingRelationshipKeys,
  viewportWidth,
  isMobile,
  saveError,
  onClearSaveError,
}: TreeMapProps) {
  const { locale, t } = useLanguage();

  // Studio view states
  const [lens, setLens] = useState<MapLens>("default");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [edgeStyle, setEdgeStyle] = useState<EdgeStyle>("curved");
  const [mapTheme, setMapTheme] = useState<MapTheme>("light");
  const [showMinimap, setShowMinimap] = useState<boolean>(() => !isMobile);
  const [genRulerMinimized, setGenRulerMinimized] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [branchCopied, setBranchCopied] = useState(false);
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);
  const [mobileLegendOpen, setMobileLegendOpen] = useState(true);
  const [lensFade, setLensFade] = useState<{ start: boolean; end: boolean }>({ start: false, end: false });
  const lensBarRef = useRef<HTMLDivElement>(null);

  // Interactive focus states
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  // Time-travel scrubber state
  const yearBounds = useMemo(() => timelineYearBounds(graph.people), [graph.people]);
  const [timelineActive, setTimelineActive] = useState(false);
  const [timelineYear, setTimelineYear] = useState<number>(yearBounds.maxYear);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [timelineAutoFollow, setTimelineAutoFollow] = useState(true);
  const [pinnedGenerationLevel, setPinnedGenerationLevel] = useState<number | null>(null);

  // Real CSS pixel dimensions of the SVG canvas (1:1 screen-pixel coordinate space)
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({
    width: Math.max(320, viewportWidth),
    height: 700,
  });

  // Camera state with ref mirrors for smooth rAF interpolation & stacked zoom clicks
  const [camera, setCamera] = useState<CameraState>({ scale: 0.95, x: 0, y: 0 });
  const cameraRef = useRef<CameraState>(camera);
  cameraRef.current = camera;
  const targetCameraRef = useRef<CameraState | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const minimapSvgRef = useRef<SVGSVGElement>(null);
  const didDrag = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const panStart = useRef<{ x: number; y: number; camera: CameraState } | null>(null);
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null);
  const lastTouchTap = useRef<{ time: number; x: number; y: number } | null>(null);
  const minimapDragging = useRef(false);
  const didInitialFit = useRef(false);
  const lastHandledNonce = useRef<number>(-1);

  // Measure actual rendered SVG container size so 100% zoom = exact 250x132 CSS px cards
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const updateSize = () => {
      const rect = svg.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSvgSize(prev =>
          Math.abs(prev.width - rect.width) > 1 || Math.abs(prev.height - rect.height) > 1
            ? { width: rect.width, height: rect.height }
            : prev
        );
      }
    };
    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateSize);
      ro.observe(svg);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Sync minimap default when transitioning desktop <-> mobile
  useEffect(() => {
    if (isMobile) setShowMinimap(false);
  }, [isMobile]);

  // Filter + collapsed subtree pruning (deterministic)
  const { visibleGraph, hiddenCountByPersonId } = useMemo(() => {
    let base: FamilyGraph = graph;
    if (filter) {
      const ids = descendants(graph, filter);
      spouses(graph, filter).forEach(id => ids.add(id));
      base = {
        people: graph.people.filter(p => ids.has(p.id)),
        relationships: graph.relationships.filter(r => ids.has(r.sourceId) && ids.has(r.targetId)),
      };
    }
    const pruned = pruneCollapsedSubtrees(base, collapsedIds);
    return { visibleGraph: pruned.graph, hiddenCountByPersonId: pruned.hiddenCountByPersonId };
  }, [graph, filter, collapsedIds]);

  const layout = useMemo(
    () => calculateFamilyLayout(visibleGraph, viewportWidth),
    [visibleGraph, viewportWidth]
  );

  const treeBounds = useMemo(() => computeTreeBounds(layout.people, 120), [layout.people]);
  const dynamicMinScale = useMemo(() => {
    const fitScale = Math.min(svgSize.width / treeBounds.width, svgSize.height / treeBounds.height);
    return Math.max(ABSOLUTE_MIN_SCALE, Math.min(0.25, fitScale * 0.7));
  }, [svgSize.width, svgSize.height, treeBounds.width, treeBounds.height]);
  const effectiveMinScale = isMobile ? Math.max(MOBILE_MIN_SCALE, dynamicMinScale) : dynamicMinScale;
  const effectiveMaxScale = isMobile ? MOBILE_MAX_MAP_SCALE : MAX_MAP_SCALE;

  // Measure horizontal scroll affordance on the lens bar (RTL + LTR aware)
  const updateLensFade = useCallback(() => {
    const el = lensBarRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) {
      setLensFade(prev => (prev.start || prev.end ? { start: false, end: false } : prev));
      return;
    }
    const absScroll = Math.abs(el.scrollLeft);
    const nextStart = absScroll > 4;
    const nextEnd = absScroll < maxScroll - 4;
    setLensFade(prev => (prev.start === nextStart && prev.end === nextEnd ? prev : { start: nextStart, end: nextEnd }));
  }, []);

  useEffect(() => {
    updateLensFade();
    const el = lensBarRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateLensFade);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateLensFade, locale, zenMode]);

  const generations = useMemo(() => computeGenerations(layout.people), [layout.people]);
  const countrySwatches = useMemo(() => extractBirthCountries(graph.people, locale), [graph.people, locale]);
  const countryColorMap = useMemo(
    () => new Map(countrySwatches.map(s => [s.country, s.color])),
    [countrySwatches]
  );

  const lod = semanticLodForScale(camera.scale);

  // Lineage trace (prefers hovered node when no path is active, otherwise focused node)
  const activeTraceId = highlightedPath ? null : (hoveredId ?? focusedId);
  const lineageTrace = useMemo(
    () => (activeTraceId ? lineageOf(visibleGraph, activeTraceId) : null),
    [visibleGraph, activeTraceId]
  );

  // Time-travel living count
  const timelineLivingCount = useMemo(() => {
    if (!timelineActive) return 0;
    let count = 0;
    for (const p of visibleGraph.people) {
      if (timelineStatusForYear(p, timelineYear) === "alive") count += 1;
    }
    return count;
  }, [timelineActive, timelineYear, visibleGraph.people]);

  // Time-travel playback timer
  useEffect(() => {
    if (!timelineActive || !timelinePlaying) return;
    const interval = window.setInterval(() => {
      setTimelineYear(prev => {
        if (prev >= yearBounds.maxYear) {
          setTimelinePlaying(false);
          return yearBounds.maxYear;
        }
        return prev + 1;
      });
    }, 260);
    return () => window.clearInterval(interval);
  }, [timelineActive, timelinePlaying, yearBounds.maxYear]);

  // Sync body attribute so global overlays (e.g., PWA install banner) hide during Time Travel
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (timelineActive) {
      document.body.dataset.timeTravel = "true";
    } else {
      delete document.body.dataset.timeTravel;
    }
    return () => {
      delete document.body.dataset.timeTravel;
    };
  }, [timelineActive]);

  // Smooth camera animation helper
  const cancelAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    targetCameraRef.current = null;
  }, []);

  const animateCameraTo = useCallback(
    (target: CameraState, durationMs = 420) => {
      cancelAnimation();
      const clampedTarget: CameraState = {
        scale: clampScale(target.scale, effectiveMinScale, effectiveMaxScale),
        x: target.x,
        y: target.y,
      };
      if (prefersReducedMotion() || durationMs <= 0) {
        cameraRef.current = clampedTarget;
        targetCameraRef.current = null;
        setCamera(clampedTarget);
        return;
      }
      const start = { ...cameraRef.current };
      targetCameraRef.current = clampedTarget;
      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const tNorm = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - tNorm, 3);
        const next: CameraState = {
          scale: start.scale + (clampedTarget.scale - start.scale) * eased,
          x: start.x + (clampedTarget.x - start.x) * eased,
          y: start.y + (clampedTarget.y - start.y) * eased,
        };
        cameraRef.current = next;
        setCamera(next);
        if (tNorm < 1) {
          animFrameRef.current = window.requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          targetCameraRef.current = null;
        }
      };
      animFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, effectiveMinScale, effectiveMaxScale]
  );

  useEffect(() => () => cancelAnimation(), [cancelAnimation]);

  const focusNode = useCallback(
    (personId: string, options?: { targetScale?: number; instant?: boolean }) => {
      const positioned = layout.people.find(p => p.id === personId);
      if (!positioned) return;
      setPinnedGenerationLevel(null);
      const targetScale = options?.targetScale ?? (isMobile ? 0.6 : 0.95);
      animateCameraTo(
        {
          scale: targetScale,
          x: svgSize.width / 2 - targetScale * positioned.x,
          y: svgSize.height / 2 - targetScale * positioned.y,
        },
        options?.instant ? 0 : 420
      );
      setFocusedId(personId);
      onFocusChange?.(personId);
    },
    [layout.people, svgSize.width, svgSize.height, isMobile, animateCameraTo, onFocusChange]
  );

  const focusRootCouple = useCallback(
    (instant = false) => {
      const preferred = resolveInitialFocusPerson(graph, { myPersonId });
      const rootPerson =
        (preferred ? layout.people.find(p => p.id === preferred.id) : undefined) ??
        layout.people[0];
      if (!rootPerson) return;
      setPinnedGenerationLevel(null);
      const spouseNodes = [...spouses(visibleGraph, rootPerson.id)]
        .map(id => layout.people.find(p => p.id === id))
        .filter((p): p is PositionedPerson => Boolean(p));
      const coupleNodes = [rootPerson, ...spouseNodes];
      const centerX = coupleNodes.reduce((sum, p) => sum + p.x, 0) / coupleNodes.length;
      const centerY = coupleNodes.reduce((sum, p) => sum + p.y, 0) / coupleNodes.length;
      const targetScale = isMobile ? 0.5 : 0.95;
      animateCameraTo(
        {
          scale: targetScale,
          x: svgSize.width / 2 - targetScale * centerX,
          y: svgSize.height / 2 - targetScale * centerY,
        },
        instant ? 0 : 420
      );
      setFocusedId(rootPerson.id);
      onFocusChange?.(rootPerson.id);
    },
    [graph, myPersonId, layout.people, visibleGraph, svgSize.width, svgSize.height, isMobile, animateCameraTo, onFocusChange]
  );

  const fitTreeToScreen = useCallback(
    (instant = false) => {
      setPinnedGenerationLevel(null);
      const cam = computeBoundsCamera(layout.people, svgSize, {
        paddingX: 120,
        paddingY: lens === "countries" ? 210 : 175,
        minScale: effectiveMinScale,
        maxScale: Math.min(1.0, effectiveMaxScale),
      });
      animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, instant ? 0 : 420);
    },
    [layout.people, svgSize, lens, effectiveMinScale, effectiveMaxScale, animateCameraTo]
  );

  // Auto-center camera on living generation when Time Travel year changes
  useEffect(() => {
    if (!timelineActive || !timelineAutoFollow || layout.people.length === 0 || svgSize.width < 100) return;
    const livingNodes = layout.people.filter(p => timelineStatusForYear(p, timelineYear) === "alive");
    const targetNodes =
      livingNodes.length > 0
        ? livingNodes
        : layout.people.filter(p => timelineStatusForYear(p, timelineYear) !== "unborn");
    if (targetNodes.length === 0) return;
    const cam = computeBoundsCamera(targetNodes, svgSize, {
      paddingX: isMobile ? 80 : 140,
      paddingY: isMobile ? 130 : 170,
      minScale: 0.22,
      maxScale: 0.95,
    });
    const refCam = targetCameraRef.current ?? cameraRef.current;
    const movedEnough =
      Math.abs(cam.scale - refCam.scale) > 0.015 ||
      Math.abs(cam.offset.x - refCam.x) > 4 ||
      Math.abs(cam.offset.y - refCam.y) > 4;
    if (movedEnough) {
      animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, 240);
    }
  }, [timelineActive, timelineYear, timelineAutoFollow, layout.people, svgSize, isMobile, animateCameraTo]);

  // Ensure top row of ancestor cards clears the floating Country Filter bar when Countries lens opens
  useEffect(() => {
    if (lens !== "countries" || layout.people.length === 0) return;
    const minWorldY = Math.min(...layout.people.map(p => p.y - NODE_HEIGHT / 2));
    const curr = targetCameraRef.current ?? cameraRef.current;
    const topScreenY = minWorldY * curr.scale + curr.y;
    const requiredClearance = isMobile ? 156 : 138;
    if (topScreenY < requiredClearance) {
      animateCameraTo({ ...curr, y: curr.y + (requiredClearance - topScreenY) }, 320);
    }
  }, [lens, layout.people, isMobile, animateCameraTo]);

  const focusRoot = useCallback(() => {
    const rootPerson =
      resolveInitialFocusPerson(graph, { myPersonId }) ??
      layout.people[0];
    if (!rootPerson) return;
    if (filter) onSetFilter(null);
    if (collapsedIds.size > 0) setCollapsedIds(new Set());
    focusRootCouple(false);
  }, [graph, myPersonId, layout.people, filter, onSetFilter, collapsedIds.size, focusRootCouple]);

  const jumpToGeneration = useCallback(
    (level: number) => {
      setPinnedGenerationLevel(level);
      const nodesInGen = layout.people.filter(p => p.level === level);
      if (nodesInGen.length === 0) return;
      // When Time Travel is active, prefer nodes already born by the active year
      const visibleNodesInGen = timelineActive
        ? nodesInGen.filter(p => timelineStatusForYear(p, timelineYear) !== "unborn")
        : nodesInGen;
      const targetNodes = visibleNodesInGen.length > 0 ? visibleNodesInGen : nodesInGen;
      // Frame the generation's visible nodes (or densest cluster on wide rows) at a readable scale
      const cam = computeGenerationCamera(targetNodes, svgSize, {
        paddingX: 140,
        paddingY: 180,
        minScale: 0.55,
        maxScale: 0.95,
        topInset: isMobile ? 48 : 64,
        bottomInset: isMobile ? 110 : 140,
      });
      animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, 440);
    },
    [layout.people, timelineActive, timelineYear, svgSize, isMobile, animateCameraTo]
  );

  // Initial camera placement on mount (wait until real SVG dimensions are measured)
  useEffect(() => {
    if (didInitialFit.current || layout.people.length === 0 || svgSize.width < 100) return;
    didInitialFit.current = true;
    if (selectedId && layout.people.some(p => p.id === selectedId)) {
      focusNode(selectedId, { instant: true, targetScale: isMobile ? 0.6 : 0.95 });
    } else if (layout.people.length > 0) {
      focusRootCouple(true);
    } else {
      fitTreeToScreen(true);
    }
  }, [layout.people, svgSize.width, selectedId, focusNode, focusRootCouple, fitTreeToScreen, isMobile]);

  // Respond to external focus requests (Search, Explorer, Directory, Relationship Finder, Filter)
  useEffect(() => {
    if (!focusRequest || focusRequest.nonce === lastHandledNonce.current) return;
    lastHandledNonce.current = focusRequest.nonce;

    if (focusRequest.fitAll) {
      fitTreeToScreen();
      return;
    }
    if (focusRequest.pathIds && focusRequest.pathIds.length > 0) {
      const pathNodes = layout.people.filter(p => focusRequest.pathIds!.includes(p.id));
      if (pathNodes.length > 0) {
        const cam = computeBoundsCamera(pathNodes, svgSize, {
          paddingX: 160,
          paddingY: 180,
          minScale: Math.max(0.2, effectiveMinScale),
          maxScale: Math.min(1.05, effectiveMaxScale),
        });
        animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, 460);
      }
      return;
    }
    if (focusRequest.initialMode === "root-default") {
      focusRootCouple(!didInitialFit.current);
      return;
    }
    if (focusRequest.personId) {
      if (!layout.people.some(p => p.id === focusRequest.personId) && collapsedIds.size > 0) {
        setCollapsedIds(new Set());
      }
      focusNode(focusRequest.personId, {
        targetScale: isMobile ? 0.6 : 0.95,
      });
    }
  }, [
    focusRequest,
    layout.people,
    svgSize,
    collapsedIds.size,
    effectiveMinScale,
    effectiveMaxScale,
    isMobile,
    focusNode,
    focusRootCouple,
    fitTreeToScreen,
    animateCameraTo,
  ]);

  // Coordinate conversion helper (1:1 CSS pixels inside SVG viewport)
  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const getSvgViewportCenter = useCallback(() => {
    const svg = svgRef.current;
    if (svg) {
      const rect = svg.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.width / 2, y: rect.height / 2 };
      }
    }
    return { x: svgSize.width / 2, y: svgSize.height / 2 };
  }, [svgSize.width, svgSize.height]);

  const zoomAtClientPoint = useCallback(
    (clientX: number, clientY: number, nextScale: number) => {
      setPinnedGenerationLevel(null);
      cancelAnimation();
      const viewPoint = clientToSvgPoint(clientX, clientY);
      setCamera(curr => zoomCameraAtPoint(curr, viewPoint, nextScale, effectiveMinScale, effectiveMaxScale));
    },
    [cancelAnimation, clientToSvgPoint, effectiveMinScale, effectiveMaxScale]
  );

  const zoomByFactor = useCallback(
    (factor: number) => {
      setPinnedGenerationLevel(null);
      const base = targetCameraRef.current ?? cameraRef.current;
      const center = getSvgViewportCenter();
      const next = zoomCameraAtPoint(base, center, base.scale * factor, effectiveMinScale, effectiveMaxScale);
      if (Math.abs(next.scale - base.scale) < 0.0001) return;
      animateCameraTo(next, 180);
    },
    [getSvgViewportCenter, effectiveMinScale, effectiveMaxScale, animateCameraTo]
  );

  // Exponential wheel zoom
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0014);
      zoomAtClientPoint(event.clientX, event.clientY, cameraRef.current.scale * factor);
    };
    svg.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg.removeEventListener("wheel", handleWheel);
  }, [zoomAtClientPoint]);

  // Keyboard shortcuts for desktop power & accessibility
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
        return;
      }
      if (selectedId) return; // Don't hijack when full PersonPanel modal is open
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomByFactor(ZOOM_BUTTON_FACTOR);
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomByFactor(1 / ZOOM_BUTTON_FACTOR);
      } else if (event.key === "0") {
        event.preventDefault();
        fitTreeToScreen();
      } else if (event.key.toLowerCase() === "r") {
        focusRoot();
      } else if (event.key.toLowerCase() === "m") {
        setShowMinimap(prev => !prev);
      } else if (event.key.toLowerCase() === "t") {
        setTimelineActive(prev => !prev);
      } else if (event.key === "Escape") {
        setDisplayMenuOpen(false);
        if (focusedId) setFocusedId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, zoomByFactor, fitTreeToScreen, focusRoot, focusedId]);

  // Pointer pan + pinch-zoom + double-tap
  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    cancelAnimation();
    setDisplayMenuOpen(false);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    didDrag.current = false;
    if (pointers.current.size === 1) {
      panStart.current = { x: event.clientX, y: event.clientY, camera: { ...cameraRef.current } };
    } else {
      lastTouchTap.current = null;
      const pts = [...pointers.current.values()];
      pinchStart.current = {
        distance: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
        scale: cameraRef.current.scale,
      };
      panStart.current = null;
      didDrag.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const pts = [...pointers.current.values()];

    if (pts.length >= 2 && pinchStart.current) {
      setPinnedGenerationLevel(null);
      if (timelineActive && timelineAutoFollow) setTimelineAutoFollow(false);
      const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const nextScale = clampScale((pinchStart.current.scale * distance) / pinchStart.current.distance, effectiveMinScale, effectiveMaxScale);
      const midpoint = clientToSvgPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      setCamera(curr => zoomCameraAtPoint(curr, midpoint, nextScale, effectiveMinScale, effectiveMaxScale));
      return;
    }

    if (pts.length === 1 && panStart.current) {
      const dx = event.clientX - panStart.current.x;
      const dy = event.clientY - panStart.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        didDrag.current = true;
        setPinnedGenerationLevel(null);
        if (timelineActive && timelineAutoFollow) setTimelineAutoFollow(false);
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }
      setCamera({
        scale: panStart.current.camera.scale,
        x: panStart.current.camera.x + dx,
        y: panStart.current.camera.y + dy,
      });
    }
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(event.pointerId);
    const pts = [...pointers.current.values()];
    if (pts.length < 2) pinchStart.current = null;
    panStart.current = pts.length === 1 ? { x: pts[0].x, y: pts[0].y, camera: { ...cameraRef.current } } : null;

    if (event.type === "pointercancel" || event.pointerType !== "touch" || !wasSingle || didDrag.current) {
      lastTouchTap.current = null;
      return;
    }

    const now = Date.now();
    const prev = lastTouchTap.current;
    const isDoubleTap = prev && now - prev.time < 340 && Math.hypot(event.clientX - prev.x, event.clientY - prev.y) < 32;
    if (isDoubleTap) {
      lastTouchTap.current = null;
      zoomAtClientPoint(event.clientX, event.clientY, cameraRef.current.scale * 1.9);
    } else {
      lastTouchTap.current = { time: now, x: event.clientX, y: event.clientY };
    }
  };

  // Minimap interaction: click or drag to move camera
  const MINIMAP_W = 204;
  const MINIMAP_H = 112;
  const MINIMAP_PAD = 8;

  const toMiniX = useCallback(
    (wx: number) =>
      MINIMAP_PAD +
      ((wx - treeBounds.minX) / Math.max(1, treeBounds.width)) * (MINIMAP_W - MINIMAP_PAD * 2),
    [treeBounds.minX, treeBounds.width]
  );

  const toMiniY = useCallback(
    (wy: number) =>
      MINIMAP_PAD +
      ((wy - treeBounds.minY) / Math.max(1, treeBounds.height)) * (MINIMAP_H - MINIMAP_PAD * 2),
    [treeBounds.minY, treeBounds.height]
  );

  const panCameraToMinimapPoint = useCallback(
    (clientX: number, clientY: number, animate: boolean) => {
      setPinnedGenerationLevel(null);
      if (timelineActive && timelineAutoFollow) setTimelineAutoFollow(false);
      const mini = minimapSvgRef.current;
      if (!mini) return;
      const rect = mini.getBoundingClientRect();
      const svgX = ((clientX - rect.left) / Math.max(1, rect.width)) * MINIMAP_W;
      const svgY = ((clientY - rect.top) / Math.max(1, rect.height)) * MINIMAP_H;
      const normX = Math.max(0, Math.min(1, (svgX - MINIMAP_PAD) / (MINIMAP_W - MINIMAP_PAD * 2)));
      const normY = Math.max(0, Math.min(1, (svgY - MINIMAP_PAD) / (MINIMAP_H - MINIMAP_PAD * 2)));
      const worldX = treeBounds.minX + normX * treeBounds.width;
      const worldY = treeBounds.minY + normY * treeBounds.height;
      const curr = cameraRef.current;
      const target: CameraState = {
        scale: curr.scale,
        x: svgSize.width / 2 - curr.scale * worldX,
        y: svgSize.height / 2 - curr.scale * worldY,
      };
      if (animate) animateCameraTo(target, 280);
      else {
        cancelAnimation();
        setCamera(target);
      }
    },
    [treeBounds, svgSize.width, svgSize.height, animateCameraTo, cancelAnimation, timelineActive, timelineAutoFollow]
  );

  // Compute active generation: synced to Time Travel year when scrubbing, otherwise pinned or viewport center
  const activeGenerationLevel = useMemo(() => {
    if (generations.length === 0) return null;
    if (timelineActive) {
      return generationLevelForYear(generations, timelineYear, yearBounds);
    }
    if (pinnedGenerationLevel !== null && generations.some(g => g.level === pinnedGenerationLevel)) {
      return pinnedGenerationLevel;
    }
    const centerWorldY = (svgSize.height / 2 - camera.y) / camera.scale;
    let best = generations[0];
    let bestDist = Math.abs(best.y - centerWorldY);
    for (const gen of generations) {
      const dist = Math.abs(gen.y - centerWorldY);
      if (dist < bestDist) {
        best = gen;
        bestDist = dist;
      }
    }
    return best.level;
  }, [generations, timelineActive, timelineYear, yearBounds, pinnedGenerationLevel, svgSize.height, camera.y, camera.scale]);

  const activeGenerationNumber = useMemo(() => {
    if (activeGenerationLevel === null) return null;
    return generations.find(g => g.level === activeGenerationLevel)?.index ?? null;
  }, [generations, activeGenerationLevel]);

  // Accent color per person according to active Map Lens
  const accentColorForPerson = useCallback(
    (person: PositionedPerson): string => {
      const isDeceased = !person.isAlive || person.deathYear !== undefined;
      switch (lens) {
        case "living":
          return isDeceased ? "#475569" : "#10b981";
        case "countries": {
          const country = personBirthCountry(person, locale);
          return (country && countryColorMap.get(country)) || "#64748b";
        }
        case "generations":
          return GENERATION_PALETTE[person.level % GENERATION_PALETTE.length];
        case "stories": {
          const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim() || hasPersonFullStory(person.id));
          const bday = !isDeceased && isBirthdayInCurrentHebrewMonth(person);
          if (bday) return "#ec4899";
          if (hasStory) return "#6366f1";
          return "#64748b";
        }
        default:
          return person.gender === "male" ? "#3b82f6" : person.gender === "female" ? "#ec4899" : "#94a3b8";
      }
    },
    [lens, locale, countryColorMap]
  );

  const toggleCollapse = useCallback((personId: string) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(personId)) next.delete(personId);
      else next.add(personId);
      return next;
    });
  }, []);

  const handleNodeSelect = (personId: string) => {
    if (didDrag.current) return;
    setFocusedId(personId);
    onFocusChange?.(personId);
    onOpenFullProfile(personId);
    // Gentle camera glide if the node is near/outside the edges or zoomed too far out to read comfortably
    const positioned = layout.people.find(p => p.id === personId);
    if (positioned) {
      const screenX = positioned.x * cameraRef.current.scale + cameraRef.current.x;
      const screenY = positioned.y * cameraRef.current.scale + cameraRef.current.y;
      const outOfComfortZone =
        screenX < svgSize.width * 0.16 ||
        screenX > svgSize.width * 0.84 ||
        screenY < svgSize.height * 0.16 ||
        screenY > svgSize.height * 0.84 ||
        cameraRef.current.scale < 0.72;
      if (outOfComfortZone) {
        const nextScale = Math.max(cameraRef.current.scale, isMobile ? 0.85 : 0.95);
        animateCameraTo({
          scale: nextScale,
          x: svgSize.width / 2 - nextScale * positioned.x,
          y: svgSize.height / 2 - nextScale * positioned.y,
        }, 380);
      }
    }
  };

  const filterPerson = filter ? graph.people.find(p => p.id === filter) : null;

  // Viewport rectangle in normalized Minimap coordinates
  const minimapViewport = useMemo(() => {
    const vx = -camera.x / camera.scale;
    const vy = -camera.y / camera.scale;
    const vw = svgSize.width / camera.scale;
    const vh = svgSize.height / camera.scale;
    const x1 = Math.max(2, Math.min(MINIMAP_W - 14, toMiniX(vx)));
    const y1 = Math.max(2, Math.min(MINIMAP_H - 12, toMiniY(vy)));
    const x2 = Math.max(x1 + 12, Math.min(MINIMAP_W - 2, toMiniX(vx + vw)));
    const y2 = Math.max(y1 + 10, Math.min(MINIMAP_H - 2, toMiniY(vy + vh)));
    return {
      x: x1,
      y: y1,
      w: x2 - x1,
      h: y2 - y1,
    };
  }, [camera, svgSize.width, svgSize.height, toMiniX, toMiniY]);

  const zoomPercent = Math.round(camera.scale * 100);

  return (
    <section
      className={`canvas-shell map-studio ${mapTheme === "dark" ? "map-theme-dark" : "map-theme-light"} ${zenMode ? "zen-mode" : ""} ${timelineActive ? "timeline-active" : ""}`}
    >
      <EraParallaxBackdrop
        activeGeneration={activeGenerationNumber}
        activeYear={timelineActive ? timelineYear : null}
        intensity={timelineActive ? "vivid" : "subtle"}
      />
      {/* Top-Center Floating HUD: Lenses + Time-Travel + Status Banners */}
      {!zenMode && (
        <div className="studio-top-hud">
          <div
            className="studio-lens-bar-wrap"
            data-fade-start={lensFade.start ? "true" : "false"}
            data-fade-end={lensFade.end ? "true" : "false"}
          >
            <div
              ref={lensBarRef}
              className="studio-lens-bar"
              role="toolbar"
              aria-label={t.canvas.lensesAria}
              onScroll={updateLensFade}
            >
              {(
                [
                  { id: "default", label: t.canvas.lensDefault, icon: <UiIcon name="tree" size="xs" eager /> },
                  { id: "living", label: t.canvas.lensLiving, icon: <UiIcon name="memorial" size="xs" eager /> },
                  { id: "countries", label: t.canvas.lensCountries, icon: <UiIcon name="world" size="xs" eager /> },
                  { id: "generations", label: t.canvas.lensGenerations, icon: "🧬" },
                  { id: "stories", label: t.canvas.lensStories, icon: <UiIcon name="directory" size="xs" eager /> },
                ] as const
              ).map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`studio-lens-pill ${lens === item.id ? "active" : ""}`}
                  onClick={() => {
                    setLens(item.id);
                    if (item.id !== "countries") setSelectedCountry(null);
                    if (item.id !== "default") setMobileLegendOpen(true);
                  }}
                >
                  <span className="studio-lens-icon" aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}

              <span className="studio-pill-divider" aria-hidden="true" />

              <button
                type="button"
                className={`studio-lens-pill studio-time-pill ${timelineActive ? "active" : ""}`}
                title={t.canvas.timeTravelTitle}
                onClick={() => {
                  setTimelineActive(prev => {
                    const next = !prev;
                    if (next) {
                      setTimelineYear(yearBounds.minYear);
                      setTimelinePlaying(true);
                      setTimelineAutoFollow(true);
                    } else {
                      setTimelinePlaying(false);
                    }
                    return next;
                  });
                }}
              >
                <UiIcon name="hourglass" size="xs" eager />
                <span>{t.canvas.timeTravelBtn}</span>
              </button>

              {branches && branches.length > 0 && (
                <>
                  <span className="studio-pill-divider" aria-hidden="true" />
                  <select
                    className="studio-lens-pill"
                    aria-label={t.branches.jumpLabel}
                    value={filter ?? ""}
                    onChange={e => {
                      const next = e.target.value || null;
                      onSetFilter(next);
                      if (!next) fitTreeToScreen();
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <option value="">🌿 {t.branches.allTree}</option>
                    {branches.map(b => (
                      <option key={b.rootId} value={b.rootId}>
                        {b.label} ({b.memberCount})
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>

          {/* Country Filter Chips when Countries Lens is active */}
          {lens === "countries" && countrySwatches.length > 0 && (
            <div className="studio-sub-pills">
              <button
                type="button"
                className={`studio-country-chip ${selectedCountry === null ? "active" : ""}`}
                onClick={() => setSelectedCountry(null)}
              >
                {t.canvas.allCountries}
              </button>
              {countrySwatches.slice(0, 8).map(swatch => (
                <button
                  key={swatch.country}
                  type="button"
                  className={`studio-country-chip ${selectedCountry === swatch.country ? "active" : ""}`}
                  onClick={() => setSelectedCountry(curr => (curr === swatch.country ? null : swatch.country))}
                >
                  <span className="studio-swatch-dot" style={{ backgroundColor: swatch.color }} />
                  <span>{swatch.country}</span>
                  <small>{swatch.count}</small>
                </button>
              ))}
            </div>
          )}

          {/* Contextual Status Banners */}
          {filterPerson && (
            <div className="filter-banner studio-banner" role="status">
              <span>
                {t.canvas.filterBanner(personName(filterPerson, locale))}
                <strong>{personName(filterPerson, locale)}</strong>
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="button small-btn ghost"
                  onClick={async () => {
                    if (typeof window === "undefined") return;
                    const url = buildBranchShareUrl(window.location.href, filterPerson.id, locale);
                    const ok = await copyTextToClipboard(url);
                    if (ok) {
                      setBranchCopied(true);
                      window.setTimeout(() => setBranchCopied(false), 2400);
                    }
                  }}
                >
                  🔗 {branchCopied ? t.branches.shareBranchCopied : t.branches.shareBranchBtn}
                </button>
                <button
                  type="button"
                  className="button small-btn primary"
                  onClick={() => { onSetFilter(null); fitTreeToScreen(); }}
                >
                  {t.canvas.showAllTree}
                </button>
              </div>
            </div>
          )}

          {highlightedPath && (
            <div className="filter-banner path-banner studio-banner" role="status">
              <span>🔗 {highlightedPath.summary}</span>
              <div className="path-banner-actions">
                <button
                  type="button"
                  className="button small-btn"
                  onClick={() => onOpenRelationshipFinder(highlightedPath.fromId, highlightedPath.toId)}
                >
                  {t.canvas.pathDetails}
                </button>
                <button
                  type="button"
                  className="button small-btn primary"
                  onClick={onClearHighlightedPath}
                >
                  {t.canvas.clearHighlight}
                </button>
              </div>
            </div>
          )}

          {collapsedIds.size > 0 && (
            <div className="studio-collapsed-banner" role="status">
              <span>🌿 {t.canvas.collapsedBanner(collapsedIds.size)}</span>
              <button
                type="button"
                className="button small-btn primary"
                onClick={() => setCollapsedIds(new Set())}
              >
                {t.canvas.expandAllBranches}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Generation Ruler (Desktop side rail) */}
      {!zenMode && !isMobile && generations.length > 1 && (
        <aside
          className={`studio-gen-ruler ${genRulerMinimized ? "minimized" : ""}`}
          aria-label={t.canvas.generationAria}
        >
          {genRulerMinimized ? (
            <button
              type="button"
              className="studio-gen-restore-btn"
              onClick={() => setGenRulerMinimized(false)}
              aria-label={t.canvas.generationExpand}
              title={t.canvas.generationExpand}
              aria-expanded={false}
            >
              <span
                className="studio-gen-dot"
                style={{
                  backgroundColor:
                    lens === "generations" && activeGenerationLevel !== null
                      ? GENERATION_PALETTE[activeGenerationLevel % GENERATION_PALETTE.length]
                      : undefined,
                }}
              />
              <span className="studio-gen-restore-label">
                {activeGenerationNumber !== null
                  ? t.canvas.generationLabel(activeGenerationNumber)
                  : t.canvas.lensGenerations}
              </span>
              <svg
                className="studio-gen-chevron"
                viewBox="0 0 16 16"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>
          ) : (
            <>
              <div className="studio-gen-header">
                <span className="studio-gen-header-title">{t.canvas.lensGenerations}</span>
                <button
                  type="button"
                  className="studio-gen-toggle"
                  onClick={() => setGenRulerMinimized(true)}
                  aria-label={t.canvas.generationMinimize}
                  title={t.canvas.generationMinimize}
                  aria-expanded={true}
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3.5 8h9" />
                  </svg>
                </button>
              </div>
              <div className="studio-gen-list">
                {generations.map(gen => {
                  const isActive = activeGenerationLevel === gen.level;
                  const yearRange =
                    gen.minBirthYear && gen.maxBirthYear
                      ? gen.minBirthYear === gen.maxBirthYear
                        ? `${gen.minBirthYear}`
                        : `${gen.minBirthYear}–${gen.maxBirthYear}`
                      : null;
                  return (
                    <button
                      key={gen.level}
                      type="button"
                      className={`studio-gen-btn ${isActive ? "active" : ""}`}
                      onClick={() => jumpToGeneration(gen.level)}
                      title={`${t.canvas.generationLabel(gen.index)} · ${t.canvas.generationMembers(gen.count)}`}
                    >
                      <span
                        className="studio-gen-dot"
                        style={{
                          backgroundColor:
                            lens === "generations"
                              ? GENERATION_PALETTE[gen.level % GENERATION_PALETTE.length]
                              : undefined,
                        }}
                      />
                      <span className="studio-gen-text">
                        <strong>{t.canvas.generationLabel(gen.index)}</strong>
                        {yearRange && <small>{yearRange}</small>}
                      </span>
                      <span className="studio-gen-count">{gen.count}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </aside>
      )}

      {/* Main Interactive SVG Canvas */}
      <svg
        className="graph-svg studio-svg"
        ref={svgRef}
        viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
        onTouchMove={e => { if (e.touches.length > 1) e.preventDefault(); }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={e => {
          if (e.target === svgRef.current && !didDrag.current) {
            setFocusedId(null);
            setDisplayMenuOpen(false);
          }
        }}
        aria-label={t.canvas.svgAria}
      >
        <defs>
          <clipPath id="studio-avatar-clip">
            <circle cx="39" cy="48" r="22" />
          </clipPath>
        </defs>
        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          {/* Subtle Generation Swimlane Bands */}
          {generations.map((gen, idx) => (
            <g key={`band-${gen.level}`} className="studio-gen-band" aria-hidden="true">
              {idx % 2 === 1 && (
                <rect
                  x={treeBounds.minX - 2000}
                  y={gen.y - 140}
                  width={treeBounds.width + 4000}
                  height={280}
                  className="studio-gen-band-rect"
                />
              )}
              <line
                x1={treeBounds.minX - 2000}
                y1={gen.y - 140}
                x2={treeBounds.maxX + 2000}
                y2={gen.y - 140}
                className="studio-gen-band-line"
              />
            </g>
          ))}

          {/* Relationships / Edges */}
          {layout.relationships.map((r, i) => {
            const path = edgePath(r, layout.people, edgeStyle);
            if (!path) return null;

            const edgeKey = `${r.sourceId}|${r.targetId}`;
            const candidateKeys = r.type === "parent" && r.parentIds?.length
              ? r.parentIds.map(pid => `${pid}|${r.targetId}`)
              : [edgeKey];
            const hasAnyEdgeKey = (set?: Set<string>) => Boolean(set && candidateKeys.some(key => set.has(key)));

            const onPath = highlightedPath !== null && hasAnyEdgeKey(highlightedPath.edgeKeys);
            const pathDimmed = highlightedPath !== null && !onPath;

            const isAncestorEdge = lineageTrace !== null && hasAnyEdgeKey(lineageTrace.ancestorEdgeKeys);
            const isDescendantEdge = lineageTrace !== null && hasAnyEdgeKey(lineageTrace.descendantEdgeKeys);
            const isSpouseEdge = lineageTrace !== null && hasAnyEdgeKey(lineageTrace.spouseEdgeKeys);
            const isLineageHighlighted = isAncestorEdge || isDescendantEdge || isSpouseEdge;
            const lineageDimmed = lineageTrace !== null && !isLineageHighlighted;

            const midpoint = lod === "detail" && r.type === "spouse" && r.hebrewMarriageDate
              ? spouseConnectorMidpoint(r, layout.people, edgeStyle)
              : null;

            return (
              <g key={`${r.sourceId}-${r.targetId}-${i}`}>
                <path
                  className={[
                    "edge",
                    r.type,
                    isAncestorEdge ? "lineage-ancestor" : "",
                    isDescendantEdge || isSpouseEdge ? "highlighted" : "",
                    lineageDimmed ? "lineage-dimmed" : "",
                    onPath ? "path-highlighted" : "",
                    pathDimmed ? "path-dimmed" : "",
                    candidateKeys.some(key => pendingRelationshipKeys?.has(key)) ? "pending-edge" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  d={path}
                />
                {midpoint && r.hebrewMarriageDate && (
                  <g className="studio-marriage-badge" transform={`translate(${midpoint.x}, ${midpoint.y})`}>
                    <rect x="-56" y="-11" width="112" height="22" rx="11" />
                    <text x="0" y="4" textAnchor="middle">💍 {r.hebrewMarriageDate}</text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Person Nodes */}
          {layout.people.map(person => {
            const stats = personStats.get(person.id) ?? { children: 0, descendants: 0 };
            const pathState = highlightedPath
              ? (highlightedPath.personIds.has(person.id) ? "highlighted" : "dimmed")
              : undefined;

            const tStatus = timelineActive ? timelineStatusForYear(person, timelineYear) : undefined;

            // Lens-specific spotlight dimming
            let lensDimmed = false;
            if (lens === "countries" && selectedCountry !== null) {
              lensDimmed = personBirthCountry(person, locale) !== selectedCountry;
            } else if (lens === "stories") {
              const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim() || hasPersonFullStory(person.id));
              const isDeceased = !person.isAlive || person.deathYear !== undefined;
              const bday = !isDeceased && isBirthdayInCurrentHebrewMonth(person);
              lensDimmed = !hasStory && !bday;
            }

            const lineageDimmed = lineageTrace !== null && !lineageTrace.allHighlighted.has(person.id);
            const isAncestor = lineageTrace !== null && lineageTrace.ancestors.has(person.id);
            const isDescendant = lineageTrace !== null && lineageTrace.descendants.has(person.id);

            return (
              <MapPersonNode
                key={person.id}
                person={person}
                stats={stats}
                lod={lod}
                lens={lens}
                accentColor={accentColorForPerson(person)}
                isFocused={person.id === focusedId || person.id === selectedId}
                isHovered={person.id === hoveredId}
                isDimmed={lineageDimmed || lensDimmed}
                isAncestor={isAncestor}
                isDescendant={isDescendant}
                pathState={pathState}
                timelineStatus={tStatus}
                hiddenCount={hiddenCountByPersonId.get(person.id) ?? 0}
                isCollapsed={collapsedIds.has(person.id)}
                allowCollapseChip={camera.scale >= 0.5}
                canEdit={canEdit}
                pendingKind={
                  pendingNewPersonIds?.has(person.id)
                    ? "new"
                    : pendingPersonIds?.has(person.id)
                      ? "edit"
                      : undefined
                }
                onSelect={() => handleNodeSelect(person.id)}
                onHoverStart={() => { if (!isMobile) setHoveredId(person.id); }}
                onHoverEnd={() => { if (!isMobile) setHoveredId(curr => (curr === person.id ? null : curr)); }}
                onToggleCollapse={() => toggleCollapse(person.id)}
                onAddMember={() => onAddMember(person.id)}
              />
            );
          })}
        </g>
      </svg>

      {/* Chronological Time-Travel Scrubber */}
      {timelineActive && !zenMode && (
        <div className="studio-timeline-bar" role="region" aria-label={t.canvas.timeTravelBtn}>
          <button
            type="button"
            className="studio-timeline-play"
            onClick={() => {
              if (!timelinePlaying && timelineYear >= yearBounds.maxYear) {
                setTimelineYear(yearBounds.minYear);
              }
              setTimelinePlaying(prev => !prev);
            }}
            aria-label={timelinePlaying ? t.canvas.timeTravelPause : t.canvas.timeTravelPlay}
          >
            {timelinePlaying ? "⏸" : "▶"}
          </button>

          <div className="studio-timeline-meta">
            <strong>{t.canvas.timeTravelYearLabel(timelineYear)}</strong>
            <small>{t.canvas.timeTravelLivingCount(timelineLivingCount)}</small>
          </div>

          <input
            type="range"
            className="studio-timeline-slider"
            min={yearBounds.minYear}
            max={yearBounds.maxYear}
            value={timelineYear}
            onChange={e => {
              setPinnedGenerationLevel(null);
              setTimelinePlaying(false);
              setTimelineYear(Number(e.target.value));
            }}
            aria-label={t.canvas.timeTravelYearLabel(timelineYear)}
          />

          <button
            type="button"
            className={`studio-timeline-follow-btn ${timelineAutoFollow ? "active" : ""}`}
            aria-pressed={timelineAutoFollow}
            onClick={() => setTimelineAutoFollow(prev => !prev)}
          >
            <span aria-hidden="true">{timelineAutoFollow ? <UiIcon name="focus" size="xs" /> : "✋"}</span>
            <span>{t.canvas.timeTravelAutoFollow}</span>
          </button>

          <button
            type="button"
            className="studio-timeline-close"
            onClick={() => { setTimelineActive(false); setTimelinePlaying(false); }}
            aria-label={t.canvas.timeTravelClose}
            title={t.canvas.timeTravelClose}
          >
            <CloseIcon />
          </button>
        </div>
      )}

      {/* Bottom-Left Camera & Display Controls Dock */}
      <div className="canvas-controls-dock studio-dock" role="toolbar" aria-label={t.canvas.dockAria}>
        <button
          type="button"
          className="dock-btn"
          onClick={() => zoomByFactor(ZOOM_BUTTON_FACTOR)}
          disabled={camera.scale >= effectiveMaxScale - 0.01}
          title={t.canvas.zoomIn}
          aria-label={t.canvas.zoomIn}
        >
          ＋
        </button>
        <button
          type="button"
          className="dock-btn studio-zoom-readout"
          onClick={() => {
            const base = targetCameraRef.current ?? cameraRef.current;
            const center = getSvgViewportCenter();
            animateCameraTo(
              zoomCameraAtPoint(base, center, 1, effectiveMinScale, effectiveMaxScale),
              260
            );
          }}
          title={t.canvas.resetZoomTitle}
          aria-label={t.canvas.resetZoomTitle}
        >
          {zoomPercent}%
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={() => zoomByFactor(1 / ZOOM_BUTTON_FACTOR)}
          disabled={camera.scale <= effectiveMinScale + 0.002}
          title={t.canvas.zoomOut}
          aria-label={t.canvas.zoomOut}
        >
          −
        </button>

        <span className="dock-divider" aria-hidden="true" />

        <button
          type="button"
          className="dock-btn dock-text-btn"
          onClick={() => fitTreeToScreen()}
          title={t.canvas.fitTreeTitle}
          aria-label={t.canvas.fitTreeTitle}
        >
          <FitAllIcon />
          <span className="studio-dock-hide-sm">{t.canvas.fitTree}</span>
        </button>
        <button
          type="button"
          className="dock-btn dock-text-btn"
          onClick={focusRoot}
          title={t.canvas.focusRootTitle}
          aria-label={t.canvas.focusRootTitle}
        >
          <FocusRootIcon />
          <span className="studio-dock-hide-sm">{t.canvas.focusRoot}</span>
        </button>

        <span className="dock-divider" aria-hidden="true" />

        <div className="studio-display-wrap">
          <button
            type="button"
            className={`dock-btn dock-text-btn ${displayMenuOpen ? "active" : ""}`}
            onClick={() => setDisplayMenuOpen(prev => !prev)}
            title={t.canvas.displayOptionsTitle}
            aria-label={t.canvas.displayOptionsTitle}
            aria-expanded={displayMenuOpen}
          >
            ⚙️ <span className="studio-dock-hide-sm">{t.canvas.displayOptions}</span>
          </button>

          {displayMenuOpen && (
            <div className="studio-display-popover" role="menu">
              <button
                type="button"
                className="studio-popover-item"
                onClick={() => setEdgeStyle(prev => (prev === "curved" ? "orthogonal" : "curved"))}
              >
                <span>{edgeStyle === "curved" ? "📐" : "〰️"}</span>
                <span>{edgeStyle === "curved" ? t.canvas.edgeStyleOrthogonal : t.canvas.edgeStyleCurved}</span>
              </button>
              <button
                type="button"
                className="studio-popover-item"
                onClick={() => setMapTheme(prev => (prev === "light" ? "dark" : "light"))}
              >
                <span>{mapTheme === "light" ? "🌙" : "☀️"}</span>
                <span>{mapTheme === "light" ? t.canvas.themeDark : t.canvas.themeLight}</span>
              </button>
              <button
                type="button"
                className="studio-popover-item"
                onClick={() => setShowMinimap(prev => !prev)}
              >
                <span>🗺️</span>
                <span>{t.canvas.minimapToggle}</span>
                <span className={`studio-toggle-dot ${showMinimap ? "on" : ""}`} />
              </button>
              <button
                type="button"
                className="studio-popover-item"
                onClick={() => { setZenMode(prev => !prev); setDisplayMenuOpen(false); }}
              >
                <span>{zenMode ? "🎛️" : "✨"}</span>
                <span>{zenMode ? t.canvas.zenModeExit : t.canvas.zenModeEnter}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Minimap (Radar) + Compact Contextual Legend */}
      {!zenMode && (
        <div className="studio-corner-stack">
          {showMinimap && layout.people.length > 0 && (
            <div className="studio-minimap" aria-label={t.canvas.minimapTitle}>
              <div className="studio-minimap-header">
                <span>🗺️ {t.canvas.minimapTitle}</span>
                <button
                  type="button"
                  className="studio-minimap-close"
                  onClick={() => setShowMinimap(false)}
                  aria-label={t.canvas.quickInspectClose}
                >
                  <CloseIcon />
                </button>
              </div>
              <svg
                ref={minimapSvgRef}
                className="studio-minimap-svg"
                viewBox={`0 0 ${MINIMAP_W} ${MINIMAP_H}`}
                preserveAspectRatio="none"
                onPointerDown={e => {
                  minimapDragging.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  panCameraToMinimapPoint(e.clientX, e.clientY, false);
                }}
                onPointerMove={e => {
                  if (!minimapDragging.current) return;
                  panCameraToMinimapPoint(e.clientX, e.clientY, false);
                }}
                onPointerUp={() => { minimapDragging.current = false; }}
                onPointerCancel={() => { minimapDragging.current = false; }}
              >
                {layout.people.map(p => {
                  const isSpot = p.id === focusedId || Boolean(highlightedPath?.personIds.has(p.id));
                  const cx = toMiniX(p.x);
                  const cy = toMiniY(p.y);
                  const fill = isSpot
                    ? "#f59e0b"
                    : lens === "default"
                      ? "#6366f1"
                      : accentColorForPerson(p);
                  return (
                    <g key={`mm-${p.id}`}>
                      {isSpot && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={6}
                          fill="rgba(245, 158, 11, 0.25)"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSpot ? 3.8 : 2.1}
                        fill={fill}
                        opacity={isSpot ? 1 : 0.72}
                      />
                    </g>
                  );
                })}
                <rect
                  className="studio-minimap-viewport"
                  x={minimapViewport.x}
                  y={minimapViewport.y}
                  width={minimapViewport.w}
                  height={minimapViewport.h}
                  rx={4}
                />
              </svg>
            </div>
          )}

          {!filterPerson && !highlightedPath && !isMobile && (
            <div className="legend studio-legend">
              {lens === "default" && (
                <>
                  <span className="legend-dot male">●</span><span>{t.canvas.male}</span>
                  <span className="legend-dot female">●</span><span>{t.canvas.female}</span>
                  <span className="legend-sep">|</span>
                  <span className="legend-hint">{t.canvas.quickHintDesktop}</span>
                </>
              )}
              {lens === "living" && (
                <>
                  <span className="legend-dot" style={{ color: "#10b981" }}>●</span><span>{t.canvas.livingLabel}</span>
                  <span className="legend-dot" style={{ color: "#475569" }}>●</span><span>{t.canvas.memorialLabel}</span>
                </>
              )}
              {lens === "stories" && (
                <>
                  <span className="legend-dot" style={{ color: "#6366f1" }}>●</span><span>{t.canvas.hasStoryLabel}</span>
                  <span className="legend-dot" style={{ color: "#ec4899" }}>●</span><span>{t.canvas.cardBirthdayPill}</span>
                </>
              )}
              {lens === "generations" && (
                <span>🧬 {t.canvas.lensGenerations}: {generations.length}</span>
              )}
              {lens === "countries" && (
                <span>🌍 {t.canvas.lensCountries}: {countrySwatches.length}</span>
              )}
            </div>
          )}

          {!filterPerson && !highlightedPath && isMobile && lens !== "default" && (
            <div className="studio-mobile-legend-wrap">
              {mobileLegendOpen ? (
                <div className="legend studio-legend studio-mobile-legend" role="region" aria-label={t.canvas.legendToggle}>
                  <button
                    type="button"
                    className="studio-mobile-legend-close"
                    onClick={() => setMobileLegendOpen(false)}
                    aria-label={t.canvas.legendClose}
                    title={t.canvas.legendClose}
                  >
                    <CloseIcon />
                  </button>
                  {lens === "living" && (
                    <div className="studio-mobile-legend-items">
                      <span className="studio-legend-item"><span className="legend-dot" style={{ color: "#10b981" }}>●</span>{t.canvas.livingLabel}</span>
                      <span className="studio-legend-item"><span className="legend-dot" style={{ color: "#475569" }}>●</span>{t.canvas.memorialLabel}</span>
                    </div>
                  )}
                  {lens === "stories" && (
                    <div className="studio-mobile-legend-items">
                      <span className="studio-legend-item"><span className="legend-dot" style={{ color: "#6366f1" }}>●</span>{t.canvas.hasStoryLabel}</span>
                      <span className="studio-legend-item"><span className="legend-dot" style={{ color: "#ec4899" }}>●</span>{t.canvas.cardBirthdayPill}</span>
                      <span className="studio-legend-item"><span className="legend-dot" style={{ color: "#64748b" }}>●</span>{t.canvas.noStoryLabel}</span>
                    </div>
                  )}
                  {lens === "generations" && (
                    <div className="studio-mobile-legend-items">
                      {generations.map(gen => (
                        <span key={`ml-gen-${gen.level}`} className="studio-legend-item">
                          <span
                            className="legend-dot"
                            style={{ color: GENERATION_PALETTE[gen.level % GENERATION_PALETTE.length] }}
                          >
                            ●
                          </span>
                          {t.canvas.generationLabel(gen.index)}
                        </span>
                      ))}
                    </div>
                  )}
                  {lens === "countries" && (
                    <div className="studio-mobile-legend-items">
                      {countrySwatches.slice(0, 6).map(swatch => (
                        <span key={`ml-c-${swatch.country}`} className="studio-legend-item">
                          <span className="legend-dot" style={{ color: swatch.color }}>●</span>
                          {swatch.country}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="studio-mobile-legend-pill"
                  onClick={() => setMobileLegendOpen(true)}
                  aria-label={t.canvas.legendToggle}
                >
                  <span>🎨</span>
                  <span>{t.canvas.legendToggle}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {saveError && (
        <div className="save-error" role="alert">
          <span>{saveError}</span>
          <button className="button" onClick={onClearSaveError} aria-label={t.canvas.closeErrorAria}><CloseIcon /></button>
        </div>
      )}
    </section>
  );
}
