"use client";

import React from "react";
import Link from "next/link";
import { withLocaleParam } from "@/lib/i18n";
import { useLanguage } from "../../language-provider";
import { LanguageToggle } from "../../language-toggle";
import { ResearchIcon, UiIcon } from "../../ui-icon";

interface StoriesHeaderProps {
  activeStory?: string | null;
  canEdit: boolean;
  isCurrentStoryEditable: boolean;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  onSaveChanges: () => void;
  onResetData: () => void;
  onToggleEdit: () => void;
}

export function StoriesHeader({
  activeStory,
  canEdit,
  isCurrentStoryEditable,
  hasUnsavedChanges,
  isSaving,
  onSaveChanges,
  onResetData,
  onToggleEdit,
}: StoriesHeaderProps) {
  const { locale, t } = useLanguage();

  const routeHref = (pathname: "/" | "/canvas" | "/explorer" | "/directory" | "/world" | "/research", extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    if (pathname === "/" && activeStory) {
      params.set("fromStory", activeStory);
    }
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  return (
    <header className="topbar">
      <div className="topbar-right">
        <div className="brand-row">
          <Link href={routeHref("/")} className="brand" style={{ textDecoration: "none" }}>
            <span className="brand-mark" aria-hidden="true">
              <UiIcon name="tree" size="lg" eager />
            </span>
            <div className="brand-text">
              <span className="brand-title">{t.brand.title}</span>
              <small className="brand-subtitle">{t.brand.storiesSubtitle}</small>
            </div>
            {canEdit && <span className="status">{t.brand.editing}</span>}
          </Link>

          <div className="mobile-header-actions">
            <LanguageToggle />
            <Link
              href={routeHref("/", { modal: "search" })}
              prefetch
              className="mobile-icon-btn"
              aria-label={t.topbar.mobileSearchAria}
              style={{ textDecoration: "none" }}
            >
              <UiIcon name="research" size="sm" eager />
            </Link>
            <Link
              href={routeHref("/", { modal: "events" })}
              prefetch
              className="mobile-icon-btn mobile-events-btn"
              aria-label={t.topbar.mobileEventsAria}
              style={{ textDecoration: "none" }}
            >
              <UiIcon name="birthday" size="sm" eager />
            </Link>
            {isCurrentStoryEditable && (
              <button
                type="button"
                className="mobile-icon-btn"
                onClick={onToggleEdit}
                aria-label={canEdit ? t.stories.exitEditTitle : t.stories.enterEditTitle}
                title={canEdit ? t.stories.exitEditTitle : t.stories.enterEditTitle}
              >
                {canEdit ? "✓" : "✏️"}
              </button>
            )}
          </div>
        </div>

        <nav
          className="view-switcher"
          aria-label={t.nav.ariaLabel}
          onWheel={(e) => {
            if (e.deltaY !== 0 && e.currentTarget.scrollWidth > e.currentTarget.clientWidth) {
              e.currentTarget.scrollBy({ left: -e.deltaY, behavior: "auto" });
            }
          }}
        >
          <Link href={routeHref("/canvas")} prefetch className="view-tab" style={{ textDecoration: "none" }}>
            <UiIcon name="tree" size="sm" eager /> <span>{t.nav.canvas}</span>
          </Link>
          <Link href={routeHref("/explorer")} prefetch className="view-tab" style={{ textDecoration: "none" }}>
            <UiIcon name="explorer" size="sm" eager /> <span>{t.nav.explorer}</span>
          </Link>
          <Link href={routeHref("/directory")} prefetch className="view-tab" style={{ textDecoration: "none" }}>
            <UiIcon name="directory" size="sm" eager /> <span>{t.nav.directory}</span>
          </Link>
          <Link href={routeHref("/world")} prefetch className="view-tab" style={{ textDecoration: "none" }}>
            <UiIcon name="world" size="sm" eager /> <span>{t.nav.world}</span>
          </Link>
          <Link href={routeHref("/research")} prefetch className="view-tab" style={{ textDecoration: "none" }}>
            <ResearchIcon /> <span>{t.nav.research}</span>
          </Link>
          <span className="view-tab active" aria-current="page">
            <UiIcon name="stories" size="sm" eager /> <span>{t.nav.stories}</span>
          </span>
        </nav>
      </div>

      <div className="toolbar">
        <div className="topbar-actions">
          <LanguageToggle />

          {canEdit && isCurrentStoryEditable && (
            <>
              {hasUnsavedChanges && (
                <button
                  type="button"
                  className="button primary"
                  onClick={onSaveChanges}
                  disabled={isSaving}
                  title={t.stories.saveTitle}
                >
                  💾 <span className="btn-label">{isSaving ? t.stories.saving : t.stories.save}</span>
                </button>
              )}
              <button
                type="button"
                className="button ghost"
                onClick={onResetData}
                title={t.stories.resetTitle}
                aria-label={t.stories.resetTitle}
              >
                🔄
              </button>
            </>
          )}

          {isCurrentStoryEditable && (
            <button
              type="button"
              className={`button ${canEdit ? "danger" : "ghost"}`}
              onClick={onToggleEdit}
              title={canEdit ? t.stories.exitEditTitle : t.stories.enterEditTitle}
            >
              {canEdit ? t.stories.exitEdit : t.stories.enterEdit}
            </button>
          )}

          <Link
            href={routeHref("/", { modal: "contact" })}
            prefetch
            className="button ghost"
            aria-label={t.contactDeveloper.btnLabel}
            title={t.contactDeveloper.btnLabel}
            style={{ textDecoration: "none" }}
          >
            💬 <span className="btn-label">{t.contactDeveloper.btnLabel}</span>
          </Link>

          <Link
            href={routeHref("/", { modal: "help" })}
            prefetch
            className="button ghost help-trigger"
            aria-label={t.topbar.helpAriaLabel}
            title={t.topbar.helpTitle}
            style={{ textDecoration: "none" }}
          >
            ❓
          </Link>

          <Link
            href={routeHref("/", { modal: "relation" })}
            prefetch
            className="button relation-trigger"
            title={t.topbar.relationTitle}
            style={{ textDecoration: "none" }}
          >
            🔗 <span className="btn-label">{t.topbar.relationBtn}</span>
          </Link>

          <Link
            href={routeHref("/", { modal: "events" })}
            prefetch
            className="button events-trigger"
            title={t.topbar.eventsTitle}
            style={{ textDecoration: "none" }}
          >
            <UiIcon name="birthday" size="sm" eager /> <span className="btn-label">{t.topbar.eventsBtn}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
