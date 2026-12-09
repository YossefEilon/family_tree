"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useLanguage } from "./language-provider";
import { ResearchIcon, UiIcon, type UiIconName } from "./ui-icon";

export type MobileNavTab = "explorer" | "canvas" | "directory" | "world" | "research" | "stories";

type TabConfig = {
  id: MobileNavTab;
  icon: UiIconName | "research";
  labelKey: "mobileExplorer" | "mobileCanvas" | "mobileDirectory" | "mobileWorld" | "mobileResearch" | "mobileStories";
  href: ComponentProps<typeof Link>["href"];
};

const TABS: TabConfig[] = [
  { id: "explorer", icon: "explorer", labelKey: "mobileExplorer", href: { pathname: "/", query: { view: "explorer" } } },
  { id: "canvas", icon: "tree", labelKey: "mobileCanvas", href: { pathname: "/", query: { view: "canvas" } } },
  { id: "directory", icon: "directory", labelKey: "mobileDirectory", href: { pathname: "/", query: { view: "directory" } } },
  { id: "world", icon: "world", labelKey: "mobileWorld", href: { pathname: "/", query: { view: "world" } } },
  { id: "research", icon: "research", labelKey: "mobileResearch", href: { pathname: "/", query: { view: "research" } } },
  { id: "stories", icon: "stories", labelKey: "mobileStories", href: "/stories" },
];

/**
 * Fixed bottom tab bar shown on phone viewports (<= 768px) across `/` and `/stories`.
 * Hidden on desktop via CSS so SSR/hydration stays layout-shift free.
 */
export default function MobileBottomNav({
  active,
  onSelectView,
}: {
  active: MobileNavTab;
  onSelectView?: (view: "explorer" | "canvas" | "directory" | "world" | "research") => void;
}) {
  const { t } = useLanguage();

  return (
    <nav className="mobile-bottom-nav" aria-label={t.nav.mainAriaLabel}>
      {TABS.map(tab => {
        const isActive = active === tab.id;
        const content = (
          <>
            <span className="mobile-bottom-nav-icon" aria-hidden="true">
              {tab.icon === "research" ? <ResearchIcon /> : <UiIcon name={tab.icon} size="md" eager />}
            </span>
            <span className="mobile-bottom-nav-label">{t.nav[tab.labelKey]}</span>
          </>
        );

        if (tab.id !== "stories" && onSelectView) {
          return (
            <button
              key={tab.id}
              type="button"
              className={`mobile-bottom-nav-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelectView(tab.id as "explorer" | "canvas" | "directory" | "world" | "research")}
            >
              {content}
            </button>
          );
        }

        if (isActive) {
          return (
            <span
              key={tab.id}
              className="mobile-bottom-nav-item active"
              aria-current="page"
            >
              {content}
            </span>
          );
        }

        return (
          <Link
            key={tab.id}
            href={tab.href}
            prefetch
            className="mobile-bottom-nav-item"
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
