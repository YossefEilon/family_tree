import { normalizeGender } from "@/lib/portraits";

export type UiIconName =
  | "tree"
  | "explorer"
  | "directory"
  | "world"
  | "stories"
  | "memorial"
  | "birthday";

export type UiIconSize = "xs" | "sm" | "md" | "lg" | "hero";

const UI_ICON_PATHS: Record<UiIconName, string> = {
  tree: "/assets/ui/eilon-tree.webp",
  explorer: "/assets/ui/icon-explorer.webp",
  directory: "/assets/ui/icon-directory.webp",
  world: "/assets/ui/icon-world.webp",
  stories: "/assets/ui/icon-stories.webp",
  memorial: "/assets/ui/icon-memorial.webp",
  birthday: "/assets/ui/icon-birthday.webp",
};

/** Returns the default heritage cameo WebP path for a person without a custom photo. */
export function getDefaultAvatarSrc(gender?: string | null): string {
  const normalized = normalizeGender(gender);
  if (normalized === "male") return "/assets/ui/avatar-ancestor-male.webp";
  if (normalized === "female") return "/assets/ui/avatar-ancestor-female.webp";
  return "/assets/ui/eilon-tree.webp";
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
