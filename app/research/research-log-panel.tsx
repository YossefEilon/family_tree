"use client";

import { useMemo, useRef, useState } from "react";
import type { Person } from "@/lib/domain";
import { personName } from "@/lib/i18n";
import type { ResearchLogItem, ResearchLogStatus } from "@/lib/research/log-storage";
import { useLanguage } from "../language-provider";
import { PersonAvatar } from "../person-avatar";
import { DownloadIcon, EditIcon, ExternalLinkIcon, TrashIcon, UploadIcon } from "../ui-icon";
import { ResearchPersonPicker } from "./person-picker";

export interface ResearchLogPanelProps {
  items: ResearchLogItem[];
  people: Person[];
  peopleById: Map<string, Person>;
  onSaveItem: (item: ResearchLogItem) => void;
  onDeleteItem: (id: string) => void;
  onImportItems: (rawJson: string) => { count: number } | { error: string };
  exportJson: () => string;
  onSelectPerson: (id: string) => void;
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ResearchLogPanel({
  items,
  people,
  peopleById,
  onSaveItem,
  onDeleteItem,
  onImportItems,
  exportJson,
  onSelectPerson,
}: ResearchLogPanelProps) {
  const { locale, t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<ResearchLogStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [personId, setPersonId] = useState<string | null>(null);
  const [status, setStatus] = useState<ResearchLogStatus>("open");
  const [hypothesis, setHypothesis] = useState("");
  const [sourcesText, setSourcesText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setPersonId(null);
    setStatus("open");
    setHypothesis("");
    setSourcesText("");
    setSourceUrl("");
  };

  const openNewForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (item: ResearchLogItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setPersonId(item.personId ?? null);
    setStatus(item.status);
    setHypothesis(item.hypothesis);
    setSourcesText(item.sourcesChecked.join(", "));
    setSourceUrl(item.sourceUrl ?? "");
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const sourcesChecked = sourcesText
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    onSaveItem({
      id: editingId ?? createId(),
      personId: personId ?? undefined,
      title: trimmedTitle,
      hypothesis: hypothesis.trim(),
      sourcesChecked,
      sourceUrl: sourceUrl.trim() || undefined,
      status,
      updatedAt: new Date().toISOString(),
    });

    resetForm();
    setFormOpen(false);
  };

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eilon-research-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportItems(text);
    if ("count" in res) {
      setFeedback(t.research.log.importSuccess(res.count));
    } else {
      setFeedback(t.research.log.importError);
    }
    e.target.value = "";
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .filter(item => {
        if (statusFilter !== "all" && item.status !== statusFilter) return false;
        if (!q) return true;
        const linked = item.personId ? peopleById.get(item.personId) : undefined;
        const linkedName = linked ? `${linked.name} ${linked.nameEn ?? ""}` : "";
        const hay = `${item.title} ${item.hypothesis} ${item.sourcesChecked.join(" ")} ${linkedName}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [items, statusFilter, searchQuery, peopleById]);

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-log-toolbar">
          <div className="research-mode-pills">
            <button
              type="button"
              className={`research-pill${statusFilter === "all" ? " active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              {t.research.log.statusAll} ({items.length})
            </button>
            {(["open", "investigating", "verified"] as ResearchLogStatus[]).map(st => {
              const count = items.filter(i => i.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  className={`research-pill${statusFilter === st ? " active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {t.research.log.statusLabels[st]} ({count})
                </button>
              );
            })}
          </div>

          <div className="research-log-actions">
            <button type="button" className="button small-btn primary" onClick={openNewForm}>
              + {t.research.log.addBtn}
            </button>
            <button type="button" className="button small-btn ghost" onClick={handleExport}>
              <DownloadIcon /> {t.research.log.exportJson}
            </button>
            <button
              type="button"
              className="button small-btn ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon /> {t.research.log.importJson}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: "none" }}
              onChange={handleFileImport}
            />
          </div>
        </div>

        <input
          type="search"
          className="research-input"
          placeholder={t.research.log.searchPlaceholder}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          aria-label={t.research.log.searchPlaceholder}
        />

        {feedback && <p className="research-feedback-banner">{feedback}</p>}
      </div>

      {formOpen && (
        <form className="research-panel-card research-log-form" onSubmit={handleSubmit}>
          <h3>{editingId ? t.research.log.editEntryTitle : t.research.log.newEntryTitle}</h3>

          <label className="research-field">
            <span>{t.research.log.fieldTitle}</span>
            <input
              type="text"
              required
              className="research-input"
              placeholder={t.research.log.fieldTitlePlaceholder}
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </label>

          <div className="research-form-row">
            <ResearchPersonPicker
              label={t.research.log.fieldPerson}
              placeholder={t.research.lab.pickerPlaceholder}
              people={people}
              selectedId={personId}
              onSelect={setPersonId}
            />

            <label className="research-field">
              <span>{t.research.log.fieldStatus}</span>
              <select
                className="research-select"
                value={status}
                onChange={e => setStatus(e.target.value as ResearchLogStatus)}
              >
                <option value="open">{t.research.log.statusLabels.open}</option>
                <option value="investigating">{t.research.log.statusLabels.investigating}</option>
                <option value="verified">{t.research.log.statusLabels.verified}</option>
              </select>
            </label>
          </div>

          <label className="research-field">
            <span>{t.research.log.fieldHypothesis}</span>
            <textarea
              rows={3}
              className="research-textarea"
              placeholder={t.research.log.fieldHypothesisPlaceholder}
              value={hypothesis}
              onChange={e => setHypothesis(e.target.value)}
            />
          </label>

          <div className="research-form-row">
            <label className="research-field">
              <span>{t.research.log.fieldSources}</span>
              <input
                type="text"
                className="research-input"
                placeholder={t.research.log.fieldSourcesPlaceholder}
                value={sourcesText}
                onChange={e => setSourcesText(e.target.value)}
              />
            </label>

            <label className="research-field">
              <span>{t.research.log.fieldSourceUrl}</span>
              <input
                type="url"
                className="research-input"
                placeholder="https://..."
                value={sourceUrl}
                onChange={e => setSourceUrl(e.target.value)}
              />
            </label>
          </div>

          <div className="research-form-actions">
            <button type="submit" className="button primary small-btn">
              {t.research.log.saveBtn}
            </button>
            <button
              type="button"
              className="button ghost small-btn"
              onClick={() => {
                resetForm();
                setFormOpen(false);
              }}
            >
              {t.research.log.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {filteredItems.length === 0 ? (
        <div className="research-empty-state">
          <p>{t.research.log.empty}</p>
        </div>
      ) : (
        <div className="research-cards-grid">
          {filteredItems.map(item => {
            const linked = item.personId ? peopleById.get(item.personId) : undefined;
            return (
              <article key={item.id} className="research-panel-card research-log-card">
                <div className="research-card-title-row">
                  <strong>{item.title}</strong>
                  <span className={`research-status-badge status-${item.status}`}>
                    {t.research.log.statusLabels[item.status]}
                  </span>
                </div>

                {linked && (
                  <button
                    type="button"
                    className="research-person-chip compact"
                    onClick={() => onSelectPerson(linked.id)}
                  >
                    <PersonAvatar person={linked} size="small" />
                    <span>{personName(linked, locale)}</span>
                  </button>
                )}

                {item.hypothesis && <p className="research-log-notes">{item.hypothesis}</p>}

                {item.sourcesChecked.length > 0 && (
                  <div className="research-gap-tags">
                    {item.sourcesChecked.map((src, i) => (
                      <span key={`${src}-${i}`} className="research-filter-chip static">
                        {src}
                      </span>
                    ))}
                  </div>
                )}

                <div className="research-card-actions">
                  <small className="research-muted-note">
                    {t.research.log.updatedLabel} {item.updatedAt.slice(0, 10)}
                  </small>

                  <div className="research-action-group">
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="research-ext-link"
                      >
                        {t.research.log.openSource} <ExternalLinkIcon />
                      </a>
                    )}
                    <button
                      type="button"
                      className="button small-btn ghost"
                      onClick={() => openEditForm(item)}
                      aria-label={t.research.log.editAction}
                    >
                      <EditIcon /> {t.research.log.editAction}
                    </button>
                    <button
                      type="button"
                      className="button small-btn danger"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={t.research.log.deleteAction}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
