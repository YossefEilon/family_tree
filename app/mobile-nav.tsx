"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useLanguage } from "./language-provider";

export type MobileNavTab = "explorer" | "canvas" | "directory" | "world" | "stories";

type TabConfig = {
  id: MobileNavTab;
  icon: string;
  labelKey: "mobileExplorer" | "mobileCanvas" | "mobileDirectory" | "mobileWorld" | "mobileStories";
  href: ComponentProps<typeof Link>["href"];
};

const TABS: TabConfig[] = [
  { id: "explorer", icon: "🧭", labelKey: "mobileExplorer", href: { pathname: "/", query: { view: "explorer" } } },
  { id: "canvas", icon: "🌳", labelKey: "mobileCanvas", href: { pathname: "/", query: { view: "canvas" } } },
  { id: "directory", icon: "📖", labelKey: "mobileDirectory", href: { pathname: "/", query: { view: "directory" } } },
  { id: "world", icon: "🌍", labelKey: "mobileWorld", href: { pathname: "/", query: { view: "world" } } },
  { id: "stories", icon: "📜", labelKey: "mobileStories", href: "/stories" },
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
  onSelectView?: (view: "explorer" | "canvas" | "directory" | "world") => void;
}) {
  const { t } = useLanguage();

  return (
    <nav className="mobile-bottom-nav" aria-label={t.nav.mainAriaLabel}>
      {TABS.map(tab => {
        const isActive = active === tab.id;
        const content = (
          <>
            <span className="mobile-bottom-nav-icon" aria-hidden="true">{tab.icon}</span>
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
              onClick={() => onSelectView(tab.id as "explorer" | "canvas" | "directory" | "world")}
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
