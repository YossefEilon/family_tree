"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { withLocaleParam } from "@/lib/i18n";
import { PERSON_STORIES_CATALOG } from "@/lib/person-stories";
import { matchesSearchQuery } from "@/lib/search";
import { parseStoryId, STORIES_CATALOG, type StoryId } from "@/lib/stories-catalog";
import { useLanguage } from "../language-provider";
import MobileBottomNav from "../mobile-nav";
import ContactDeveloperModal from "../contact-developer-modal";
import ElbazStoryView, { type ElbazTab } from "./elbaz-story-view";
import AmzalagStoryView, { type AmzalagTab } from "./amzalag-story-view";
import PodlowskiStoryView, { type PodlowskiTab } from "./podlowski-story-view";
import EissenstatStoryView, { type EissenstatTab } from "./eissenstat-story-view";
import { StoriesHeader } from "./components/stories-header";
import { renderBidiText } from "./components/render-links";
import type { ReadingScale } from "./components/chapter-reader";

const READING_SCALE_KEY = "family_stories_reading_scale";

const STANDARD_TABS: readonly ElbazTab[] = ["overview", "chapters", "memorial", "atlas", "directory"];

function parseStandardTab<T extends string>(value: string | null): T {
  if (value === "generations") return "directory" as T;
  if (value === "elbaz" || value === "amzalag") return "chapters" as T;
  return (value && (STANDARD_TABS as readonly string[]).includes(value) ? value : "overview") as T;
}

function resolveStoryFromParams(params: URLSearchParams): { story: StoryId | null; tabParam: string | null } {
  const rawStory = params.get("story");
  const tabParam = params.get("tab");

  // Preserve legacy deep links like ?story=elbaz_amzalag&tab=amzalag or ?tab=amzalag
  if ((!rawStory || rawStory === "elbaz_amzalag" || rawStory === "elbaz-amzalag") && tabParam === "amzalag") {
    return { story: "amzalag", tabParam };
  }
  if (!rawStory) {
    return { story: null, tabParam };
  }
  return { story: parseStoryId(rawStory), tabParam };
}

export default function StoriesPage() {
  const { locale, dir, t } = useLanguage();
  const isEn = locale === "en";

  const [activeStory, setActiveStory] = useState<StoryId | null>(null);
  const [requestStoryOpen, setRequestStoryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [elbazTab, setElbazTab] = useState<ElbazTab>("overview");
  const [amzalagTab, setAmzalagTab] = useState<AmzalagTab>("overview");
  const [podlowskiTab, setPodlowskiTab] = useState<PodlowskiTab>("overview");
  const [eissenstatTab, setEissenstatTab] = useState<EissenstatTab>("overview");
  const [readingScale, setReadingScale] = useState<ReadingScale>("md");

  const applyUrlState = useCallback(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const { story, tabParam } = resolveStoryFromParams(params);
    setActiveStory(story);
    if (story === "amzalag") {
      setAmzalagTab(parseStandardTab<AmzalagTab>(tabParam));
    } else if (story === "podlowski") {
      setPodlowskiTab(parseStandardTab<PodlowskiTab>(tabParam));
    } else if (story === "eissenstat") {
      setEissenstatTab(parseStandardTab<EissenstatTab>(tabParam));
    } else if (story === "elbaz") {
      setElbazTab(parseStandardTab<ElbazTab>(tabParam));
    }
  }, []);

  useEffect(() => {
    applyUrlState();
    if (typeof window === "undefined") return;
    const savedScale = localStorage.getItem(READING_SCALE_KEY);
    if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
      setReadingScale(savedScale);
    }
    const onPopState = () => applyUrlState();
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyUrlState]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (activeStory) {
      const entry = STORIES_CATALOG.find((s) => s.id === activeStory);
      if (entry) {
        document.title = isEn
          ? `${entry.title.en} — ${BRAND.en.chroniclesTitle}`
          : `${entry.title.he} — ${BRAND.he.chroniclesTitle}`;
        return;
      }
    }
    document.title = BRAND[locale].chroniclesTitle;
  }, [activeStory, isEn, locale]);

  const buildHref = (pathname: string, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(extra);
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

  const syncUrlParams = (storyId: StoryId | null, tab: string, mode: "push" | "replace" = "replace") => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (storyId) {
      url.searchParams.set("story", storyId);
      if (tab && tab !== "overview") {
        url.searchParams.set("tab", tab);
      } else {
        url.searchParams.delete("tab");
      }
    } else {
      url.searchParams.delete("story");
      url.searchParams.delete("tab");
    }
    if (mode === "push") {
      window.history.pushState({}, "", url.toString());
    } else {
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleSelectStory = (storyId: StoryId | null) => {
    setActiveStory(storyId);
    if (!storyId) {
      syncUrlParams(null, "", "push");
    } else {
      const nextTab =
        storyId === "amzalag"
          ? amzalagTab
          : storyId === "podlowski"
            ? podlowskiTab
            : storyId === "eissenstat"
              ? eissenstatTab
              : elbazTab;
      syncUrlParams(storyId, nextTab, "push");
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleChangeElbazTab = (tab: ElbazTab) => {
    setElbazTab(tab);
    syncUrlParams("elbaz", tab);
  };

  const handleChangeAmzalagTab = (tab: AmzalagTab) => {
    setAmzalagTab(tab);
    syncUrlParams("amzalag", tab);
  };

  const handleChangePodlowskiTab = (tab: PodlowskiTab) => {
    setPodlowskiTab(tab);
    syncUrlParams("podlowski", tab);
  };

  const handleChangeEissenstatTab = (tab: EissenstatTab) => {
    setEissenstatTab(tab);
    syncUrlParams("eissenstat", tab);
  };

  const handleChangeReadingScale = (scale: ReadingScale) => {
    setReadingScale(scale);
    if (typeof window !== "undefined") {
      localStorage.setItem(READING_SCALE_KEY, scale);
    }
  };

  const filteredChronicles = useMemo(() => {
    const q = query.trim();
    if (!q) return STORIES_CATALOG;
    return STORIES_CATALOG.filter((entry) => {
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
      return matchesSearchQuery(haystack, q);
    });
  }, [query]);

  return (
    <div className="stories-shell" dir={dir} lang={locale}>
      <div className="stories-heritage-backdrop" aria-hidden="true" />
      <StoriesHeader
        activeStory={activeStory}
        canEdit={false}
        isCurrentStoryEditable={false}
        hasUnsavedChanges={false}
        isSaving={false}
        onSaveChanges={() => {}}
        onResetData={() => {}}
        onToggleEdit={() => {}}
      />

      {activeStory === null ? (
        <main className="stories-content-wrap person-stories-index-page">
          <div className="person-story-action-bar">
            <div className="person-story-breadcrumbs">
              {PERSON_STORIES_CATALOG.length > 0 && (
                <Link href={buildHref("/stories/people")} className="story-switcher-biographies-link">
                  <span aria-hidden="true">📜</span>
                  <span>{t.stories.personalBiographiesLabel}</span>
                  <span className="story-switcher-biographies-badge">
                    {PERSON_STORIES_CATALOG.length}
                  </span>
                  <span aria-hidden="true">{t.profile.relArrow}</span>
                </Link>
              )}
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
              📚 {t.stories.familyChroniclesCount(STORIES_CATALOG.length)}
            </span>
            <h1>{t.stories.familyChroniclesLabel}</h1>
            <p>{t.stories.familyChroniclesSubtitle}</p>

            {STORIES_CATALOG.length > 1 && (
              <div className="person-stories-index-controls">
                <input
                  type="search"
                  className="person-stories-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.stories.familyChroniclesSearchPlaceholder}
                  aria-label={t.stories.familyChroniclesSearchPlaceholder}
                />
              </div>
            )}
          </section>

          {filteredChronicles.length === 0 ? (
            <div className="person-stories-index-empty">
              <p>{t.stories.familyChroniclesEmpty}</p>
              {query.trim() !== "" && (
                <button
                  type="button"
                  className="person-stories-reset-btn"
                  onClick={() => setQuery("")}
                >
                  {isEn ? "Reset search" : "איפוס חיפוש"}
                </button>
              )}
            </div>
          ) : (
            <section
              className="personal-stories-grid"
              aria-label={t.stories.familyChroniclesLabel}
            >
              {filteredChronicles.map((entry) => (
                <div
                  key={entry.id}
                  className={`story-switcher-card personal-story-card story-switcher-theme-${entry.theme}`}
                >
                  <button
                    type="button"
                    className="personal-story-card-main family-story-card-btn"
                    onClick={() => handleSelectStory(entry.id)}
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

                  <div className="personal-story-card-footer">
                    <button
                      type="button"
                      className="personal-story-card-cta family-story-card-cta-btn"
                      onClick={() => handleSelectStory(entry.id)}
                    >
                      {t.stories.familyChroniclesReadCta} <span aria-hidden="true">{t.profile.relArrow}</span>
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
        </main>
      ) : (
        <main className="stories-content-wrap">
          <div className="person-story-action-bar">
            <div className="person-story-breadcrumbs">
              <button
                type="button"
                className="person-story-pill-link"
                onClick={() => handleSelectStory(null)}
              >
                <span aria-hidden="true">{isEn ? "←" : "→"}</span>
                <span>{t.stories.backToFamilyChronicles}</span>
              </button>

              {PERSON_STORIES_CATALOG.length > 0 && (
                <Link href={buildHref("/stories/people")} className="person-story-pill-link">
                  <span aria-hidden="true">📜</span>
                  <span>{t.stories.personalBiographiesLabel}</span>
                </Link>
              )}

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

          {activeStory === "amzalag" ? (
            <AmzalagStoryView
              locale={locale}
              activeTab={amzalagTab}
              onChangeTab={handleChangeAmzalagTab}
              onSwitchStory={(target) => handleSelectStory(target)}
              readingScale={readingScale}
              onChangeReadingScale={handleChangeReadingScale}
            />
          ) : activeStory === "podlowski" ? (
            <PodlowskiStoryView
              locale={locale}
              activeTab={podlowskiTab}
              onChangeTab={handleChangePodlowskiTab}
              readingScale={readingScale}
              onChangeReadingScale={handleChangeReadingScale}
            />
          ) : activeStory === "eissenstat" ? (
            <EissenstatStoryView
              locale={locale}
              activeTab={eissenstatTab}
              onChangeTab={handleChangeEissenstatTab}
              readingScale={readingScale}
              onChangeReadingScale={handleChangeReadingScale}
            />
          ) : (
            <ElbazStoryView
              locale={locale}
              activeTab={elbazTab}
              onChangeTab={handleChangeElbazTab}
              onSwitchStory={(target) => handleSelectStory(target)}
              readingScale={readingScale}
              onChangeReadingScale={handleChangeReadingScale}
            />
          )}
        </main>
      )}

      {requestStoryOpen && (
        <ContactDeveloperModal
          initialCategory="new_branch"
          titleOverride={t.stories.requestStoryModalTitle}
          subtitleOverride={t.stories.requestStoryModalSubtitle}
          messagePlaceholderOverride={t.stories.requestStoryPlaceholder}
          pageContext={`stories:${activeStory ?? "index"}`}
          onClose={() => setRequestStoryOpen(false)}
        />
      )}

      <MobileBottomNav active="stories" />
    </div>
  );
}
