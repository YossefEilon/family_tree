"use client";

import Link from "next/link";
import { withLocaleParam } from "@/lib/i18n";
import { pathForTab, type NavTab } from "@/lib/routes";
import { useLanguage } from "./language-provider";
import { ResearchIcon, UiIcon, type UiIconName } from "./ui-icon";

export type MobileNavTab = NavTab;

type TabConfig = {
  id: MobileNavTab;
  icon: UiIconName | "research";
  labelKey: "mobileExplorer" | "mobileCanvas" | "mobileDirectory" | "mobileWorld" | "mobileResearch" | "mobileStories";
};

const TABS: TabConfig[] = [
  { id: "explorer", icon: "explorer", labelKey: "mobileExplorer" },
  { id: "canvas", icon: "tree", labelKey: "mobileCanvas" },
  { id: "directory", icon: "directory", labelKey: "mobileDirectory" },
  { id: "world", icon: "world", labelKey: "mobileWorld" },
  { id: "research", icon: "research", labelKey: "mobileResearch" },
  { id: "stories", icon: "stories", labelKey: "mobileStories" },
];

/**
 * Fixed bottom tab bar shown on phone viewports (<= 768px) across all top-level routes.
 * Hidden on desktop via CSS so SSR/hydration stays layout-shift free.
 */
export default function MobileBottomNav({
  active,
}: {
  active: MobileNavTab;
}) {
  const { locale, t } = useLanguage();

  const tabHref = (tab: MobileNavTab) => {
    const pathname = pathForTab(tab);
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname, search: search ? `?${search}` : "" };
  };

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
            href={tabHref(tab.id)}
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
