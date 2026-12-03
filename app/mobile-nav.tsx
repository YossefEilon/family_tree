"use client";

import type { ComponentProps } from "react";
import Link from "next/link";

export type MobileNavTab = "explorer" | "canvas" | "directory" | "stories";

type TabConfig = {
  id: MobileNavTab;
  icon: string;
  label: string;
  href: ComponentProps<typeof Link>["href"];
};

const TABS: TabConfig[] = [
  { id: "explorer", icon: "🧭", label: "סייר", href: { pathname: "/", query: { view: "explorer" } } },
  { id: "canvas", icon: "🌳", label: "מפה", href: { pathname: "/", query: { view: "canvas" } } },
  { id: "directory", icon: "📖", label: "אלפון", href: { pathname: "/", query: { view: "directory" } } },
  { id: "stories", icon: "📜", label: "סיפורים", href: "/stories" },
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
  onSelectView?: (view: "explorer" | "canvas" | "directory") => void;
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="ניווט ראשי">
      {TABS.map(tab => {
        const isActive = active === tab.id;
        const content = (
          <>
            <span className="mobile-bottom-nav-icon" aria-hidden="true">{tab.icon}</span>
            <span className="mobile-bottom-nav-label">{tab.label}</span>
          </>
        );

        if (tab.id !== "stories" && onSelectView) {
          return (
            <button
              key={tab.id}
              type="button"
              className={`mobile-bottom-nav-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelectView(tab.id as "explorer" | "canvas" | "directory")}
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
