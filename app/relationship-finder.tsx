"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { normalizeHebrewPersonName, type FamilyGraph, type Person } from "@/lib/domain";
import { findRelationship, type RelationshipResult } from "@/lib/relationship";
import { Avatar, personMeta } from "./mobile-tree";

function matchesPersonQuery(person: Person, rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return true;
  const hay = [person.name, person.previousLastName, person.role, person.birthCountry]
    .filter(Boolean)
    .join(" ");
  if (hay.includes(q)) return true;
  const normQ = normalizeHebrewPersonName(q);
  if (!normQ) return false;
  return normalizeHebrewPersonName(hay).includes(normQ);
}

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
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedPerson = useMemo(
    () => (selectedId ? people.find(person => person.id === selectedId) ?? null : null),
    [people, selectedId]
  );

  const filtered = useMemo(() => {
    const matches = people.filter(person => matchesPersonQuery(person, query));
    return matches
      .sort((a, b) => {
        if (a.id === otherSelectedId) return 1;
        if (b.id === otherSelectedId) return -1;
        return a.name.localeCompare(b.name, "he");
      })
      .slice(0, 12);
  }, [people, query, otherSelectedId]);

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
            <strong>{selectedPerson.name}</strong>
            {personMeta(selectedPerson) && <small>{personMeta(selectedPerson)}</small>}
          </div>
          <button
            type="button"
            className="rel-picker-clear"
            onClick={() => {
              onSelect(null);
              setQuery("");
              setOpen(true);
            }}
            aria-label={`החלפת ${label}`}
            title="החלפת אדם"
          >
            ✕
          </button>
        </div>
      ) : (
        <div className="rel-picker-input-wrap">
          <span className="rel-picker-search-icon" aria-hidden="true">🔍</span>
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
              aria-label="ניקוי חיפוש"
            >
              ✕
            </button>
          )}

          {open && (
            <div className="rel-picker-dropdown" role="listbox" aria-label={`רשימת בחירה עבור ${label}`}>
              {filtered.length === 0 ? (
                <div className="rel-picker-empty">לא נמצא בן משפחה בשם &ldquo;{query.trim()}&rdquo;</div>
              ) : (
                filtered.map((person, index) => (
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
                        {person.name}
                        {person.previousLastName ? ` (${person.previousLastName})` : ""}
                      </strong>
                      {personMeta(person) && <small>{personMeta(person)}</small>}
                    </div>
                  </button>
                ))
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
  initialFromId,
  initialToId,
  onClose,
  onSelectPerson,
  onShowPathOnMap,
}: {
  graph: FamilyGraph;
  initialFromId?: string | null;
  initialToId?: string | null;
  onClose: () => void;
  onSelectPerson: (id: string) => void;
  onShowPathOnMap: (result: RelationshipResult) => void;
}) {
  const [fromId, setFromId] = useState<string | null>(initialFromId ?? null);
  const [toId, setToId] = useState<string | null>(initialToId ?? null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const result = useMemo(() => {
    if (!fromId || !toId) return null;
    return findRelationship(graph, fromId, toId);
  }, [graph, fromId, toId]);

  const swapPeople = () => {
    setFromId(toId);
    setToId(fromId);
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
              <h2 id="relationship-finder-title">בדיקת קשר משפחתי</h2>
              <p className="calendar-panel-subtitle">בחרו שני בני משפחה כדי לגלות את הקשר והמסלול ביניהם</p>
            </div>
          </div>
          <button
            type="button"
            className="button ghost close-btn"
            aria-label="סגירת חלון בדיקת קשר"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="rel-pickers-row">
          <PersonPickerField
            label="אדם ראשון"
            placeholder="חפשו אדם ראשון לפי שם…"
            people={graph.people}
            selectedId={fromId}
            otherSelectedId={toId}
            autoFocus={!fromId}
            onSelect={setFromId}
          />

          <button
            type="button"
            className="rel-swap-btn"
            onClick={swapPeople}
            disabled={!fromId && !toId}
            aria-label="החלפת כיוון בין שני האנשים"
            title="החלפת כיוון (א׳ ⇄ ב׳)"
          >
            ⇄
          </button>

          <PersonPickerField
            label="אדם שני"
            placeholder="חפשו אדם שני לפי שם…"
            people={graph.people}
            selectedId={toId}
            otherSelectedId={fromId}
            autoFocus={Boolean(fromId) && !toId}
            onSelect={setToId}
          />
        </div>

        {!fromId || !toId ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🧬</span>
            <h3>בחרו שני אנשים מהעץ</h3>
            <p>המערכת תמצא את הקשר הקצר ביותר ביניהם — בקרבת דם או בנישואין — ותציג את המסלול צעד אחר צעד.</p>
          </div>
        ) : result?.samePerson ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🪞</span>
            <h3>זהו אותו אדם</h3>
            <p>בחרתם את <strong>{result.fromPerson.name}</strong> בשני השדות. בחרו אדם אחר כדי לבדוק את הקשר המשפחתי.</p>
          </div>
        ) : result && !result.connected ? (
          <div className="rel-placeholder">
            <span className="rel-placeholder-icon" aria-hidden="true">🌿</span>
            <h3>לא נמצא קשר מתועד</h3>
            <p>{result.summary}. ייתכן שאחד מהם שייך לענף נפרד שטרם חובר לעץ.</p>
          </div>
        ) : result ? (
          <div className="rel-result-area">
            <div className={`rel-result-card ${result.isBloodRelation ? "blood" : "marriage"}`}>
              <span className="rel-result-badge">{result.relationLabel}</span>
              <h3 className="rel-result-summary">{result.summary}</h3>
              {result.reverseSummary && (
                <p className="rel-result-reverse">ובכיוון ההפוך: {result.reverseSummary}</p>
              )}

              <div className="rel-meta-chips">
                <span className={`rel-meta-chip ${result.isBloodRelation ? "blood" : "marriage"}`}>
                  {result.isBloodRelation ? "🩸 קרבת דם" : "💍 קרבת נישואין"}
                </span>
                <span className="rel-meta-chip">
                  {result.steps.length === 1 ? "צעד אחד" : `${result.steps.length} צעדים`}
                </span>
                {result.commonAncestors.length > 0 && (
                  <span className="rel-meta-chip ancestor">
                    🌳 {result.commonAncestors.length === 1 ? "קדמון משותף" : "קדמונים משותפים"}:{" "}
                    {result.commonAncestors.map(ancestor => ancestor.name).join(" ו-")}
                  </span>
                )}
              </div>
            </div>

            <div className="rel-chain-section">
              <h4>מסלול הקשר צעד אחר צעד</h4>
              <ol className="rel-chain">
                {result.path.map((person, index) => {
                  const step = result.steps[index];
                  const isEndpoint = index === 0 || index === result.path.length - 1;
                  return (
                    <li key={person.id} className="rel-chain-item">
                      <button
                        type="button"
                        className={`rel-chain-person ${isEndpoint ? "endpoint" : ""} ${person.gender}`}
                        onClick={() => {
                          onSelectPerson(person.id);
                          onClose();
                        }}
                        title={`פתיחת כרטיס של ${person.name}`}
                      >
                        <Avatar person={person} size="small" />
                        <div className="rel-chain-person-text">
                          <strong>{person.name}</strong>
                          {personMeta(person) && <small>{personMeta(person)}</small>}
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
                🌳 הצג מסלול על המפה
              </button>
              <button type="button" className="button" onClick={onClose}>
                סגירה
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
