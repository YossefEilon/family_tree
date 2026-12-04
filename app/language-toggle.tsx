"use client";

import { useLanguage } from "./language-provider";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { toggleLocale, t } = useLanguage();

  return (
    <button
      type="button"
      className={`button ghost lang-toggle-btn ${className}`.trim()}
      onClick={toggleLocale}
      aria-label={t.langToggle.ariaLabel}
      title={t.langToggle.title}
    >
      <span aria-hidden="true">🌐</span>
      <span>{t.langToggle.label}</span>
    </button>
  );
}
