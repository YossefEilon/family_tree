"use client";

import React, { useEffect, useRef, useState } from "react";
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
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const maxScroll = Math.max(docEl.scrollHeight - window.innerHeight, 1);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollProgress(pct);
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activeTab]);

  const handleClick = (tabId: T, buttonEl: HTMLButtonElement) => {
    onSelectTab(tabId);
    buttonEl.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });

    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        const anchor = anchorRef.current;
        if (anchor) {
          const targetY = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 6);
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      });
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
    <>
      <div ref={anchorRef} className="flow-nav-anchor" aria-hidden="true" />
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
      <div className="story-reading-progress" aria-hidden="true">
        <div
          className="story-reading-progress-bar"
          style={{ width: `${scrollProgress.toFixed(1)}%` }}
        />
      </div>
    </nav>
    </>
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
      window.requestAnimationFrame(() => {
        const anchor = document.querySelector(".flow-nav-anchor") ?? document.querySelector(".flow-nav");
        if (anchor) {
          const targetY = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 6);
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      });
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
