"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { submitChangeRequest } from "@/lib/google-sheet";
import type { Locale } from "@/lib/i18n";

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

interface PersonStorySuggestModalProps {
  open: boolean;
  slug: string;
  personId: string;
  personName: string;
  locale: Locale;
  onClose: () => void;
  onSubmitted: () => void;
}

type SuggestTopic = "open_question" | "correction" | "burial" | "source";

export function PersonStorySuggestModal({
  open,
  slug,
  personId,
  personName,
  locale,
  onClose,
  onSubmitted,
}: PersonStorySuggestModalProps) {
  const isEn = locale === "en";
  const [submittedBy, setSubmittedBy] = useState(loadSavedSubmitter);
  const [contactEmail, setContactEmail] = useState("");
  const [topic, setTopic] = useState<SuggestTopic>("open_question");
  const [burialPlace, setBurialPlace] = useState("");
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const topicLabels: Record<SuggestTopic, string> = isEn
    ? {
        open_question: "Answer an open question",
        correction: "Correct an existing detail",
        burial: "Add exact grave / burial plot",
        source: "Add a photo or source",
      }
    : {
        open_question: "השלמת שאלה פתוחה",
        correction: "תיקון פרט קיים",
        burial: "הוספת גוש / חלקה / מקום קבורה",
        source: "הוספת תמונה או מקור",
      };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!submittedBy.trim()) {
      setError(isEn ? "Please enter your name." : "יש להזין את שמך.");
      return;
    }

    const trimmedDetails = details.trim();
    const trimmedBurial = burialPlace.trim();
    if (!trimmedDetails && !trimmedBurial) {
      setError(
        isEn
          ? "Please enter the correction, missing detail, or source."
          : "יש להזין את התיקון, המידע החסר או המקור."
      );
      return;
    }

    const notePrefix = `[${topicLabels[topic]}]`;
    const trimmedEmail = contactEmail.trim();
    const combinedDetails = [trimmedBurial, trimmedDetails, trimmedEmail ? `(${trimmedEmail})` : ""]
      .filter(Boolean)
      .join(" — ");
    const combinedNote = `${notePrefix} ${combinedDetails}`.trim().slice(0, 500);

    setSubmitting(true);
    try {
      saveSubmitter(submittedBy);
      await submitChangeRequest({
        action: "suggest_biography_note",
        targetId: personId,
        submittedBy: submittedBy.trim(),
        note: combinedNote,
        payload: {
          biographyNote: {
            slug,
            topic: topicLabels[topic],
            details: combinedDetails.slice(0, 1000),
          },
        },
        website: website || undefined,
      });
      setBurialPlace("");
      setDetails("");
      onSubmitted();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Could not submit your suggestion. Please try again."
            : "לא ניתן היה לשלוח את ההצעה. נסו שוב."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="overlay"
      dir={isEn ? "ltr" : "rtl"}
      lang={locale}
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-story-suggest-title"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="panel suggest-modal" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <h3 id="person-story-suggest-title">
              {isEn ? `Suggest Correction — ${personName}` : `הצע תיקון — ${personName}`}
            </h3>
            <p className="modal-subtitle">
              {isEn
                ? "Your suggestion will be reviewed by the family tree maintainers."
                : "ההצעה תישלח לבדיקת מנהלי עץ המשפחה לפני פרסום."}
            </p>
          </div>
          <button
            type="button"
            className="button ghost"
            onClick={onClose}
            aria-label={isEn ? "Close" : "סגירה"}
          >
            ✕
          </button>
        </div>

        <div className="form-grid">
          <label className="field full">
            <span>{isEn ? "Your Name *" : "שמך המלא *"}</span>
            <input
              type="text"
              required
              maxLength={80}
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              placeholder={isEn ? "e.g. Yossef Eilon" : "לדוגמה: יוסף אילון"}
            />
          </label>

          <label className="field full">
            <span>{isEn ? "Email (optional, for follow-up)" : "אימייל לחזרה (רשות)"}</span>
            <input
              type="email"
              dir="ltr"
              maxLength={120}
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </label>

          <label className="field full">
            <span>{isEn ? "Topic" : "סוג ההצעה"}</span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as SuggestTopic)}
            >
              {(Object.keys(topicLabels) as SuggestTopic[]).map((key) => (
                <option key={key} value={key}>
                  {topicLabels[key]}
                </option>
              ))}
            </select>
          </label>

          {topic === "burial" && (
            <label className="field full">
              <span>{isEn ? "Exact Burial Location" : "מיקום קבורה מדויק (גוש / חלקה / שורה)"}</span>
              <input
                type="text"
                value={burialPlace}
                onChange={(e) => setBurialPlace(e.target.value)}
                placeholder={isEn ? "e.g. Bnei Brak, Block X, Plot Y" : "לדוגמה: בני ברק, גוש ..., חלקה ..."}
              />
            </label>
          )}

          <label className="field full">
            <span>{isEn ? "Details & Source *" : "פרטים ומקור *"}</span>
            <textarea
              rows={4}
              maxLength={460}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                isEn
                  ? "Share the correction, missing date, family memory, or archival source..."
                  : "שתפו תיקון, תאריך חסר, זיכרון משפחתי או מקור ארכיוני..."
              }
            />
          </label>

          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only-honeypot"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="button ghost" onClick={onClose} disabled={submitting}>
            {isEn ? "Cancel" : "ביטול"}
          </button>
          <button type="submit" className="button primary" disabled={submitting}>
            {submitting ? (isEn ? "Sending..." : "שולח...") : isEn ? "Submit Suggestion" : "שליחת הצעה"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
