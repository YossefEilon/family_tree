"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ageLabel, currentHebrewMonth, findPersonInGraph, formatBirthDate, isBirthdayInCurrentHebrewMonth, monthlyEvents, spouses, type FamilyGraph, type Person } from "@/lib/domain";
import { parseLegacyViewParam, pathForTab, pathForView, viewModeFromPathname, type NavTab, type ViewMode } from "@/lib/routes";
import { buildEffectiveGraph, computePersonPatch, type ChangeRequest } from "@/lib/changes";
import {
  applyDirectAdminChange,
  fetchGoogleSheetBundle,
  fetchGoogleSheetGraph,
  getCachedChangeRequests,
  getCachedGoogleSheetGraph,
  GoogleSheetRequestError,
  saveGoogleSheetGraph,
  setCachedChangeRequests,
} from "@/lib/google-sheet";
import {
  formatHebrewMonth,
  personBirthCountry,
  personBurialPlace,
  personLifeStory,
  personName,
  personPreviousLastName,
  personRole,
  personSearchText,
  translations,
  withLocaleParam,
  type Locale,
} from "@/lib/i18n";
import { renderTextWithLinks } from "@/lib/linkify";
import type { RelationshipResult } from "@/lib/relationship";
import { useLanguage } from "./language-provider";
import { LanguageToggle } from "./language-toggle";
import MobileFamilyTree, { personMeta, relativesOf } from "./mobile-tree";
import { PersonAvatar } from "./person-avatar";
import { getPortraitCandidates } from "@/lib/portraits";
import MobileBottomNav from "./mobile-nav";
import RelationshipFinderModal from "./relationship-finder";
import TreeMap, { type HighlightedPathState, type MapFocusRequest, type PersonStats } from "./tree-map";
import ChangeReviewPanel from "./change-review-panel";
import { SuggestEditModal, SuggestNewPersonModal, SuggestRelativeModal } from "./suggest-change-modals";
import WorldBirthMapView from "./world-map";
import ResearchWorkbench from "./research/research-workbench";
import { CloseIcon, getDefaultAvatarSrc, ResearchIcon, UiIcon } from "./ui-icon";

type RelationshipDetails = { hebrewMarriageDate?: string };

function newPersonId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isMobile;
}

function friendlyGraphLoadError(error: unknown, locale: Locale): string {
  const t = translations[locale].loading;
  if (error instanceof GoogleSheetRequestError) {
    if (error.status === 404) return t.err404;
    if (error.status === 503) return t.err503;
  }
  return t.errGeneric;
}

function hebrewMonthLabel(date: Date, locale: Locale): string {
  return formatHebrewMonth(currentHebrewMonth(date), locale);
}

function shiftHebrewMonth(date: Date, direction: -1 | 1): Date {
  const result = new Date(date);
  result.setHours(12, 0, 0, 0);
  const original = currentHebrewMonth(result);
  for (let days = 0; days < 45; days += 1) {
    result.setDate(result.getDate() + direction);
    if (currentHebrewMonth(result) !== original) return result;
  }
  return result;
}

function eventIcon(type: "birthday" | "anniversary" | "memorial" | "significant"): React.ReactNode {
  if (type === "birthday") return <UiIcon name="birthday" size="sm" />;
  if (type === "memorial") return <UiIcon name="memorial" size="sm" />;
  return type === "anniversary" ? "💍" : "📌";
}

function eventTypeLabel(type: "birthday" | "anniversary" | "memorial" | "significant", locale: Locale): string {
  return translations[locale].calendar.eventType[type];
}

function searchResultSubtitle(person: Person, graph: FamilyGraph, locale: Locale): string | undefined {
  const t = translations[locale].search;
  const parts: string[] = [];
  const role = personRole(person, locale);
  if (role) parts.push(role);
  const age = ageLabel(person, new Date(), locale);
  if (person.deathYear !== undefined) {
    parts.push(t.diedIn(person.deathYear, age));
  } else if (age) {
    parts.push(age);
  }
  const rels = relativesOf(graph, person.id);
  if (rels.parents.length > 0) {
    parts.push(`${t.parentsPrefix} ${rels.parents.map(p => personName(p, locale)).join(t.andJoiner)}`);
  }
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function MobileSearchSheet({
  graph,
  onClose,
  onSelectPerson,
}: {
  graph: FamilyGraph;
  onClose: () => void;
  onSelectPerson: (id: string) => void;
}) {
  const { locale, t } = useLanguage();
  const [sheetQuery, setSheetQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const trimmed = sheetQuery.trim();
  const results = useMemo(() => {
    if (!trimmed) return [];
    const lower = trimmed.toLowerCase();
    return graph.people
      .filter(p => personSearchText(p).toLowerCase().includes(lower))
      .slice(0, 20);
  }, [graph.people, trimmed]);

  const quickSuggestions = useMemo(() => {
    const root = graph.people.find(p => p.name.trim() === "יצחק אילון");
    const birthdays = graph.people.filter(p => isBirthdayInCurrentHebrewMonth(p) && p.id !== root?.id);
    return [root, ...birthdays].filter((p): p is Person => Boolean(p)).slice(0, 6);
  }, [graph.people]);

  return (
    <div className="overlay overlay-mobile-sheet" role="presentation" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="panel mobile-search-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-search-title">
        <div className="panel-header">
          <h2 id="mobile-search-title">{t.search.mobileTitle}</h2>
          <button type="button" className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
        </div>

        <div className="mobile-search-input-wrap">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            className="search mobile-sheet-search-input"
            placeholder={t.search.mobilePlaceholder}
            value={sheetQuery}
            onChange={e => setSheetQuery(e.target.value)}
            aria-label={t.search.mobileAriaLabel}
          />
          {sheetQuery && (
            <button type="button" className="search-clear" onClick={() => setSheetQuery("")} aria-label={t.search.clearAriaLabel}><CloseIcon /></button>
          )}
        </div>

        <div className="mobile-search-results">
          {trimmed ? (
            results.length > 0 ? (
              results.map(p => {
                const subtitle = searchResultSubtitle(p, graph, locale);
                const prevLast = personPreviousLastName(p, locale);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="mobile-search-result-btn"
                    onClick={() => {
                      onSelectPerson(p.id);
                      onClose();
                    }}
                  >
                    <PersonAvatar person={p} size="small" />
                    <div className="search-result-text">
                      <strong>{personName(p, locale)}{prevLast ? ` (${prevLast})` : ""}</strong>
                      {subtitle && <small>{subtitle}</small>}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="mobile-search-empty">
                {t.search.notFound(trimmed)}
              </div>
            )
          ) : (
            <div className="mobile-search-suggestions">
              <span className="mobile-search-section-label">{t.search.quickAccess}</span>
              {quickSuggestions.map(p => {
                const isBday = isBirthdayInCurrentHebrewMonth(p);
                const subtitle = searchResultSubtitle(p, graph, locale);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="mobile-search-result-btn"
                    onClick={() => {
                      onSelectPerson(p.id);
                      onClose();
                    }}
                  >
                    <PersonAvatar person={p} size="small" />
                    <div className="search-result-text">
                      <strong>{personName(p, locale)}{isBday ? <> <UiIcon name="birthday" size="xs" /></> : null}</strong>
                      {subtitle && <small>{subtitle}</small>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function MobileMoreSheet({
  canEdit,
  pendingCount,
  onClose,
  onOpenRelationshipFinder,
  onOpenNewEntity,
  onOpenSuggestNew,
  onOpenReviewQueue,
  onToggleEdit,
  onOpenHelp,
}: {
  canEdit: boolean;
  pendingCount: number;
  onClose: () => void;
  onOpenRelationshipFinder: () => void;
  onOpenNewEntity: () => void;
  onOpenSuggestNew: () => void;
  onOpenReviewQueue: () => void;
  onToggleEdit: () => void;
  onOpenHelp: () => void;
}) {
  const { t, toggleLocale } = useLanguage();
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="overlay overlay-mobile-sheet" role="presentation" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="panel mobile-more-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-more-title">
        <div className="panel-header">
          <h2 id="mobile-more-title">{t.mobileMore.title}</h2>
          <button type="button" className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
        </div>

        <div className="mobile-more-list">
          <button
            type="button"
            className="mobile-more-item"
            onClick={() => {
              toggleLocale();
              onClose();
            }}
          >
            <span className="mobile-more-icon" aria-hidden="true">🌐</span>
            <div className="mobile-more-text">
              <strong>{t.mobileMore.languageTitle}</strong>
              <small>{t.mobileMore.languageDesc}</small>
            </div>
          </button>

          <button
            type="button"
            className="mobile-more-item"
            onClick={() => {
              onClose();
              onOpenRelationshipFinder();
            }}
          >
            <span className="mobile-more-icon" aria-hidden="true">🔗</span>
            <div className="mobile-more-text">
              <strong>{t.mobileMore.relationTitle}</strong>
              <small>{t.mobileMore.relationDesc}</small>
            </div>
          </button>

          {canEdit ? (
            <>
              <button
                type="button"
                className="mobile-more-item highlight"
                onClick={() => {
                  onClose();
                  onOpenReviewQueue();
                }}
              >
                <span className="mobile-more-icon" aria-hidden="true">📋</span>
                <div className="mobile-more-text">
                  <strong>{t.changes.reviewsBtn}{pendingCount > 0 ? ` (${pendingCount})` : ""}</strong>
                  <small>{t.changes.reviewsTitle}</small>
                </div>
              </button>
              <button
                type="button"
                className="mobile-more-item highlight"
                onClick={() => {
                  onClose();
                  onOpenNewEntity();
                }}
              >
                <span className="mobile-more-icon" aria-hidden="true">➕</span>
                <div className="mobile-more-text">
                  <strong>{t.mobileMore.addNewTitle}</strong>
                  <small>{t.mobileMore.addNewDesc}</small>
                </div>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="mobile-more-item highlight"
              onClick={() => {
                onClose();
                onOpenSuggestNew();
              }}
            >
              <span className="mobile-more-icon" aria-hidden="true">➕</span>
              <div className="mobile-more-text">
                <strong>{t.changes.suggestNewPersonTitle}</strong>
                <small>{t.changes.suggestNewPersonDesc}</small>
              </div>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              className="mobile-more-item danger"
              onClick={() => {
                onClose();
                onToggleEdit();
              }}
            >
              <span className="mobile-more-icon" aria-hidden="true">🔓</span>
              <div className="mobile-more-text">
                <strong>{t.mobileMore.leaveEditTitle}</strong>
                <small>{t.mobileMore.leaveEditDesc}</small>
              </div>
            </button>
          )}

          <button
            type="button"
            className="mobile-more-item"
            onClick={() => {
              onClose();
              onOpenHelp();
            }}
          >
            <span className="mobile-more-icon" aria-hidden="true">❓</span>
            <div className="mobile-more-text">
              <strong>{t.mobileMore.helpTitle}</strong>
              <small>{t.mobileMore.helpDesc}</small>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}

function QuickHelpPanel({
  canEdit,
  onClose,
  onSelectMode,
  onToggleEdit,
}: {
  canEdit: boolean;
  onClose: () => void;
  onSelectMode: (mode: ViewMode) => void;
  onToggleEdit: () => void;
}) {
  const { t } = useLanguage();
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  return (
    <div className="overlay" role="presentation" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="panel help-panel" role="dialog" aria-modal="true" aria-labelledby="help-dialog-title">
        <div className="panel-header">
          <h2 id="help-dialog-title">{t.help.title}</h2>
          <button className="button ghost close-btn" aria-label={t.help.closeAria} onClick={onClose}><CloseIcon /></button>
        </div>
        <p className="help-intro">{t.help.intro}</p>
        <div className="help-cards">
          <button type="button" className="help-card" onClick={() => { onSelectMode("canvas"); onClose(); }}>
            <span className="help-card-icon" aria-hidden="true"><UiIcon name="tree" size="md" /></span>
            <div>
              <strong>{t.help.canvasTitle}</strong>
              <p>{t.help.canvasDesc}</p>
            </div>
          </button>
          <button type="button" className="help-card" onClick={() => { onSelectMode("explorer"); onClose(); }}>
            <span className="help-card-icon" aria-hidden="true"><UiIcon name="explorer" size="md" /></span>
            <div>
              <strong>{t.help.explorerTitle}</strong>
              <p>{t.help.explorerDesc}</p>
            </div>
          </button>
          <button type="button" className="help-card" onClick={() => { onSelectMode("directory"); onClose(); }}>
            <span className="help-card-icon" aria-hidden="true"><UiIcon name="directory" size="md" /></span>
            <div>
              <strong>{t.help.directoryTitle}</strong>
              <p>{t.help.directoryDesc}</p>
            </div>
          </button>
          <button type="button" className="help-card" onClick={() => { onSelectMode("world"); onClose(); }}>
            <span className="help-card-icon" aria-hidden="true"><UiIcon name="world" size="md" /></span>
            <div>
              <strong>{t.help.worldTitle}</strong>
              <p>{t.help.worldDesc}</p>
            </div>
          </button>
        </div>
        <div className="panel-actions">
          <button
            type="button"
            className={`button ${canEdit ? "danger" : "ghost"}`}
            onClick={() => {
              onClose();
              onToggleEdit();
            }}
            title={canEdit ? t.topbar.leaveEditTitle : t.topbar.enterEditTitle}
          >
            {canEdit ? t.topbar.leaveEdit : t.topbar.enterEdit}
          </button>
          <span className="panel-actions-spacer" />
          <button type="button" className="button primary" onClick={onClose}>{t.help.cta}</button>
        </div>
      </section>
    </div>
  );
}

function HebrewCalendarPanel({
  date,
  onChangeMonth,
  onResetToCurrentMonth,
  events,
  graph,
  onClose,
  onSelectPerson,
}: {
  date: Date;
  onChangeMonth: (direction: -1 | 1) => void;
  onResetToCurrentMonth?: () => void;
  events: ReturnType<typeof monthlyEvents>;
  graph: FamilyGraph;
  onClose: () => void;
  onSelectPerson: (id: string) => void;
}) {
  const { locale, t } = useLanguage();
  const [filterType, setFilterType] = useState<"all" | "birthday" | "memorial" | "anniversary">("all");
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  const rawMonthName = currentHebrewMonth(date);
  const monthName = hebrewMonthLabel(date, locale);
  const isCurrentHebrewMonth = useMemo(() => {
    return currentHebrewMonth(new Date()) === rawMonthName;
  }, [rawMonthName]);

  const counts = useMemo(() => {
    const birthday = events.filter(e => e.type === "birthday").length;
    const memorial = events.filter(e => e.type === "memorial").length;
    const anniversary = events.filter(e => e.type === "anniversary").length;
    return { all: events.length, birthday, memorial, anniversary };
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (filterType === "all") return events;
    return events.filter(e => e.type === filterType);
  }, [events, filterType]);

  return (
    <div
      className="overlay overlay-calendar"
      role="presentation"
      onPointerDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="panel calendar-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hebrew-calendar-title"
      >
        <div className="panel-header calendar-panel-header">
          <div className="calendar-panel-title-wrap">
            <span className="calendar-title-badge">🗓️</span>
            <div>
              <h2 id="hebrew-calendar-title">{t.calendar.title}</h2>
              <p className="calendar-panel-subtitle">
                {t.calendar.subtitle(monthName)}
              </p>
            </div>
          </div>
          <button className="button ghost close-btn" aria-label={t.calendar.closeAria} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="calendar-heading">
          <button
            type="button"
            className="button calendar-nav-btn"
            onClick={() => onChangeMonth(-1)}
            aria-label={t.calendar.prevMonthAria}
            title={t.calendar.prevMonthAria}
          >
            {t.calendar.prevMonth}
          </button>

          <div className="calendar-current-month-display">
            <span className="calendar-month-crown">{t.calendar.monthCrown}</span>
            <strong className="calendar-month-name">{monthName}</strong>
            {!isCurrentHebrewMonth && onResetToCurrentMonth && (
              <button
                type="button"
                className="calendar-today-btn"
                onClick={onResetToCurrentMonth}
                title={t.calendar.backToTodayTitle}
              >
                {t.calendar.backToToday}
              </button>
            )}
          </div>

          <button
            type="button"
            className="button calendar-nav-btn"
            onClick={() => onChangeMonth(1)}
            aria-label={t.calendar.nextMonthAria}
            title={t.calendar.nextMonthAria}
          >
            {t.calendar.nextMonth}
          </button>
        </div>

        {events.length > 0 && (
          <div className="calendar-filter-bar" role="tablist" aria-label={t.calendar.filterAria}>
            <button
              type="button"
              role="tab"
              aria-selected={filterType === "all"}
              className={`calendar-tab ${filterType === "all" ? "active" : ""}`}
              onClick={() => setFilterType("all")}
            >
              {t.calendar.all} <span className="tab-count">{counts.all}</span>
            </button>
            {counts.birthday > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={filterType === "birthday"}
                className={`calendar-tab birthday ${filterType === "birthday" ? "active" : ""}`}
                onClick={() => setFilterType("birthday")}
              >
                {t.calendar.birthdays} <span className="tab-count">{counts.birthday}</span>
              </button>
            )}
            {counts.memorial > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={filterType === "memorial"}
                className={`calendar-tab memorial ${filterType === "memorial" ? "active" : ""}`}
                onClick={() => setFilterType("memorial")}
              >
                {t.calendar.memorials} <span className="tab-count">{counts.memorial}</span>
              </button>
            )}
            {counts.anniversary > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={filterType === "anniversary"}
                className={`calendar-tab anniversary ${filterType === "anniversary" ? "active" : ""}`}
                onClick={() => setFilterType("anniversary")}
              >
                {t.calendar.anniversaries} <span className="tab-count">{counts.anniversary}</span>
              </button>
            )}
          </div>
        )}

        {filteredEvents.length > 0 ? (
          <div className="calendar-events-list">
            {filteredEvents.map(event => {
              const persons = event.personIds
                .map(id => graph.people.find(p => p.id === id))
                .filter((p): p is Person => Boolean(p));

              const mainPerson = persons[0];
              const age = mainPerson ? ageLabel(mainPerson, new Date(), locale) : undefined;

              return (
                <article
                  key={event.id}
                  className={`calendar-event-card ${event.type}`}
                >
                  <div className="calendar-event-card-top">
                    <div className="calendar-event-icon-box" aria-hidden="true">
                      <span>{eventIcon(event.type)}</span>
                    </div>

                    <div className="calendar-event-title-area">
                      <div className="calendar-event-title-row">
                        <h4 className="calendar-event-label">{event.label}</h4>
                        <span className={`calendar-event-tag ${event.type}`}>
                          {eventTypeLabel(event.type, locale)}
                        </span>
                      </div>

                      <div className="calendar-event-meta-row">
                        <span className="calendar-event-date-chip">
                          📅 {event.date}
                        </span>
                        {event.type === "birthday" && age && (
                          <span className="calendar-event-age-chip">
                            {t.calendar.agePrefix(age)}
                          </span>
                        )}
                        {event.type === "memorial" && mainPerson?.deathYear && (
                          <span className="calendar-event-memorial-chip">
                            {t.calendar.passedInYear(mainPerson.deathYear)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {persons.length > 0 ? (
                    <div className="calendar-event-actions-bar">
                      {persons.map(person => {
                        const pName = personName(person, locale);
                        return (
                          <button
                            key={person.id}
                            type="button"
                            className="calendar-card-action-btn"
                            onClick={() => {
                              onSelectPerson(person.id);
                              onClose();
                            }}
                            title={t.calendar.openCardTitle(pName)}
                          >
                            <div className="calendar-btn-person-info">
                              <PersonAvatar person={person} size="small" />
                              <span className="calendar-btn-person-name">{pName}</span>
                            </div>
                            <span className="calendar-btn-cta">
                              {t.calendar.toFullCard} <span aria-hidden="true">↗</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="calendar-empty-state">
            <span className="calendar-empty-illustration" aria-hidden="true">
              {filterType === "birthday" ? (
                <UiIcon name="birthday" size="lg" />
              ) : filterType === "memorial" ? (
                <UiIcon name="memorial" size="lg" />
              ) : (
                "🗓️"
              )}
            </span>
            <h3>
              {filterType === "all"
                ? t.calendar.emptyAll(monthName)
                : t.calendar.emptyFiltered(monthName)}
            </h3>
            <p>{t.calendar.emptyHint}</p>
          </div>
        )}
      </section>
    </div>
  );
}

const hebrewBirthMonths = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];
const hebrewDateYears = Array.from({ length: 151 }, (_, index) => 5700 + index);
const hebrewNumeralValues: Record<string, number> = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };

function hebrewNumeral(value: number): string {
  const normalized = value >= 5000 ? value - 5000 : value;
  let remaining = normalized;
  let result = "";
  for (const [letter, amount] of [["ת", 400], ["ש", 300], ["ר", 200], ["ק", 100], ["צ", 90], ["פ", 80], ["ע", 70], ["ס", 60], ["נ", 50], ["מ", 40], ["ל", 30], ["כ", 20], ["י", 10], ["ט", 9], ["ח", 8], ["ז", 7], ["ו", 6], ["ה", 5], ["ד", 4], ["ג", 3], ["ב", 2], ["א", 1]] as const) {
    while (remaining >= amount) { result += letter; remaining -= amount; }
  }
  if (result.endsWith("יה")) result = `${result.slice(0, -2)}טו`;
  if (result.endsWith("יו")) result = `${result.slice(0, -2)}טז`;
  return result.length > 1 ? `${result.slice(0, -1)}״${result.slice(-1)}` : `${result}׳`;
}

function numeralValue(value: string, isYear = false): number | undefined {
  const normalized = value.replace(/[״׳'"\s]/g, "");
  if (/^\d+$/.test(normalized)) return Number(normalized);
  const total = [...normalized].reduce((sum, letter) => sum + (hebrewNumeralValues[letter] ?? 0), 0);
  return total ? (isYear && total < 1000 ? total + 5000 : total) : undefined;
}

function HebrewDateFields({ value, onChange, label }: { value?: string; onChange: (value: string | undefined) => void; label?: string }) {
  const { t } = useLanguage();
  const resolvedLabel = label ?? t.editor.hebrewDateDefault;
  const listId = useId().replace(/:/g, "");
  const parts = value?.match(/^(.+?) ב(.+?) (.+)$/);
  const day = numeralValue(parts?.[1] ?? "");
  const year = numeralValue(parts?.[3] ?? "", true);
  const [dayInput, setDayInput] = useState(day ? hebrewNumeral(day) : "");
  const [monthInput, setMonthInput] = useState(parts?.[2] ?? "");
  const [yearInput, setYearInput] = useState(year ? hebrewNumeral(year) : "");
  const setPart = (part: "day" | "month" | "year", nextValue: string) => {
    const current = { day: dayInput, month: monthInput, year: yearInput };
    current[part] = nextValue;
    if (part === "day") setDayInput(nextValue);
    if (part === "month") setMonthInput(nextValue);
    if (part === "year") setYearInput(nextValue);
    const parsedDay = numeralValue(current.day);
    const parsedYear = numeralValue(current.year, true);
    if (parsedDay && parsedDay >= 1 && parsedDay <= 30 && hebrewBirthMonths.includes(current.month) && parsedYear) onChange(`${hebrewNumeral(parsedDay)} ב${current.month} ${hebrewNumeral(parsedYear)}`);
    else if (!nextValue) onChange(undefined);
  };
  return <div className="field"><span>{resolvedLabel}</span><div className="date-selects"><label className="date-part">{t.editor.hebrewDay}<input list={`${listId}-days`} aria-label={t.editor.hebrewDayAria} value={dayInput} placeholder="י״ב" onChange={event => setPart("day", event.target.value)} /><datalist id={`${listId}-days`}>{Array.from({ length: 30 }, (_, index) => <option key={index + 1} value={hebrewNumeral(index + 1)} />)}</datalist></label><label className="date-part">{t.editor.hebrewMonth}<input list={`${listId}-months`} aria-label={t.editor.hebrewMonthAria} value={monthInput} placeholder="אב" onChange={event => setPart("month", event.target.value)} /><datalist id={`${listId}-months`}>{hebrewBirthMonths.map(month => <option key={month} value={month} />)}</datalist></label><label className="date-part">{t.editor.hebrewYear}<input list={`${listId}-years`} aria-label={t.editor.hebrewYearAria} value={yearInput} placeholder="תשפ״ו" onChange={event => setPart("year", event.target.value)} /><datalist id={`${listId}-years`}>{hebrewDateYears.map(optionYear => <option key={optionYear} value={hebrewNumeral(optionYear)} />)}</datalist></label></div><small className="date-hint">{t.editor.hebrewDateHint}</small></div>;
}

function BirthDateFields({ birthDate, hebrewBirthDate, onChange }: { birthDate?: string; hebrewBirthDate?: string; onChange: (key: "birthDate" | "birthYear" | "hebrewBirthDate", value: string | number | undefined) => void }) {
  const { locale, t } = useLanguage();
  const datePickerRef = useRef<HTMLInputElement>(null);
  const [typedBirthDate, setTypedBirthDate] = useState("");
  const setBirthDate = (value: string) => onChange("birthDate", value || undefined);
  const formattedBirthDate = birthDate ? birthDate.split("-").reverse().join("/") : "";
  useEffect(() => setTypedBirthDate(formattedBirthDate), [formattedBirthDate]);
  const updateTypedBirthDate = (value: string) => {
    setTypedBirthDate(value);
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return;
    const [, day, month, year] = match;
    const paddedDay = day.padStart(2, "0");
    const paddedMonth = month.padStart(2, "0");
    const candidate = `${year}-${paddedMonth}-${paddedDay}`;
    const parsed = new Date(`${candidate}T00:00:00`);
    if (parsed.getFullYear() === Number(year) && parsed.getMonth() + 1 === Number(month) && parsed.getDate() === Number(day)) {
      setBirthDate(candidate);
      onChange("birthYear", Number(year));
    }
  };
  return <>
    <label className="field">{t.editor.gregorianBirth}<div className="date-picker"><input className="date-display" type="text" dir="ltr" inputMode="numeric" value={typedBirthDate} placeholder={t.editor.gregorianBirthPlaceholder} onChange={event => updateTypedBirthDate(event.target.value)} onBlur={() => setTypedBirthDate(formattedBirthDate)} aria-label={t.editor.gregorianBirthAria} /><input ref={datePickerRef} className="calendar-input" type="date" lang={locale === "en" ? "en-US" : "he-IL"} value={birthDate ?? ""} onChange={event => { setBirthDate(event.target.value); onChange("birthYear", event.target.value ? Number(event.target.value.slice(0, 4)) : undefined); }} aria-label={t.editor.gregorianPickerAria} /></div></label>
    <HebrewDateFields value={hebrewBirthDate} label={t.editor.hebrewBirth} onChange={value => onChange("hebrewBirthDate", value)} />
  </>;
}

function BirthdayBalloons() {
  return <div className="birthday-balloons" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => <span key={index} className={`balloon balloon-${index + 1}`} />)}</div>;
}

type ImageEditorState = {
  src: string;
  zoom: number;
  rotation: number;
  pan: { x: number; y: number };
  width: number;
  height: number;
};

function imagePanLimit(editor: ImageEditorState, axis: "x" | "y"): number {
  const isRotated = editor.rotation % 180 !== 0;
  const effectiveWidth = isRotated ? editor.height : editor.width;
  const effectiveHeight = isRotated ? editor.width : editor.height;
  const aspect = effectiveWidth / effectiveHeight;
  const overflowRatio = axis === "x" ? Math.max(1, aspect) : Math.max(1, 1 / aspect);
  return Math.max(0, (272 * overflowRatio * editor.zoom - 272) / 2);
}

async function compressImageToSafeSize(
  image: HTMLImageElement,
  editor: ImageEditorState,
  maxChars = 44000
): Promise<string> {
  const isRotated = editor.rotation % 180 !== 0;
  const srcW = isRotated ? image.naturalHeight : image.naturalWidth;
  const srcH = isRotated ? image.naturalWidth : image.naturalHeight;

  // Progressive compression steps to ensure 100% success within Google Sheets cell limit
  const steps = [
    { size: 360, quality: 0.82 },
    { size: 360, quality: 0.70 },
    { size: 320, quality: 0.65 },
    { size: 280, quality: 0.60 },
    { size: 240, quality: 0.55 },
    { size: 200, quality: 0.50 },
    { size: 160, quality: 0.45 },
  ];

  for (const step of steps) {
    const { size, quality } = step;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((editor.rotation * Math.PI) / 180);

    const previewSize = 272;
    const scale = Math.max(size / srcW, size / srcH) * editor.zoom;
    const panRatio = size / previewSize;

    // Transform pan vector back from screen space into image rotated coordinate space
    const rad = (-editor.rotation * Math.PI) / 180;
    const rotPanX = editor.pan.x * Math.cos(rad) - editor.pan.y * Math.sin(rad);
    const rotPanY = editor.pan.x * Math.sin(rad) + editor.pan.y * Math.cos(rad);

    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;

    ctx.drawImage(
      image,
      -drawW / 2 + rotPanX * panRatio,
      -drawH / 2 + rotPanY * panRatio,
      drawW,
      drawH
    );
    ctx.restore();

    const result = canvas.toDataURL("image/jpeg", quality);
    if (result.length <= maxChars || step === steps[steps.length - 1]) {
      return result;
    }
  }
  throw new Error("לא ניתן לדחוס את התמונה");
}

function ProfileImageField({ value, onChange }: { value?: string; onChange: (value: string | undefined) => void }) {
  const { t } = useLanguage();
  const [editor, setEditor] = useState<ImageEditorState | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [mode, setMode] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [urlPreviewValid, setUrlPreviewValid] = useState<boolean | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const src = editor?.src;
    return () => { if (src && src.startsWith("blob:")) URL.revokeObjectURL(src); };
  }, [editor?.src]);

  const closeEditor = () => {
    setEditor(null);
    setImageError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const selectFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setImageError(t.photoField.errInvalidFile);
      return;
    }
    setImageError(null);
    const src = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => setEditor({
      src,
      zoom: 1,
      rotation: 0,
      pan: { x: 0, y: 0 },
      width: image.naturalWidth,
      height: image.naturalHeight
    });
    image.onerror = () => {
      URL.revokeObjectURL(src);
      setImageError(t.photoField.errOpenFile);
    };
    image.src = src;
  };

  const rotateImage = () => {
    if (!editor) return;
    const nextRotation = (editor.rotation + 90) % 360;
    setEditor({ ...editor, rotation: nextRotation, pan: { x: 0, y: 0 } });
  };

  const resetCrop = () => {
    if (!editor) return;
    setEditor({ ...editor, zoom: 1, pan: { x: 0, y: 0 } });
  };

  const saveEditedImage = async () => {
    if (!editor) return;
    setIsProcessing(true);
    setImageError(null);
    try {
      const image = new Image();
      image.onload = async () => {
        try {
          const compressed = await compressImageToSafeSize(image, editor);
          onChange(compressed);
          closeEditor();
        } catch {
          setImageError(t.photoField.errProcess);
        } finally {
          setIsProcessing(false);
        }
      };
      image.onerror = () => {
        setImageError(t.photoField.errLoadProcess);
        setIsProcessing(false);
      };
      image.src = editor.src;
    } catch {
      setImageError(t.photoField.errProcess);
      setIsProcessing(false);
    }
  };

  const updatePan = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!editor || !draggingRef.current) return;
    const maxPanX = imagePanLimit(editor, "x");
    const maxPanY = imagePanLimit(editor, "y");
    const x = editor.pan.x + event.clientX - lastPointerRef.current.x;
    const y = editor.pan.y + event.clientY - lastPointerRef.current.y;
    setEditor({
      ...editor,
      pan: { x: Math.max(-maxPanX, Math.min(maxPanX, x)), y: Math.max(-maxPanY, Math.min(maxPanY, y)) }
    });
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleWheelZoom = (e: React.WheelEvent) => {
    if (!editor) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    const zoom = Math.max(1, Math.min(3, editor.zoom + delta));
    const next = { ...editor, zoom };
    const maxPanX = imagePanLimit(next, "x");
    const maxPanY = imagePanLimit(next, "y");
    setEditor({
      ...next,
      pan: { x: Math.max(-maxPanX, Math.min(maxPanX, editor.pan.x)), y: Math.max(-maxPanY, Math.min(maxPanY, editor.pan.y)) }
    });
  };

  const handleUrlApply = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError(t.photoField.errInvalidUrl);
      return;
    }
    onChange(trimmed);
    setUrlInput("");
    setUrlPreviewValid(null);
  };

  return <div className="image-field full">
    <div className="image-field-heading">
      <span>{t.photoField.heading}</span>
      <small>{value ? t.photoField.hasPhoto : t.photoField.noPhoto}</small>
    </div>

    {editor ? (
      <div className="image-editor" role="group" aria-label={t.photoField.editorAria}>
        <div
          className="image-crop-preview"
          onWheel={handleWheelZoom}
          onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId);
            draggingRef.current = true;
            lastPointerRef.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={updatePan}
          onPointerUp={() => { draggingRef.current = false; }}
          onPointerCancel={() => { draggingRef.current = false; }}
        >
          <img
            src={editor.src}
            alt={t.photoField.cropAlt}
            style={{
              transform: `translate(${editor.pan.x}px, ${editor.pan.y}px) rotate(${editor.rotation}deg) scale(${editor.zoom})`
            }}
          />
          <div className="crop-circle-mask" aria-hidden="true" />
        </div>

        <div className="image-editor-toolbar">
          <div className="image-zoom-controls">
            <button
              type="button"
              className="button ghost zoom-step-btn"
              onClick={() => {
                const zoom = Math.max(1, editor.zoom - 0.2);
                setEditor({ ...editor, zoom });
              }}
              title={t.photoField.zoomOut}
            >
              −
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={editor.zoom}
              onChange={event => {
                const zoom = Number(event.target.value);
                const next = { ...editor, zoom };
                const maxPanX = imagePanLimit(next, "x");
                const maxPanY = imagePanLimit(next, "y");
                setEditor({
                  ...next,
                  pan: { x: Math.max(-maxPanX, Math.min(maxPanX, editor.pan.x)), y: Math.max(-maxPanY, Math.min(maxPanY, editor.pan.y)) }
                });
              }}
            />
            <button
              type="button"
              className="button ghost zoom-step-btn"
              onClick={() => {
                const zoom = Math.min(3, editor.zoom + 0.2);
                setEditor({ ...editor, zoom });
              }}
              title={t.photoField.zoomIn}
            >
              ＋
            </button>
            <output>{Math.round(editor.zoom * 100)}%</output>
          </div>

          <div className="image-editor-tools">
            <button type="button" className="button small-btn" onClick={rotateImage} title={t.photoField.rotateTitle}>
              {t.photoField.rotate}
            </button>
            <button type="button" className="button small-btn ghost" onClick={resetCrop} title={t.photoField.resetTitle}>
              {t.photoField.reset}
            </button>
          </div>
        </div>

        <small className="image-editor-hint">{t.photoField.hint}</small>
        {imageError && <p role="alert" className="field-error">{imageError}</p>}

        <div className="image-editor-actions">
          <button type="button" className="button" onClick={closeEditor} disabled={isProcessing}>
            {t.editor.cancel}
          </button>
          <button type="button" className="button primary" onClick={saveEditedImage} disabled={isProcessing}>
            {isProcessing ? t.photoField.processing : t.photoField.usePhoto}
          </button>
        </div>
      </div>
    ) : (
      <div className="image-upload-wrapper">
        {value && (
          <div className="current-image-preview">
            <img src={value} alt={t.photoField.currentAlt} className="image-field-preview" />
            <div className="current-image-actions">
              <span className="current-image-badge">{t.photoField.currentBadge}</span>
              <button type="button" className="button ghost danger-text" onClick={() => onChange(undefined)}>
                {t.photoField.removePhoto}
              </button>
            </div>
          </div>
        )}

        <div className="image-source-tabs">
          <button
            type="button"
            className={`source-tab ${mode === "file" ? "active" : ""}`}
            onClick={() => setMode("file")}
          >
            {t.photoField.tabFile}
          </button>
          <button
            type="button"
            className={`source-tab ${mode === "url" ? "active" : ""}`}
            onClick={() => setMode("url")}
          >
            {t.photoField.tabUrl}
          </button>
        </div>

        {mode === "file" ? (
          <div
            className={`image-dropzone ${isDragging ? "dragging" : ""}`}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={e => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) selectFile(file);
            }}
            onPaste={e => {
              const file = e.clipboardData.files?.[0];
              if (file) selectFile(file);
            }}
          >
            <span className="dropzone-icon" aria-hidden="true">📷</span>
            <strong>{t.photoField.dropHeading}</strong>
            <small>{t.photoField.dropSub}</small>
            <button type="button" className="button primary" onClick={() => inputRef.current?.click()}>
              {value ? t.photoField.chooseOther : t.photoField.chooseFile}
            </button>
            <input
              ref={inputRef}
              className="visually-hidden"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={event => {
                const file = event.target.files?.[0];
                if (file) selectFile(file);
              }}
            />
          </div>
        ) : (
          <div className="image-url-box">
            <label className="field full">
              <span>{t.photoField.urlLabel}</span>
              <div className="url-input-row">
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://example.com/photo.jpg"
                  value={urlInput}
                  onChange={e => {
                    setUrlInput(e.target.value);
                    setUrlPreviewValid(null);
                    setImageError(null);
                  }}
                />
                <button
                  type="button"
                  className="button primary"
                  disabled={!urlInput.trim()}
                  onClick={handleUrlApply}
                >
                  {t.photoField.applyUrl}
                </button>
              </div>
            </label>
            {urlInput.trim() && (
              <div className="url-preview-card">
                <span>{t.photoField.previewLabel}</span>
                <img
                  src={urlInput.trim()}
                  alt={t.photoField.urlPreviewAlt}
                  className="image-field-preview"
                  onLoad={() => setUrlPreviewValid(true)}
                  onError={() => {
                    setUrlPreviewValid(false);
                    setImageError(t.photoField.errLoadUrl);
                  }}
                />
                {urlPreviewValid === true && <span className="valid-url-tag">{t.photoField.urlLoaded}</span>}
              </div>
            )}
          </div>
        )}
        {imageError && <p role="alert" className="field-error">{imageError}</p>}
      </div>
    )}
  </div>;
}

function ImageViewerModal({ src, name, onClose }: { src: string; name: string; onClose: () => void }) {
  const { t } = useLanguage();
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="overlay lightbox-overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="lightbox-content">
        <div className="lightbox-header">
          <strong>{t.profile.lightboxTitle(name)}</strong>
          <button type="button" className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
        </div>
        <div className="lightbox-body">
          <img src={src} alt={t.profile.lightboxAlt(name)} className="lightbox-image" />
        </div>
      </div>
    </div>
  );
}

function PhotoQuickChangeModal({
  person,
  onClose,
  onSave,
}: {
  person: Person;
  onClose: () => void;
  onSave: (photoUrl: string | undefined) => void;
}) {
  const { locale, t } = useLanguage();
  const [photo, setPhoto] = useState<string | undefined>(person.profileImageUrl);
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel photo-quick-modal">
        <div className="panel-header">
          <h2>{t.profile.quickPhotoTitle(personName(person, locale))}</h2>
          <button type="button" className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
        </div>
        <ProfileImageField value={photo} onChange={setPhoto} />
        <div className="panel-actions">
          <button type="button" className="button" onClick={onClose}>{t.editor.cancel}</button>
          <button
            type="button"
            className="button primary"
            onClick={() => {
              onSave(photo);
              onClose();
            }}
          >
            {t.profile.savePhoto}
          </button>
        </div>
      </div>
    </div>
  );
}

// A person's shareable link: the current page URL with ?person=<id>, plus
// the current language (?lang=en when in English), so the link opens in
// the same language it was copied in — the provider does not mirror the
// language into the URL, so the address bar alone cannot be trusted here.
// The id is the stable person id (UUID / sheet id); opening the link
// focuses the graph on that person and opens their card.
function personShareUrl(personId: string, locale: Locale): string {
  const url = new URL(window.location.href);
  url.searchParams.set("person", personId);
  withLocaleParam(url.searchParams, locale);
  return url.toString();
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable (older browser / non-secure context):
    // fall back to the classic hidden-textarea copy.
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

function SharePersonButton({ personId }: { personId: string }) {
  const { locale, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);
  const share = async () => {
    const ok = await copyTextToClipboard(personShareUrl(personId, locale));
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" className="button small-btn" onClick={share}>
      {copied ? t.profile.copied : t.profile.share}
    </button>
  );
}

function ProfileViewPanel({
  person,
  graph,
  stats,
  marriageDate,
  canEdit,
  pendingRequests,
  isPendingNew,
  onClose,
  onSelectRelative,
  onFocusOnMap,
  onOpenInExplorer,
  onFilter,
  onFindRelationship,
  onEdit,
  onAddRelative,
  onSuggestEdit,
  onSuggestRelative,
  onOpenReviewQueue,
  onUpdatePhoto,
}: {
  person: Person;
  graph: FamilyGraph;
  stats: PersonStats;
  marriageDate?: string;
  canEdit: boolean;
  pendingRequests?: ChangeRequest[];
  isPendingNew?: boolean;
  onClose: () => void;
  onSelectRelative: (id: string) => void;
  onFocusOnMap: () => void;
  onOpenInExplorer: () => void;
  onFilter: () => void;
  onFindRelationship: () => void;
  onEdit: () => void;
  onAddRelative: () => void;
  onSuggestEdit: () => void;
  onSuggestRelative: () => void;
  onOpenReviewQueue: () => void;
  onUpdatePhoto?: (url: string | undefined) => void;
}) {
  const { locale, t } = useLanguage();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [photoEditOpen, setPhotoEditOpen] = useState(false);
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || lightboxOpen || photoEditOpen) return;
      onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen, photoEditOpen, onClose]);
  const childrenCount = stats.children;
  const descendantsCount = stats.descendants;
  const isDeceased = !person.isAlive || person.deathYear !== undefined;
  const status = isDeceased ? t.profile.deceasedStatus : t.profile.aliveStatus;
  const age = isDeceased && person.deathYear === undefined ? undefined : ageLabel(person, new Date(), locale);
  const rels = useMemo(() => relativesOf(graph, person.id), [graph, person.id]);
  const hasBirthday = isBirthdayInCurrentHebrewMonth(person);
  const displayName = personName(person, locale);
  const prevLast = personPreviousLastName(person, locale);
  const roleText = personRole(person, locale);
  const birthCountry = personBirthCountry(person, locale);
  const burialPlace = personBurialPlace(person, locale);
  const story = personLifeStory(person, locale);
  const portraitCandidates = useMemo(
    () => getPortraitCandidates(person),
    [person.id, person.profileImageUrl, person.gender]
  );
  const [portraitIdx, setPortraitIdx] = useState(0);
  useEffect(() => {
    setPortraitIdx(0);
  }, [person.id, person.profileImageUrl, person.gender]);
  const activePortraitUrl = portraitCandidates[portraitIdx];

  return <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="person-profile-title" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    {hasBirthday && <BirthdayBalloons />}
    <div className="panel profile-modal">
      <div className={`profile-hero-banner ${person.gender}`} aria-hidden="true" />
      <div className="profile-modal-topbar">
        <div className="profile-modal-badges">
          <span className={`status-badge ${isDeceased ? "deceased" : "alive"}`}>{status}</span>
          {(isPendingNew || (pendingRequests && pendingRequests.length > 0)) && (
            <span className="status-badge pending">
              {isPendingNew ? t.changes.pendingNewBadge : t.changes.pendingEditBadge}
            </span>
          )}
          {hasBirthday && <span className="status-badge birthday">{t.profile.birthdayBadge}</span>}
        </div>
        <div className="profile-modal-top-actions">
          {canEdit ? (
            isPendingNew ? (
              <button className="button small-btn primary" onClick={onOpenReviewQueue}>{t.changes.openReviewFromBanner}</button>
            ) : (
              <>
                <button className="button small-btn primary" onClick={onAddRelative}>{t.profile.addRelative}</button>
                <button className="button small-btn" onClick={onEdit}>{t.profile.editDetails}</button>
              </>
            )
          ) : (
            <>
              <button className="button small-btn primary" onClick={onSuggestRelative}>{t.changes.suggestRelativeBtn}</button>
              {!isPendingNew && (
                <button className="button small-btn" onClick={onSuggestEdit}>{t.changes.suggestEditBtn}</button>
              )}
            </>
          )}
          <SharePersonButton personId={person.id} />
          <button className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
        </div>
      </div>

      {(isPendingNew || (pendingRequests && pendingRequests.length > 0)) && (
        <div className="pending-profile-banner" role="status">
          <span>
            ⏳{" "}
            {isPendingNew
              ? t.changes.pendingBannerNew(pendingRequests?.[0]?.submittedBy ?? "")
              : t.changes.pendingBannerEdit(
                  pendingRequests?.length ?? 1,
                  pendingRequests?.[pendingRequests.length - 1]?.submittedBy ?? "",
                )}
          </span>
          {canEdit && (
            <button type="button" className="button small-btn primary" onClick={onOpenReviewQueue}>
              {t.changes.openReviewFromBanner}
            </button>
          )}
        </div>
      )}

      <div className="person-details">
        <div className="person-hero">
          <div className="profile-panel">
            {activePortraitUrl ? (
              <div className="profile-image-interactive-wrapper">
                <button
                  type="button"
                  className="profile-img-btn"
                  onClick={() => setLightboxOpen(true)}
                  title={t.profile.zoomImageTitle}
                >
                  <img
                    src={activePortraitUrl}
                    alt={t.profile.imageAlt(displayName)}
                    onError={() => setPortraitIdx(idx => idx + 1)}
                  />
                  <span className="profile-img-zoom-hint" aria-hidden="true">{t.profile.zoomHint}</span>
                </button>
                {canEdit && onUpdatePhoto && (
                  <button
                    type="button"
                    className="profile-img-edit-badge"
                    onClick={() => setPhotoEditOpen(true)}
                    title={t.profile.changePhotoTitle}
                  >
                    {t.profile.changePhotoBtn}
                  </button>
                )}
              </div>
            ) : (
              <div className="profile-placeholder-interactive-wrapper">
                <img
                  src={getDefaultAvatarSrc(person.gender)}
                  alt={t.profile.imageAlt(displayName)}
                  className={`profile-placeholder-img ${person.gender}`}
                  draggable={false}
                />
                {canEdit && onUpdatePhoto && (
                  <button
                    type="button"
                    className="profile-img-add-badge"
                    onClick={() => setPhotoEditOpen(true)}
                    title={t.profile.addPhotoTitle}
                  >
                    {t.profile.addPhotoBtn}
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="person-heading">
            <h3 id="person-profile-title">{displayName}</h3>
            {prevLast && <p className="person-maiden">{t.profile.previousLastName(prevLast)}</p>}
            {roleText && <p className="person-role-pill">{roleText}</p>}
          </div>
        </div>

        <div className="person-stats" aria-label={t.profile.statsAria}>
          <div className="person-stat">
            <strong>{age ?? (person.birthYear ? `${person.birthYear}` : "—")}</strong>
            <span>{age ? (isDeceased ? t.profile.ageAtDeath : t.profile.age) : t.profile.birthYear}</span>
          </div>
          <div className="person-stat">
            <strong>{childrenCount}</strong>
            <span>{childrenCount === 1 ? t.profile.childSingular : t.profile.childPlural}</span>
          </div>
          <div className="person-stat">
            <strong>{descendantsCount}</strong>
            <span>{t.profile.totalDescendants}</span>
          </div>
        </div>

        {(person.hebrewBirthDate || person.birthDate || person.birthYear || person.hebrewDeathDate || person.deathYear || marriageDate || birthCountry || burialPlace) && (
          <div className="detail-cards-grid">
            {person.hebrewBirthDate && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">✡️</span>
                <div><span>{t.profile.hebrewBirthDate}</span><strong>{person.hebrewBirthDate}</strong></div>
              </div>
            )}
            {person.birthDate && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">📅</span>
                <div><span>{t.profile.gregorianBirthDate}</span><strong dir="ltr">{formatBirthDate(person.birthDate)}</strong></div>
              </div>
            )}
            {!person.birthDate && person.birthYear && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">📅</span>
                <div><span>{t.profile.birthYear}</span><strong>{person.birthYear}</strong></div>
              </div>
            )}
            {marriageDate && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">💍</span>
                <div><span>{t.profile.hebrewMarriageDate}</span><strong>{marriageDate}</strong></div>
              </div>
            )}
            {person.hebrewDeathDate && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true"><UiIcon name="memorial" size="sm" /></span>
                <div><span>{t.profile.hebrewDeathDate}</span><strong>{person.hebrewDeathDate}</strong></div>
              </div>
            )}
            {person.deathYear && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true"><UiIcon name="memorial" size="sm" /></span>
                <div><span>{t.profile.deathYear}</span><strong>{person.deathYear}</strong></div>
              </div>
            )}
            {birthCountry && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">📍</span>
                <div><span>{t.profile.birthPlace}</span><strong>{birthCountry}</strong></div>
              </div>
            )}
            {burialPlace && (
              <div className="detail-card-item">
                <span className="detail-card-icon" aria-hidden="true">🪦</span>
                <div><span>{t.profile.burialPlace}</span><strong>{burialPlace}</strong></div>
              </div>
            )}
          </div>
        )}

        {(rels.parents.length > 0 || rels.partners.length > 0 || rels.children.length > 0 || rels.siblings.length > 0) && (
          <section className="profile-relatives-section" aria-label={t.profile.relativesAria}>
            <h4>{t.profile.relativesHeading}</h4>
            <div className="profile-relatives-groups">
              {rels.parents.length > 0 && (
                <div className="profile-rel-group">
                  <span className="profile-rel-label">{t.profile.parents}</span>
                  <div className="profile-rel-cards">
                    {rels.parents.map(rel => (
                      <button key={rel.id} type="button" className="profile-rel-card" onClick={() => onSelectRelative(rel.id)}>
                        <PersonAvatar person={rel} size="small" />
                        <div className="profile-rel-card-text">
                          <strong>{personName(rel, locale)}</strong>
                          {personMeta(rel, locale) && <small>{personMeta(rel, locale)}</small>}
                        </div>
                        <span className="profile-rel-card-arrow" aria-hidden="true">{t.profile.relArrow}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {rels.partners.length > 0 && (
                <div className="profile-rel-group">
                  <span className="profile-rel-label">
                    💍 {rels.partners.length === 1
                      ? (rels.partners[0].gender === "female" || (rels.partners[0].gender === "neutral" && person.gender === "male") ? t.explorer.partnerFemale : t.explorer.partnerMale)
                      : rels.partners.every(p => p.gender === "female")
                        ? t.explorer.partnersFemale
                        : t.explorer.partnersMale}
                  </span>
                  <div className="profile-rel-cards">
                    {rels.partners.map(rel => (
                      <button key={rel.id} type="button" className="profile-rel-card" onClick={() => onSelectRelative(rel.id)}>
                        <PersonAvatar person={rel} size="small" />
                        <div className="profile-rel-card-text">
                          <strong>{personName(rel, locale)}</strong>
                          {personMeta(rel, locale) && <small>{personMeta(rel, locale)}</small>}
                        </div>
                        <span className="profile-rel-card-arrow" aria-hidden="true">{t.profile.relArrow}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {rels.children.length > 0 && (
                <div className="profile-rel-group">
                  <span className="profile-rel-label">{t.profile.childrenCount(rels.children.length)}</span>
                  <div className="profile-rel-cards">
                    {rels.children.map(rel => (
                      <button key={rel.id} type="button" className="profile-rel-card" onClick={() => onSelectRelative(rel.id)}>
                        <PersonAvatar person={rel} size="small" />
                        <div className="profile-rel-card-text">
                          <strong>{personName(rel, locale)}</strong>
                          {personMeta(rel, locale) && <small>{personMeta(rel, locale)}</small>}
                        </div>
                        <span className="profile-rel-card-arrow" aria-hidden="true">{t.profile.relArrow}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {rels.siblings.length > 0 && (
                <div className="profile-rel-group">
                  <span className="profile-rel-label">{t.profile.siblingsCount(rels.siblings.length)}</span>
                  <div className="profile-rel-cards">
                    {rels.siblings.map(rel => (
                      <button key={rel.id} type="button" className="profile-rel-card" onClick={() => onSelectRelative(rel.id)}>
                        <PersonAvatar person={rel} size="small" />
                        <div className="profile-rel-card-text">
                          <strong>{personName(rel, locale)}</strong>
                          {personMeta(rel, locale) && <small>{personMeta(rel, locale)}</small>}
                        </div>
                        <span className="profile-rel-card-arrow" aria-hidden="true">{t.profile.relArrow}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {(isDeceased || story.text) && (
          <section className="story-section">
            <h4>{t.profile.lifeStoryHeading}</h4>
            {story.isFallbackHebrew && t.profile.lifeStoryFallbackNote && (
              <span className="story-fallback-note">{t.profile.lifeStoryFallbackNote}</span>
            )}
            <p dir={story.isFallbackHebrew ? "rtl" : undefined}>
              {story.text
                ? renderTextWithLinks(story.text)
                : t.profile.lifeStoryEmpty}
            </p>
          </section>
        )}

        <div className="profile-action-grid">
          <button className="button primary" onClick={onFocusOnMap}>{t.profile.focusOnMap}</button>
          <button className="button" onClick={onOpenInExplorer}>{t.profile.openInExplorer}</button>
          <button className="button" onClick={onFindRelationship}>{t.profile.findRelationship}</button>
          {childrenCount > 0 && <button className="button" onClick={onFilter}>{t.profile.showDescendantsOnly}</button>}
        </div>
      </div>
    </div>
    {lightboxOpen && activePortraitUrl && (
      <ImageViewerModal
        src={activePortraitUrl}
        name={displayName}
        onClose={() => setLightboxOpen(false)}
      />
    )}
    {photoEditOpen && onUpdatePhoto && (
      <PhotoQuickChangeModal
        person={person}
        onClose={() => setPhotoEditOpen(false)}
        onSave={url => {
          onUpdatePhoto(url);
          setPhotoEditOpen(false);
        }}
      />
    )}
  </div>;
}

type NewPersonDetails = Omit<Person, "id" | "familyId">;

function PersonLivePreview({ person }: { person: { name?: string; nameEn?: string; gender?: string; isAlive?: boolean; profileImageUrl?: string; birthYear?: number; deathYear?: number; role?: string; roleEn?: string } }) {
  const { locale, t } = useLanguage();
  const displayName = (locale === "en" && person.nameEn?.trim()) ? person.nameEn.trim() : person.name?.trim();
  const displayRole = (locale === "en" && person.roleEn?.trim()) ? person.roleEn.trim() : person.role?.trim();
  const initial = displayName?.charAt(0) || "?";
  const isDeceased = person.isAlive === false || person.deathYear !== undefined;
  const gender = person.gender ?? "neutral";

  return (
    <div className={`editor-live-preview ${gender} ${isDeceased ? "deceased" : ""}`}>
      <div className="live-preview-avatar">
        {person.profileImageUrl ? (
          <img src={person.profileImageUrl} alt="" className="live-preview-img" />
        ) : (
          <span className={`live-preview-initial ${gender}`}>{initial}</span>
        )}
      </div>
      <div className="live-preview-info">
        <div className="live-preview-badges">
          <span className={`live-badge gender ${gender}`}>
            {gender === "male" ? t.editor.genderMale : gender === "female" ? t.editor.genderFemale : t.editor.genderNeutral}
          </span>
          <span className={`live-badge status ${isDeceased ? "deceased" : "alive"}`}>
            {isDeceased ? t.editor.statusDeceased : t.editor.statusAlive}
          </span>
          {displayRole && <span className="live-badge role">{displayRole}</span>}
        </div>
        <strong className="live-preview-name">{displayName || t.editor.livePreviewPlaceholder}</strong>
        {(person.birthYear || person.deathYear) && (
          <span className="live-preview-years">
            📅 {person.birthYear ?? "???"}{person.deathYear ? `–${person.deathYear}` : isDeceased ? "–???" : ""}
          </span>
        )}
      </div>
    </div>
  );
}

function PersonFormFields<T extends NewPersonDetails>({
  draft,
  update,
  marriageDate,
  hebrewMarriageDate,
  onMarriageDateChange,
}: {
  draft: T;
  update: <K extends keyof T>(key: K, value: T[K]) => void;
  marriageDate?: string;
  hebrewMarriageDate?: string;
  onMarriageDateChange?: (value: string | undefined) => void;
}) {
  const { locale, t } = useLanguage();
  const [editLang, setEditLang] = useState<Locale>(locale);
  const hasEnIdentity = Boolean(draft.nameEn?.trim() || draft.previousLastNameEn?.trim() || draft.roleEn?.trim());
  const hasEnStory = Boolean(draft.lifeStoryEn?.trim());

  const langTabs = (hasEnDot: boolean) => (
    <div className="bilingual-lang-tabs" role="tablist" aria-label="Language">
      <button
        type="button"
        role="tab"
        aria-selected={editLang === "he"}
        className={`bilingual-lang-tab ${editLang === "he" ? "active" : ""}`}
        onClick={() => setEditLang("he")}
      >
        {t.editor.langTabHe}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={editLang === "en"}
        className={`bilingual-lang-tab ${editLang === "en" ? "active" : ""}`}
        onClick={() => setEditLang("en")}
      >
        {t.editor.langTabEn}
        {hasEnDot && <span className="lang-dot" aria-hidden="true" />}
      </button>
    </div>
  );

  return (
    <div className="editor-form-sections">
      {/* 1. Identity & Role */}
      <div className="editor-card">
        <div className="editor-card-header">
          <span className="editor-card-icon">👤</span>
          <div>
            <h4>{t.editor.sec1Title}</h4>
            <small>{t.editor.sec1Sub}</small>
          </div>
        </div>

        {langTabs(hasEnIdentity)}

        <div className="form-grid">
          {editLang === "he" ? (
            <>
              <label className="field full">
                <span className="field-label-required">{t.editor.fullNameHe}</span>
                <input
                  autoFocus
                  dir="rtl"
                  placeholder={t.editor.fullNameHePlaceholder}
                  value={draft.name}
                  onChange={e => update("name" as keyof T, e.target.value as any)}
                />
              </label>

              <label className="field">
                <span>{t.editor.prevLastHe}</span>
                <input
                  dir="rtl"
                  placeholder={t.editor.prevLastHePlaceholder}
                  value={draft.previousLastName ?? ""}
                  onChange={e => update("previousLastName" as keyof T, (e.target.value || undefined) as any)}
                />
              </label>

              <label className="field">
                <span>{t.editor.roleHe}</span>
                <input
                  dir="rtl"
                  placeholder={t.editor.roleHePlaceholder}
                  value={draft.role ?? ""}
                  onChange={e => update("role" as keyof T, (e.target.value || undefined) as any)}
                />
              </label>
            </>
          ) : (
            <>
              <label className="field full">
                <span>{t.editor.fullNameEn}</span>
                <input
                  dir="ltr"
                  placeholder={t.editor.fullNameEnPlaceholder}
                  value={draft.nameEn ?? ""}
                  onChange={e => update("nameEn" as keyof T, (e.target.value || undefined) as any)}
                />
              </label>

              <label className="field">
                <span>{t.editor.prevLastEn}</span>
                <input
                  dir="ltr"
                  placeholder={t.editor.prevLastEnPlaceholder}
                  value={draft.previousLastNameEn ?? ""}
                  onChange={e => update("previousLastNameEn" as keyof T, (e.target.value || undefined) as any)}
                />
              </label>

              <label className="field">
                <span>{t.editor.roleEn}</span>
                <input
                  dir="ltr"
                  placeholder={t.editor.roleEnPlaceholder}
                  value={draft.roleEn ?? ""}
                  onChange={e => update("roleEn" as keyof T, (e.target.value || undefined) as any)}
                />
              </label>
            </>
          )}

          <div className="field">
            <span>{t.editor.gender}</span>
            <div className="segmented-control" role="radiogroup" aria-label={t.editor.gender}>
              <button
                type="button"
                className={`segmented-item ${draft.gender === "male" ? "active male" : ""}`}
                onClick={() => update("gender" as keyof T, "male" as any)}
              >
                <span>👨</span> <strong>{t.editor.genderMale}</strong>
              </button>
              <button
                type="button"
                className={`segmented-item ${draft.gender === "female" ? "active female" : ""}`}
                onClick={() => update("gender" as keyof T, "female" as any)}
              >
                <span>👩</span> <strong>{t.editor.genderFemale}</strong>
              </button>
              <button
                type="button"
                className={`segmented-item ${draft.gender === "neutral" ? "active neutral" : ""}`}
                onClick={() => update("gender" as keyof T, "neutral" as any)}
              >
                <span>👤</span> <strong>{t.editor.genderNeutral}</strong>
              </button>
            </div>
          </div>

          <div className="field">
            <span>{t.editor.lifeStatus}</span>
            <div className="segmented-control" role="radiogroup" aria-label={t.editor.lifeStatus}>
              <button
                type="button"
                className={`segmented-item ${draft.isAlive ? "active alive" : ""}`}
                onClick={() => update("isAlive" as keyof T, true as any)}
              >
                <strong>{t.editor.statusAlive}</strong>
              </button>
              <button
                type="button"
                className={`segmented-item ${!draft.isAlive ? "active deceased" : ""}`}
                onClick={() => update("isAlive" as keyof T, false as any)}
              >
                <strong>{t.editor.statusDeceased}</strong>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Birth & Dates */}
      <div className="editor-card">
        <div className="editor-card-header">
          <span className="editor-card-icon">📅</span>
          <div>
            <h4>{t.editor.sec2Title}</h4>
            <small>{t.editor.sec2Sub}</small>
          </div>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>{t.editor.birthPlaceHe}</span>
            <input
              dir="rtl"
              placeholder={t.editor.birthPlaceHePlaceholder}
              value={draft.birthCountry ?? ""}
              onChange={e => update("birthCountry" as keyof T, (e.target.value || undefined) as any)}
            />
          </label>

          <label className="field">
            <span>{t.editor.birthPlaceEn}</span>
            <input
              dir="ltr"
              placeholder={t.editor.birthPlaceEnPlaceholder}
              value={draft.birthCountryEn ?? ""}
              onChange={e => update("birthCountryEn" as keyof T, (e.target.value || undefined) as any)}
            />
          </label>

          <BirthDateFields
            birthDate={draft.birthDate}
            hebrewBirthDate={draft.hebrewBirthDate}
            onChange={(key, val) => update(key as keyof T, val as any)}
          />

          {marriageDate && (
            <div className="field full">
              <span>{t.editor.marriageDate}</span>
              <strong>{marriageDate}</strong>
            </div>
          )}

          {onMarriageDateChange && (
            <div className="full">
              <HebrewDateFields
                value={hebrewMarriageDate}
                label={t.editor.hebrewMarriageOptional}
                onChange={onMarriageDateChange}
              />
            </div>
          )}
        </div>
      </div>

      {/* 3. Memorial (Visible when deceased) */}
      {!draft.isAlive && (
        <div className="editor-card memorial-card">
          <div className="editor-card-header">
            <span className="editor-card-icon">🕯️</span>
            <div>
              <h4>{t.editor.sec3Title}</h4>
              <small>{t.editor.sec3Sub}</small>
            </div>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>{t.editor.deathYearLabel}</span>
              <input
                type="number"
                placeholder={t.editor.deathYearPlaceholder}
                value={draft.deathYear ?? ""}
                onChange={e => update("deathYear" as keyof T, (e.target.value ? Number(e.target.value) : undefined) as any)}
              />
            </label>

            <HebrewDateFields
              value={draft.hebrewDeathDate}
              label={t.editor.hebrewDeathLabel}
              onChange={val => update("hebrewDeathDate" as keyof T, val as any)}
            />

            <label className="field">
              <span>{t.editor.burialPlaceHe}</span>
              <input
                dir="rtl"
                placeholder={t.editor.burialPlaceHePlaceholder}
                value={draft.burialPlace ?? ""}
                onChange={e => update("burialPlace" as keyof T, (e.target.value || undefined) as any)}
              />
            </label>

            <label className="field">
              <span>{t.editor.burialPlaceEn}</span>
              <input
                dir="ltr"
                placeholder={t.editor.burialPlaceEnPlaceholder}
                value={draft.burialPlaceEn ?? ""}
                onChange={e => update("burialPlaceEn" as keyof T, (e.target.value || undefined) as any)}
              />
            </label>
          </div>
        </div>
      )}

      {/* 4. Profile Photo */}
      <div className="editor-card">
        <div className="editor-card-header">
          <span className="editor-card-icon">📷</span>
          <div>
            <h4>{t.editor.sec4Title}</h4>
            <small>{t.editor.sec4Sub}</small>
          </div>
        </div>

        <ProfileImageField
          value={draft.profileImageUrl}
          onChange={url => update("profileImageUrl" as keyof T, url as any)}
        />
      </div>

      {/* 5. Life Story (Hebrew & English) */}
      <div className="editor-card">
        <div className="editor-card-header">
          <span className="editor-card-icon">📖</span>
          <div>
            <h4>{t.editor.sec5Title}</h4>
            <small>{t.editor.sec5Sub}</small>
          </div>
        </div>

        {langTabs(hasEnStory)}

        {editLang === "he" ? (
          <label className="field full">
            <span>{t.editor.lifeStoryHeLabel}</span>
            <textarea
              dir="rtl"
              rows={5}
              placeholder={t.editor.lifeStoryHePlaceholder}
              value={draft.lifeStory ?? ""}
              onChange={e => update("lifeStory" as keyof T, (e.target.value || undefined) as any)}
            />
          </label>
        ) : (
          <label className="field full">
            <span>{t.editor.lifeStoryEnLabel}</span>
            <textarea
              dir="ltr"
              rows={5}
              placeholder={t.editor.lifeStoryEnPlaceholder}
              value={draft.lifeStoryEn ?? ""}
              onChange={e => update("lifeStoryEn" as keyof T, (e.target.value || undefined) as any)}
            />
          </label>
        )}
      </div>
    </div>
  );
}

function EditablePersonPanel({
  person,
  marriageDate,
  onClose,
  onBackToView,
  onSave,
  onDelete,
}: {
  person: Person;
  marriageDate?: string;
  onClose: () => void;
  onBackToView: () => void;
  onSave: (p: Person) => void;
  onDelete: (personId: string) => void;
}) {
  const { locale, t } = useLanguage();
  const [draft, setDraft] = useState(person);
  const update = <K extends keyof Person>(key: K, value: Person[K]) => setDraft(current => ({ ...current, [key]: value }));
  const displayName = personName(person, locale);

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="panel editor-panel">
        <div className="panel-header">
          <div>
            <h2>{t.editor.editTitle}</h2>
            <p className="modal-subtitle">{t.editor.editSubtitle} <strong>{displayName}</strong></p>
          </div>
          <div className="panel-header-buttons">
            <button type="button" className="button small-btn" onClick={onBackToView}>{t.editor.backToCard}</button>
            <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
          </div>
        </div>

        <PersonLivePreview person={draft} />

        <PersonFormFields
          draft={draft}
          update={update}
          marriageDate={marriageDate}
        />

        <div className="panel-actions full sticky-actions">
          <button
            type="button"
            className="button danger-outline"
            onClick={() => {
              if (window.confirm(t.editor.deleteConfirm(displayName))) {
                onDelete(person.id);
              }
            }}
          >
            {t.editor.deletePerson}
          </button>
          <span className="panel-actions-spacer" />
          <button type="button" className="button" onClick={onBackToView}>{t.editor.cancel}</button>
          <button
            type="button"
            className="button primary"
            disabled={!draft.name.trim() && !draft.nameEn?.trim()}
            onClick={() => onSave({ ...draft, name: (draft.name.trim() || draft.nameEn?.trim() || "") })}
          >
            {t.editor.saveChanges}
          </button>
        </div>
      </div>
    </div>
  );
}

function PersonPanel({
  person,
  graph,
  stats,
  marriageDate,
  pendingRequests,
  isPendingNew,
  onClose,
  onSave,
  onDelete,
  onSelectRelative,
  onFocusOnMap,
  onOpenInExplorer,
  onFilter,
  onFindRelationship,
  onAddRelative,
  onSuggestEdit,
  onSuggestRelative,
  onOpenReviewQueue,
  canEdit,
}: {
  person: Person;
  graph: FamilyGraph;
  stats: PersonStats;
  marriageDate?: string;
  pendingRequests?: ChangeRequest[];
  isPendingNew?: boolean;
  onClose: () => void;
  onSave: (p: Person) => void;
  onDelete: (personId: string) => void;
  onSelectRelative: (id: string) => void;
  onFocusOnMap: () => void;
  onOpenInExplorer: () => void;
  onFilter: () => void;
  onFindRelationship: () => void;
  onAddRelative: () => void;
  onSuggestEdit: () => void;
  onSuggestRelative: () => void;
  onOpenReviewQueue: () => void;
  canEdit: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => setIsEditing(false), [person.id]);

  if (canEdit && !isPendingNew && isEditing) {
    return (
      <EditablePersonPanel
        person={person}
        marriageDate={marriageDate}
        onClose={onClose}
        onBackToView={() => setIsEditing(false)}
        onSave={onSave}
        onDelete={onDelete}
      />
    );
  }

  return (
    <ProfileViewPanel
      person={person}
      graph={graph}
      stats={stats}
      marriageDate={marriageDate}
      canEdit={canEdit}
      pendingRequests={pendingRequests}
      isPendingNew={isPendingNew}
      onClose={onClose}
      onSelectRelative={onSelectRelative}
      onFocusOnMap={onFocusOnMap}
      onOpenInExplorer={onOpenInExplorer}
      onFilter={onFilter}
      onFindRelationship={onFindRelationship}
      onEdit={() => setIsEditing(true)}
      onAddRelative={onAddRelative}
      onSuggestEdit={onSuggestEdit}
      onSuggestRelative={onSuggestRelative}
      onOpenReviewQueue={onOpenReviewQueue}
      onUpdatePhoto={!isPendingNew ? (url => onSave({ ...person, profileImageUrl: url })) : undefined}
    />
  );
}

function ManagePasswordPanel({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSubmitting(true); setError(null);
    try {
      const response = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (!response.ok) { setError(t.passwordModal.wrongPassword); return; }
      onSuccess();
    } catch { setError(t.passwordModal.verifyError); } finally { setSubmitting(false); }
  };
  return <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="manage-password-title" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}><div className="panel password-panel"><div className="panel-header"><h2 id="manage-password-title">{t.passwordModal.title}</h2><button className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button></div><p className="modal-subtitle">{t.passwordModal.subtitle}</p><form className="form-grid" onSubmit={submit}><label className="field full">{t.passwordModal.label}<input autoFocus type="password" placeholder={t.passwordModal.placeholder} value={password} onChange={event => setPassword(event.target.value)} /></label>{error && <p role="alert" className="field-error full">{error}</p>}<div className="panel-actions full"><button type="button" className="button" onClick={onClose}>{t.editor.cancel}</button><button type="submit" className="button primary" disabled={submitting || !password}>{submitting ? t.passwordModal.verifying : t.passwordModal.submit}</button></div></form></div></div>;
}

function AddRelationshipPanel({
  source,
  people,
  onClose,
  onCreate,
}: {
  source: Person;
  people: Person[];
  onClose: () => void;
  onCreate: (
    type: "partner" | "child" | "parent",
    targetId: string | null,
    newPerson: NewPersonDetails | null,
    relationship?: RelationshipDetails
  ) => void;
}) {
  const { locale, t } = useLanguage();
  const [type, setType] = useState<"partner" | "child" | "parent">("child");
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [targetId, setTargetId] = useState("");
  const [existingFilter, setExistingFilter] = useState("");
  const [draft, setDraft] = useState<NewPersonDetails>({ name: "", gender: "neutral", isAlive: true });
  const [hebrewMarriageDate, setHebrewMarriageDate] = useState("");
  const update = <K extends keyof NewPersonDetails>(key: K, value: NewPersonDetails[K]) => setDraft(current => ({ ...current, [key]: value }));

  const sourceDisplayName = personName(source, locale);

  const existingPeople = useMemo(() => {
    const candidates = people.filter(person => person.id !== source.id);
    if (!existingFilter.trim()) return candidates;
    const q = existingFilter.trim().toLowerCase();
    return candidates.filter(p => personSearchText(p).toLowerCase().includes(q));
  }, [people, source.id, existingFilter]);

  const selectedTargetPerson = useMemo(() => people.find(p => p.id === targetId), [people, targetId]);

  const relationLabel = type === "child"
    ? t.explorer.child
    : type === "partner"
      ? (source.gender === "male" ? t.explorer.partnerFemale : t.explorer.partnerMale)
      : t.explorer.parent;

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="panel editor-panel">
        <div className="panel-header">
          <div>
            <h2>{t.addRelation.title}</h2>
            <p className="modal-subtitle">{t.addRelation.subtitle} <strong>{sourceDisplayName}</strong></p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        {/* Step 1: Relationship Type */}
        <div className="editor-card step-card">
          <div className="editor-card-header">
            <span className="editor-card-icon">🔗</span>
            <div>
              <h4>{t.addRelation.step1Title(sourceDisplayName)}</h4>
              <small>{t.addRelation.step1Sub}</small>
            </div>
          </div>

          <div className="relation-type-cards" role="radiogroup" aria-label={t.addRelation.typeAria}>
            <button
              type="button"
              className={`relation-type-card ${type === "child" ? "active" : ""}`}
              onClick={() => setType("child")}
            >
              <span className="relation-type-icon">👶</span>
              <strong>{t.addRelation.childTitle}</strong>
              <small>{t.addRelation.childSub(sourceDisplayName)}</small>
            </button>
            <button
              type="button"
              className={`relation-type-card ${type === "partner" ? "active" : ""}`}
              onClick={() => {
                setType("partner");
                if (source.gender === "male") update("gender", "female");
                else if (source.gender === "female") update("gender", "male");
              }}
            >
              <span className="relation-type-icon">💍</span>
              <strong>{source.gender === "male" ? t.explorer.partnerFemale : t.explorer.partnerMale}</strong>
              <small>{t.addRelation.partnerSub(sourceDisplayName)}</small>
            </button>
            <button
              type="button"
              className={`relation-type-card ${type === "parent" ? "active" : ""}`}
              onClick={() => setType("parent")}
            >
              <span className="relation-type-icon">⬆️</span>
              <strong>{t.addRelation.parentTitle}</strong>
              <small>{t.addRelation.parentSub(sourceDisplayName)}</small>
            </button>
          </div>
        </div>

        {/* Step 2: Connection Mode */}
        <div className="editor-card step-card">
          <div className="editor-card-header">
            <span className="editor-card-icon">👥</span>
            <div>
              <h4>{t.addRelation.step2Title(relationLabel)}</h4>
              <small>{t.addRelation.step2Sub}</small>
            </div>
          </div>

          <div className="relationship-mode-tabs">
            <button
              type="button"
              className={`mode-tab ${mode === "new" ? "active" : ""}`}
              onClick={() => setMode("new")}
            >
              {t.addRelation.modeNew}
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === "existing" ? "active" : ""}`}
              onClick={() => setMode("existing")}
            >
              {t.addRelation.modeExisting}
            </button>
          </div>
        </div>

        {mode === "existing" ? (
          <div className="editor-card">
            <div className="editor-card-header">
              <span className="editor-card-icon">🔍</span>
              <div>
                <h4>{t.addRelation.existingTitle}</h4>
                <small>{t.addRelation.existingSub}</small>
              </div>
            </div>

            <div className="existing-people-picker">
              <div className="existing-people-search-bar">
                <input
                  autoFocus
                  placeholder={t.addRelation.existingPlaceholder}
                  value={existingFilter}
                  onChange={e => setExistingFilter(e.target.value)}
                />
                {existingFilter && (
                  <button
                    type="button"
                    className="button ghost small-btn"
                    onClick={() => setExistingFilter("")}
                  >
                    {t.addRelation.clear}
                  </button>
                )}
              </div>

              <div className="existing-people-list" role="listbox" aria-label={t.addRelation.existingListAria}>
                {existingPeople.length === 0 ? (
                  <p className="existing-people-empty">{t.addRelation.existingEmpty}</p>
                ) : (
                  existingPeople.map(person => {
                    const isSelected = person.id === targetId;
                    const isDeceased = !person.isAlive || person.deathYear !== undefined;
                    const roleText = personRole(person, locale);
                    return (
                      <button
                        key={person.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`existing-person-item ${isSelected ? "selected" : ""} ${person.gender}`}
                        onClick={() => setTargetId(person.id)}
                      >
                        <PersonAvatar person={person} size="small" />
                        <div className="existing-person-info">
                          <strong className="existing-person-name">{personName(person, locale)}</strong>
                          <span className="existing-person-meta">
                            {isDeceased ? "🕯️ " : ""}
                            {person.birthYear ? t.addRelation.bornIn(person.birthYear) : ""}
                            {roleText ? ` · ${roleText}` : ""}
                          </span>
                        </div>
                        {isSelected && <span className="existing-person-check">{t.addRelation.selected}</span>}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {type === "partner" && (
              <div style={{ marginTop: "0.85rem" }}>
                <HebrewDateFields
                  value={hebrewMarriageDate}
                  label={t.editor.hebrewMarriageOptional}
                  onChange={value => setHebrewMarriageDate(value ?? "")}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            <PersonLivePreview person={draft} />

            <PersonFormFields
              draft={draft}
              update={update}
              hebrewMarriageDate={hebrewMarriageDate}
              onMarriageDateChange={type === "partner" ? val => setHebrewMarriageDate(val ?? "") : undefined}
            />
          </>
        )}

        <div className="panel-actions full sticky-actions">
          <button type="button" className="button" onClick={onClose}>
            {t.editor.cancel}
          </button>
          <button
            type="button"
            className="button primary"
            disabled={mode === "existing" ? !targetId : (!draft.name.trim() && !draft.nameEn?.trim())}
            onClick={() => {
              if (mode === "existing" ? !targetId : (!draft.name.trim() && !draft.nameEn?.trim())) return;
              onCreate(
                type,
                mode === "existing" ? targetId : null,
                mode === "new" ? { ...draft, name: (draft.name.trim() || draft.nameEn?.trim() || "") } : null,
                type === "partner" ? { hebrewMarriageDate: hebrewMarriageDate.trim() || undefined } : undefined
              );
            }}
          >
            {mode === "existing" && selectedTargetPerson
              ? t.addRelation.connectBtn(personName(selectedTargetPerson, locale), relationLabel)
              : t.addRelation.saveBtn(relationLabel)}
          </button>
        </div>
      </div>
    </div>
  );
}

function NewEntityPanel({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (person: NewPersonDetails) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState<NewPersonDetails>({ name: "", gender: "neutral", isAlive: true });
  const update = <K extends keyof NewPersonDetails>(key: K, value: NewPersonDetails[K]) => setDraft(current => ({ ...current, [key]: value }));

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="panel editor-panel">
        <div className="panel-header">
          <div>
            <h2>{t.editor.newPersonTitle}</h2>
            <p className="modal-subtitle">{t.editor.newPersonSubtitle}</p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        <PersonLivePreview person={draft} />

        <PersonFormFields
          draft={draft}
          update={update}
        />

        <div className="panel-actions full sticky-actions">
          <button type="button" className="button" onClick={onClose}>
            {t.editor.cancel}
          </button>
          <button
            type="button"
            className="button primary"
            disabled={!draft.name.trim() && !draft.nameEn?.trim()}
            onClick={() => onCreate({ ...draft, name: (draft.name.trim() || draft.nameEn?.trim() || "") })}
          >
            {t.editor.saveAndAdd}
          </button>
        </div>
      </div>
    </div>
  );
}

function FamilyDirectoryView({
  graph,
  personStats,
  pendingPersonIds,
  onSelectPerson,
  onOpenExplorer,
  onFocusOnMap,
}: {
  graph: FamilyGraph;
  personStats: Map<string, PersonStats>;
  pendingPersonIds?: Set<string>;
  onSelectPerson: (id: string) => void;
  onOpenExplorer: (id: string) => void;
  onFocusOnMap: (id: string) => void;
}) {
  const { locale, t } = useLanguage();
  const [dirFilter, setDirFilter] = useState<"all" | "birthday" | "alive" | "deceased">("all");
  const [dirSort, setDirSort] = useState<"name" | "birthYear" | "descendants">("name");
  const [dirSearch, setDirSearch] = useState("");

  const birthdayCount = useMemo(() => graph.people.filter(p => isBirthdayInCurrentHebrewMonth(p)).length, [graph.people]);
  const aliveCount = useMemo(() => graph.people.filter(p => p.isAlive && p.deathYear === undefined).length, [graph.people]);
  const deceasedCount = graph.people.length - aliveCount;

  const filteredPeople = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return graph.people
      .filter(person => {
        if (dirFilter === "birthday" && !isBirthdayInCurrentHebrewMonth(person)) return false;
        if (dirFilter === "alive" && (!person.isAlive || person.deathYear !== undefined)) return false;
        if (dirFilter === "deceased" && person.isAlive && person.deathYear === undefined) return false;
        if (q) {
          if (!personSearchText(person).toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (dirSort === "name") return personName(a, locale).localeCompare(personName(b, locale), locale);
        if (dirSort === "birthYear") return (a.birthYear ?? 9999) - (b.birthYear ?? 9999);
        const descA = personStats.get(a.id)?.descendants ?? 0;
        const descB = personStats.get(b.id)?.descendants ?? 0;
        return descB - descA || personName(a, locale).localeCompare(personName(b, locale), locale);
      });
  }, [graph.people, dirFilter, dirSort, dirSearch, personStats, locale]);

  return (
    <section className="directory-view" aria-label={t.directory.ariaLabel}>
      <div className="directory-container">
        <div className="directory-header">
          <div>
            <h2>{t.directory.title}</h2>
            <p>{t.directory.subtitle}</p>
          </div>
          <div className="directory-search-wrap">
            <input
              className="directory-search"
              placeholder={t.directory.searchPlaceholder}
              value={dirSearch}
              onChange={e => setDirSearch(e.target.value)}
            />
            {dirSearch && <button className="search-clear" onClick={() => setDirSearch("")} aria-label={t.directory.clearAria}><CloseIcon /></button>}
          </div>
        </div>

        <div className="directory-controls">
          <div className="directory-pills" role="tablist" aria-label={t.directory.filterAria}>
            <button type="button" className={`dir-pill ${dirFilter === "all" ? "active" : ""}`} onClick={() => setDirFilter("all")}>
              {t.directory.all(graph.people.length)}
            </button>
            <button type="button" className={`dir-pill ${dirFilter === "birthday" ? "active" : ""}`} onClick={() => setDirFilter("birthday")}>
              {t.directory.birthday(birthdayCount)}
            </button>
            <button type="button" className={`dir-pill ${dirFilter === "alive" ? "active" : ""}`} onClick={() => setDirFilter("alive")}>
              {t.directory.alive(aliveCount)}
            </button>
            <button type="button" className={`dir-pill ${dirFilter === "deceased" ? "active" : ""}`} onClick={() => setDirFilter("deceased")}>
              {t.directory.deceased(deceasedCount)}
            </button>
          </div>
          <label className="directory-sort">
            <span>{t.directory.sortLabel}</span>
            <select value={dirSort} onChange={e => setDirSort(e.target.value as typeof dirSort)}>
              <option value="name">{t.directory.sortName}</option>
              <option value="birthYear">{t.directory.sortBirthYear}</option>
              <option value="descendants">{t.directory.sortDescendants}</option>
            </select>
          </label>
        </div>

        {filteredPeople.length === 0 ? (
          <div className="mobile-empty">
            <p>{t.directory.empty}</p>
            <button className="button" onClick={() => { setDirFilter("all"); setDirSearch(""); }}>{t.directory.resetFilter}</button>
          </div>
        ) : (
          <div className="directory-grid">
            {filteredPeople.map(person => {
              const stats = personStats.get(person.id) ?? { children: 0, descendants: 0 };
              const hasBday = isBirthdayInCurrentHebrewMonth(person);
              const isDeceased = !person.isAlive || person.deathYear !== undefined;
              const rels = relativesOf(graph, person.id);
              const partnerNames = rels.partners.map(p => personName(p, locale)).join(", ");
              const parentNames = rels.parents.map(p => personName(p, locale)).join(t.search.andJoiner);
              const prevLast = personPreviousLastName(person, locale);
              const roleText = personRole(person, locale);
              const birthCountry = personBirthCountry(person, locale);
              const meta = personMeta(person, locale);
              return (
                <article key={person.id} className={`directory-card ${isDeceased ? "deceased" : ""}`}>
                  <span className={`directory-card-accent ${person.gender}`} aria-hidden="true" />
                  <button type="button" className="directory-card-main" onClick={() => onSelectPerson(person.id)}>
                    <PersonAvatar person={person} size="small" />
                    <div className="directory-card-info">
                      <div className="directory-card-title-row">
                        <strong>{personName(person, locale)}</strong>
                        <div className="directory-card-badges">
                          {pendingPersonIds?.has(person.id) && (
                            <span className="pending-pill" title={t.changes.pendingBadgeFull}>
                              {t.changes.pendingBadgeShort}
                            </span>
                          )}
                          {hasBday && <span className="dir-bday-badge" title={t.explorer.birthdayTitle}><UiIcon name="birthday" size="xs" /></span>}
                          {isDeceased && <span className="dir-deceased-badge" title={t.explorer.deceasedTitle}><UiIcon name="memorial" size="xs" /></span>}
                        </div>
                      </div>
                      {prevLast && <small className="directory-card-maiden">{t.canvas.maidenPrefix(prevLast)}</small>}
                      {roleText && <span className="directory-card-role">{roleText}</span>}
                      <div className="directory-card-chips">
                        {meta && <span className="directory-chip">{meta}</span>}
                        {birthCountry && <span className="directory-chip">📍 {birthCountry}</span>}
                        {stats.children > 0 && <span className="directory-chip branch">{t.directory.childrenChip(stats.children, stats.descendants)}</span>}
                      </div>
                      {(partnerNames || parentNames) && (
                        <small className="directory-card-relatives">
                          {partnerNames
                            ? `💍 ${rels.partners[0]?.gender === "female" || (rels.partners[0]?.gender === "neutral" && person.gender === "male") ? t.explorer.partnerFemale : t.explorer.partnerMale}: ${partnerNames}`
                            : `👪 ${person.gender === "female" ? t.directory.childOfFemale : t.directory.childOfMale} ${parentNames}`}
                        </small>
                      )}
                    </div>
                  </button>
                  <div className="directory-card-actions">
                    <button type="button" className="button ghost small-btn" onClick={() => onSelectPerson(person.id)}>{t.directory.btnFullCard}</button>
                    <button type="button" className="button ghost small-btn" onClick={() => onOpenExplorer(person.id)}>{t.directory.btnExplorer}</button>
                    <button type="button" className="button ghost small-btn" onClick={() => onFocusOnMap(person.id)}>{t.directory.btnMap}</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function LoadingScreen({
  error,
  onRetry,
  exiting = false,
}: {
  error: string | null;
  onRetry: () => void;
  exiting?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div
      className={`loading-shell${exiting ? " loading-shell-exiting" : ""}`}
      aria-busy={!error && !exiting}
      aria-hidden={exiting || undefined}
    >
      <div className={`loading-card${error ? " loading-card-error" : ""}`} role={error ? "alert" : "status"}>
        <div className="loading-brand" aria-hidden="true">
          <picture className="loading-tree-picture">
            <source srcSet="/assets/ui/eilon-tree.webp" media="(prefers-reduced-motion: reduce)" />
            <img
              src="/assets/ui/eilon-tree-loader.gif"
              alt=""
              className="loading-tree-emblem"
              decoding="async"
              fetchPriority="high"
              draggable={false}
            />
          </picture>
        </div>
        <p className="loading-eyebrow">{t.loading.eyebrow}</p>
        <h1>{error ? t.loading.errorHeading : t.loading.loadingHeading}</h1>
        {error ? (
          <>
            <p className="loading-message">{error}</p>
            <button className="button primary loading-retry" onClick={onRetry}>{t.loading.retry}</button>
          </>
        ) : (
          <>
            <p className="loading-message">{t.loading.loadingMessage}</p>
            <div className="loading-dots" aria-hidden="true"><span /><span /><span /></div>
          </>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { locale, t } = useLanguage();
  const [, refreshDate] = useState(() => Date.now());
  const [helpOpen, setHelpOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [relationshipFinderOpen, setRelationshipFinderOpen] = useState(false);
  const [relationshipInitialIds, setRelationshipInitialIds] = useState<{ fromId?: string | null; toId?: string | null }>({});
  const [highlightedPath, setHighlightedPath] = useState<HighlightedPathState | null>(null);
  const [calendarDate, setCalendarDate] = useState(() => {
    const now = new Date();
    const currentMonth = currentHebrewMonth(now);
    const date = new Date(now);
    date.setHours(12, 0, 0, 0);
    if (currentHebrewMonth(date) !== currentMonth) date.setDate(date.getDate() + 1);
    return date;
  });
  const [newEntityOpen, setNewEntityOpen] = useState(false);
  const [managePasswordOpen, setManagePasswordOpen] = useState(false);
  const [reviewQueueOpen, setReviewQueueOpen] = useState(false);
  const [suggestEditPerson, setSuggestEditPerson] = useState<Person | null>(null);
  const [suggestRelativeForId, setSuggestRelativeForId] = useState<string | null>(null);
  const [suggestNewOpen, setSuggestNewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveGraph, setLiveGraph] = useState<FamilyGraph | null>(null);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [explorerPersonId, setExplorerPersonId] = useState<string | undefined>(undefined);
  const [addMemberForId, setAddMemberForId] = useState<string | null>(null);
  const [mapFocusRequest, setMapFocusRequest] = useState<MapFocusRequest | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchHighlightIdx, setSearchHighlightIdx] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const router = useRouter();
  const routeViewMode = viewModeFromPathname(pathname);
  const [defaultRootMode, setDefaultRootMode] = useState<ViewMode>("canvas");
  const viewMode: ViewMode = routeViewMode ?? defaultRootMode;
  const didSetInitialMobileMode = useRef(false);
  const suppressNextPersonUrlSync = useRef(false);

  const tabHref = (tab: NavTab) => {
    const targetPath = pathForTab(tab);
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: targetPath, search: search ? `?${search}` : "" };
  };

  const navigateToView = (mode: ViewMode, options?: { clearPerson?: boolean }) => {
    const targetPath = pathForView(mode);
    if (pathname === targetPath) return;
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    if (!options?.clearPerson && selectedId) {
      params.set("person", selectedId);
    }
    if (options?.clearPerson) {
      suppressNextPersonUrlSync.current = true;
      lastFocusedPersonParam.current = null;
    }
    const search = params.toString();
    const targetUrl = search ? `${targetPath}?${search}` : targetPath;
    router.push(targetUrl as Parameters<typeof router.push>[0]);
  };

  useEffect(() => {
    setSearchOpen(false);
  }, [viewMode]);

  useEffect(() => {
    const handleOutside = (event: PointerEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("pointerdown", handleOutside);
    return () => window.removeEventListener("pointerdown", handleOutside);
  }, []);

  useEffect(() => {
    if (isMobile && !didSetInitialMobileMode.current) {
      didSetInitialMobileMode.current = true;
      if (routeViewMode === null) {
        setDefaultRootMode("explorer");
      }
    }
  }, [isMobile, routeViewMode]);

  const didInitialFocus = useRef(false);
  const lastFocusedPersonParam = useRef<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const latestSave = useRef(0);
  const focusNonce = useRef(0);
  const requestMapFocus = (req: Omit<MapFocusRequest, "nonce">) => {
    focusNonce.current += 1;
    setMapFocusRequest({ ...req, nonce: focusNonce.current });
  };

  const graphsHaveSameRecords = (left: FamilyGraph, right: FamilyGraph) => {
    const canonical = (g: FamilyGraph) => JSON.stringify({
      people: [...g.people].sort((a, b) => a.id.localeCompare(b.id)),
      relationships: [...g.relationships].map(link => `${link.familyId}|${link.sourceId}|${link.targetId}|${link.type}|${link.hebrewMarriageDate ?? ""}`).sort(),
    });
    return canonical(left) === canonical(right);
  };

  const persistGraph = async (next: FamilyGraph) => {
    const saveId = ++latestSave.current;
    saveQueue.current = saveQueue.current
      .catch(() => undefined)
      .then(() => saveGoogleSheetGraph(next))
      .catch(async () => {
        try {
          const persisted = await fetchGoogleSheetGraph();
          if (graphsHaveSameRecords(persisted, next)) return;
        } catch {
          // Report original save failure below if verification is unavailable.
        }
        if (saveId === latestSave.current) setSaveError(t.loading.saveFailed);
      });
    await saveQueue.current;
  };

  useEffect(() => { const timer = window.setInterval(() => refreshDate(Date.now()), 60_000); return () => window.clearInterval(timer); }, []);
  useEffect(() => { const updateViewportWidth = () => setViewportWidth(window.innerWidth); updateViewportWidth(); window.addEventListener("resize", updateViewportWidth); return () => window.removeEventListener("resize", updateViewportWidth); }, []);

  useEffect(() => { const openAddMember = (event: Event) => { if (canEdit) setAddMemberForId((event as CustomEvent<string>).detail); }; window.addEventListener("family:add-member", openAddMember); return () => window.removeEventListener("family:add-member", openAddMember); }, [canEdit]);
  useEffect(() => { document.body.dataset.familyEdit = String(canEdit); return () => { delete document.body.dataset.familyEdit; }; }, [canEdit]);

  const effective = useMemo(() => {
    if (!liveGraph) {
      return {
        graph: null as FamilyGraph | null,
        pendingByPersonId: new Map<string, ChangeRequest[]>(),
        pendingNewPersonIds: new Set<string>(),
        pendingRelationshipKeys: new Set<string>(),
      };
    }
    return buildEffectiveGraph(liveGraph, changeRequests);
  }, [liveGraph, changeRequests]);

  const graph = effective.graph;
  const pendingByPersonId = effective.pendingByPersonId;
  const pendingNewPersonIds = effective.pendingNewPersonIds;
  const pendingRelationshipKeys = effective.pendingRelationshipKeys;
  const pendingPersonIds = useMemo(() => new Set(pendingByPersonId.keys()), [pendingByPersonId]);
  const pendingCount = useMemo(
    () => changeRequests.filter(req => req.status === "pending").length,
    [changeRequests],
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage(curr => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleChangeSubmitted = (created: ChangeRequest) => {
    setChangeRequests(prev => {
      const next = [...prev, created];
      setCachedChangeRequests(next);
      return next;
    });
    setSuggestEditPerson(null);
    setSuggestRelativeForId(null);
    setSuggestNewOpen(false);
    showToast(t.changes.submitSuccessToast);
  };

  const loadGraph = () => {
    setLoadError(null);
    void fetchGoogleSheetBundle()
      .then(bundle => {
        setLiveGraph(bundle.graph);
        setChangeRequests(bundle.changeRequests);
      })
      .catch(error => {
        setLiveGraph(current => {
          if (!current) setLoadError(friendlyGraphLoadError(error, locale));
          return current;
        });
      });
  };
  useEffect(() => {
    const cachedGraph = getCachedGoogleSheetGraph();
    if (cachedGraph) setLiveGraph(cachedGraph);
    const cachedRequests = getCachedChangeRequests();
    if (cachedRequests.length > 0) setChangeRequests(cachedRequests);
    loadGraph();
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const wantsManage = Boolean(params?.has("manage") || params?.has("admin"));
    fetch("/api/manage")
      .then(res => (res.ok ? res.json() : { authorized: false }))
      .then((json: { authorized?: boolean }) => {
        if (json.authorized) {
          setCanEdit(true);
        } else if (wantsManage) {
          setManagePasswordOpen(true);
        }
      })
      .catch(() => {
        if (wantsManage) setManagePasswordOpen(true);
      });
    if (params) {
      const legacyView = parseLegacyViewParam(params.get("view"));
      if (legacyView && pathname === "/") {
        const nextParams = new URLSearchParams(params);
        nextParams.delete("view");
        const nextSearch = nextParams.toString();
        const target = `${pathForView(legacyView)}${nextSearch ? `?${nextSearch}` : ""}`;
        router.replace(target as Parameters<typeof router.replace>[0]);
      }
      const modal = params.get("modal");
      if (modal === "relation") setRelationshipFinderOpen(true);
      else if (modal === "events") setCalendarOpen(true);
      else if (modal === "help") setHelpOpen(true);
      else if (modal === "search") setMobileSearchOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!graph) return;
    const urlPersonParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("person") : null;
    if (didInitialFocus.current && (!urlPersonParam || urlPersonParam === lastFocusedPersonParam.current)) {
      return;
    }

    const person = (urlPersonParam && findPersonInGraph(graph, urlPersonParam)) ||
      graph.people.find(candidate => candidate.name.trim() === "יצחק אילון") ||
      graph.people[0];
    if (!person) return;

    requestMapFocus({ personId: person.id, openInspector: false });
    if (urlPersonParam) {
      setSelectedId(person.id);
    }
    setExplorerPersonId(person.id);
    lastFocusedPersonParam.current = urlPersonParam;
    didInitialFocus.current = true;
  }, [graph]);

  useEffect(() => {
    // Back/forward: make the open card match the URL. A history entry
    // without a person closes the card; one with a person opens it.
    const handleUrlChange = () => {
      if (!graph) return;
      const urlPersonParam = new URLSearchParams(window.location.search).get("person");
      if (urlPersonParam) {
        if (urlPersonParam === selectedId) return;
        const person = findPersonInGraph(graph, urlPersonParam);
        if (person) {
          requestMapFocus({ personId: person.id, openInspector: false });
          setSelectedId(person.id);
          setExplorerPersonId(person.id);
          lastFocusedPersonParam.current = urlPersonParam;
        }
      } else if (selectedId) {
        setSelectedId(null);
        lastFocusedPersonParam.current = null;
      }
    };
    window.addEventListener("popstate", handleUrlChange);
    return () => window.removeEventListener("popstate", handleUrlChange);
  }, [graph, selectedId]);

  // Keep the address bar on the open card: every open card has a unique,
  // shareable URL (?person=<id>). pushState so the back button steps
  // through previously viewed cards; the popstate handler above reopens
  // them. Skipped until the initial focus ran, so a shared link opened
  // fresh is not stripped before it is read.
  useEffect(() => {
    if (typeof window === "undefined" || !didInitialFocus.current) return;
    if (suppressNextPersonUrlSync.current) {
      suppressNextPersonUrlSync.current = false;
      return;
    }
    const url = new URL(window.location.href);
    const current = url.searchParams.get("person");
    if (selectedId === current) return;
    if (selectedId) url.searchParams.set("person", selectedId);
    else url.searchParams.delete("person");
    window.history.pushState(null, "", url.toString());
    lastFocusedPersonParam.current = selectedId;
  }, [selectedId]);

  const activeGraph = graph ?? { people: [], relationships: [] };
  const personStats = useMemo(() => {
    const children = new Map<string, string[]>();
    activeGraph.people.forEach(person => children.set(person.id, []));
    activeGraph.relationships.filter(r => r.type === "parent").forEach(r => children.get(r.sourceId)?.push(r.targetId));
    const memo = new Map<string, Set<string>>();
    const collect = (id: string, visiting = new Set<string>()): Set<string> => {
      const cached = memo.get(id);
      if (cached) return cached;
      if (visiting.has(id)) return new Set();
      const nextVisiting = new Set(visiting).add(id);
      const result = new Set<string>();
      for (const childId of children.get(id) ?? []) {
        result.add(childId);
        collect(childId, nextVisiting).forEach(descendantId => result.add(descendantId));
      }
      memo.set(id, result);
      return result;
    };
    return new Map(activeGraph.people.map(person => [person.id, { children: children.get(person.id)?.length ?? 0, descendants: collect(person.id).size }]));
  }, [activeGraph]);

  const marriageDatesByPerson = useMemo(() => {
    const dates = new Map<string, string>();
    for (const relationship of activeGraph.relationships) {
      if (relationship.type !== "spouse" || !relationship.hebrewMarriageDate) continue;
      if (!dates.has(relationship.sourceId)) dates.set(relationship.sourceId, relationship.hebrewMarriageDate);
      if (!dates.has(relationship.targetId)) dates.set(relationship.targetId, relationship.hebrewMarriageDate);
    }
    return dates;
  }, [activeGraph]);

  const currentMonthEvents = useMemo(() => monthlyEvents(activeGraph, new Date(), locale), [activeGraph, locale]);

  const isDataReady = Boolean(graph && liveGraph);
  const [splashVisible, setSplashVisible] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  useEffect(() => {
    if (!isDataReady) {
      setSplashVisible(true);
      setSplashExiting(false);
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSplashVisible(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setSplashExiting(true));
    const timer = window.setTimeout(() => setSplashVisible(false), 360);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [isDataReady]);

  let mainApp: ReactNode = null;
  if (graph && liveGraph) {
  const selected = graph.people.find(p => p.id === selectedId);
  const trimmedQuery = query.trim();
  const lowerQuery = trimmedQuery.toLowerCase();
  const matches = trimmedQuery.length >= 1
    ? graph.people
        .filter(p => personSearchText(p).toLowerCase().includes(lowerQuery))
        .slice(0, 8)
    : [];

  const savePerson = (person: Person) => {
    const existing = liveGraph.people.find(p => p.id === person.id);
    const next = { ...liveGraph, people: liveGraph.people.map(p => p.id === person.id ? person : p) };
    setLiveGraph(next);
    setSelectedId(null);
    if (existing) {
      const patch = computePersonPatch(existing, person);
      if (Object.keys(patch).length > 0) {
        void applyDirectAdminChange({
          action: "update_person",
          targetId: person.id,
          submittedBy: "מנהל",
          payload: { patch },
        })
          .then(res => {
            setLiveGraph(res.graph);
            setChangeRequests(res.changeRequests);
          })
          .catch(() => persistGraph(next));
        return;
      }
    }
    void persistGraph(next);
  };

  const deletePerson = (personId: string) => {
    const next = {
      people: liveGraph.people.filter(person => person.id !== personId),
      relationships: liveGraph.relationships.filter(relationship => relationship.sourceId !== personId && relationship.targetId !== personId),
    };
    setLiveGraph(next);
    setSelectedId(null);
    setFilter(current => current === personId ? null : current);
    void applyDirectAdminChange({
      action: "delete_person",
      targetId: personId,
      submittedBy: "מנהל",
      payload: {},
    })
      .then(res => {
        setLiveGraph(res.graph);
        setChangeRequests(res.changeRequests);
      })
      .catch(() => persistGraph(next));
  };

  const createRelationship = (type: "partner" | "child" | "parent", targetId: string | null, newPerson: NewPersonDetails | null, relationship: RelationshipDetails = {}) => {
    if (!addMemberForId) return;
    const source = liveGraph.people.find(person => person.id === addMemberForId);
    if (!source) return;
    const id = newPerson ? newPersonId() : targetId!;
    const person = newPerson ? { id, familyId: source.familyId, ...newPerson } satisfies Person : null;
    const parentIds = type === "child" ? [source.id, ...spouses(liveGraph, source.id)] : [];
    const relationships = type === "child"
      ? parentIds.map(sourceId => ({ familyId: source.familyId, sourceId, targetId: id, type: "parent" as const }))
      : [type === "partner" ? { familyId: source.familyId, sourceId: source.id, targetId: id, type: "spouse" as const, ...relationship } : { familyId: source.familyId, sourceId: id, targetId: source.id, type: "parent" as const }];
    const next = {
      people: person ? [...liveGraph.people, person] : liveGraph.people,
      relationships: [...liveGraph.relationships.filter(existing => !relationships.some(candidate => existing.sourceId === candidate.sourceId && existing.targetId === candidate.targetId && existing.type === candidate.type)), ...relationships],
    };
    setLiveGraph(next);
    setAddMemberForId(null);
    void applyDirectAdminChange(
      person
        ? {
            action: "create_person",
            targetId: source.id,
            submittedBy: "מנהל",
            payload: { person, relationships },
          }
        : {
            action: "add_relationship",
            targetId: source.id,
            submittedBy: "מנהל",
            payload: { relationships },
          },
    )
      .then(res => {
        setLiveGraph(res.graph);
        setChangeRequests(res.changeRequests);
      })
      .catch(() => persistGraph(next));
  };

  const createStandaloneEntity = (personDetails: NewPersonDetails) => {
    const id = newPersonId();
    const person = { id, familyId: "default", ...personDetails } satisfies Person;
    const next = { ...liveGraph, people: [...liveGraph.people, person] };
    setLiveGraph(next);
    setNewEntityOpen(false);
    void applyDirectAdminChange({
      action: "create_person",
      submittedBy: "מנהל",
      payload: { person },
    })
      .then(res => {
        setLiveGraph(res.graph);
        setChangeRequests(res.changeRequests);
      })
      .catch(() => persistGraph(next));
  };

  const focusOnPerson = (personId: string, openInspector = true, clearPerson = false) => {
    setFilter(null);
    navigateToView("canvas", { clearPerson });
    setExplorerPersonId(personId);
    requestMapFocus({ personId, openInspector });
  };

  const openRelationshipFinder = (fromId?: string | null, toId?: string | null) => {
    setRelationshipInitialIds({ fromId: fromId ?? null, toId: toId ?? null });
    setRelationshipFinderOpen(true);
  };

  const showRelationshipPathOnMap = (result: RelationshipResult) => {
    if (!result.connected || result.path.length === 0) return;
    const personIds = new Set(result.path.map(person => person.id));
    const edgeKeys = new Set<string>();
    for (const step of result.steps) {
      edgeKeys.add(`${step.fromId}|${step.toId}`);
      edgeKeys.add(`${step.toId}|${step.fromId}`);
    }
    setFilter(null);
    navigateToView("canvas", { clearPerson: true });
    setSelectedId(null);
    setHighlightedPath({
      fromId: result.fromPerson.id,
      toId: result.toPerson.id,
      personIds,
      edgeKeys,
      summary: result.summary,
    });
    requestMapFocus({ pathIds: [...personIds], openInspector: false });
  };

  const selectSearchMatch = (personId: string) => {
    setExplorerPersonId(personId);
    if (viewMode === "canvas") {
      focusOnPerson(personId, true);
    } else {
      setSelectedId(personId);
    }
    setQuery("");
  };

  const leaveManageMode = () => {
    setCanEdit(false);
    void fetch("/api/manage", { method: "DELETE" });
  };

  mainApp = <main className="app-shell">
    <header className="topbar">
      <div className="topbar-right">
        <div className="brand-row">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true"><UiIcon name="tree" size="lg" eager /></span>
            <div className="brand-text">
              <span className="brand-title">{t.brand.title}</span>
              <small className="brand-subtitle">{t.brand.subtitleCount(graph.people.length)}</small>
            </div>
            {canEdit && <span className="status">{t.brand.editing}</span>}
          </div>

          <div className="mobile-header-actions">
            <LanguageToggle />
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={() => setMobileSearchOpen(true)}
              aria-label={t.topbar.mobileSearchAria}
            >
              🔍
            </button>
            <button
              type="button"
              className="mobile-icon-btn mobile-events-btn"
              onClick={() => setCalendarOpen(true)}
              aria-label={t.topbar.mobileEventsAria}
            >
              <UiIcon name="birthday" size="sm" eager />
              {currentMonthEvents.length > 0 && <span className="mobile-icon-badge">{currentMonthEvents.length}</span>}
            </button>
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={() => setMobileMoreOpen(true)}
              aria-label={t.topbar.mobileMoreAria}
            >
              ⋯
            </button>
          </div>
        </div>

        <nav
          className="view-switcher"
          aria-label={t.nav.ariaLabel}
          onWheel={e => {
            if (e.deltaY !== 0 && e.currentTarget.scrollWidth > e.currentTarget.clientWidth) {
              e.currentTarget.scrollBy({ left: -e.deltaY, behavior: "auto" });
            }
          }}
        >
          <Link
            href={tabHref("canvas")}
            prefetch
            className={`view-tab ${viewMode === "canvas" ? "active" : ""}`}
            aria-current={viewMode === "canvas" ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="tree" size="sm" eager /> <span>{t.nav.canvas}</span>
          </Link>
          <Link
            href={tabHref("explorer")}
            prefetch
            className={`view-tab ${viewMode === "explorer" ? "active" : ""}`}
            aria-current={viewMode === "explorer" ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="explorer" size="sm" eager /> <span>{t.nav.explorer}</span>
          </Link>
          <Link
            href={tabHref("directory")}
            prefetch
            className={`view-tab ${viewMode === "directory" ? "active" : ""}`}
            aria-current={viewMode === "directory" ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="directory" size="sm" eager /> <span>{t.nav.directory}</span>
          </Link>
          <Link
            href={tabHref("world")}
            prefetch
            className={`view-tab ${viewMode === "world" ? "active" : ""}`}
            aria-current={viewMode === "world" ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="world" size="sm" eager /> <span>{t.nav.world}</span>
          </Link>
          <Link
            href={tabHref("research")}
            prefetch
            className={`view-tab ${viewMode === "research" ? "active" : ""}`}
            aria-current={viewMode === "research" ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <ResearchIcon /> <span>{t.nav.research}</span>
          </Link>
          <Link
            href={tabHref("stories")}
            prefetch
            className="view-tab"
            title={t.nav.storiesTooltip}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="stories" size="sm" eager /> <span>{t.nav.stories}</span>
          </Link>
        </nav>
      </div>

      <div className="toolbar">
        <div className="search-container" ref={searchContainerRef}>
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            className="search"
            aria-label={t.search.ariaLabel}
            placeholder={t.search.placeholder}
            value={query}
            onFocus={() => { if (query.trim().length >= 1) setSearchOpen(true); }}
            onChange={e => { setQuery(e.target.value); setSearchHighlightIdx(0); setSearchOpen(true); }}
            onKeyDown={e => {
              if (e.key === "Escape") { setQuery(""); setSearchOpen(false); }
              else if (e.key === "ArrowDown" && matches.length > 0) { e.preventDefault(); setSearchHighlightIdx(i => (i + 1) % matches.length); setSearchOpen(true); }
              else if (e.key === "ArrowUp" && matches.length > 0) { e.preventDefault(); setSearchHighlightIdx(i => (i - 1 + matches.length) % matches.length); setSearchOpen(true); }
              else if (e.key === "Enter" && matches[searchHighlightIdx]) { e.preventDefault(); selectSearchMatch(matches[searchHighlightIdx].id); setSearchOpen(false); }
            }}
          />
          {query && <button type="button" className="search-clear" onClick={() => { setQuery(""); setSearchOpen(false); }} aria-label={t.search.clearAriaLabel}><CloseIcon /></button>}
          {searchOpen && matches.length > 0 && (
            <div className="search-dropdown" role="listbox">
              {matches.map((p, index) => {
                const subtitle = searchResultSubtitle(p, graph, locale);
                const prevLast = personPreviousLastName(p, locale);
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={index === searchHighlightIdx}
                    className={`search-result-item ${index === searchHighlightIdx ? "highlighted" : ""}`}
                    onClick={() => { selectSearchMatch(p.id); setSearchOpen(false); }}
                  >
                    <PersonAvatar person={p} size="small" />
                    <div className="search-result-text">
                      <strong>{personName(p, locale)}{prevLast ? ` (${prevLast})` : ""}</strong>
                      {subtitle && <small>{subtitle}</small>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {searchOpen && trimmedQuery.length >= 1 && matches.length === 0 && (
            <div className="search-dropdown search-empty" role="status">
              {t.search.notFound(trimmedQuery)}
            </div>
          )}
        </div>

        <div className="topbar-actions">
          <LanguageToggle />

          {canEdit ? (
            <>
              <button
                type="button"
                className="button events-trigger"
                onClick={() => setReviewQueueOpen(true)}
                title={t.changes.reviewsTitle}
              >
                📋 <span className="btn-label">{t.changes.reviewsBtn}</span>
                {pendingCount > 0 && <span className="events-badge pending-count-badge">{pendingCount}</span>}
              </button>
              <button type="button" className="button primary" onClick={() => setNewEntityOpen(true)}>
                + <span className="btn-label">{t.topbar.newPerson}</span>
              </button>
            </>
          ) : (
            <button type="button" className="button primary" onClick={() => setSuggestNewOpen(true)}>
              + <span className="btn-label">{t.changes.suggestNewPersonBtn}</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              className="button danger"
              onClick={leaveManageMode}
              title={t.topbar.leaveEditTitle}
            >
              {t.topbar.leaveEdit}
            </button>
          )}

          <button
            type="button"
            className="button ghost help-trigger"
            onClick={() => setHelpOpen(true)}
            aria-label={t.topbar.helpAriaLabel}
            title={t.topbar.helpTitle}
          >
            ❓
          </button>

          <button
            type="button"
            className="button relation-trigger"
            onClick={() => openRelationshipFinder()}
            title={t.topbar.relationTitle}
          >
            🔗 <span className="btn-label">{t.topbar.relationBtn}</span>
          </button>

          <button
            type="button"
            className="button events-trigger"
            onClick={() => setCalendarOpen(true)}
            title={t.topbar.eventsTitle}
          >
            <UiIcon name="birthday" size="sm" eager /> <span className="btn-label">{t.topbar.eventsBtn}</span>
            {currentMonthEvents.length > 0 && <span className="events-badge">{currentMonthEvents.length}</span>}
          </button>
        </div>
      </div>
    </header>

    {toastMessage && (
      <div className="toast-banner" role="status">
        <span>{toastMessage}</span>
        <button type="button" className="button ghost small-btn" onClick={() => setToastMessage(null)} aria-label={t.profile.closeAria}><CloseIcon /></button>
      </div>
    )}

    {viewMode === "explorer" && (
      <MobileFamilyTree
        graph={graph}
        initialId={explorerPersonId ?? selectedId ?? undefined}
        canEdit={canEdit}
        pendingPersonIds={pendingPersonIds}
        onSelectPerson={id => { setSelectedId(id); setExplorerPersonId(id); }}
        onAddMember={id => (canEdit ? setAddMemberForId(id) : setSuggestRelativeForId(id))}
        onShowCanvas={id => {
          if (id) focusOnPerson(id, true);
          else navigateToView("canvas");
        }}
      />
    )}

    {viewMode === "directory" && (
      <FamilyDirectoryView
        graph={graph}
        personStats={personStats}
        pendingPersonIds={pendingPersonIds}
        onSelectPerson={id => { setSelectedId(id); setExplorerPersonId(id); }}
        onOpenExplorer={id => { setExplorerPersonId(id); navigateToView("explorer"); }}
        onFocusOnMap={id => focusOnPerson(id, true)}
      />
    )}

    {viewMode === "world" && (
      <WorldBirthMapView
        graph={graph}
        onSelectPerson={id => { setSelectedId(id); setExplorerPersonId(id); }}
        onOpenExplorer={id => { setExplorerPersonId(id); navigateToView("explorer"); }}
        onFocusOnMap={id => focusOnPerson(id, true)}
      />
    )}

    {viewMode === "research" && (
      <ResearchWorkbench
        graph={graph}
        onSelectPerson={id => { setSelectedId(id); setExplorerPersonId(id); }}
        onFocusOnMap={id => focusOnPerson(id, true)}
        onSuggestEdit={person => setSuggestEditPerson(person)}
        onShowPathOnMap={showRelationshipPathOnMap}
      />
    )}

    {viewMode === "canvas" && (
      <TreeMap
        graph={graph}
        personStats={personStats}
        marriageDatesByPerson={marriageDatesByPerson}
        selectedId={selectedId}
        focusRequest={mapFocusRequest}
        filter={filter}
        onSetFilter={personId => {
          setFilter(personId);
          if (personId) requestMapFocus({ fitAll: true });
        }}
        highlightedPath={highlightedPath}
        onClearHighlightedPath={() => setHighlightedPath(null)}
        onOpenRelationshipFinder={openRelationshipFinder}
        onOpenFullProfile={id => {
          setSelectedId(id);
          setExplorerPersonId(id);
        }}
        onAddMember={id => (canEdit ? setAddMemberForId(id) : setSuggestRelativeForId(id))}
        onFocusChange={id => {
          if (id) setExplorerPersonId(id);
        }}
        canEdit={canEdit}
        pendingNewPersonIds={pendingNewPersonIds}
        pendingPersonIds={pendingPersonIds}
        pendingRelationshipKeys={pendingRelationshipKeys}
        viewportWidth={viewportWidth}
        isMobile={isMobile}
        saveError={saveError}
        onClearSaveError={() => setSaveError(null)}
      />
    )}

    {selected && (
      <PersonPanel
        key={selected.id}
        person={selected}
        graph={graph}
        stats={personStats.get(selected.id) ?? { children: 0, descendants: 0 }}
        marriageDate={marriageDatesByPerson.get(selected.id)}
        canEdit={canEdit}
        pendingRequests={pendingByPersonId.get(selected.id)}
        isPendingNew={pendingNewPersonIds.has(selected.id)}
        onClose={() => setSelectedId(null)}
        onDelete={deletePerson}
        onSelectRelative={id => { setSelectedId(id); setExplorerPersonId(id); }}
        onFocusOnMap={() => { focusOnPerson(selected.id, true, true); setSelectedId(null); }}
        onOpenInExplorer={() => { setExplorerPersonId(selected.id); navigateToView("explorer", { clearPerson: true }); setSelectedId(null); }}
        onAddRelative={() => { const id = selected.id; setSelectedId(null); setAddMemberForId(id); }}
        onSuggestEdit={() => { const person = selected; setSelectedId(null); setSuggestEditPerson(person); }}
        onSuggestRelative={() => { const id = selected.id; setSelectedId(null); setSuggestRelativeForId(id); }}
        onOpenReviewQueue={() => { setSelectedId(null); setReviewQueueOpen(true); }}
        onFindRelationship={() => { const id = selected.id; setSelectedId(null); openRelationshipFinder(id); }}
        onFilter={() => {
          setFilter(selected.id);
          navigateToView("canvas", { clearPerson: true });
          setSelectedId(null);
          requestMapFocus({ fitAll: true });
        }}
        onSave={savePerson}
      />
    )}

    {addMemberForId && canEdit && graph.people.find(person => person.id === addMemberForId) && (
      <AddRelationshipPanel
        source={graph.people.find(person => person.id === addMemberForId)!}
        people={graph.people}
        onClose={() => setAddMemberForId(null)}
        onCreate={createRelationship}
      />
    )}

    {newEntityOpen && canEdit && <NewEntityPanel onClose={() => setNewEntityOpen(false)} onCreate={createStandaloneEntity} />}

    {calendarOpen && (
      <HebrewCalendarPanel
        date={calendarDate}
        events={monthlyEvents(graph, calendarDate, locale)}
        graph={graph}
        onChangeMonth={direction => setCalendarDate(current => shiftHebrewMonth(current, direction))}
        onResetToCurrentMonth={() => {
          const now = new Date();
          const currentMonth = currentHebrewMonth(now);
          const date = new Date(now);
          date.setHours(12, 0, 0, 0);
          if (currentHebrewMonth(date) !== currentMonth) date.setDate(date.getDate() + 1);
          setCalendarDate(date);
        }}
        onClose={() => setCalendarOpen(false)}
        onSelectPerson={id => {
          setExplorerPersonId(id);
          if (viewMode === "canvas") focusOnPerson(id);
          setSelectedId(id);
        }}
      />
    )}

    {managePasswordOpen && (
      <ManagePasswordPanel
        onClose={() => setManagePasswordOpen(false)}
        onSuccess={() => { setManagePasswordOpen(false); setCanEdit(true); }}
      />
    )}

    {helpOpen && (
      <QuickHelpPanel
        canEdit={canEdit}
        onClose={() => setHelpOpen(false)}
        onSelectMode={mode => navigateToView(mode)}
        onToggleEdit={() => (canEdit ? leaveManageMode() : setManagePasswordOpen(true))}
      />
    )}

    {relationshipFinderOpen && (
      <RelationshipFinderModal
        graph={graph}
        initialFromId={relationshipInitialIds.fromId}
        initialToId={relationshipInitialIds.toId}
        onClose={() => setRelationshipFinderOpen(false)}
        onSelectPerson={id => {
          setExplorerPersonId(id);
          if (viewMode === "canvas") focusOnPerson(id);
          setSelectedId(id);
        }}
        onShowPathOnMap={showRelationshipPathOnMap}
      />
    )}

    {mobileSearchOpen && (
      <MobileSearchSheet
        graph={graph}
        onClose={() => setMobileSearchOpen(false)}
        onSelectPerson={selectSearchMatch}
      />
    )}

    {mobileMoreOpen && (
      <MobileMoreSheet
        canEdit={canEdit}
        pendingCount={pendingCount}
        onClose={() => setMobileMoreOpen(false)}
        onOpenRelationshipFinder={() => openRelationshipFinder()}
        onOpenNewEntity={() => setNewEntityOpen(true)}
        onOpenSuggestNew={() => setSuggestNewOpen(true)}
        onOpenReviewQueue={() => setReviewQueueOpen(true)}
        onToggleEdit={() => (canEdit ? leaveManageMode() : setManagePasswordOpen(true))}
        onOpenHelp={() => setHelpOpen(true)}
      />
    )}

    {reviewQueueOpen && canEdit && (
      <ChangeReviewPanel
        liveGraph={liveGraph}
        changeRequests={changeRequests}
        onClose={() => setReviewQueueOpen(false)}
        onUpdated={next => {
          setLiveGraph(next.graph);
          setChangeRequests(next.changeRequests);
        }}
      />
    )}

    {suggestEditPerson && (
      <SuggestEditModal
        person={suggestEditPerson}
        onClose={() => setSuggestEditPerson(null)}
        onSubmitted={handleChangeSubmitted}
      />
    )}

    {suggestRelativeForId && graph.people.find(p => p.id === suggestRelativeForId) && (
      <SuggestRelativeModal
        source={graph.people.find(p => p.id === suggestRelativeForId)!}
        graph={graph}
        onClose={() => setSuggestRelativeForId(null)}
        onSubmitted={handleChangeSubmitted}
      />
    )}

    {suggestNewOpen && (
      <SuggestNewPersonModal
        onClose={() => setSuggestNewOpen(false)}
        onSubmitted={handleChangeSubmitted}
      />
    )}

    <MobileBottomNav active={viewMode} />
  </main>;
  }

  return (
    <>
      {mainApp}
      {splashVisible && (
        <LoadingScreen
          error={loadError}
          onRetry={loadGraph}
          exiting={splashExiting}
        />
      )}
    </>
  );
}
