"use client";

import React, { useEffect, useState } from "react";
import { parseStoryId, type StoryId } from "@/lib/stories-catalog";
import { useLanguage } from "../language-provider";
import MobileBottomNav from "../mobile-nav";
import ElbazStoryView, { type ElbazTab } from "./elbaz-story-view";
import AmzalagStoryView, { type AmzalagTab } from "./amzalag-story-view";
import PodlowskiStoryView, { type PodlowskiTab } from "./podlowski-story-view";
import EissenstatStoryView, { type EissenstatTab } from "./eissenstat-story-view";
import { StoriesHeader } from "./components/stories-header";
import { StorySwitcher } from "./components/story-switcher";
import type { ReadingScale } from "./components/chapter-reader";

const READING_SCALE_KEY = "family_stories_reading_scale";

const STANDARD_TABS: readonly ElbazTab[] = ["overview", "chapters", "memorial", "atlas", "directory"];

function parseStandardTab<T extends string>(value: string | null): T {
  if (value === "generations") return "directory" as T;
  if (value === "elbaz" || value === "amzalag") return "chapters" as T;
  return (value && (STANDARD_TABS as readonly string[]).includes(value) ? value : "overview") as T;
}

export default function StoriesPage() {
  const { locale, dir } = useLanguage();

  const [activeStory, setActiveStory] = useState<StoryId>("elbaz");
  const [elbazTab, setElbazTab] = useState<ElbazTab>("overview");
  const [amzalagTab, setAmzalagTab] = useState<AmzalagTab>("overview");
  const [podlowskiTab, setPodlowskiTab] = useState<PodlowskiTab>("overview");
  const [eissenstatTab, setEissenstatTab] = useState<EissenstatTab>("overview");
  const [readingScale, setReadingScale] = useState<ReadingScale>("md");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const rawStory = params.get("story");
    const tabParam = params.get("tab");

    let story = parseStoryId(rawStory);
    // Preserve legacy deep links like ?story=elbaz_amzalag&tab=amzalag or ?tab=amzalag
    if ((!rawStory || rawStory === "elbaz_amzalag" || rawStory === "elbaz-amzalag") && tabParam === "amzalag") {
      story = "amzalag";
    }

    setActiveStory(story);
    if (story === "amzalag") {
      setAmzalagTab(parseStandardTab<AmzalagTab>(tabParam));
    } else if (story === "podlowski") {
      setPodlowskiTab(parseStandardTab<PodlowskiTab>(tabParam));
    } else if (story === "eissenstat") {
      setEissenstatTab(parseStandardTab<EissenstatTab>(tabParam));
    } else {
      setElbazTab(parseStandardTab<ElbazTab>(tabParam));
    }

    const savedScale = localStorage.getItem(READING_SCALE_KEY);
    if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
      setReadingScale(savedScale);
    }
  }, []);

  const syncUrlParams = (storyId: StoryId, tab: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (storyId === "amzalag" || storyId === "podlowski" || storyId === "eissenstat") {
      url.searchParams.set("story", storyId);
    } else {
      url.searchParams.delete("story");
    }
    if (tab && tab !== "overview") {
      url.searchParams.set("tab", tab);
    } else {
      url.searchParams.delete("tab");
    }
    window.history.replaceState({}, "", url.toString());
  };

  const handleSelectStory = (storyId: StoryId) => {
    setActiveStory(storyId);
    const nextTab =
      storyId === "amzalag"
        ? amzalagTab
        : storyId === "podlowski"
          ? podlowskiTab
          : storyId === "eissenstat"
            ? eissenstatTab
            : elbazTab;
    syncUrlParams(storyId, nextTab);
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

      <main className="stories-content-wrap">
        <StorySwitcher
          locale={locale}
          activeStory={activeStory}
          onSelectStory={handleSelectStory}
        />

        {activeStory === "amzalag" ? (
          <AmzalagStoryView
            locale={locale}
            activeTab={amzalagTab}
            onChangeTab={handleChangeAmzalagTab}
            onSwitchStory={(target) => {
              handleSelectStory(target);
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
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
            onSwitchStory={(target) => {
              handleSelectStory(target);
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            readingScale={readingScale}
            onChangeReadingScale={handleChangeReadingScale}
          />
        )}
      </main>

      <MobileBottomNav active="stories" />
    </div>
  );
}
