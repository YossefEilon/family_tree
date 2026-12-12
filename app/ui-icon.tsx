import { getEraAvatar } from "@/lib/getEraAvatar";

export type UiIconName =
  | "tree"
  | "explorer"
  | "directory"
  | "world"
  | "stories"
  | "memorial"
  | "birthday"
  | "hourglass"
  | "calendar"
  | "location"
  | "sprout"
  | "focus"
  | "research";

export type UiIconSize = "xs" | "sm" | "md" | "lg" | "hero";

const UI_ICON_PATHS: Record<UiIconName, string> = {
  tree: "/assets/ui/eilon-tree.webp",
  explorer: "/assets/ui/icon-explorer.webp",
  directory: "/assets/ui/icon-directory.webp",
  world: "/assets/ui/icon-world.webp",
  stories: "/assets/ui/icon-stories.webp",
  memorial: "/assets/ui/icon-memorial.webp",
  birthday: "/assets/ui/icon-birthday.webp",
  hourglass: "/assets/ui/icon-hourglass.webp",
  calendar: "/assets/ui/icon-calendar.webp",
  location: "/assets/ui/icon-location-pin.webp",
  sprout: "/assets/ui/icon-family-sprout.webp",
  focus: "/assets/ui/icon-focus-target.webp",
  research: "/assets/ui/icon-research-loupe.webp",
};

/** Returns the era- and gender-matched heritage cameo WebP path for a person without a custom photo. */
export function getDefaultAvatarSrc(
  gender?: string | null,
  generation?: number | null,
  birthYear?: number | string | null
): string {
  return getEraAvatar({ gender, generation, birthYear });
}

/** Branded botanical WebP icon replacing inconsistent OS emojis in chrome and badges. */
export function UiIcon({
  name,
  size = "sm",
  eager = false,
  alt = "",
  className = "",
}: {
  name: UiIconName;
  size?: UiIconSize;
  eager?: boolean;
  alt?: string;
  className?: string;
}) {
  return (
    <img
      src={UI_ICON_PATHS[name]}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={`ui-icon ui-icon-${size}${className ? ` ${className}` : ""}`}
    />
  );
}

/** Crisp inline SVG close glyph replacing raw Unicode × characters. */
export function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`close-icon-svg${className ? ` ${className}` : ""}`}
    >
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

/** Crisp inline SVG fit-to-screen glyph replacing ⛶ in the zoom dock. */
export function FitAllIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`fit-all-icon-svg${className ? ` ${className}` : ""}`}
    >
      <path d="M3 7V4a1 1 0 0 1 1-1h3M13 3h3a1 1 0 0 1 1 1v3M17 13v3a1 1 0 0 1-1 1h-3M7 17H4a1 1 0 0 1-1-1v-3" />
    </svg>
  );
}

/** Compact inline SVG root-focus glyph for the tree dock. */
export function FocusRootIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`focus-root-icon-svg${className ? ` ${className}` : ""}`}
    >
      <circle cx="10" cy="6" r="2.75" />
      <path d="M10 8.75v4.25" />
      <path d="M10 13l-4.5 3.25M10 13l4.5 3.25" />
      <circle cx="5.5" cy="16.5" r="1.25" />
      <circle cx="14.5" cy="16.5" r="1.25" />
    </svg>
  );
}

/** Crisp inline SVG reset-view glyph replacing ↺ in World Map controls. */
export function ResetViewIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`reset-view-icon-svg${className ? ` ${className}` : ""}`}
    >
      <path d="M4 10a6 6 0 1 0 1.76-4.24L4 7.5" />
      <path d="M4 3.5v4h4" />
    </svg>
  );
}

/** Heritage magnifying-glass icon for the Research tab and cards. */
export function ResearchIcon({ className = "" }: { className?: string }) {
  return <UiIcon name="research" size="sm" eager className={className} />;
}

export function ExternalLinkIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M11 4h5v5" />
      <path d="M9 11l7-7" />
      <path d="M15 11v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4" />
    </svg>
  );
}

export function SwapIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M4 7h12M13 4l3 3-3 3" />
      <path d="M16 13H4M7 10l-3 3 3 3" />
    </svg>
  );
}

export function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M10 3v9M6.5 9.5L10 13l3.5-3.5" />
      <path d="M4 15.5h12" />
    </svg>
  );
}

export function UploadIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M10 13V4M6.5 7.5L10 4l3.5 3.5" />
      <path d="M4 15.5h12" />
    </svg>
  );
}

export function TrashIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3.5 5.5h13M8 3.5h4M6 5.5v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-10" />
    </svg>
  );
}

export function EditIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" />
    </svg>
  );
}
