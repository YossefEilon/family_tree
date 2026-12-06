"use client";

import React, { useEffect, useState } from "react";
import {
  initialStoriesData,
  type StoriesData,
  type StoryChapter,
  type GeoStation,
  type RosterPerson,
} from "@/lib/stories-data";
import { initialStoriesDataEn } from "@/lib/stories-data-en";
import { podlowskiStoryHe } from "@/lib/podlowski-story-data";
import { podlowskiStoryEn } from "@/lib/podlowski-story-data-en";
import { getStoryCatalogEntry, parseStoryId, type StoryId } from "@/lib/stories-catalog";
import { useLanguage } from "../language-provider";
import MobileBottomNav from "../mobile-nav";
import PodlowskiStoryView, { type PodlowskiTab } from "./podlowski-story-view";
import { ElbazAmzalagView, type ElbazTab } from "./components/elbaz-amzalag-view";
import { StoriesHeader } from "./components/stories-header";
import { StorySwitcher } from "./components/story-switcher";
import type { ReadingScale } from "./components/chapter-reader";
import {
  ExportStoryModal,
  ManagePasswordModal,
  EditChapterModal,
  EditStationModal,
  EditPersonModal,
  EditStatsModal,
  type EditingChapterState,
  type EditingStationState,
  type EditingPersonState,
} from "./components/edit-modals";

const READING_SCALE_KEY = "family_stories_reading_scale";

const ELBAZ_TABS: readonly ElbazTab[] = ["overview", "elbaz", "amzalag", "atlas", "generations"];
const PODLOWSKI_TABS: readonly PodlowskiTab[] = ["overview", "chapters", "memorial", "atlas", "directory"];

function localStorageKey(locale: "he" | "en"): string {
  return locale === "en" ? "family_stories_custom_data_en" : "family_stories_custom_data";
}

function parseElbazTab(value: string | null): ElbazTab {
  return value && (ELBAZ_TABS as readonly string[]).includes(value) ? (value as ElbazTab) : "overview";
}

function parsePodlowskiTab(value: string | null): PodlowskiTab {
  return value && (PODLOWSKI_TABS as readonly string[]).includes(value) ? (value as PodlowskiTab) : "overview";
}

export default function StoriesPage() {
  const { locale, dir, t } = useLanguage();
  const isEn = locale === "en";
  const defaultStories = isEn ? initialStoriesDataEn : initialStoriesData;

  const [activeStory, setActiveStory] = useState<StoryId>("elbaz_amzalag");
  const [elbazTab, setElbazTab] = useState<ElbazTab>("overview");
  const [podlowskiTab, setPodlowskiTab] = useState<PodlowskiTab>("overview");
  const [readingScale, setReadingScale] = useState<ReadingScale>("md");
  const [data, setData] = useState<StoriesData>(defaultStories);

  // Modals & manager state
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [managePasswordOpen, setManagePasswordOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const [canEdit, setCanEdit] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [editingChapter, setEditingChapter] = useState<EditingChapterState | null>(null);
  const [editingStation, setEditingStation] = useState<EditingStationState | null>(null);
  const [editingPerson, setEditingPerson] = useState<EditingPersonState | null>(null);
  const [editingStats, setEditingStats] = useState(false);
  const [statsDraft, setStatsDraft] = useState(defaultStories.stats);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync initial story, tab, and reading scale on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const story = parseStoryId(params.get("story"));
    setActiveStory(story);
    const tabParam = params.get("tab");
    if (story === "podlowski") {
      setPodlowskiTab(parsePodlowskiTab(tabParam));
    } else {
      setElbazTab(parseElbazTab(tabParam));
    }

    const savedScale = localStorage.getItem(READING_SCALE_KEY);
    if (savedScale === "sm" || savedScale === "md" || savedScale === "lg") {
      setReadingScale(savedScale);
    }
  }, []);

  const syncUrlParams = (storyId: StoryId, tab: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (storyId === "podlowski") {
      url.searchParams.set("story", "podlowski");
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
    const nextTab = storyId === "podlowski" ? podlowskiTab : elbazTab;
    syncUrlParams(storyId, nextTab);
  };

  const handleChangeElbazTab = (tab: ElbazTab) => {
    setElbazTab(tab);
    syncUrlParams("elbaz_amzalag", tab);
  };

  const handleChangePodlowskiTab = (tab: PodlowskiTab) => {
    setPodlowskiTab(tab);
    syncUrlParams("podlowski", tab);
  };

  const handleChangeReadingScale = (scale: ReadingScale) => {
    setReadingScale(scale);
    if (typeof window !== "undefined") {
      localStorage.setItem(READING_SCALE_KEY, scale);
    }
  };

  // Check manage authorization on mount
  useEffect(() => {
    fetch("/api/manage")
      .then((res) => (res.ok ? res.json() : { authorized: false }))
      .then((json: { authorized?: boolean }) => {
        if (json.authorized) setCanEdit(true);
      })
      .catch(() => {});
  }, []);

  // Load locale-appropriate stories data when locale changes
  useEffect(() => {
    const fallback = locale === "en" ? initialStoriesDataEn : initialStoriesData;
    const storageKey = localStorageKey(locale);
    let cancelled = false;
    setData(fallback);
    setStatsDraft(fallback.stats);
    setHasUnsavedChanges(false);

    fetch(`/api/stories?lang=${locale}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((serverData: StoriesData | null) => {
        if (cancelled) return;
        if (serverData && serverData.elbazChapters) {
          setData(serverData);
          setStatsDraft(serverData.stats);
        } else {
          const local = localStorage.getItem(storageKey);
          if (local) {
            try {
              const parsed = JSON.parse(local) as StoriesData;
              setData(parsed);
              setStatsDraft(parsed.stats);
            } catch {
              // use default
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [locale]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSubmitting(true);
    try {
      const res = await fetch("/api/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      if (res.ok) {
        setCanEdit(true);
        setManagePasswordOpen(false);
        setPasswordInput("");
        showToast(t.stories.toastEditOn);
      } else {
        const json = (await res.json().catch(() => ({ error: t.stories.passwordWrong }))) as { error?: string };
        setPasswordError(isEn ? t.stories.passwordWrong : json.error || t.stories.passwordWrong);
      }
    } catch {
      setPasswordError(t.stories.passwordErr);
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const handleLeaveEdit = async () => {
    await fetch("/api/manage", { method: "DELETE" }).catch(() => {});
    setCanEdit(false);
    showToast(t.stories.toastEditOff);
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem(localStorageKey(locale), JSON.stringify(data));
      const res = await fetch(`/api/stories?lang=${locale}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setHasUnsavedChanges(false);
        showToast(t.stories.toastSaved);
      } else {
        showToast(t.stories.toastSavedLocal);
      }
    } catch {
      showToast(t.stories.toastSaveErr);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm(t.stories.resetConfirm)) return;
    try {
      await fetch(`/api/stories?lang=${locale}`, { method: "DELETE" }).catch(() => {});
      localStorage.removeItem(localStorageKey(locale));
      setData(defaultStories);
      setStatsDraft(defaultStories.stats);
      setHasUnsavedChanges(false);
      showToast(t.stories.toastReset);
    } catch {
      showToast(t.stories.toastResetErr);
    }
  };

  const copyToClipboard = (text: string, msg: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(msg);
  };

  const currentStoryEntry = getStoryCatalogEntry(activeStory);

  return (
    <div className="stories-shell" dir={dir} lang={locale}>
      <StoriesHeader
        canEdit={canEdit}
        isCurrentStoryEditable={currentStoryEntry.editable}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        onSaveChanges={handleSaveChanges}
        onResetData={handleResetData}
        onToggleEdit={() => (canEdit ? handleLeaveEdit() : setManagePasswordOpen(true))}
        onOpenExport={() => setEmbedModalOpen(true)}
      />

      <main className="stories-content-wrap">
        <StorySwitcher
          locale={locale}
          activeStory={activeStory}
          onSelectStory={handleSelectStory}
        />

        {activeStory === "podlowski" ? (
          <PodlowskiStoryView
            locale={locale}
            activeTab={podlowskiTab}
            onChangeTab={handleChangePodlowskiTab}
            readingScale={readingScale}
            onChangeReadingScale={handleChangeReadingScale}
          />
        ) : (
          <ElbazAmzalagView
            locale={locale}
            data={data}
            activeTab={elbazTab}
            onChangeTab={handleChangeElbazTab}
            readingScale={readingScale}
            onChangeReadingScale={handleChangeReadingScale}
            canEdit={canEdit}
            onEditStats={() => {
              setStatsDraft(data.stats);
              setEditingStats(true);
            }}
            onAddChapter={(branch, newChapter: StoryChapter) => {
              const key = branch === "elbaz" ? "elbazChapters" : "amzalagChapters";
              const nextIndex = data[key].length;
              setData({ ...data, [key]: [...data[key], newChapter] });
              setHasUnsavedChanges(true);
              return nextIndex;
            }}
            onEditChapter={(branch, index, chapter) => {
              setEditingChapter({ branch, index, draft: { ...chapter } });
            }}
            onDeleteChapter={(branch, index) => {
              const key = branch === "elbaz" ? "elbazChapters" : "amzalagChapters";
              setData({ ...data, [key]: data[key].filter((_, idx) => idx !== index) });
              setHasUnsavedChanges(true);
            }}
            onAddStation={(station: GeoStation) => {
              const nextIndex = data.geoStations.length;
              setData({ ...data, geoStations: [...data.geoStations, station] });
              setHasUnsavedChanges(true);
              return nextIndex;
            }}
            onEditStation={(index, station) => {
              setEditingStation({ index, draft: { ...station } });
            }}
            onDeleteStation={(index) => {
              setData({ ...data, geoStations: data.geoStations.filter((_, idx) => idx !== index) });
              setHasUnsavedChanges(true);
            }}
            onAddPerson={(person: RosterPerson) => {
              setData({ ...data, peopleRoster: [person, ...data.peopleRoster] });
              setHasUnsavedChanges(true);
              setEditingPerson({ index: 0, draft: person });
            }}
            onEditPerson={(index, person) => {
              setEditingPerson({ index, draft: { ...person } });
            }}
          />
        )}
      </main>

      <ExportStoryModal
        open={embedModalOpen}
        onClose={() => setEmbedModalOpen(false)}
        onCopyJson={() => {
          const exportPayload =
            activeStory === "podlowski" ? (isEn ? podlowskiStoryEn : podlowskiStoryHe) : data;
          copyToClipboard(JSON.stringify(exportPayload, null, 2), t.stories.toastCopied);
        }}
        onCopyLink={() => {
          const url =
            typeof window !== "undefined"
              ? window.location.href
              : "https://family-tree-kappa-wine.vercel.app/stories";
          copyToClipboard(url, t.stories.toastCopied);
        }}
      />

      <ManagePasswordModal
        open={managePasswordOpen}
        onClose={() => setManagePasswordOpen(false)}
        passwordInput={passwordInput}
        onChangePassword={setPasswordInput}
        passwordError={passwordError}
        submitting={passwordSubmitting}
        onSubmit={handlePasswordSubmit}
      />

      <EditChapterModal
        state={editingChapter}
        onChange={setEditingChapter}
        onApply={(st) => {
          const branchKey = st.branch === "elbaz" ? "elbazChapters" : "amzalagChapters";
          const nextChapters = [...data[branchKey]];
          nextChapters[st.index] = st.draft;
          setData({ ...data, [branchKey]: nextChapters });
          setHasUnsavedChanges(true);
          setEditingChapter(null);
          showToast(
            isEn ? "Chapter updated! Remember to click Save." : "הפרק עודכן! זכור ללחוץ על 'שמור שינויים'."
          );
        }}
      />

      <EditStationModal
        state={editingStation}
        onChange={setEditingStation}
        onApply={(st) => {
          const nextStations = [...data.geoStations];
          nextStations[st.index] = st.draft;
          setData({ ...data, geoStations: nextStations });
          setHasUnsavedChanges(true);
          setEditingStation(null);
          showToast(
            isEn ? "Station updated! Remember to click Save." : "התחנה עודכנה! זכור ללחוץ על 'שמור שינויים'."
          );
        }}
      />

      <EditPersonModal
        state={editingPerson}
        onChange={setEditingPerson}
        onApply={(st) => {
          const nextRoster = [...data.peopleRoster];
          nextRoster[st.index] = st.draft;
          setData({ ...data, peopleRoster: nextRoster });
          setHasUnsavedChanges(true);
          setEditingPerson(null);
          showToast(
            isEn ? "Figure updated! Remember to click Save." : "הדמות עודכנה! זכור ללחוץ על 'שמור שינויים'."
          );
        }}
      />

      <EditStatsModal
        open={editingStats}
        onClose={() => setEditingStats(false)}
        title={data.title}
        subtitle={data.subtitle}
        heroBadge={data.heroBadge}
        statsDraft={statsDraft}
        onChangeHero={(patch) => setData({ ...data, ...patch })}
        onChangeStats={setStatsDraft}
        onApply={() => {
          setData({ ...data, stats: statsDraft });
          setHasUnsavedChanges(true);
          setEditingStats(false);
          showToast(
            isEn ? "Stats updated! Remember to click Save." : "הנתונים עודכנו! זכור ללחוץ על 'שמור שינויים'."
          );
        }}
      />

      {toastMessage && <div className="stories-toast">{toastMessage}</div>}

      <MobileBottomNav active="stories" />
    </div>
  );
}
