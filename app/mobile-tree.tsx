"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ageLabel, childrenOf, isBirthdayInCurrentHebrewMonth, spouses, type FamilyGraph, type Person } from "@/lib/domain";
import {
  personBirthCountry,
  personLifeStory,
  personName,
  personPreviousLastName,
  personRole,
  type Locale,
} from "@/lib/i18n";
import { renderTextWithLinks } from "@/lib/linkify";
import { getPortraitCandidates } from "@/lib/portraits";
import { useLanguage } from "./language-provider";
import { getDefaultAvatarSrc, UiIcon } from "./ui-icon";

export type Relatives = { parents: Person[]; siblings: Person[]; partners: Person[]; children: Person[] };

export function relativesOf(graph: FamilyGraph, id: string): Relatives {
  const peopleById = new Map(graph.people.map(person => [person.id, person]));
  const parentIds = new Set<string>();
  const childIds = new Set<string>();
  for (const relationship of graph.relationships) {
    if (relationship.type !== "parent") continue;
    if (relationship.targetId === id) parentIds.add(relationship.sourceId);
    if (relationship.sourceId === id) childIds.add(relationship.targetId);
  }
  const siblingIds = new Set<string>();
  for (const parentId of parentIds) {
    for (const relationship of graph.relationships) {
      if (relationship.type === "parent" && relationship.sourceId === parentId && relationship.targetId !== id) {
        siblingIds.add(relationship.targetId);
      }
    }
  }
  const byId = (ids: Iterable<string>) => [...ids].map(personId => peopleById.get(personId)).filter((person): person is Person => Boolean(person));
  // Siblings read better oldest-first when birth years are known.
  const byAge = (people: Person[]) => [...people].sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999));
  return {
    parents: byAge(byId(parentIds)),
    siblings: byAge(byId(siblingIds)),
    partners: byId(spouses(graph, id)),
    children: byAge(byId(childIds)),
  };
}

export function personMeta(person: Person, locale: Locale = "he"): string {
  const years = person.birthYear ? `${person.birthYear}${person.deathYear ? `–${person.deathYear}` : ""}` : "";
  const age = ageLabel(person, new Date(), locale);
  if (!person.isAlive || person.deathYear !== undefined) {
    const deceasedLabel = locale === "en"
      ? (age ? `Passed at ${age}` : "Deceased")
      : (age ? `נפטר/ה בגיל ${age}` : "נפטר/ה");
    return [deceasedLabel, years].filter(Boolean).join(" · ");
  }
  return [age ?? "", years].filter(Boolean).join(" · ");
}

export function Avatar({ person, size }: { person: Person; size: "large" | "small" }) {
  const { locale } = useLanguage();
  const displayName = personName(person, locale);
  const initial = displayName.trim().charAt(0) || "?";
  const candidates = useMemo(
    () => getPortraitCandidates(person),
    [person.id, person.profileImageUrl, person.gender]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [person.id, person.profileImageUrl, person.gender]);

  const activeSrc = candidates[candidateIndex];
  if (activeSrc) {
    return (
      <span className={`mobile-avatar-ring heritage-avatar-ring ${size} ${person.gender}`}>
        <img
          className={`mobile-avatar ${size}`}
          src={activeSrc}
          alt=""
          aria-hidden="true"
          onError={() => setCandidateIndex(idx => idx + 1)}
        />
      </span>
    );
  }
  const cameoSrc = getDefaultAvatarSrc(person.gender);
  return (
    <span className={`mobile-avatar-ring heritage-avatar-ring ${size} ${person.gender}`}>
      <img
        className={`mobile-avatar ${size} cameo`}
        src={cameoSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    </span>
  );
}

function PersonTile({
  person,
  relationHint,
  childCount,
  isPending,
  onFocus,
  onDetails,
}: {
  person: Person;
  relationHint?: string;
  childCount: number;
  isPending?: boolean;
  onFocus: () => void;
  onDetails: () => void;
}) {
  const { locale, t } = useLanguage();
  const hasBirthday = isBirthdayInCurrentHebrewMonth(person);
  const isDeceased = !person.isAlive || person.deathYear !== undefined;
  const displayName = personName(person, locale);
  const prevLast = personPreviousLastName(person, locale);
  const meta = personMeta(person, locale);

  return (
    <article className={`mobile-tile ${person.gender} ${isDeceased ? "deceased" : ""} ${isPending ? "pending-tile" : ""}`}>
      <div className={`mobile-tile-top-bar ${person.gender}`} aria-hidden="true" />
      <button className="mobile-tile-main" onClick={onFocus} aria-label={t.explorer.goToAria(displayName)}>
        <div className="mobile-tile-avatar-wrap">
          <Avatar person={person} size="small" />
          {hasBirthday && (
            <span className="mobile-tile-birthday" title={t.explorer.birthdayTitle}>
              <UiIcon name="birthday" size="xs" />
            </span>
          )}
        </div>
        <div className="mobile-tile-text">
          <div className="mobile-tile-badges">
            {relationHint && <span className={`mobile-tile-relation ${person.gender}`}>{relationHint}</span>}
            {isPending && <span className="pending-pill" title={t.changes.pendingBadgeFull}>{t.changes.pendingBadgeShort}</span>}
            {isDeceased && (
              <span className="mobile-tile-Memorial" title={t.explorer.deceasedTitle}>
                <UiIcon name="memorial" size="xs" />
              </span>
            )}
            {childCount > 0 && <span className="mobile-tile-branch-pill">🌿 {t.explorer.childrenCount(childCount)}</span>}
          </div>
          <span className="mobile-tile-name">{displayName}</span>
          {prevLast && <small className="mobile-tile-maiden">{t.canvas.maidenPrefix(prevLast)}</small>}
          {meta && <small className="mobile-tile-meta">{meta}</small>}
        </div>
      </button>
      <div className="mobile-tile-footer">
        <button type="button" className="mobile-tile-action focus-btn" onClick={onFocus} aria-label={t.explorer.focusAriaBtn(displayName)}>
          {t.explorer.focusBranch}
        </button>
        <button type="button" className="mobile-tile-action details-btn" onClick={onDetails} aria-label={t.explorer.detailsAriaBtn(displayName)}>
          {t.explorer.fullCardShort}
        </button>
      </div>
    </article>
  );
}

function RelativesSection({
  title,
  icon,
  relationHint,
  people,
  childCounts,
  pendingPersonIds,
  onFocus,
  onDetails,
}: {
  title: string;
  icon: string;
  relationHint?: (person: Person) => string;
  people: Person[];
  childCounts: Map<string, number>;
  pendingPersonIds?: Set<string>;
  onFocus: (id: string) => void;
  onDetails: (id: string) => void;
}) {
  const { t } = useLanguage();
  if (people.length === 0) return null;
  return (
    <section className="mobile-relatives" aria-label={title}>
      <div className="mobile-relatives-header">
        <h3>
          <span className="mobile-relatives-icon" aria-hidden="true">{icon}</span>
          <span>{title}</span>
          <span className="mobile-relatives-count">{people.length}</span>
        </h3>
        <small className="mobile-relatives-hint">{t.explorer.relativesHint}</small>
      </div>
      <div className="mobile-tiles-grid">
        {people.map(person => (
          <PersonTile
            key={person.id}
            person={person}
            relationHint={relationHint?.(person)}
            childCount={childCounts.get(person.id) ?? 0}
            isPending={pendingPersonIds?.has(person.id)}
            onFocus={() => onFocus(person.id)}
            onDetails={() => onDetails(person.id)}
          />
        ))}
      </div>
    </section>
  );
}

function GenerationConnector() {
  return (
    <div className="explorer-connector" aria-hidden="true">
      <div className="explorer-connector-line" />
      <div className="explorer-connector-badge">
        <span>↓</span>
      </div>
      <div className="explorer-connector-line" />
    </div>
  );
}

/**
 * Interactive step-by-step family explorer: one person in focus, relatives grouped around them.
 * Works seamlessly on both mobile and desktop.
 */
export default function MobileFamilyTree({ graph, initialId, canEdit, pendingPersonIds, onSelectPerson, onAddMember, onShowCanvas }: {
  graph: FamilyGraph;
  initialId?: string;
  canEdit: boolean;
  pendingPersonIds?: Set<string>;
  onSelectPerson: (id: string) => void;
  onAddMember: (id: string) => void;
  onShowCanvas: (focusId?: string) => void;
}) {
  const { locale, t } = useLanguage();
  const peopleById = useMemo(() => new Map(graph.people.map(person => [person.id, person])), [graph]);
  const childCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const person of graph.people) {
      counts.set(person.id, childrenOf(graph, person.id).size);
    }
    return counts;
  }, [graph]);

  const defaultId = useMemo(() => {
    if (initialId && peopleById.has(initialId)) return initialId;
    const isaac = graph.people.find(person => person.name.trim() === "יצחק אילון");
    return isaac?.id ?? graph.people[0]?.id;
  }, [graph, initialId, peopleById]);
  const [focusId, setFocusId] = useState<string | undefined>(defaultId);
  const [history, setHistory] = useState<string[]>([]);
  const focusSectionRef = useRef<HTMLElement | null>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (initialId && peopleById.has(initialId) && initialId !== focusId) {
      setFocusId(initialId);
    }
  }, [initialId, peopleById]);

  const focus = (focusId ? peopleById.get(focusId) : undefined) ?? (defaultId ? peopleById.get(defaultId) : undefined);
  const relatives = useMemo(() => (focus ? relativesOf(graph, focus.id) : { parents: [], siblings: [], partners: [], children: [] }), [graph, focus]);
  const hasAnyRelatives = relatives.parents.length + relatives.siblings.length + relatives.partners.length + relatives.children.length > 0;

  // Whenever the focused entity changes, smoothly center it in the screen
  useEffect(() => {
    if (!focus?.id) return;
    const target = focusSectionRef.current;
    if (!target) return;

    const timer = setTimeout(() => {
      target.scrollIntoView({
        behavior: isInitialMount.current ? "auto" : "smooth",
        block: "center",
        inline: "center",
      });
      isInitialMount.current = false;
    }, 60);

    return () => clearTimeout(timer);
  }, [focus?.id]);

  const centerCurrentFocus = () => {
    focusSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });
  };

  const goTo = (id: string) => {
    if (!focus || focus.id === id) return;
    setHistory(previous => [...previous.slice(-8), focus.id]);
    setFocusId(id);
  };
  const goBack = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory(current => current.slice(0, -1));
    setFocusId(previous);
  };
  const jumpToHistoryIndex = (index: number) => {
    const targetId = history[index];
    if (!targetId) return;
    setHistory(current => current.slice(0, index));
    setFocusId(targetId);
  };
  const resetToRoot = () => {
    const isaac = graph.people.find(person => person.name.trim() === "יצחק אילון") ?? graph.people[0];
    if (!isaac || isaac.id === focus?.id) return;
    setHistory([]);
    setFocusId(isaac.id);
  };

  if (!focus) return <div className="mobile-tree"><p className="mobile-empty">{t.explorer.empty}</p></div>;

  const isDeceased = !focus.isAlive || focus.deathYear !== undefined;
  const hasBirthday = isBirthdayInCurrentHebrewMonth(focus);
  const focusAge = ageLabel(focus, new Date(), locale);
  const focusDisplayName = personName(focus, locale);
  const focusPrevLast = personPreviousLastName(focus, locale);
  const focusRole = personRole(focus, locale);
  const focusBirthCountry = personBirthCountry(focus, locale);
  const focusStory = personLifeStory(focus, locale);

  return <div className="mobile-tree">
    <div className="explorer-container">
      <div className="mobile-tree-topbar">
        <div className="explorer-nav-buttons">
          <button className="button mobile-back" onClick={goBack} disabled={history.length === 0} aria-label={t.explorer.backAria}>
            {t.explorer.back}
          </button>
          <button className="button ghost" onClick={resetToRoot} title={t.explorer.rootTitle}>
            {t.explorer.rootBtn}
          </button>
        </div>
        <button className="button explorer-map-btn" onClick={() => onShowCanvas(focus.id)}>
          {t.explorer.showOnMap}
        </button>
      </div>

      {history.length > 0 && (
        <nav className="explorer-breadcrumbs" aria-label={t.explorer.breadcrumbsAria}>
          <span className="explorer-breadcrumbs-label">{t.explorer.breadcrumbsLabel}</span>
          {history.map((histId, idx) => {
            const histPerson = peopleById.get(histId);
            if (!histPerson) return null;
            return (
              <span key={`${histId}-${idx}`} className="explorer-breadcrumb-item">
                <button type="button" className="explorer-breadcrumb-btn" onClick={() => jumpToHistoryIndex(idx)}>
                  {personName(histPerson, locale)}
                </button>
                <span className="explorer-breadcrumb-sep" aria-hidden="true">{t.explorer.breadcrumbSep}</span>
              </span>
            );
          })}
          <button
            type="button"
            className="explorer-breadcrumb-current-btn"
            onClick={centerCurrentFocus}
            title={t.explorer.centerFocusTitle}
          >
            <strong className="explorer-breadcrumb-current">{focusDisplayName}</strong>
          </button>
        </nav>
      )}

      {relatives.parents.length > 0 && (
        <>
          <RelativesSection
            title={t.explorer.parentsTitle}
            icon="⬆️"
            relationHint={p => p.gender === "female" ? t.explorer.mother : p.gender === "male" ? t.explorer.father : t.explorer.parent}
            people={relatives.parents}
            childCounts={childCounts}
            pendingPersonIds={pendingPersonIds}
            onFocus={goTo}
            onDetails={onSelectPerson}
          />
          <GenerationConnector />
        </>
      )}

      <section
        ref={focusSectionRef}
        className={`mobile-focus ${focus.gender} focus-card-interactive`}
        aria-label={t.explorer.focusAria(focusDisplayName)}
        role="button"
        tabIndex={0}
        onClick={() => onSelectPerson(focus.id)}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectPerson(focus.id);
          }
        }}
      >
        <div className={`mobile-focus-banner ${focus.gender}`} aria-hidden="true" />
        <div className="mobile-focus-content">
          <div className="mobile-focus-badge-row">
            <span className="focus-pill">{t.explorer.inFocusBadge}</span>
            {pendingPersonIds?.has(focus.id) && (
              <span className="pending-pill">{t.changes.pendingBadgeFull}</span>
            )}
            {hasBirthday && <span className="focus-birthday-pill">{t.explorer.birthdayBadge}</span>}
            {isDeceased && <span className="focus-deceased-pill">{t.explorer.deceasedBadge}</span>}
            <span className="focus-interactive-hint" aria-hidden="true">
              {t.explorer.clickCardHint}
            </span>
          </div>

          <div className="mobile-focus-main">
            <div className="mobile-focus-avatar-col">
              <Avatar person={focus} size="large" />
            </div>
            <div className="mobile-focus-info">
              <h2>{focusDisplayName}</h2>
              {focusPrevLast && <p className="mobile-focus-maiden">{t.canvas.maidenPrefix(focusPrevLast)}</p>}
              {focusRole && <span className="mobile-focus-role-badge">{focusRole}</span>}
              <div className="mobile-focus-chips">
                {focusAge && <span className="focus-info-chip">⏳ {isDeceased ? t.explorer.ageDeceased(focusAge) : t.explorer.ageLiving(focusAge)}</span>}
                {focus.birthYear && <span className="focus-info-chip">📅 {focus.birthYear}{focus.deathYear ? `–${focus.deathYear}` : ""}</span>}
                {focus.hebrewBirthDate && <span className="focus-info-chip">✡️ {focus.hebrewBirthDate}</span>}
                {focusBirthCountry && <span className="focus-info-chip">📍 {focusBirthCountry}</span>}
                {relatives.children.length > 0 && <span className="focus-info-chip">👶 {t.explorer.childrenCount(relatives.children.length)}</span>}
              </div>
            </div>
          </div>

          {focusStory.text && (
            <div className="mobile-focus-story-box">
              <div className="story-box-header">
                <strong>{t.explorer.lifeStoryHeader}</strong>
                <span className="story-read-more">{t.explorer.readMore}</span>
              </div>
              <p className="mobile-focus-story-preview" dir={focusStory.isFallbackHebrew ? "rtl" : undefined}>
                {renderTextWithLinks(focusStory.text)}
              </p>
            </div>
          )}

          <div className="mobile-focus-actions" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="button primary"
              onClick={() => onSelectPerson(focus.id)}
            >
              {t.explorer.openFullCard}
            </button>
            <button
              type="button"
              className="button accent-outline"
              onClick={() => onAddMember(focus.id)}
            >
              {canEdit ? t.explorer.addRelation : t.changes.suggestRelativeBtn}
            </button>
          </div>
        </div>
      </section>

      {relatives.partners.length > 0 && (
        <RelativesSection
          title={
            relatives.partners.length === 1
              ? (relatives.partners[0].gender === "female" || (relatives.partners[0].gender === "neutral" && focus.gender === "male") ? t.explorer.partnerFemale : t.explorer.partnerMale)
              : relatives.partners.every(p => p.gender === "female")
                ? t.explorer.partnersFemale
                : t.explorer.partnersMale
          }
          icon="💍"
          relationHint={p => p.gender === "female" || (p.gender === "neutral" && focus.gender === "male") ? t.explorer.partnerFemale : t.explorer.partnerMale}
          people={relatives.partners}
          childCounts={childCounts}
          pendingPersonIds={pendingPersonIds}
          onFocus={goTo}
          onDetails={onSelectPerson}
        />
      )}

      {relatives.children.length > 0 && (
        <>
          <GenerationConnector />
          <RelativesSection
            title={t.explorer.childrenTitle}
            icon="⬇️"
            relationHint={p => p.gender === "female" ? t.explorer.daughter : p.gender === "male" ? t.explorer.son : t.explorer.child}
            people={relatives.children}
            childCounts={childCounts}
            pendingPersonIds={pendingPersonIds}
            onFocus={goTo}
            onDetails={onSelectPerson}
          />
        </>
      )}

      {relatives.siblings.length > 0 && (
        <RelativesSection
          title={t.explorer.siblingsTitle}
          icon="👥"
          relationHint={p => p.gender === "female" ? t.explorer.sister : p.gender === "male" ? t.explorer.brother : t.explorer.sibling}
          people={relatives.siblings}
          childCounts={childCounts}
          pendingPersonIds={pendingPersonIds}
          onFocus={goTo}
          onDetails={onSelectPerson}
        />
      )}

      {!hasAnyRelatives && (
        <div className="mobile-empty">
          <p>{t.explorer.noRelatives}</p>
          {canEdit && <button className="button primary" onClick={() => onAddMember(focus.id)}>{t.explorer.addFirstRelative}</button>}
        </div>
      )}
    </div>
  </div>;
}
