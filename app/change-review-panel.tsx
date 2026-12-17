"use client";

import { useEffect, useMemo, useState } from "react";
import type { FamilyGraph, Person } from "@/lib/domain";
import { diffPersonFields, type ChangeRequest } from "@/lib/changes";
import { fetchGoogleSheetBundle, reviewChangeRequest, reviewChangeRequestsBatch } from "@/lib/google-sheet";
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
  const [stagedDecisions, setStagedDecisions] = useState<Record<string, "approve" | "reject">>({});
  const [isSubmittingBatch, setIsSubmittingBatch] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmittingBatch) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isSubmittingBatch]);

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
      case "contact_developer": return t.changes.actionContactDeveloper;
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

  const pendingIds = useMemo(() => new Set(pending.map(r => r.id)), [pending]);

  const stagedItems = useMemo(() => {
    const result: Array<{ id: string; decision: "approve" | "reject" }> = [];
    for (const [id, decision] of Object.entries(stagedDecisions)) {
      if (pendingIds.has(id)) {
        result.push({ id, decision });
      }
    }
    return result;
  }, [stagedDecisions, pendingIds]);

  const approveCount = stagedItems.filter(item => item.decision === "approve").length;
  const rejectCount = stagedItems.filter(item => item.decision === "reject").length;

  const toggleStagedDecision = (id: string, decision: "approve" | "reject") => {
    setError(null);
    setStagedDecisions(prev => {
      if (prev[id] === decision) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: decision };
    });
  };

  const selectAllApprove = () => {
    setError(null);
    const next: Record<string, "approve" | "reject"> = {};
    for (const req of pending) {
      next[req.id] = "approve";
    }
    setStagedDecisions(next);
  };

  const clearSelection = () => {
    setError(null);
    setStagedDecisions({});
  };

  const handleSubmitBatch = async () => {
    if (stagedItems.length === 0 || isSubmittingBatch) return;
    if (rejectCount > 0 && !window.confirm(t.changes.batchRejectConfirm(rejectCount, approveCount))) {
      return;
    }
    setError(null);
    setIsSubmittingBatch(true);
    try {
      const updated = await reviewChangeRequestsBatch(stagedItems);
      setStagedDecisions({});
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loading.saveFailed);
    } finally {
      setIsSubmittingBatch(false);
    }
  };

  const handleRevert = async (req: ChangeRequest) => {
    if (!window.confirm(t.changes.revertConfirm)) return;
    setError(null);
    setBusyId(req.id);
    try {
      const updated = await reviewChangeRequest(req.id, "revert");
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loading.saveFailed);
    } finally {
      setBusyId(null);
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing || isSubmittingBatch || busyId !== null) return;
    setError(null);
    setIsRefreshing(true);
    try {
      const bundle = await fetchGoogleSheetBundle();
      onUpdated({ graph: bundle.graph, changeRequests: bundle.changeRequests });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loading.saveFailed);
    } finally {
      setIsRefreshing(false);
    }
  };

  const items = tab === "pending" ? pending : history;

  return (
    <div className="overlay" role="dialog" aria-modal="true" onPointerDown={e => { if (e.target === e.currentTarget && !isSubmittingBatch) onClose(); }}>
      <div className="panel review-modal">
        <div className="panel-header">
          <div>
            <h2>{t.changes.reviewsModalTitle}</h2>
            <p className="modal-subtitle">{t.changes.reviewsModalSubtitle}</p>
          </div>
          <div className="review-header-actions">
            <button
              type="button"
              className="button small-btn ghost review-refresh-btn"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing || isSubmittingBatch || busyId !== null}
              aria-label={t.changes.refreshTitle}
              title={t.changes.refreshTitle}
            >
              {isRefreshing ? t.changes.refreshingBtn : t.changes.refreshBtn}
            </button>
            <button type="button" className="button ghost" onClick={onClose} disabled={isSubmittingBatch} aria-label={t.profile.closeAria}>✕</button>
          </div>
        </div>

        <div className="review-tabs" role="tablist">
          <div className="review-tabs-group">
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
          {tab === "pending" && pending.length > 0 && (
            <div className="review-bulk-tools">
              <button
                type="button"
                className="button small-btn ghost"
                disabled={isSubmittingBatch || approveCount === pending.length}
                onClick={selectAllApprove}
              >
                {t.changes.selectAllApproveBtn}
              </button>
              <button
                type="button"
                className="button small-btn ghost"
                disabled={isSubmittingBatch || stagedItems.length === 0}
                onClick={clearSelection}
              >
                {t.changes.clearSelectionBtn}
              </button>
            </div>
          )}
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
              const stagedDecision = req.status === "pending" ? stagedDecisions[req.id] : undefined;
              const stagedClass = stagedDecision ? ` staged-${stagedDecision}` : "";

              return (
                <article key={req.id} className={`review-card status-${req.status}${stagedClass}`}>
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

                  {req.action === "contact_developer" && req.payload.developerMessage && (
                    <div className="review-summary-box">
                      <p className="review-summary-heading">
                        💬 <strong>{t.contactDeveloper.categories[req.payload.developerMessage.category]}</strong>
                        {req.payload.developerMessage.contact ? ` · ${req.payload.developerMessage.contact}` : ""}
                      </p>
                      <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{req.payload.developerMessage.message}</p>
                      {req.payload.developerMessage.pageContext && (
                        <small style={{ display: "block", marginTop: "4px", opacity: 0.75 }}>
                          {req.payload.developerMessage.pageContext}
                        </small>
                      )}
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
                          className={`button small-btn ${stagedDecision === "approve" ? "primary" : "ghost"}`}
                          aria-pressed={stagedDecision === "approve"}
                          disabled={isSubmittingBatch}
                          onClick={() => toggleStagedDecision(req.id, "approve")}
                        >
                          {stagedDecision === "approve" ? t.changes.markedApproveBtn : t.changes.approveBtn}
                        </button>
                        <button
                          type="button"
                          className={`button small-btn ${stagedDecision === "reject" ? "danger" : "danger-outline"}`}
                          aria-pressed={stagedDecision === "reject"}
                          disabled={isSubmittingBatch}
                          onClick={() => toggleStagedDecision(req.id, "reject")}
                        >
                          {stagedDecision === "reject" ? t.changes.markedRejectBtn : t.changes.rejectBtn}
                        </button>
                      </>
                    )}
                    {req.status === "approved" && req.before && (
                      <button
                        type="button"
                        className="button small-btn"
                        disabled={isBusy}
                        onClick={() => handleRevert(req)}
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

        {tab === "pending" && stagedItems.length > 0 && (
          <div className="review-batch-footer">
            <span className="review-batch-summary">
              {t.changes.batchSummary(approveCount, rejectCount)}
            </span>
            <div className="review-batch-actions">
              <button
                type="button"
                className="button small-btn ghost"
                disabled={isSubmittingBatch}
                onClick={clearSelection}
              >
                {t.changes.clearSelectionBtn}
              </button>
              <button
                type="button"
                className="button small-btn primary"
                disabled={isSubmittingBatch}
                onClick={handleSubmitBatch}
              >
                {isSubmittingBatch
                  ? t.changes.submittingBatchBtn(stagedItems.length)
                  : t.changes.submitBatchBtn(stagedItems.length)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
