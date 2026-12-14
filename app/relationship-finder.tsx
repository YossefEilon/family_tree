"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type FamilyGraph, type Person } from "@/lib/domain";
import { personName, personPreviousLastName } from "@/lib/i18n";
import { findRelationship, type RelationshipResult } from "@/lib/relationship";
import { buildRelationshipSharePayload, copyTextToClipboard } from "@/lib/relationship-share";
import { scorePersonSearch } from "@/lib/search";
import { useLanguage } from "./language-provider";
import { Avatar, personMeta } from "./mobile-tree";
import { UiIcon } from "./ui-icon";

function PersonPickerField({
  label,
  placeholder,
  people,
  selectedId,
  otherSelectedId,
  autoFocus,
  onSelect,
}: {
  label: string;
  placeholder: string;
  people: Person[];
  selectedId: string | null;
  otherSelectedId: string | null;
  autoFocus?: boolean;
  onSelect: (id: string | null) => void;
}) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedPerson = useMemo(
    () => (selectedId ? people.find(person => person.id === selectedId) ?? null : null),
    [people, selectedId]
  );

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    const scored = people
      .map(person => ({ person, score: trimmed ? scorePersonSearch(person, trimmed) : 1 }))
      .filter(entry => entry.score > 0);
    return scored
      .sort((a, b) => {
        if (a.person.id === otherSelectedId) return 1;
        if (b.person.id === otherSelectedId) return -1;
        if (trimmed && b.score !== a.score) return b.score - a.score;
        return personName(a.person, locale).localeCompare(personName(b.person, locale), locale);
      })
      .slice(0, 12)
      .map(entry => entry.person);
  }, [people, query, otherSelectedId, locale]);

  useEffect(() => {
    const handleOutside = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const choose = (id: string) => {
    onSelect(id);
    setQuery("");
    setOpen(false);
    setHighlightIdx(0);
  };

  return (
    <div className="rel-picker" ref={containerRef}>
      <span className="rel-picker-label">{label}</span>

      {selectedPerson ? (
        <div className={`rel-picker-selected ${selectedPerson.gender}`}>
          <Avatar person={selectedPerson} size="small" />
          <div className="rel-picker-selected-text">
            <strong>{personName(selectedPerson, locale)}</strong>
            {personMeta(selectedPerson, locale) && <small>{personMeta(selectedPerson, locale)}</small>}
          </div>
          <button
            type="button"
            className="rel-picker-clear"
            onClick={() => {
              onSelect(null);
              setQuery("");
              setOpen(true);
            }}
            aria-label={t.relationshipFinder.changePersonAria(label)}
            title={t.relationshipFinder.changePersonTitle}
          >
            ✕
          </button>
        </div>
      ) : (
        <div className="rel-picker-input-wrap">
          <span className="rel-picker-search-icon" aria-hidden="true"><UiIcon name="research" size="xs" /></span>
          <input
            type="text"
            className="rel-picker-input"
            autoFocus={autoFocus}
            placeholder={placeholder}
            value={query}
            aria-label={label}
            aria-expanded={open}
            onFocus={() => setOpen(true)}
            onChange={event => {
              setQuery(event.target.value);
              setHighlightIdx(0);
              setOpen(true);
            }}
            onKeyDown={event => {
              if (event.key === "Escape") {
                setOpen(false);
              } else if (event.key === "ArrowDown" && filtered.length > 0) {
                event.preventDefault();
                setOpen(true);
                setHighlightIdx(index => (index + 1) % filtered.length);
              } else if (event.key === "ArrowUp" && filtered.length > 0) {
                event.preventDefault();
                setOpen(true);
                setHighlightIdx(index => (index - 1 + filtered.length) % filtered.length);
              } else if (event.key === "Enter" && filtered[highlightIdx]) {
                event.preventDefault();
                choose(filtered[highlightIdx].id);
              }
            }}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => { setQuery(""); setHighlightIdx(0); }}
              aria-label={t.search.clearAriaLabel}
            >
              ✕
            </button>
          )}

          {open && (
            <div className="rel-picker-dropdown" role="listbox" aria-label={t.relationshipFinder.listAria(label)}>
              {filtered.length === 0 ? (
                <div className="rel-picker-empty">{t.search.notFound(query.trim())}</div>
              ) : (
                filtered.map((person, index) => {
                  const prevLast = personPreviousLastName(person, locale);
                  const meta = personMeta(person, locale);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      role="option"
                      aria-selected={index === highlightIdx}
                      className={`search-result-item ${index === highlightIdx ? "highlighted" : ""}`}
                      onClick={() => choose(person.id)}
                    >
                      <Avatar person={person} size="small" />
                      <div className="search-result-text">
                        <strong>
                          {personName(person, locale)}
                          {prevLast ? ` (${prevLast})` : ""}
                        </strong>
                        {meta && <small>{meta}</small>}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function RelationshipFinderModal({
  graph,
  fromId,
  toId,
  myPersonId,
  onChangePair,
  onClose,
  onSelectPerson,
  onShowPathOnMap,
}: {
  graph: FamilyGraph;
  fromId: string | null;
  toId: string | null;
  myPersonId?: string | null;
  onChangePair: (next: { fromId: string | null; toId: string | null }) => void;
  onClose: () => void;
  onSelectPerson: (id: string) => void;
  onShowPathOnMap: (result: RelationshipResult) => void;
}) {
  const { locale, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);

  useEffect(() => {
    setCopied(false);
  }, [fromId, toId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const result = useMemo(() => {
    if (!fromId || !toId) return null;
    return findRelationship(graph, fromId, toId, locale);
  }, [graph, fromId, toId, locale]);

  const swapPeople = () => {
    onChangePair({ fromId: toId, toId: fromId });
  };

  const shareRelationship = async () => {
    if (!result || result.samePerson || typeof window === "undefined") return;
    const { title, text, url } = buildRelationshipSharePayload(result, window.location.href, locale);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }
    const ok = await copyTextToClipboard(`${text}\n${url}`);
    if (!ok) {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="overlay"
      role="presentation"
      onPointerDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="panel relationship-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="relationship-finder-title"
      >
        <div className="panel-header calendar-panel-header">
          <div className="calendar-panel-title-wrap">
            <span className="calendar-title-badge" aria-hidden="true">🔗</span>
            <div>
              <h2 id="relationship-finder-title">{t.relationshipFinder.title}</h2>
              <p className="calendar-panel-subtitle">{t.relationshipFinder.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            className="button ghost close-btn"
            aria-label={t.relationshipFinder.closeAria}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="rel-pickers-row">
          <PersonPickerField
            label={t.relationshipFinder.person1}
            placeholder={t.relationshipFinder.person1Placeholder}
            people={graph.people}
            selectedId={fromId}
            otherSelectedId={toId}
            autoFocus={!fromId}
            onSelect={nextFromId => onChangePair({ fromId: nextFromId, toId })}
          />

          <button
            type="button"
            className="rel-swap-btn"
            onClick={swapPeople}
            disabled={!fromId && !toId}
            aria-label={t.relationshipFinder.swapAria}
            title={t.relationshipFinder.swapTitle}
          >
            ⇄
          </button>

          <PersonPickerField
            label={t.relationshipFinder.person2}
            placeholder={t.relationshipFinder.person2Placeholder}
            people={graph.people}
            selectedId={toId}
            otherSelectedId={fromId}
            autoFocus={Boolean(fromId) && !toId}
            onSelect={nextToId => onChangePair({ fromId, toId: nextToId })}
          />
        </div>

        {myPersonId && fromId !== myPersonId && toId !== myPersonId && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: "-6px", marginBottom: "8px" }}>
            <button
              type="button"
              className="button small-btn ghost"
              onClick={() => {
                if (!fromId) onChangePair({ fromId: myPersonId, toId });
                else if (!toId) onChangePair({ fromId, toId: myPersonId });
                else onChangePair({ fromId: myPersonId, toId });
              }}
            >
              👤 {t.perspective.pickMeInRelationBtn}
            </button>
          </div>
        )}

        {!fromId || !toId ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🧬</span>
            <h3>{t.relationshipFinder.emptyTitle}</h3>
            <p>{t.relationshipFinder.emptyDesc}</p>
          </div>
        ) : result?.samePerson ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🪞</span>
            <h3>{t.relationshipFinder.sameTitle}</h3>
            <p>
              {t.relationshipFinder.sameDescPrefix}
              <strong>{personName(result.fromPerson, locale)}</strong>
              {t.relationshipFinder.sameDescSuffix}
            </p>
          </div>
        ) : result && !result.connected ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🌿</span>
            <h3>{t.relationshipFinder.notConnectedTitle}</h3>
            <p>{result.summary}{t.relationshipFinder.notConnectedSuffix}</p>
            <div className="rel-result-actions">
              <button
                type="button"
                className="button"
                aria-label={t.relationshipFinder.shareAria}
                onClick={shareRelationship}
              >
                {copied ? t.relationshipFinder.copied : t.relationshipFinder.share}
              </button>
              <button type="button" className="button" onClick={onClose}>
                {t.relationshipFinder.close}
              </button>
            </div>
          </div>
        ) : result ? (
          <div className="rel-result-area">
            <div className={`rel-result-card ${result.isBloodRelation ? "blood" : "marriage"}`}>
              <span className="rel-result-badge">{result.relationLabel}</span>
              <h3 className="rel-result-summary">{result.summary}</h3>
              {result.reverseSummary && (
                <p className="rel-result-reverse">{t.relationshipFinder.reversePrefix}{result.reverseSummary}</p>
              )}

              <div className="rel-meta-chips">
                <span className={`rel-meta-chip ${result.isBloodRelation ? "blood" : "marriage"}`}>
                  {result.isBloodRelation ? t.relationshipFinder.bloodChip : t.relationshipFinder.marriageChip}
                </span>
                <span className="rel-meta-chip">
                  {t.relationshipFinder.stepsCount(result.steps.length)}
                </span>
                {result.commonAncestors.length > 0 && (
                  <span className="rel-meta-chip ancestor">
                    🌳 {t.relationshipFinder.commonAncestor(result.commonAncestors.length)}:{" "}
                    {result.commonAncestors.map(ancestor => personName(ancestor, locale)).join(t.search.andJoiner)}
                  </span>
                )}
              </div>
            </div>

            <div className="rel-chain-section">
              <h4>{t.relationshipFinder.chainHeading}</h4>
              <ol className="rel-chain">
                {result.path.map((person, index) => {
                  const step = result.steps[index];
                  const isEndpoint = index === 0 || index === result.path.length - 1;
                  const pName = personName(person, locale);
                  const meta = personMeta(person, locale);
                  return (
                    <li key={person.id} className="rel-chain-item">
                      <button
                        type="button"
                        className={`rel-chain-person ${isEndpoint ? "endpoint" : ""} ${person.gender}`}
                        onClick={() => {
                          onSelectPerson(person.id);
                          onClose();
                        }}
                        title={t.calendar.openCardTitle(pName)}
                      >
                        <Avatar person={person} size="small" />
                        <div className="rel-chain-person-text">
                          <strong>{pName}</strong>
                          {meta && <small>{meta}</small>}
                        </div>
                      </button>

                      {step && (
                        <div className={`rel-chain-connector ${step.direction}`} aria-hidden="true">
                          <span className="rel-chain-line" />
                          <span className="rel-chain-label">{step.edgeLabel}</span>
                          <span className="rel-chain-arrow">↓</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="rel-result-actions">
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  onShowPathOnMap(result);
                  onClose();
                }}
              >
                {t.relationshipFinder.showOnMap}
              </button>
              <button
                type="button"
                className="button"
                aria-label={t.relationshipFinder.shareAria}
                onClick={shareRelationship}
              >
                {copied ? t.relationshipFinder.copied : t.relationshipFinder.share}
              </button>
              <button type="button" className="button" onClick={onClose}>
                {t.relationshipFinder.close}
              </button>
            </div>
          </div>
        ) : null}
      </section>
      {copied && (
        <div className="toast-banner" role="status">
          <span>{t.relationshipFinder.copied}</span>
        </div>
      )}
    </div>
  );
}
