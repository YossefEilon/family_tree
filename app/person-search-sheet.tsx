"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ageLabel, isBirthdayInCurrentHebrewMonth, type FamilyGraph, type Person } from "@/lib/domain";
import { personName, personPreviousLastName, personRole, translations, type Locale } from "@/lib/i18n";
import { computeQuickSuggestions } from "@/lib/perspective";
import { searchPeople } from "@/lib/search";
import { useLanguage } from "./language-provider";
import { relativesOf } from "./mobile-tree";
import { PersonAvatar } from "./person-avatar";
import { CloseIcon, UiIcon } from "./ui-icon";

export function searchResultSubtitle(person: Person, graph: FamilyGraph, locale: Locale): string | undefined {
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

export default function PersonSearchSheet({
  graph,
  myPersonId,
  onClose,
  onSelectPerson,
  title,
  placeholder,
  extraAction,
}: {
  graph: FamilyGraph;
  myPersonId?: string | null;
  onClose: () => void;
  onSelectPerson: (id: string) => void;
  title?: string;
  placeholder?: string;
  extraAction?: { label: string; onClick: () => void };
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
    return searchPeople(graph.people, trimmed, 20);
  }, [graph.people, trimmed]);

  const quickSuggestions = useMemo(
    () => computeQuickSuggestions(graph, myPersonId, 6),
    [graph, myPersonId]
  );

  return (
    <div className="overlay overlay-mobile-sheet" role="presentation" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="panel mobile-search-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-search-title">
        <div className="panel-header">
          <h2 id="mobile-search-title">{title ?? t.search.mobileTitle}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {extraAction && (
              <button
                type="button"
                className="button small-btn ghost"
                onClick={() => {
                  extraAction.onClick();
                  onClose();
                }}
              >
                {extraAction.label}
              </button>
            )}
            <button type="button" className="button ghost close-btn" onClick={onClose} aria-label={t.profile.closeAria}><CloseIcon /></button>
          </div>
        </div>

        <div className="mobile-search-input-wrap">
          <span className="search-icon" aria-hidden="true"><UiIcon name="research" size="xs" /></span>
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            className="search mobile-sheet-search-input"
            placeholder={placeholder ?? t.search.mobilePlaceholder}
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
