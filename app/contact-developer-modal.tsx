"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ChangeRequest } from "@/lib/changes";
import { submitChangeRequest } from "@/lib/google-sheet";
import { loadSavedSubmitter, saveSubmitter } from "@/lib/perspective";
import { useLanguage } from "./language-provider";
import { CloseIcon } from "./ui-icon";

type DeveloperCategory = "bug" | "suggestion" | "new_branch" | "question";

const DEV_WHATSAPP = process.env.NEXT_PUBLIC_DEVELOPER_WHATSAPP?.trim() || "";
const DEV_EMAIL = process.env.NEXT_PUBLIC_DEVELOPER_EMAIL?.trim() || "";

export default function ContactDeveloperModal({
  defaultName = "",
  initialCategory = "suggestion",
  titleOverride,
  subtitleOverride,
  messagePlaceholderOverride,
  pageContext,
  onClose,
  onSubmitted,
}: {
  defaultName?: string;
  initialCategory?: DeveloperCategory;
  titleOverride?: string;
  subtitleOverride?: string;
  messagePlaceholderOverride?: string;
  pageContext?: string;
  onClose: () => void;
  onSubmitted?: (created: ChangeRequest) => void;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState(() => defaultName.trim() || loadSavedSubmitter());
  const [category, setCategory] = useState<DeveloperCategory>(initialCategory);
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, submitting]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName) {
      setError(t.contactDeveloper.errorNameRequired);
      return;
    }
    if (trimmedMsg.length < 2) {
      setError(t.contactDeveloper.errorMessageRequired);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await submitChangeRequest({
        action: "contact_developer",
        submittedBy: trimmedName,
        note: `[${category}] ${trimmedMsg.slice(0, 120)}`,
        payload: {
          developerMessage: {
            category,
            contact: contact.trim() || undefined,
            message: trimmedMsg,
            pageContext: pageContext?.trim() || undefined,
          },
        },
        website,
      });
      saveSubmitter(trimmedName);
      onSubmitted?.(created);
      setSent(true);
    } catch {
      setError(t.contactDeveloper.errorSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="overlay"
      role="presentation"
      onPointerDown={e => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <section
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-dev-title"
        style={{ maxWidth: "520px" }}
      >
        <div className="panel-header">
          <div>
            <h2 id="contact-dev-title">💬 {titleOverride ?? t.contactDeveloper.title}</h2>
            <p className="help-intro" style={{ margin: "4px 0 0" }}>{subtitleOverride ?? t.contactDeveloper.subtitle}</p>
          </div>
          <button
            type="button"
            className="button ghost close-btn"
            aria-label={t.contactDeveloper.closeAria}
            onClick={onClose}
            disabled={submitting}
          >
            <CloseIcon />
          </button>
        </div>

        {sent ? (
          <div style={{ padding: "16px 0", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "8px" }}>✅</div>
            <h3 style={{ margin: "0 0 6px" }}>{t.contactDeveloper.successTitle}</h3>
            <p style={{ margin: "0 0 18px", opacity: 0.85 }}>{t.contactDeveloper.successBody}</p>
            <button type="button" className="button primary" onClick={onClose}>
              {t.help.cta}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="suggest-form">
            <input
              type="text"
              name="website"
              value={website}
              onChange={e => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
            />

            <label className="field">
              <span>{t.contactDeveloper.nameLabel}</span>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t.contactDeveloper.namePlaceholder}
                maxLength={80}
                required
              />
            </label>

            <label className="field">
              <span>{t.contactDeveloper.categoryLabel}</span>
              <select value={category} onChange={e => setCategory(e.target.value as DeveloperCategory)}>
                <option value="bug">{t.contactDeveloper.categories.bug}</option>
                <option value="suggestion">{t.contactDeveloper.categories.suggestion}</option>
                <option value="new_branch">{t.contactDeveloper.categories.new_branch}</option>
                <option value="question">{t.contactDeveloper.categories.question}</option>
              </select>
            </label>

            <label className="field">
              <span>{t.contactDeveloper.contactLabel}</span>
              <input
                type="text"
                value={contact}
                onChange={e => setContact(e.target.value)}
                placeholder={t.contactDeveloper.contactPlaceholder}
                maxLength={120}
              />
            </label>

            <label className="field">
              <span>{t.contactDeveloper.messageLabel}</span>
              <textarea
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={messagePlaceholderOverride ?? t.contactDeveloper.messagePlaceholder}
                maxLength={1500}
                required
              />
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            {(DEV_WHATSAPP || DEV_EMAIL) && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", fontSize: "0.9rem" }}>
                <span style={{ opacity: 0.75 }}>{t.contactDeveloper.directChannelsLabel}</span>
                {DEV_WHATSAPP && (
                  <a
                    href={`https://wa.me/${DEV_WHATSAPP.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button small-btn ghost"
                  >
                    {t.contactDeveloper.whatsappBtn}
                  </a>
                )}
                {DEV_EMAIL && (
                  <a href={`mailto:${DEV_EMAIL}`} className="button small-btn ghost">
                    {t.contactDeveloper.emailBtn}
                  </a>
                )}
              </div>
            )}

            <div className="panel-actions">
              <button type="button" className="button ghost" onClick={onClose} disabled={submitting}>
                {t.stories.cancel}
              </button>
              <span className="panel-actions-spacer" />
              <button type="submit" className="button primary" disabled={submitting}>
                {submitting ? t.contactDeveloper.submittingBtn : t.contactDeveloper.submitBtn}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
