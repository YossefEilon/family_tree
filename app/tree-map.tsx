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
  computeGenerations,
  extractBirthCountries,
  GENERATION_PALETTE,
  lineageOf,
  pruneCollapsedSubtrees,
  semanticLodForScale,
  timelineStatusForYear,
  timelineYearBounds,
  type MapLens,
  type MapTheme,
  type SemanticLod,
  type TimelineStatus,
} from "@/lib/map-utils";
import { useLanguage } from "./language-provider";
import { Avatar, relativesOf } from "./mobile-tree";

export const MAX_MAP_SCALE = 60;
const MIN_MAP_SCALE = 0.35;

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
  openInspector?: boolean;
  nonce: number;
};

type CameraState = { scale: number; x: number; y: number };

type TreeMapProps = {
  graph: FamilyGraph;
  personStats: Map<string, PersonStats>;
  marriageDatesByPerson: Map<string, string>;
  selectedId: string | null;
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
  viewportWidth: number;
  isMobile: boolean;
  saveError: string | null;
  onClearSaveError: () => void;
};

function clampScale(value: number): number {
  return Math.max(MIN_MAP_SCALE, Math.min(MAX_MAP_SCALE, value));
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
  canEdit: boolean;
  onSelect: () => void;
  onDoubleClick: () => void;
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
  canEdit,
  onSelect,
  onDoubleClick,
  onHoverStart,
  onHoverEnd,
  onToggleCollapse,
  onAddMember,
}: MapNodeProps) {
  const { locale, t } = useLanguage();
  const isDeceased = !person.isAlive || person.deathYear !== undefined;
  const fullDisplayName = personName(person, locale);
  const initial = fullDisplayName.trim().charAt(0) || "?";
  const hasBirthdayThisMonth = !isDeceased && isBirthdayInCurrentHebrewMonth(person);
  const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim());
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
    lens !== "default" ? `lens-${lens}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const showCollapseButton = stats.children > 0 && (isCollapsed || isFocused || isHovered);

  // Bird's-eye semantic LOD: bold, uncluttered pill that stays readable when zoomed way out
  if (lod === "overview") {
    return (
      <g
        className={cardClasses}
        transform={`translate(${person.x - NODE_WIDTH / 2},${person.y - NODE_HEIGHT / 2})`}
        onClick={onSelect}
        onDoubleClick={e => { e.stopPropagation(); onDoubleClick(); }}
        onPointerEnter={onHoverStart}
        onPointerLeave={onHoverEnd}
        role="button"
        tabIndex={0}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
      >
        <title>{fullDisplayName}{yearsText ? ` (${yearsText})` : ""}</title>
        <rect
          className="person-card-bg studio-overview-bg"
          x="4"
          y="10"
          width={NODE_WIDTH - 8}
          height={NODE_HEIGHT - 20}
          rx="26"
          style={{ stroke: isFocused ? undefined : accentColor }}
        />
        <rect
          x="4"
          y="10"
          width="14"
          height={NODE_HEIGHT - 20}
          rx="7"
          fill={accentColor}
          opacity="0.92"
        />
        {person.profileImageUrl ? (
          <image
            className="profile-image"
            href={person.profileImageUrl}
            x="28"
            y="36"
            width="60"
            height="60"
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <g>
            <circle cx="58" cy="66" r="28" fill={accentColor} opacity="0.9" />
            <text className="avatar-initial" x="58" y="75" textAnchor="middle" style={{ fontSize: "24px" }}>
              {initial}
            </text>
          </g>
        )}
        <text
          className="name studio-overview-name"
          x="100"
          y="64"
          textAnchor="start"
          direction="ltr"
          unicodeBidi="plaintext"
        >
          {overviewName}
        </text>
        {yearsText && (
          <text
            className="meta studio-overview-years"
            x="100"
            y="92"
            textAnchor="start"
            direction="ltr"
            unicodeBidi="plaintext"
          >
            {yearsText}
          </text>
        )}
        {isCollapsed && hiddenCount > 0 && (
          <g
            className="studio-collapse-pill collapsed"
            transform={`translate(${NODE_WIDTH / 2}, ${NODE_HEIGHT - 6})`}
            onClick={e => { e.stopPropagation(); onToggleCollapse(); }}
          >
            <rect x="-32" y="-13" width="64" height="26" rx="13" />
            <text x="0" y="5" textAnchor="middle">+{hiddenCount}</text>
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
      onDoubleClick={e => { e.stopPropagation(); onDoubleClick(); }}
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

      <circle
        className={`person-card-ring ${person.gender}`}
        style={lens !== "default" ? { stroke: accentColor } : undefined}
        cx="39"
        cy="48"
        r="24"
      />
      {person.profileImageUrl ? (
        <image
          className="profile-image"
          href={person.profileImageUrl}
          x="17"
          y="26"
          width="44"
          height="44"
          preserveAspectRatio="xMidYMid slice"
        />
      ) : (
        <g>
          <circle
            className={`dot ${person.gender}`}
            style={lens !== "default" ? { fill: accentColor } : undefined}
            cx="39"
            cy="48"
            r="21"
          />
          <text className="avatar-initial" x="39" y="54" textAnchor="middle">{initial}</text>
        </g>
      )}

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
          <text className="meta studio-detail-country" x="0" y="10" textAnchor="start" direction="ltr" unicodeBidi="plaintext">
            📍 {birthCountry.length > 18 ? `${birthCountry.slice(0, 17)}…` : birthCountry}
          </text>
        </g>
      )}

      <line className="studio-card-divider" x1="12" y1="92" x2="238" y2="92" strokeWidth="1" />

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
  marriageDatesByPerson,
  selectedId,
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
  const [zenMode, setZenMode] = useState(false);
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);

  // Interactive focus & inspector states
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [inspectorId, setInspectorId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  // Time-travel scrubber state
  const yearBounds = useMemo(() => timelineYearBounds(graph.people), [graph.people]);
  const [timelineActive, setTimelineActive] = useState(false);
  const [timelineYear, setTimelineYear] = useState<number>(yearBounds.maxYear);
  const [timelinePlaying, setTimelinePlaying] = useState(false);

  // Camera state with ref mirror for smooth rAF interpolation
  const [camera, setCamera] = useState<CameraState>({ scale: 1, x: 0, y: 0 });
  const cameraRef = useRef<CameraState>(camera);
  cameraRef.current = camera;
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

  // Smooth camera animation helper
  const cancelAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target: CameraState, durationMs = 420) => {
      cancelAnimation();
      const clampedTarget: CameraState = {
        scale: clampScale(target.scale),
        x: target.x,
        y: target.y,
      };
      if (prefersReducedMotion() || durationMs <= 0) {
        setCamera(clampedTarget);
        return;
      }
      const start = { ...cameraRef.current };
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
        setCamera(next);
        if (tNorm < 1) {
          animFrameRef.current = window.requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation]
  );

  useEffect(() => () => cancelAnimation(), [cancelAnimation]);

  const focusNode = useCallback(
    (personId: string, options?: { openInspector?: boolean; targetScale?: number; instant?: boolean }) => {
      const positioned = layout.people.find(p => p.id === personId);
      if (!positioned) return;
      const targetScale = options?.targetScale ?? (isMobile ? 2.6 : 2.8);
      animateCameraTo(
        {
          scale: targetScale,
          x: layout.width / 2 - targetScale * positioned.x,
          y: layout.height / 2 - targetScale * positioned.y,
        },
        options?.instant ? 0 : 420
      );
      setFocusedId(personId);
      onFocusChange?.(personId);
      if (options?.openInspector) {
        setInspectorId(personId);
      }
    },
    [layout, isMobile, animateCameraTo, onFocusChange]
  );

  const fitTreeToScreen = useCallback(
    (instant = false) => {
      const cam = computeBoundsCamera(layout.people, layout, {
        paddingX: 120,
        paddingY: 140,
        minScale: 0.45,
        maxScale: 1.5,
      });
      animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, instant ? 0 : 420);
    },
    [layout, animateCameraTo]
  );

  const focusRoot = useCallback(() => {
    const rootPerson =
      graph.people.find(p => p.name.trim() === "יצחק אילון") ??
      layout.people[0];
    if (!rootPerson) return;
    if (filter) onSetFilter(null);
    if (collapsedIds.size > 0) setCollapsedIds(new Set());
    focusNode(rootPerson.id, { openInspector: false, targetScale: isMobile ? 2.4 : 2.6 });
  }, [graph.people, layout.people, filter, onSetFilter, collapsedIds.size, focusNode, isMobile]);

  const jumpToGeneration = useCallback(
    (level: number) => {
      const nodesInGen = layout.people.filter(p => p.level === level);
      if (nodesInGen.length === 0) return;
      const cam = computeBoundsCamera(nodesInGen, layout, {
        paddingX: 160,
        paddingY: 220,
        minScale: 0.65,
        maxScale: 2.2,
      });
      animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, 440);
    },
    [layout, animateCameraTo]
  );

  // Initial camera placement on mount
  useEffect(() => {
    if (didInitialFit.current || layout.people.length === 0) return;
    didInitialFit.current = true;
    const rootPerson =
      (selectedId && layout.people.find(p => p.id === selectedId)) ||
      layout.people.find(p => p.name.trim() === "יצחק אילון") ||
      layout.people[0];
    if (rootPerson) {
      focusNode(rootPerson.id, { instant: true, targetScale: isMobile ? 2.2 : 2.4 });
    } else {
      fitTreeToScreen(true);
    }
  }, [layout.people, selectedId, focusNode, fitTreeToScreen, isMobile]);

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
        const cam = computeBoundsCamera(pathNodes, layout, { paddingX: 180, paddingY: 200, minScale: 0.55, maxScale: 3.2 });
        animateCameraTo({ scale: cam.scale, x: cam.offset.x, y: cam.offset.y }, 460);
        setInspectorId(null);
      }
      return;
    }
    if (focusRequest.personId) {
      // Ensure the target isn't hidden inside a collapsed branch
      if (!layout.people.some(p => p.id === focusRequest.personId) && collapsedIds.size > 0) {
        setCollapsedIds(new Set());
      }
      focusNode(focusRequest.personId, { openInspector: focusRequest.openInspector ?? false });
    }
  }, [focusRequest, layout, collapsedIds.size, focusNode, fitTreeToScreen, animateCameraTo]);

  // Coordinate conversion helper
  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM()?.inverse();
    if (!svg || !matrix) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(matrix);
    return { x: transformed.x, y: transformed.y };
  }, []);

  const zoomAtClientPoint = useCallback(
    (clientX: number, clientY: number, nextScale: number) => {
      cancelAnimation();
      const viewPoint = clientToSvgPoint(clientX, clientY);
      const clamped = clampScale(nextScale);
      setCamera(curr => ({
        scale: clamped,
        x: viewPoint.x - ((viewPoint.x - curr.x) * clamped) / curr.scale,
        y: viewPoint.y - ((viewPoint.y - curr.y) * clamped) / curr.scale,
      }));
    },
    [cancelAnimation, clientToSvgPoint]
  );

  const zoomByFactor = useCallback(
    (factor: number) => {
      const curr = cameraRef.current;
      const nextScale = clampScale(curr.scale * factor);
      const cx = layout.width / 2;
      const cy = layout.height / 2;
      animateCameraTo(
        {
          scale: nextScale,
          x: cx - ((cx - curr.x) * nextScale) / curr.scale,
          y: cy - ((cy - curr.y) * nextScale) / curr.scale,
        },
        220
      );
    },
    [layout.width, layout.height, animateCameraTo]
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
        zoomByFactor(1.32);
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomByFactor(1 / 1.32);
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
        if (inspectorId) setInspectorId(null);
        else if (focusedId) setFocusedId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, zoomByFactor, fitTreeToScreen, focusRoot, inspectorId, focusedId]);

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
      const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const nextScale = clampScale((pinchStart.current.scale * distance) / pinchStart.current.distance);
      const midpoint = clientToSvgPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      const curr = cameraRef.current;
      const worldPoint = { x: (midpoint.x - curr.x) / curr.scale, y: (midpoint.y - curr.y) / curr.scale };
      setCamera({
        scale: nextScale,
        x: midpoint.x - worldPoint.x * nextScale,
        y: midpoint.y - worldPoint.y * nextScale,
      });
      return;
    }

    if (pts.length === 1 && panStart.current && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const svgScale = Math.min(rect.width / layout.width, rect.height / layout.height) || 1;
      const dx = (event.clientX - panStart.current.x) / svgScale;
      const dy = (event.clientY - panStart.current.y) / svgScale;
      if (Math.abs(event.clientX - panStart.current.x) > 4 || Math.abs(event.clientY - panStart.current.y) > 4) {
        didDrag.current = true;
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
  const panCameraToMinimapPoint = useCallback(
    (clientX: number, clientY: number, animate: boolean) => {
      const mini = minimapSvgRef.current;
      if (!mini) return;
      const rect = mini.getBoundingClientRect();
      const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const worldX = normX * layout.width;
      const worldY = normY * layout.height;
      const curr = cameraRef.current;
      const target: CameraState = {
        scale: curr.scale,
        x: layout.width / 2 - curr.scale * worldX,
        y: layout.height / 2 - curr.scale * worldY,
      };
      if (animate) animateCameraTo(target, 280);
      else {
        cancelAnimation();
        setCamera(target);
      }
    },
    [layout.width, layout.height, animateCameraTo, cancelAnimation]
  );

  // Compute active generation nearest to vertical viewport center
  const activeGenerationLevel = useMemo(() => {
    if (generations.length === 0) return null;
    const centerWorldY = (layout.height / 2 - camera.y) / camera.scale;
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
  }, [generations, layout.height, camera.y, camera.scale]);

  // Accent color per person according to active Map Lens
  const accentColorForPerson = useCallback(
    (person: PositionedPerson): string => {
      const isDeceased = !person.isAlive || person.deathYear !== undefined;
      switch (lens) {
        case "living":
          return isDeceased ? "#94a3b8" : "#10b981";
        case "countries": {
          const country = personBirthCountry(person, locale);
          return (country && countryColorMap.get(country)) || "#94a3b8";
        }
        case "generations":
          return GENERATION_PALETTE[person.level % GENERATION_PALETTE.length];
        case "stories": {
          const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim());
          const bday = !isDeceased && isBirthdayInCurrentHebrewMonth(person);
          if (bday) return "#ec4899";
          if (hasStory) return "#6366f1";
          return "#cbd5e1";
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
    setInspectorId(personId);
    onFocusChange?.(personId);
    // Gentle camera glide if the node is near/outside the edges or zoomed far out
    const positioned = layout.people.find(p => p.id === personId);
    if (positioned) {
      const screenX = positioned.x * cameraRef.current.scale + cameraRef.current.x;
      const screenY = positioned.y * cameraRef.current.scale + cameraRef.current.y;
      const outOfComfortZone =
        screenX < layout.width * 0.18 ||
        screenX > layout.width * 0.82 ||
        screenY < layout.height * 0.18 ||
        screenY > layout.height * 0.82 ||
        cameraRef.current.scale < 1.1;
      if (outOfComfortZone) {
        const nextScale = Math.max(cameraRef.current.scale, isMobile ? 2.1 : 2.0);
        animateCameraTo({
          scale: nextScale,
          x: layout.width / 2 - nextScale * positioned.x,
          y: layout.height / 2 - nextScale * positioned.y,
        }, 380);
      }
    }
  };

  const filterPerson = filter ? graph.people.find(p => p.id === filter) : null;
  const inspectorPerson = inspectorId ? graph.people.find(p => p.id === inspectorId) ?? null : null;
  const inspectorRelatives = useMemo(
    () => (inspectorPerson ? relativesOf(graph, inspectorPerson.id) : null),
    [graph, inspectorPerson]
  );
  const inspectorStats = inspectorPerson ? personStats.get(inspectorPerson.id) ?? { children: 0, descendants: 0 } : null;

  // Viewport rectangle in world coordinates for the Minimap
  const minimapViewport = useMemo(() => {
    const vx = -camera.x / camera.scale;
    const vy = -camera.y / camera.scale;
    const vw = layout.width / camera.scale;
    const vh = layout.height / camera.scale;
    return {
      x: Math.max(0, vx),
      y: Math.max(0, vy),
      w: Math.min(layout.width, vw),
      h: Math.min(layout.height, vh),
    };
  }, [camera, layout.width, layout.height]);

  const zoomPercent = Math.round(camera.scale * 100);

  return (
    <section
      className={`canvas-shell map-studio ${mapTheme === "dark" ? "map-theme-dark" : "map-theme-light"} ${zenMode ? "zen-mode" : ""}`}
    >
      {/* Top-Center Floating HUD: Lenses + Time-Travel + Status Banners */}
      {!zenMode && (
        <div className="studio-top-hud">
          <div className="studio-lens-bar" role="toolbar" aria-label={t.canvas.lensesAria}>
            {(
              [
                { id: "default", label: t.canvas.lensDefault, icon: "🌳" },
                { id: "living", label: t.canvas.lensLiving, icon: "🌿" },
                { id: "countries", label: t.canvas.lensCountries, icon: "🌍" },
                { id: "generations", label: t.canvas.lensGenerations, icon: "🧬" },
                { id: "stories", label: t.canvas.lensStories, icon: "📖" },
              ] as const
            ).map(item => (
              <button
                key={item.id}
                type="button"
                className={`studio-lens-pill ${lens === item.id ? "active" : ""}`}
                onClick={() => {
                  setLens(item.id);
                  if (item.id !== "countries") setSelectedCountry(null);
                }}
              >
                <span aria-hidden="true">{item.icon}</span>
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
                  } else {
                    setTimelinePlaying(false);
                  }
                  return next;
                });
              }}
            >
              <span aria-hidden="true">⏳</span>
              <span>{t.canvas.timeTravelBtn}</span>
            </button>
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
              <button
                type="button"
                className="button small-btn primary"
                onClick={() => { onSetFilter(null); fitTreeToScreen(); }}
              >
                {t.canvas.showAllTree}
              </button>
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
        <aside className="studio-gen-ruler" aria-label={t.canvas.generationAria}>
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
        </aside>
      )}

      {/* Main Interactive SVG Canvas */}
      <svg
        className="graph-svg studio-svg"
        ref={svgRef}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        onTouchMove={e => { if (e.touches.length > 1) e.preventDefault(); }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={e => {
          if (e.target === svgRef.current && !didDrag.current) {
            setInspectorId(null);
            setFocusedId(null);
            setDisplayMenuOpen(false);
          }
        }}
        aria-label={t.canvas.svgAria}
      >
        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          {/* Subtle Generation Swimlane Bands */}
          {generations.map((gen, idx) => (
            <g key={`band-${gen.level}`} className="studio-gen-band" aria-hidden="true">
              {idx % 2 === 1 && (
                <rect
                  x={-2000}
                  y={gen.y - 140}
                  width={layout.width + 4000}
                  height={280}
                  className="studio-gen-band-rect"
                />
              )}
              <line
                x1={-2000}
                y1={gen.y - 140}
                x2={layout.width + 2000}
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
            const onPath = highlightedPath !== null && highlightedPath.edgeKeys.has(edgeKey);
            const pathDimmed = highlightedPath !== null && !onPath;

            const isAncestorEdge = lineageTrace !== null && lineageTrace.ancestorEdgeKeys.has(edgeKey);
            const isDescendantEdge = lineageTrace !== null && lineageTrace.descendantEdgeKeys.has(edgeKey);
            const isSpouseEdge = lineageTrace !== null && lineageTrace.spouseEdgeKeys.has(edgeKey);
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
              const hasStory = Boolean(person.lifeStory?.trim() || person.lifeStoryEn?.trim());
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
                canEdit={canEdit}
                onSelect={() => handleNodeSelect(person.id)}
                onDoubleClick={() => onOpenFullProfile(person.id)}
                onHoverStart={() => { if (!isMobile) setHoveredId(person.id); }}
                onHoverEnd={() => { if (!isMobile) setHoveredId(curr => (curr === person.id ? null : curr)); }}
                onToggleCollapse={() => toggleCollapse(person.id)}
                onAddMember={() => onAddMember(person.id)}
              />
            );
          })}
        </g>
      </svg>

      {/* Non-Blocking Floating Quick-Inspect Card */}
      {inspectorPerson && inspectorRelatives && inspectorStats && !zenMode && (
        <aside className="studio-inspector" aria-label={personName(inspectorPerson, locale)}>
          <div className="studio-inspector-head">
            <Avatar person={inspectorPerson} size="small" />
            <div className="studio-inspector-title">
              <strong>{personName(inspectorPerson, locale)}</strong>
              <small>
                {[
                  personPreviousLastName(inspectorPerson, locale)
                    ? t.canvas.maidenPrefix(personPreviousLastName(inspectorPerson, locale)!)
                    : null,
                  personRole(inspectorPerson, locale),
                  inspectorPerson.birthYear
                    ? `${inspectorPerson.birthYear}${inspectorPerson.deathYear ? `–${inspectorPerson.deathYear}` : ""}`
                    : null,
                  ageLabel(inspectorPerson, new Date(), locale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </div>
            <button
              type="button"
              className="studio-inspector-close"
              onClick={() => setInspectorId(null)}
              aria-label={t.canvas.quickInspectClose}
            >
              ✕
            </button>
          </div>

          {(personBirthCountry(inspectorPerson, locale) || marriageDatesByPerson.get(inspectorPerson.id)) && (
            <div className="studio-inspector-facts">
              {personBirthCountry(inspectorPerson, locale) && (
                <span className="studio-fact-chip">📍 {personBirthCountry(inspectorPerson, locale)}</span>
              )}
              {marriageDatesByPerson.get(inspectorPerson.id) && (
                <span className="studio-fact-chip">💍 {marriageDatesByPerson.get(inspectorPerson.id)}</span>
              )}
            </div>
          )}

          {/* Primary & Quick Actions */}
          <div className="studio-inspector-actions">
            <button
              type="button"
              className="button primary studio-inspector-primary"
              onClick={() => onOpenFullProfile(inspectorPerson.id)}
            >
              {t.canvas.openFullProfile}
            </button>
            <div className="studio-inspector-secondary">
              <button
                type="button"
                className="button ghost small-btn"
                onClick={() => {
                  onSetFilter(inspectorPerson.id);
                  setInspectorId(null);
                }}
              >
                🌿 {t.canvas.isolateBranch}
              </button>
              <button
                type="button"
                className="button ghost small-btn"
                onClick={() => onOpenRelationshipFinder(inspectorPerson.id)}
              >
                🔗 {t.canvas.findRelation}
              </button>
              {inspectorStats.children > 0 && (
                <button
                  type="button"
                  className="button ghost small-btn"
                  onClick={() => toggleCollapse(inspectorPerson.id)}
                >
                  {collapsedIds.has(inspectorPerson.id) ? `＋ ${t.canvas.expandSubtree}` : `− ${t.canvas.collapseSubtree}`}
                </button>
              )}
              {canEdit && (
                <button
                  type="button"
                  className="button ghost small-btn"
                  onClick={() => onAddMember(inspectorPerson.id)}
                >
                  {t.canvas.cardAddRelation}
                </button>
              )}
            </div>
          </div>

          {/* Tappable Family Jump-Chips */}
          {(inspectorRelatives.parents.length > 0 ||
            inspectorRelatives.partners.length > 0 ||
            inspectorRelatives.children.length > 0 ||
            inspectorRelatives.siblings.length > 0) && (
            <div className="studio-inspector-relatives">
              <span className="studio-rel-hint">{t.canvas.lineageHint}</span>
              {(
                [
                  { label: t.canvas.lineageParents, list: inspectorRelatives.parents },
                  { label: t.canvas.lineageSpouse, list: inspectorRelatives.partners },
                  { label: t.canvas.lineageChildren, list: inspectorRelatives.children },
                  { label: t.canvas.lineageSiblings, list: inspectorRelatives.siblings },
                ] as const
              )
                .filter(group => group.list.length > 0)
                .map(group => (
                  <div key={group.label} className="studio-rel-group">
                    <span className="studio-rel-label">{group.label}</span>
                    <div className="studio-rel-chips">
                      {group.list.map(rel => (
                        <button
                          key={rel.id}
                          type="button"
                          className="studio-rel-chip"
                          onClick={() => focusNode(rel.id, { openInspector: true })}
                        >
                          {personName(rel, locale)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </aside>
      )}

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
              setTimelinePlaying(false);
              setTimelineYear(Number(e.target.value));
            }}
            aria-label={t.canvas.timeTravelYearLabel(timelineYear)}
          />

          <button
            type="button"
            className="studio-timeline-close"
            onClick={() => { setTimelineActive(false); setTimelinePlaying(false); }}
            aria-label={t.canvas.timeTravelClose}
            title={t.canvas.timeTravelClose}
          >
            ✕
          </button>
        </div>
      )}

      {/* Bottom-Left Camera & Display Controls Dock */}
      <div className="canvas-controls-dock studio-dock" role="toolbar" aria-label={t.canvas.dockAria}>
        <button type="button" className="dock-btn" onClick={() => zoomByFactor(1.32)} title={t.canvas.zoomIn} aria-label={t.canvas.zoomIn}>
          ＋
        </button>
        <button
          type="button"
          className="dock-btn studio-zoom-readout"
          onClick={() => fitTreeToScreen()}
          title={t.canvas.resetZoomTitle}
        >
          {zoomPercent}%
        </button>
        <button type="button" className="dock-btn" onClick={() => zoomByFactor(1 / 1.32)} title={t.canvas.zoomOut} aria-label={t.canvas.zoomOut}>
          −
        </button>

        <span className="dock-divider" aria-hidden="true" />

        <button type="button" className="dock-btn dock-text-btn" onClick={() => fitTreeToScreen()} title={t.canvas.fitTreeTitle}>
          {t.canvas.fitTree}
        </button>
        <button type="button" className="dock-btn dock-text-btn" onClick={focusRoot} title={t.canvas.focusRootTitle}>
          {t.canvas.focusRoot}
        </button>

        <span className="dock-divider" aria-hidden="true" />

        <div className="studio-display-wrap">
          <button
            type="button"
            className={`dock-btn dock-text-btn ${displayMenuOpen ? "active" : ""}`}
            onClick={() => setDisplayMenuOpen(prev => !prev)}
            title={t.canvas.displayOptionsTitle}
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
                  ✕
                </button>
              </div>
              <svg
                ref={minimapSvgRef}
                className="studio-minimap-svg"
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                preserveAspectRatio="xMidYMid meet"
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
                  return (
                    <circle
                      key={`mm-${p.id}`}
                      cx={p.x}
                      cy={p.y}
                      r={isSpot ? 38 : 22}
                      fill={isSpot ? "#f59e0b" : accentColorForPerson(p)}
                      opacity={isSpot ? 1 : 0.78}
                    />
                  );
                })}
                <rect
                  className="studio-minimap-viewport"
                  x={minimapViewport.x}
                  y={minimapViewport.y}
                  width={Math.max(40, minimapViewport.w)}
                  height={Math.max(40, minimapViewport.h)}
                  rx="24"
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
                  <span className="legend-dot" style={{ color: "#94a3b8" }}>●</span><span>{t.canvas.memorialLabel}</span>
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
        </div>
      )}

      {saveError && (
        <div className="save-error" role="alert">
          <span>{saveError}</span>
          <button className="button" onClick={onClearSaveError} aria-label={t.canvas.closeErrorAria}>✕</button>
        </div>
      )}
    </section>
  );
}
