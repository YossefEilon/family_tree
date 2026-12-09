"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { normalizeHebrewPersonName, type Person } from "@/lib/domain";
import { personName, personSearchText } from "@/lib/i18n";
import { useLanguage } from "../language-provider";
import { personMeta } from "../mobile-tree";
import { PersonAvatar } from "../person-avatar";
import { CloseIcon } from "../ui-icon";

function matchesQuery(person: Person, rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return true;
  const hay = personSearchText(person);
  if (hay.toLowerCase().includes(q.toLowerCase())) return true;
  const normQ = normalizeHebrewPersonName(q);
  if (!normQ) return false;
  return normalizeHebrewPersonName(hay).includes(normQ);
}

export interface ResearchPersonPickerProps {
  label: string;
  placeholder: string;
  people: Person[];
  selectedId: string | null;
  excludeId?: string | null;
  onSelect: (id: string | null) => void;
}

export function ResearchPersonPicker({
  label,
  placeholder,
  people,
  selectedId,
  excludeId,
  onSelect,
}: ResearchPersonPickerProps) {
  const { locale } = useLanguage();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedPerson = useMemo(
    () => (selectedId ? people.find(p => p.id === selectedId) ?? null : null),
    [people, selectedId]
  );

  const filtered = useMemo(() => {
    return people
      .filter(p => matchesQuery(p, query))
      .sort((a, b) => {
        if (a.id === excludeId) return 1;
        if (b.id === excludeId) return -1;
        return personName(a, locale).localeCompare(personName(b, locale), locale);
      })
      .slice(0, 14);
  }, [people, query, excludeId, locale]);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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
    <div className="research-picker" ref={containerRef}>
      <span className="research-picker-label">{label}</span>

      {selectedPerson ? (
        <div className="research-picker-selected">
          <PersonAvatar person={selectedPerson} size="small" />
          <div className="research-picker-selected-text">
            <strong>{personName(selectedPerson, locale)}</strong>
            {personMeta(selectedPerson, locale) && (
              <small>{personMeta(selectedPerson, locale)}</small>
            )}
          </div>
          <button
            type="button"
            className="research-picker-clear"
            onClick={() => {
              onSelect(null);
              setQuery("");
              setOpen(true);
            }}
            aria-label={label}
          >
            <CloseIcon />
          </button>
        </div>
      ) : (
        <div className="research-picker-input-wrap">
          <input
            type="text"
            className="research-input"
            placeholder={placeholder}
            value={query}
            aria-label={label}
            aria-expanded={open}
            onFocus={() => setOpen(true)}
            onChange={e => {
              setQuery(e.target.value);
              setHighlightIdx(0);
              setOpen(true);
            }}
            onKeyDown={e => {
              if (e.key === "Escape") {
                setOpen(false);
              } else if (e.key === "ArrowDown" && filtered.length > 0) {
                e.preventDefault();
                setHighlightIdx(i => (i + 1) % filtered.length);
                setOpen(true);
              } else if (e.key === "ArrowUp" && filtered.length > 0) {
                e.preventDefault();
                setHighlightIdx(i => (i - 1 + filtered.length) % filtered.length);
                setOpen(true);
              } else if (e.key === "Enter" && filtered[highlightIdx]) {
                e.preventDefault();
                choose(filtered[highlightIdx].id);
              }
            }}
          />
          {open && filtered.length > 0 && (
            <div className="research-picker-dropdown" role="listbox">
              {filtered.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={idx === highlightIdx}
                  className={`research-picker-option${idx === highlightIdx ? " highlighted" : ""}`}
                  onClick={() => choose(p.id)}
                >
                  <PersonAvatar person={p} size="small" />
                  <div className="research-picker-option-text">
                    <strong>{personName(p, locale)}</strong>
                    {personMeta(p, locale) && <small>{personMeta(p, locale)}</small>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
