"use client";

import { useEffect, useState } from "react";
import { spouses, type FamilyGraph, type Person, type Relationship } from "@/lib/domain";
import { computePersonPatch, type ChangeRequest } from "@/lib/changes";
import { submitChangeRequest } from "@/lib/google-sheet";
import { personName } from "@/lib/i18n";
import { useLanguage } from "./language-provider";

const SUBMITTER_STORAGE_KEY = "family_tree_submitter_name";

function loadSavedSubmitter(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(SUBMITTER_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function saveSubmitter(name: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUBMITTER_STORAGE_KEY, name.trim());
  } catch {
    // ignore storage errors
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

type DraftFields = {
  name: string;
  nameEn?: string;
  previousLastName?: string;
  previousLastNameEn?: string;
  role?: string;
  roleEn?: string;
  gender: "male" | "female" | "neutral";
  isAlive: boolean;
  birthDate?: string;
  birthYear?: number;
  hebrewBirthDate?: string;
  deathYear?: number;
  hebrewDeathDate?: string;
  birthCountry?: string;
  birthCountryEn?: string;
  burialPlace?: string;
  burialPlaceEn?: string;
  lifeStory?: string;
  lifeStoryEn?: string;
  profileImageUrl?: string;
};

function cleanDraftToPerson(id: string, familyId: string, draft: DraftFields): Person {
  const birthDate = draft.birthDate?.trim() || undefined;
  const birthYearFromDate = birthDate?.match(/^(\d{4})-/)?.[1];
  const birthYear = draft.birthYear ?? (birthYearFromDate ? Number(birthYearFromDate) : undefined);
  const deathYear = draft.isAlive ? undefined : draft.deathYear;

  return {
    id,
    familyId,
    name: draft.name.trim(),
    nameEn: draft.nameEn?.trim() || undefined,
    previousLastName: draft.previousLastName?.trim() || undefined,
    previousLastNameEn: draft.previousLastNameEn?.trim() || undefined,
    role: draft.role?.trim() || undefined,
    roleEn: draft.roleEn?.trim() || undefined,
    gender: draft.gender,
    isAlive: draft.isAlive,
    birthDate,
    birthYear,
    hebrewBirthDate: draft.hebrewBirthDate?.trim() || undefined,
    deathYear,
    hebrewDeathDate: draft.isAlive ? undefined : (draft.hebrewDeathDate?.trim() || undefined),
    birthCountry: draft.birthCountry?.trim() || undefined,
    birthCountryEn: draft.birthCountryEn?.trim() || undefined,
    burialPlace: draft.isAlive ? undefined : (draft.burialPlace?.trim() || undefined),
    burialPlaceEn: draft.isAlive ? undefined : (draft.burialPlaceEn?.trim() || undefined),
    lifeStory: draft.lifeStory?.trim() || undefined,
    lifeStoryEn: draft.lifeStoryEn?.trim() || undefined,
    profileImageUrl: draft.profileImageUrl?.trim() || undefined,
  };
}

function SimplePersonFields({
  draft,
  onChange,
}: {
  draft: DraftFields;
  onChange: <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => void;
}) {
  const { t } = useLanguage();
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="suggest-fields-stack">
      <div className="form-grid">
        <label className="field">
          <span>{t.changes.fieldLabels.name} *</span>
          <input
            type="text"
            value={draft.name}
            onChange={e => onChange("name", e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>{t.changes.fieldLabels.gender}</span>
          <select
            value={draft.gender}
            onChange={e => onChange("gender", e.target.value as "male" | "female" | "neutral")}
          >
            <option value="male">{t.editor.genderMale}</option>
            <option value="female">{t.editor.genderFemale}</option>
            <option value="neutral">{t.editor.genderNeutral}</option>
          </select>
        </label>

        <label className="field">
          <span>{t.changes.fieldLabels.birthDate}</span>
          <input
            type="date"
            value={draft.birthDate ?? ""}
            onChange={e => {
              const val = e.target.value || undefined;
              onChange("birthDate", val);
              if (val) {
                const y = Number(val.slice(0, 4));
                if (Number.isInteger(y)) onChange("birthYear", y);
              }
            }}
          />
        </label>

        <label className="field">
          <span>{t.changes.fieldLabels.birthYear}</span>
          <input
            type="number"
            inputMode="numeric"
            min={1700}
            max={2100}
            value={draft.birthYear ?? ""}
            onChange={e => onChange("birthYear", e.target.value ? Number(e.target.value) : undefined)}
          />
        </label>

        <label className="field">
          <span>{t.changes.fieldLabels.hebrewBirthDate}</span>
          <input
            type="text"
            placeholder='למשל: י"ד בניסן תש"י'
            value={draft.hebrewBirthDate ?? ""}
            onChange={e => onChange("hebrewBirthDate", e.target.value || undefined)}
          />
        </label>

        <label className="field">
          <span>{t.changes.fieldLabels.birthCountry}</span>
          <input
            type="text"
            value={draft.birthCountry ?? ""}
            onChange={e => onChange("birthCountry", e.target.value || undefined)}
          />
        </label>

        <label className="field full suggest-checkbox-row">
          <input
            type="checkbox"
            checked={draft.isAlive}
            onChange={e => {
              const alive = e.target.checked;
              onChange("isAlive", alive);
              if (alive) {
                onChange("deathYear", undefined);
                onChange("hebrewDeathDate", undefined);
              }
            }}
          />
          <span>{t.profile.aliveStatus}</span>
        </label>

        {!draft.isAlive && (
          <>
            <label className="field">
              <span>{t.changes.fieldLabels.deathYear}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1700}
                max={2100}
                value={draft.deathYear ?? ""}
                onChange={e => onChange("deathYear", e.target.value ? Number(e.target.value) : undefined)}
              />
            </label>
            <label className="field">
              <span>{t.changes.fieldLabels.hebrewDeathDate}</span>
              <input
                type="text"
                value={draft.hebrewDeathDate ?? ""}
                onChange={e => onChange("hebrewDeathDate", e.target.value || undefined)}
              />
            </label>
          </>
        )}

        <label className="field full">
          <span>{t.changes.fieldLabels.lifeStory}</span>
          <textarea
            rows={3}
            value={draft.lifeStory ?? ""}
            onChange={e => onChange("lifeStory", e.target.value || undefined)}
          />
        </label>
      </div>

      <button
        type="button"
        className="button ghost small-btn suggest-more-toggle"
        onClick={() => setShowMore(v => !v)}
      >
        {showMore ? `▾ ${t.changes.hideMoreFieldsToggle}` : `▸ ${t.changes.moreFieldsToggle}`}
      </button>

      {showMore && (
        <div className="form-grid suggest-more-grid">
          <label className="field">
            <span>{t.changes.fieldLabels.nameEn}</span>
            <input
              type="text"
              dir="ltr"
              value={draft.nameEn ?? ""}
              onChange={e => onChange("nameEn", e.target.value || undefined)}
            />
          </label>
          <label className="field">
            <span>{t.changes.fieldLabels.previousLastName}</span>
            <input
              type="text"
              value={draft.previousLastName ?? ""}
              onChange={e => onChange("previousLastName", e.target.value || undefined)}
            />
          </label>
          <label className="field">
            <span>{t.changes.fieldLabels.previousLastNameEn}</span>
            <input
              type="text"
              dir="ltr"
              value={draft.previousLastNameEn ?? ""}
              onChange={e => onChange("previousLastNameEn", e.target.value || undefined)}
            />
          </label>
          <label className="field">
            <span>{t.changes.fieldLabels.role}</span>
            <input
              type="text"
              value={draft.role ?? ""}
              onChange={e => onChange("role", e.target.value || undefined)}
            />
          </label>
          <label className="field">
            <span>{t.changes.fieldLabels.roleEn}</span>
            <input
              type="text"
              dir="ltr"
              value={draft.roleEn ?? ""}
              onChange={e => onChange("roleEn", e.target.value || undefined)}
            />
          </label>
          <label className="field">
            <span>{t.changes.fieldLabels.birthCountryEn}</span>
            <input
              type="text"
              dir="ltr"
              value={draft.birthCountryEn ?? ""}
              onChange={e => onChange("birthCountryEn", e.target.value || undefined)}
            />
          </label>
          {!draft.isAlive && (
            <label className="field">
              <span>{t.changes.fieldLabels.burialPlace}</span>
              <input
                type="text"
                value={draft.burialPlace ?? ""}
                onChange={e => onChange("burialPlace", e.target.value || undefined)}
              />
            </label>
          )}
          {!draft.isAlive && (
            <label className="field">
              <span>{t.changes.fieldLabels.burialPlaceEn}</span>
              <input
                type="text"
                dir="ltr"
                value={draft.burialPlaceEn ?? ""}
                onChange={e => onChange("burialPlaceEn", e.target.value || undefined)}
              />
            </label>
          )}
          <label className="field full">
            <span>{t.changes.fieldLabels.profileImageUrl} (URL)</span>
            <input
              type="url"
              dir="ltr"
              placeholder="https://..."
              value={draft.profileImageUrl ?? ""}
              onChange={e => onChange("profileImageUrl", e.target.value || undefined)}
            />
          </label>
          <label className="field full">
            <span>{t.changes.fieldLabels.lifeStoryEn}</span>
            <textarea
              rows={3}
              dir="ltr"
              value={draft.lifeStoryEn ?? ""}
              onChange={e => onChange("lifeStoryEn", e.target.value || undefined)}
            />
          </label>
        </div>
      )}
    </div>
  );
}

function SubmitterSection({
  submittedBy,
  note,
  website,
  onSubmittedByChange,
  onNoteChange,
  onWebsiteChange,
}: {
  submittedBy: string;
  note: string;
  website: string;
  onSubmittedByChange: (val: string) => void;
  onNoteChange: (val: string) => void;
  onWebsiteChange: (val: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="suggest-submitter-box form-grid">
      <label className="field">
        <span>{t.changes.yourNameLabel}</span>
        <input
          type="text"
          placeholder={t.changes.yourNamePlaceholder}
          value={submittedBy}
          onChange={e => onSubmittedByChange(e.target.value)}
          required
        />
      </label>
      <label className="field">
        <span>{t.changes.noteLabel}</span>
        <input
          type="text"
          placeholder={t.changes.notePlaceholder}
          value={note}
          onChange={e => onNoteChange(e.target.value)}
        />
      </label>
      {/* Hidden honeypot for anti-bot protection */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only-honeypot"
        value={website}
        onChange={e => onWebsiteChange(e.target.value)}
      />
    </div>
  );
}

export function SuggestEditModal({
  person,
  onClose,
  onSubmitted,
}: {
  person: Person;
  onClose: () => void;
  onSubmitted: (request: ChangeRequest) => void;
}) {
  const { locale, t } = useLanguage();
  const [draft, setDraft] = useState<DraftFields>({
    name: person.name,
    nameEn: person.nameEn,
    previousLastName: person.previousLastName,
    previousLastNameEn: person.previousLastNameEn,
    role: person.role,
    roleEn: person.roleEn,
    gender: person.gender,
    isAlive: person.isAlive,
    birthDate: person.birthDate,
    birthYear: person.birthYear,
    hebrewBirthDate: person.hebrewBirthDate,
    deathYear: person.deathYear,
    hebrewDeathDate: person.hebrewDeathDate,
    birthCountry: person.birthCountry,
    birthCountryEn: person.birthCountryEn,
    burialPlace: person.burialPlace,
    burialPlaceEn: person.burialPlaceEn,
    lifeStory: person.lifeStory,
    lifeStoryEn: person.lifeStoryEn,
    profileImageUrl: person.profileImageUrl,
  });
  const [submittedBy, setSubmittedBy] = useState(loadSavedSubmitter);
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const update = <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!submittedBy.trim()) {
      setError(t.changes.nameRequiredError);
      return;
    }
    const updatedPerson: Person = {
      ...person,
      ...cleanDraftToPerson(person.id, person.familyId, draft),
    };
    const patch = computePersonPatch(person, updatedPerson);
    if (Object.keys(patch).length === 0) {
      setError(t.changes.noChangesError);
      return;
    }

    setSubmitting(true);
    try {
      saveSubmitter(submittedBy);
      const created = await submitChangeRequest({
        action: "update_person",
        targetId: person.id,
        submittedBy: submittedBy.trim(),
        note: note.trim() || undefined,
        payload: { patch },
        website: website || undefined,
      });
      onSubmitted(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.changes.submitErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="panel suggest-modal" onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <h2>{t.changes.suggestEditTitle}</h2>
            <p className="modal-subtitle">{t.changes.suggestEditSubtitle(personName(person, locale))}</p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        <SimplePersonFields draft={draft} onChange={update} />

        <SubmitterSection
          submittedBy={submittedBy}
          note={note}
          website={website}
          onSubmittedByChange={setSubmittedBy}
          onNoteChange={setNote}
          onWebsiteChange={setWebsite}
        />

        {error && <p role="alert" className="field-error">{error}</p>}

        <div className="panel-actions sticky-actions">
          <button type="button" className="button" onClick={onClose}>{t.editor.cancel}</button>
          <button type="submit" className="button primary" disabled={submitting || !draft.name.trim()}>
            {submitting ? t.changes.submittingProposal : t.changes.submitProposal}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SuggestRelativeModal({
  source,
  graph,
  onClose,
  onSubmitted,
}: {
  source: Person;
  graph: FamilyGraph;
  onClose: () => void;
  onSubmitted: (request: ChangeRequest) => void;
}) {
  const { locale, t } = useLanguage();
  const [relType, setRelType] = useState<"child" | "partner" | "parent">("child");
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [existingId, setExistingId] = useState("");
  const [draft, setDraft] = useState<DraftFields>({
    name: "",
    gender: "neutral",
    isAlive: true,
  });
  const [submittedBy, setSubmittedBy] = useState(loadSavedSubmitter);
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const update = <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const otherPeople = graph.people
    .filter(p => p.id !== source.id)
    .slice()
    .sort((a, b) => personName(a, locale).localeCompare(personName(b, locale)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!submittedBy.trim()) {
      setError(t.changes.nameRequiredError);
      return;
    }

    const targetPersonId = mode === "new" ? generateId() : existingId;
    if (!targetPersonId) return;

    const parentIds = relType === "child" ? [source.id, ...spouses(graph, source.id)] : [];
    const relationships: Relationship[] =
      relType === "child"
        ? parentIds.map(sourceId => ({ familyId: source.familyId, sourceId, targetId: targetPersonId, type: "parent" as const }))
        : relType === "partner"
          ? [{ familyId: source.familyId, sourceId: source.id, targetId: targetPersonId, type: "spouse" as const }]
          : [{ familyId: source.familyId, sourceId: targetPersonId, targetId: source.id, type: "parent" as const }];

    setSubmitting(true);
    try {
      saveSubmitter(submittedBy);
      const created =
        mode === "new"
          ? await submitChangeRequest({
              action: "create_person",
              targetId: source.id,
              submittedBy: submittedBy.trim(),
              note: note.trim() || undefined,
              payload: {
                person: cleanDraftToPerson(targetPersonId, source.familyId, draft),
                relationships,
              },
              website: website || undefined,
            })
          : await submitChangeRequest({
              action: "add_relationship",
              targetId: source.id,
              submittedBy: submittedBy.trim(),
              note: note.trim() || undefined,
              payload: { relationships },
              website: website || undefined,
            });
      onSubmitted(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.changes.submitErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="panel suggest-modal" onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <h2>{t.changes.suggestRelativeTitle(personName(source, locale))}</h2>
            <p className="modal-subtitle">{t.changes.suggestRelativeSubtitle}</p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        <div className="suggest-pill-row">
          {(["child", "partner", "parent"] as const).map(kind => (
            <button
              key={kind}
              type="button"
              className={`button small-btn ${relType === kind ? "primary" : ""}`}
              onClick={() => setRelType(kind)}
            >
              {kind === "child" ? t.changes.relTypeChild : kind === "partner" ? t.changes.relTypePartner : t.changes.relTypeParent}
            </button>
          ))}
        </div>

        <div className="suggest-pill-row">
          <button
            type="button"
            className={`button small-btn ${mode === "new" ? "primary" : "ghost"}`}
            onClick={() => setMode("new")}
          >
            {t.changes.modeNewPerson}
          </button>
          <button
            type="button"
            className={`button small-btn ${mode === "existing" ? "primary" : "ghost"}`}
            onClick={() => setMode("existing")}
          >
            {t.changes.modeExistingPerson}
          </button>
        </div>

        {mode === "new" ? (
          <SimplePersonFields draft={draft} onChange={update} />
        ) : (
          <label className="field full">
            <span>{t.changes.selectExistingLabel}</span>
            <select value={existingId} onChange={e => setExistingId(e.target.value)} required>
              <option value="">{t.changes.selectExistingPlaceholder}</option>
              {otherPeople.map(p => (
                <option key={p.id} value={p.id}>{personName(p, locale)}</option>
              ))}
            </select>
          </label>
        )}

        <SubmitterSection
          submittedBy={submittedBy}
          note={note}
          website={website}
          onSubmittedByChange={setSubmittedBy}
          onNoteChange={setNote}
          onWebsiteChange={setWebsite}
        />

        {error && <p role="alert" className="field-error">{error}</p>}

        <div className="panel-actions sticky-actions">
          <button type="button" className="button" onClick={onClose}>{t.editor.cancel}</button>
          <button
            type="submit"
            className="button primary"
            disabled={submitting || (mode === "new" ? !draft.name.trim() : !existingId)}
          >
            {submitting ? t.changes.submittingProposal : t.changes.submitProposal}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SuggestNewPersonModal({
  onClose,
  onSubmitted,
}: {
  onClose: () => void;
  onSubmitted: (request: ChangeRequest) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState<DraftFields>({
    name: "",
    gender: "neutral",
    isAlive: true,
  });
  const [submittedBy, setSubmittedBy] = useState(loadSavedSubmitter);
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const update = <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!submittedBy.trim()) {
      setError(t.changes.nameRequiredError);
      return;
    }

    setSubmitting(true);
    try {
      saveSubmitter(submittedBy);
      const id = generateId();
      const created = await submitChangeRequest({
        action: "create_person",
        submittedBy: submittedBy.trim(),
        note: note.trim() || undefined,
        payload: {
          person: cleanDraftToPerson(id, "default", draft),
        },
        website: website || undefined,
      });
      onSubmitted(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.changes.submitErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="panel suggest-modal" onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <h2>{t.changes.suggestStandaloneTitle}</h2>
            <p className="modal-subtitle">{t.changes.suggestStandaloneSubtitle}</p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        <SimplePersonFields draft={draft} onChange={update} />

        <SubmitterSection
          submittedBy={submittedBy}
          note={note}
          website={website}
          onSubmittedByChange={setSubmittedBy}
          onNoteChange={setNote}
          onWebsiteChange={setWebsite}
        />

        {error && <p role="alert" className="field-error">{error}</p>}

        <div className="panel-actions sticky-actions">
          <button type="button" className="button" onClick={onClose}>{t.editor.cancel}</button>
          <button type="submit" className="button primary" disabled={submitting || !draft.name.trim()}>
            {submitting ? t.changes.submittingProposal : t.changes.submitProposal}
          </button>
        </div>
      </form>
    </div>
  );
}
