"use client";

import { useEffect, useMemo, useState } from "react";
import type { FamilyGraph, Person } from "@/lib/domain";
import { diffPersonFields, type ChangeRequest } from "@/lib/changes";
import { reviewChangeRequest } from "@/lib/google-sheet";
import { personName } from "@/lib/i18n";
import { useLanguage } from "./language-provider";
import { UiIcon } from "./ui-icon";

function formatTimestamp(iso: string, locale: "he" | "en"): string {
  try {
    return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-US", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatDiffValue(
  value: unknown,
  emptyLabel: string,
  aliveLabel: string,
  deceasedLabel: string,
): string {
  if (value === undefined || value === null || value === "") return emptyLabel;
  if (typeof value === "boolean") return value ? aliveLabel : deceasedLabel;
  if (typeof value === "string" && value.startsWith("data:image/")) return "[image]";
  if (Array.isArray(value)) return value.length === 0 ? emptyLabel : `${value.length} items`;
  return String(value);
}

export default function ChangeReviewPanel({
  liveGraph,
  changeRequests,
  onClose,
  onUpdated,
}: {
  liveGraph: FamilyGraph;
  changeRequests: ChangeRequest[];
  onClose: () => void;
  onUpdated: (next: { graph: FamilyGraph; changeRequests: ChangeRequest[] }) => void;
}) {
  const { locale, t } = useLanguage();
  const pending = useMemo(
    () =>
      changeRequests
        .filter(r => r.status === "pending")
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [changeRequests],
  );
  const history = useMemo(
    () =>
      changeRequests
        .filter(r => r.status !== "pending")
        .slice()
        .sort((a, b) => (b.reviewedAt ?? b.createdAt).localeCompare(a.reviewedAt ?? a.createdAt)),
    [changeRequests],
  );

  const [tab, setTab] = useState<"pending" | "history">(() => (pending.length > 0 ? "pending" : "history"));
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const peopleById = useMemo(
    () => new Map<string, Person>(liveGraph.people.map(p => [p.id, p])),
    [liveGraph.people],
  );

  const nameForId = (id?: string, fallbackPerson?: Person | null) => {
    if (fallbackPerson) return personName(fallbackPerson, locale);
    if (!id) return "—";
    const found = peopleById.get(id);
    return found ? personName(found, locale) : id;
  };

  const actionLabel = (action: ChangeRequest["action"]) => {
    switch (action) {
      case "create_person": return t.changes.actionCreatePerson;
      case "update_person": return t.changes.actionUpdatePerson;
      case "add_relationship": return t.changes.actionAddRelationship;
      case "delete_person": return t.changes.actionDeletePerson;
      case "suggest_biography_note": return t.changes.actionSuggestBiographyNote;
    }
  };

  const statusLabel = (status: ChangeRequest["status"]) => {
    switch (status) {
      case "pending": return t.changes.statusPending;
      case "approved": return t.changes.statusApproved;
      case "rejected": return t.changes.statusRejected;
      case "reverted": return t.changes.statusReverted;
    }
  };

  const handleDecision = async (req: ChangeRequest, decision: "approve" | "reject" | "revert") => {
    if (decision === "reject" && !window.confirm(t.changes.rejectConfirm)) return;
    if (decision === "revert" && !window.confirm(t.changes.revertConfirm)) return;
    setError(null);
    setBusyId(req.id);
    try {
      const updated = await reviewChangeRequest(req.id, decision);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loading.saveFailed);
    } finally {
      setBusyId(null);
    }
  };

  const items = tab === "pending" ? pending : history;

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel review-modal">
        <div className="panel-header">
          <div>
            <h2>{t.changes.reviewsModalTitle}</h2>
            <p className="modal-subtitle">{t.changes.reviewsModalSubtitle}</p>
          </div>
          <button type="button" className="button ghost" onClick={onClose} aria-label={t.profile.closeAria}>✕</button>
        </div>

        <div className="review-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "pending"}
            className={`button small-btn ${tab === "pending" ? "primary" : "ghost"}`}
            onClick={() => setTab("pending")}
          >
            {t.changes.tabPending(pending.length)}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "history"}
            className={`button small-btn ${tab === "history" ? "primary" : "ghost"}`}
            onClick={() => setTab("history")}
          >
            {t.changes.tabHistory(history.length)}
          </button>
        </div>

        {error && <p role="alert" className="field-error">{error}</p>}

        <div className="review-list">
          {items.length === 0 ? (
            <div className="review-empty">
              {tab === "pending" ? t.changes.emptyPending : t.changes.emptyHistory}
            </div>
          ) : (
            items.map(req => {
              const targetPerson = req.targetId ? peopleById.get(req.targetId) : undefined;
              const diffBase = req.status === "pending" ? targetPerson : req.before?.person;
              const diffs =
                req.action === "update_person"
                  ? diffPersonFields(diffBase, req.payload.patch)
                  : [];
              const isBusy = busyId === req.id;

              return (
                <article key={req.id} className={`review-card status-${req.status}`}>
                  <div className="review-card-head">
                    <div className="review-card-title-group">
                      <span className={`review-status-pill status-${req.status}`}>
                        {statusLabel(req.status)}
                      </span>
                      <strong>{actionLabel(req.action)}</strong>
                      <span className="review-target-name">
                        {req.action === "create_person"
                          ? nameForId(req.payload.person?.id, req.payload.person)
                          : req.action === "delete_person"
                            ? nameForId(req.targetId, req.before?.person)
                            : nameForId(req.targetId, targetPerson)}
                      </span>
                    </div>
                    <small className="review-meta">
                      {t.changes.submittedByLabel(req.submittedBy)} · {formatTimestamp(req.createdAt, locale)}
                    </small>
                  </div>

                  {req.note && <p className="review-note">💬 {req.note}</p>}

                  {req.action === "update_person" && diffs.length > 0 && (
                    <div className="diff-table">
                      {diffs.map(entry => (
                        <div key={entry.field} className="diff-row">
                          <span className="diff-field">
                            {t.changes.fieldLabels[entry.field] ?? entry.field}
                          </span>
                          <span className="diff-before">
                            {formatDiffValue(entry.before, t.changes.emptyValue, t.profile.aliveStatus, t.profile.deceasedStatus)}
                          </span>
                          <span className="diff-arrow" aria-hidden="true">→</span>
                          <span className="diff-after">
                            {formatDiffValue(entry.after, t.changes.emptyValue, t.profile.aliveStatus, t.profile.deceasedStatus)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {req.action === "suggest_biography_note" && req.payload.biographyNote && (
                    <div className="review-summary-box">
                      <p className="review-summary-heading">
                        📜 <strong>{req.payload.biographyNote.topic}</strong> ({req.payload.biographyNote.slug})
                      </p>
                      <p style={{ margin: "4px 0 0" }}>{req.payload.biographyNote.details}</p>
                    </div>
                  )}

                  {req.action === "create_person" && req.payload.person && (
                    <div className="review-summary-box">
                      <p className="review-summary-heading">{t.changes.newPersonSummary}: <strong>{personName(req.payload.person, locale)}</strong></p>
                      <div className="review-chips">
                        {req.payload.person.birthYear && <span>{t.changes.fieldLabels.birthYear}: {req.payload.person.birthYear}</span>}
                        {req.payload.person.hebrewBirthDate && <span>{req.payload.person.hebrewBirthDate}</span>}
                        {req.payload.person.birthCountry && <span><UiIcon name="location" size="xs" /> {req.payload.person.birthCountry}</span>}
                      </div>
                    </div>
                  )}

                  {req.action === "delete_person" && (
                    <div className="review-summary-box">
                      <p className="review-summary-heading">{t.changes.deletedPersonSummary}: <strong>{nameForId(req.targetId, req.before?.person)}</strong></p>
                    </div>
                  )}

                  {(req.payload.relationships?.length ?? 0) > 0 && (
                    <div className="review-rels">
                      <small>{t.changes.relationshipsAddedLabel}</small>
                      <ul>
                        {req.payload.relationships!.map((rel, idx) => (
                          <li key={idx}>
                            {nameForId(rel.sourceId, rel.sourceId === req.payload.person?.id ? req.payload.person : undefined)}{" "}
                            <em>{rel.type === "parent" ? t.changes.relParent : t.changes.relSpouse}</em>{" "}
                            {nameForId(rel.targetId, rel.targetId === req.payload.person?.id ? req.payload.person : undefined)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="review-card-actions">
                    {req.status === "pending" && (
                      <>
                        <button
                          type="button"
                          className="button small-btn primary"
                          disabled={isBusy}
                          onClick={() => handleDecision(req, "approve")}
                        >
                          {isBusy ? t.changes.workingBtn : t.changes.approveBtn}
                        </button>
                        <button
                          type="button"
                          className="button small-btn danger-outline"
                          disabled={isBusy}
                          onClick={() => handleDecision(req, "reject")}
                        >
                          {t.changes.rejectBtn}
                        </button>
                      </>
                    )}
                    {req.status === "approved" && req.before && (
                      <button
                        type="button"
                        className="button small-btn"
                        disabled={isBusy}
                        onClick={() => handleDecision(req, "revert")}
                      >
                        {isBusy ? t.changes.workingBtn : t.changes.revertBtn}
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
