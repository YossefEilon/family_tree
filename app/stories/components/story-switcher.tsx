"use client";

import React from "react";
import type { Locale } from "@/lib/i18n";
import { STORIES_CATALOG, type StoryId } from "@/lib/stories-catalog";

interface StorySwitcherProps {
  locale: Locale;
  activeStory: StoryId;
  onSelectStory: (storyId: StoryId) => void;
}

export function StorySwitcher({ locale, activeStory, onSelectStory }: StorySwitcherProps) {
  const isEn = locale === "en";

  return (
    <section
      className="story-switcher-section"
      aria-label={isEn ? "Select a family story" : "בחירת סיפור משפחתי"}
    >
      <div className="story-switcher-header">
        <span className="story-switcher-label">
          {isEn ? "Family Chronicles Library" : "ספריית סיפורי המשפחה"}
        </span>
        <span className="story-switcher-count">
          {isEn
            ? `${STORIES_CATALOG.length} Chronicles`
            : `${STORIES_CATALOG.length} כרוניקות משפחתיות`}
        </span>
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
              <div className="story-switcher-top">
                <span className="story-switcher-eyebrow">{entry.eyebrow[locale]}</span>
                {isActive && (
                  <span className="story-switcher-active-pill">
                    {isEn ? "Reading" : "בקריאה"}
                  </span>
                )}
              </div>
              <strong>{entry.title[locale]}</strong>
              <small>{entry.subtitle[locale]}</small>
              <div className="story-switcher-chips">
                {entry.metaChips[locale].map((chip) => (
                  <span key={chip} className="story-meta-chip">
                    {chip}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
