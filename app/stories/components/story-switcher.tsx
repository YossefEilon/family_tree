"use client";

import React from "react";
import Link from "next/link";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { PERSON_STORIES_CATALOG } from "@/lib/person-stories";
import { STORIES_CATALOG, type StoryId } from "@/lib/stories-catalog";
import { useLanguage } from "../../language-provider";
import { renderBidiText } from "./render-links";

interface StorySwitcherProps {
  locale: Locale;
  activeStory: StoryId;
  onSelectStory: (storyId: StoryId) => void;
}

export function StorySwitcher({ locale, activeStory, onSelectStory }: StorySwitcherProps) {
  const isEn = locale === "en";
  const { t } = useLanguage();

  const personalBiographiesHref = (() => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return {
      pathname: "/stories/people",
      search: search ? `?${search}` : "",
    };
  })();

  return (
    <section
      className="story-switcher-section"
      aria-label={isEn ? "Select a family story" : "בחירת סיפור משפחתי"}
    >
      <div className="story-switcher-header">
        <div className="story-switcher-header-meta">
          <span className="story-switcher-label">
            {isEn ? "Family Chronicles Library" : "ספריית סיפורי המשפחה"}
          </span>
          <span className="story-switcher-count">
            {isEn
              ? `${STORIES_CATALOG.length} Chronicles`
              : `${STORIES_CATALOG.length} כרוניקות משפחתיות`}
          </span>
        </div>

        {PERSON_STORIES_CATALOG.length > 0 && (
          <Link href={personalBiographiesHref} className="story-switcher-biographies-link">
            <span aria-hidden="true">📜</span>
            <span>{t.stories.personalBiographiesLabel}</span>
            <span className="story-switcher-biographies-badge">
              {PERSON_STORIES_CATALOG.length}
            </span>
            <span aria-hidden="true">{t.profile.relArrow}</span>
          </Link>
        )}
      </div>

      <div className="story-switcher-bar">
        {STORIES_CATALOG.map((entry) => {
          const isActive = activeStory === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              className={`story-switcher-card story-switcher-theme-${entry.theme} ${isActive ? "active" : ""}`}
              onClick={() => onSelectStory(entry.id)}
              aria-pressed={isActive}
            >
              <div className="story-switcher-cover">
                <img
                  src={entry.coverSrc}
                  alt={entry.coverAlt[locale]}
                  className="story-switcher-cover-img"
                  loading="eager"
                  draggable={false}
                />
                <div className="story-switcher-cover-overlay" aria-hidden="true" />
                {isActive && (
                  <span className="story-switcher-active-pill story-switcher-cover-pill">
                    {isEn ? "Reading" : "בקריאה"}
                  </span>
                )}
              </div>

              <div className="story-switcher-body">
                <div className="story-switcher-top">
                  <span className="story-switcher-eyebrow">{renderBidiText(entry.eyebrow[locale])}</span>
                </div>
                <strong>{renderBidiText(entry.title[locale])}</strong>
                <small>{renderBidiText(entry.subtitle[locale])}</small>
                <div className="story-switcher-chips">
                  {entry.metaChips[locale].map((chip) => (
                    <span key={chip} className="story-meta-chip">
                      {renderBidiText(chip)}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
