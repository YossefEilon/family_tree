"use client";

import React, { useRef } from "react";
import type { Locale } from "@/lib/i18n";

export interface StoryTabItem<T extends string> {
  id: T;
  icon: string;
  full: string;
  short: string;
  badge?: string | number;
}

interface StoryTabBarProps<T extends string> {
  ariaLabel: string;
  tabs: StoryTabItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  theme?: "warm" | "cobalt" | "slate" | "emerald";
}

export function StoryTabBar<T extends string>({
  ariaLabel,
  tabs,
  activeTab,
  onSelectTab,
  theme = "warm",
}: StoryTabBarProps<T>) {
  const navRef = useRef<HTMLElement | null>(null);

  const handleClick = (tabId: T, buttonEl: HTMLButtonElement) => {
    onSelectTab(tabId);
    buttonEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });

    if (navRef.current && typeof window !== "undefined") {
      const rect = navRef.current.getBoundingClientRect();
      // If user is scrolled down past the tab bar, scroll back up to the tab bar
      if (rect.top < 0 || rect.top > window.innerHeight * 0.6) {
        navRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const navThemeClass =
    theme === "cobalt"
      ? "flow-nav-cobalt"
      : theme === "slate"
        ? "flow-nav-slate"
        : theme === "emerald"
          ? "flow-nav-emerald"
          : "";

  return (
    <nav
      ref={navRef}
      className={`flow-nav ${navThemeClass}`}
      aria-label={ariaLabel}
    >
      <div className="flow-tabs" role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`flow-tab ${isActive ? "active" : ""}`}
              onClick={(e) => handleClick(tab.id, e.currentTarget)}
              role="tab"
              aria-selected={isActive}
            >
              <span className="flow-tab-icon" aria-hidden="true">
                {tab.icon}
              </span>
              <span className="flow-tab-full">{tab.full}</span>
              <span className="flow-tab-short">{tab.short}</span>
              {tab.badge !== undefined && (
                <span className="flow-tab-badge">{tab.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

interface StorySectionFooterProps<T extends string> {
  locale: Locale;
  tabs: StoryTabItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  theme?: "warm" | "cobalt" | "slate" | "emerald";
}

export function StorySectionFooter<T extends string>({
  locale,
  tabs,
  activeTab,
  onSelectTab,
  theme = "warm",
}: StorySectionFooterProps<T>) {
  const isEn = locale === "en";
  const idx = tabs.findIndex((t) => t.id === activeTab);
  if (idx === -1) return null;

  const prevTab = idx > 0 ? tabs[idx - 1] : null;
  const nextTab = idx < tabs.length - 1 ? tabs[idx + 1] : null;

  const jumpToTab = (tabId: T) => {
    onSelectTab(tabId);
    if (typeof window !== "undefined") {
      const nav = document.querySelector(".flow-nav");
      if (nav) {
        nav.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const footerThemeClass =
    theme === "cobalt"
      ? "story-section-footer-cobalt"
      : theme === "slate"
        ? "story-section-footer-slate"
        : theme === "emerald"
          ? "story-section-footer-emerald"
          : "";

  return (
    <nav
      className={`story-section-footer ${footerThemeClass}`}
      aria-label={isEn ? "Section navigation" : "מעבר בין מדורי הסיפור"}
    >
      {prevTab ? (
        <button
          type="button"
          className="story-section-foot-btn story-section-foot-prev"
          onClick={() => jumpToTab(prevTab.id)}
        >
          <span className="story-section-foot-dir">
            {isEn ? "← Previous section" : "→ למדור הקודם"}
          </span>
          <strong>
            {prevTab.icon} {prevTab.full}
          </strong>
        </button>
      ) : (
        <div />
      )}

      {nextTab ? (
        <button
          type="button"
          className="story-section-foot-btn story-section-foot-next"
          onClick={() => jumpToTab(nextTab.id)}
        >
          <span className="story-section-foot-dir">
            {isEn ? "Continue to next section →" : "המשך למדור הבא ←"}
          </span>
          <strong>
            {nextTab.icon} {nextTab.full}
          </strong>
        </button>
      ) : (
        <div />
      )}
    </nav>
  );
}
