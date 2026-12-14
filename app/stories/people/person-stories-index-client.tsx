"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { withLocaleParam } from "@/lib/i18n";
import { matchesSearchQuery } from "@/lib/search";
import { PERSON_STORIES_CATALOG } from "@/lib/person-stories";
import { getStoryCatalogEntry, type StoryId } from "@/lib/stories-catalog";
import { useLanguage } from "../../language-provider";
import MobileBottomNav from "../../mobile-nav";
import ContactDeveloperModal from "../../contact-developer-modal";
import { renderBidiText } from "../components/render-links";
import { StoriesHeader } from "../components/stories-header";

export default function PersonStoriesIndexClient() {
  const { locale, dir, t } = useLanguage();
  const isEn = locale === "en";
  const [query, setQuery] = useState("");
  const [dynastyFilter, setDynastyFilter] = useState<StoryId | "all">("all");
  const [requestStoryOpen, setRequestStoryOpen] = useState(false);

  const buildHref = (pathname: string, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  const availableDynasties = useMemo(() => {
    const ids = new Set<StoryId>();
    for (const entry of PERSON_STORIES_CATALOG) {
      if (entry.relatedFamilyStoryId) {
        ids.add(entry.relatedFamilyStoryId);
      }
    }
    return Array.from(ids).map((id) => getStoryCatalogEntry(id));
  }, []);

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PERSON_STORIES_CATALOG.filter((entry) => {
      if (dynastyFilter !== "all" && entry.relatedFamilyStoryId !== dynastyFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        entry.title.he,
        entry.title.en,
        entry.subtitle.he,
        entry.subtitle.en,
        entry.eyebrow.he,
        entry.eyebrow.en,
        ...entry.metaChips.he,
        ...entry.metaChips.en,
      ].join(" ");
      return matchesSearchQuery(haystack, query);
    });
  }, [query, dynastyFilter]);

  return (
    <div className="stories-shell" dir={dir} lang={locale}>
      <div className="stories-heritage-backdrop" aria-hidden="true" />
      <StoriesHeader
        canEdit={false}
        isCurrentStoryEditable={false}
        hasUnsavedChanges={false}
        isSaving={false}
        onSaveChanges={() => {}}
        onResetData={() => {}}
        onToggleEdit={() => {}}
      />

      <main className="stories-content-wrap person-stories-index-page">
        <div className="person-story-action-bar">
          <div className="person-story-breadcrumbs">
            <Link href={buildHref("/stories")} className="person-story-pill-link">
              <span aria-hidden="true">{isEn ? "←" : "→"}</span>
              <span>{isEn ? "Back to Family Chronicles" : "חזרה לכרוניקות המשפחה"}</span>
            </Link>
            <button
              type="button"
              className="person-story-pill-link"
              onClick={() => setRequestStoryOpen(true)}
            >
              <span aria-hidden="true">✍️</span>
              <span>{t.stories.requestStoryBtn}</span>
            </button>
          </div>
        </div>

        <section className="person-stories-index-hero">
          <span className="person-stories-index-eyebrow">
            📜 {t.stories.personalBiographiesCount(PERSON_STORIES_CATALOG.length)}
          </span>
          <h1>{t.stories.personalBiographiesLabel}</h1>
          <p>{t.stories.personalBiographiesSubtitle}</p>

          {(PERSON_STORIES_CATALOG.length > 1 || availableDynasties.length > 1) && (
            <div className="person-stories-index-controls">
              <input
                type="search"
                className="person-stories-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.stories.personalBiographiesSearchPlaceholder}
                aria-label={t.stories.personalBiographiesSearchPlaceholder}
              />

              {availableDynasties.length > 1 && (
                <div
                  className="person-stories-dynasty-filters"
                  role="group"
                  aria-label={isEn ? "Filter by family branch" : "סינון לפי ענף משפחתי"}
                >
                  <button
                    type="button"
                    className={`person-stories-filter-pill person-stories-filter-all ${dynastyFilter === "all" ? "active" : ""}`}
                    onClick={() => setDynastyFilter("all")}
                  >
                    {t.stories.personalBiographiesAll}
                  </button>
                  {availableDynasties.map((dynasty) => (
                    <button
                      key={dynasty.id}
                      type="button"
                      className={`person-stories-filter-pill ${dynastyFilter === dynasty.id ? "active" : ""}`}
                      onClick={() => setDynastyFilter(dynasty.id)}
                    >
                      {dynasty.title[locale]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {filteredStories.length === 0 ? (
          <div className="person-stories-index-empty">
            <p>{t.stories.personalBiographiesEmpty}</p>
            {(query.trim() !== "" || dynastyFilter !== "all") && (
              <button
                type="button"
                className="person-stories-reset-btn"
                onClick={() => {
                  setQuery("");
                  setDynastyFilter("all");
                }}
              >
                {isEn ? "Reset search & filters" : "איפוס חיפוש וסינון"}
              </button>
            )}
          </div>
        ) : (
          <section
            className="personal-stories-grid"
            aria-label={t.stories.personalBiographiesLabel}
          >
            {filteredStories.map((entry) => (
              <div
                key={entry.slug}
                className={`story-switcher-card personal-story-card story-switcher-theme-${entry.theme}`}
              >
                <Link
                  href={buildHref(`/stories/people/${entry.slug}`)}
                  className="personal-story-card-main"
                >
                  <div className="story-switcher-cover">
                    <img
                      src={entry.coverSrc}
                      alt={entry.coverAlt[locale]}
                      className="story-switcher-cover-img"
                      loading="lazy"
                      draggable={false}
                    />
                    <div className="story-switcher-cover-overlay" aria-hidden="true" />
                  </div>

                  <div className="story-switcher-body">
                    <div className="story-switcher-top">
                      <span className="story-switcher-eyebrow">{renderBidiText(entry.eyebrow[locale], !isEn)}</span>
                    </div>
                    <strong>{renderBidiText(entry.title[locale], !isEn)}</strong>
                    <small>{renderBidiText(entry.subtitle[locale], !isEn)}</small>
                    <div className="story-switcher-chips">
                      {entry.metaChips[locale].map((chip) => (
                        <span key={chip} className="story-meta-chip">
                          {renderBidiText(chip, !isEn)}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>

                <div className="personal-story-card-footer">
                  <Link
                    href={buildHref(`/stories/people/${entry.slug}`)}
                    className="personal-story-card-cta"
                  >
                    {t.profile.fullStoryCta} <span aria-hidden="true">{t.profile.relArrow}</span>
                  </Link>
                  <Link
                    href={buildHref("/", { person: entry.personId })}
                    className="personal-story-tree-link"
                  >
                    🌳 {isEn ? "In Tree" : "בעץ"}
                  </Link>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>

      {requestStoryOpen && (
        <ContactDeveloperModal
          initialCategory="new_branch"
          titleOverride={t.stories.requestStoryModalTitle}
          subtitleOverride={t.stories.requestStoryModalSubtitle}
          messagePlaceholderOverride={t.stories.requestStoryPlaceholder}
          pageContext="stories:people-index"
          onClose={() => setRequestStoryOpen(false)}
        />
      )}

      <MobileBottomNav active="stories" />
    </div>
  );
}
