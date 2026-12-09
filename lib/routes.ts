export type ViewMode = "canvas" | "explorer" | "directory" | "world" | "research";
export type NavTab = ViewMode | "stories";

export type ViewRoutePath = "/canvas" | "/explorer" | "/directory" | "/world" | "/research";
export type TabRoutePath = ViewRoutePath | "/stories";

const VIEW_MODE_SET = new Set<string>(["canvas", "explorer", "directory", "world", "research"]);

export function pathForView(mode: ViewMode): ViewRoutePath {
  return `/${mode}`;
}

export function pathForTab(tab: NavTab): TabRoutePath {
  return `/${tab}`;
}

export function parseLegacyViewParam(value: string | null | undefined): ViewMode | null {
  if (!value) return null;
  return VIEW_MODE_SET.has(value) ? (value as ViewMode) : null;
}

export function viewModeFromPathname(pathname: string | null | undefined): ViewMode | null {
  if (!pathname) return null;
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/") return null;
  const segment = normalized.slice(1);
  return VIEW_MODE_SET.has(segment) ? (segment as ViewMode) : null;
}
