"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "../../language-provider";
import { LanguageToggle } from "../../language-toggle";

interface StoriesHeaderProps {
  canEdit: boolean;
  isCurrentStoryEditable: boolean;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  onSaveChanges: () => void;
  onResetData: () => void;
  onToggleEdit: () => void;
  onOpenExport: () => void;
}

export function StoriesHeader({
  canEdit,
  isCurrentStoryEditable,
  hasUnsavedChanges,
  isSaving,
  onSaveChanges,
  onResetData,
  onToggleEdit,
  onOpenExport,
}: StoriesHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="stories-topbar">
      <div className="stories-topbar-nav">
        <div className="stories-topbar-header-row">
          <Link href="/" className="stories-brand">
            <span className="stories-brand-icon" aria-hidden="true">
              🌳
            </span>
            <div>
              <strong className="stories-brand-title">{t.brand.title}</strong>
              <small className="stories-brand-sub">{t.brand.storiesSubtitle}</small>
            </div>
          </Link>

          <div className="stories-topbar-actions">
            <LanguageToggle />
            {canEdit && isCurrentStoryEditable && (
              <>
                <span className="edit-badge">{t.stories.editBadge}</span>
                {hasUnsavedChanges && (
                  <button
                    type="button"
                    className="button primary stories-compact-btn"
                    onClick={onSaveChanges}
                    disabled={isSaving}
                    title={t.stories.saveTitle}
                  >
                    💾 {isSaving ? t.stories.saving : t.stories.save}
                  </button>
                )}
                <button
                  type="button"
                  className="button ghost stories-compact-btn"
                  onClick={onResetData}
                  title={t.stories.resetTitle}
                >
                  🔄
                </button>
              </>
            )}

            {isCurrentStoryEditable && (
              <button
                type="button"
                className={`button stories-compact-btn ${canEdit ? "danger" : "ghost"}`}
                onClick={onToggleEdit}
                title={canEdit ? t.stories.exitEditTitle : t.stories.enterEditTitle}
              >
                {canEdit ? t.stories.exitEdit : t.stories.enterEdit}
              </button>
            )}

            <button
              type="button"
              className="embed-trigger stories-header-export"
              onClick={onOpenExport}
              title={t.stories.exportTitle}
            >
              {t.stories.exportJson}
            </button>
          </div>
        </div>

        <nav className="view-switcher stories-view-switcher" aria-label={t.nav.ariaLabel}>
          <Link href="/" prefetch className="view-tab">
            🌳 <span>{t.nav.canvas}</span>
          </Link>
          <Link href="/?view=explorer" prefetch className="view-tab">
            🧭 <span>{t.nav.explorer}</span>
          </Link>
          <Link href="/?view=directory" prefetch className="view-tab">
            📖 <span>{t.nav.directory}</span>
          </Link>
          <span className="view-tab active" aria-current="page">
            📜 <span>{t.nav.stories}</span>
          </span>
        </nav>
      </div>
    </header>
  );
}
