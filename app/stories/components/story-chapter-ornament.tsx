"use client";

import React from "react";

export type HeritageStampRegion = "morocco" | "poland" | "rochester" | "israel";

const STAMP_MAP: Record<HeritageStampRegion, string> = {
  morocco: "/assets/stories/stamp-morocco.webp",
  poland: "/assets/stories/stamp-poland.webp",
  rochester: "/assets/stories/stamp-rochester.webp",
  israel: "/assets/stories/stamp-israel.webp",
};

/**
 * Infers the best-matching archival seal stamp from chapter/station location text.
 */
export function inferHeritageStampRegion(
  locationText: string,
  fallback: HeritageStampRegion,
): HeritageStampRegion {
  const text = locationText.toLowerCase();
  if (
    text.includes("ישראל") ||
    text.includes("ירושלים") ||
    text.includes("קריית אתא") ||
    text.includes("חולון") ||
    text.includes("בני ברק") ||
    text.includes("israel") ||
    text.includes("jerusalem") ||
    text.includes("kiryat ata") ||
    text.includes("holon")
  ) {
    return "israel";
  }
  if (
    text.includes("רוצ׳סטר") ||
    text.includes("רוצ'סטר") ||
    text.includes("ניו יורק") ||
    text.includes("מילווקי") ||
    text.includes("ארה״ב") ||
    text.includes("rochester") ||
    text.includes("new york") ||
    text.includes("milwaukee") ||
    text.includes("maryland") ||
    text.includes("penn state") ||
    text.includes("usa")
  ) {
    return "rochester";
  }
  if (
    text.includes("פולין") ||
    text.includes("בלחטוב") ||
    text.includes("בלארוס") ||
    text.includes("ליטא") ||
    text.includes("וילנה") ||
    text.includes("פומפיאן") ||
    text.includes("פאריץ") ||
    text.includes("רדושקוביצ") ||
    text.includes("poland") ||
    text.includes("bełchatów") ||
    text.includes("belchatow") ||
    text.includes("belarus") ||
    text.includes("lithuania") ||
    text.includes("vilnius") ||
    text.includes("parycy") ||
    text.includes("pumpenai")
  ) {
    return "poland";
  }
  if (
    text.includes("מרוקו") ||
    text.includes("אלג׳יריה") ||
    text.includes("אלג'יריה") ||
    text.includes("דמנאת") ||
    text.includes("גרדאיה") ||
    text.includes("אפלו") ||
    text.includes("קזבלנקה") ||
    text.includes("morocco") ||
    text.includes("algeria") ||
    text.includes("demnate") ||
    text.includes("gharda") ||
    text.includes("aflou") ||
    text.includes("casablanca")
  ) {
    return "morocco";
  }
  return fallback;
}

/** Archival transparent circular heritage stamp for chapter headers & Atlas stop cards. */
export const StoryChapterStamp: React.FC<{
  region: HeritageStampRegion;
  alt?: string;
  size?: "sm" | "md";
  className?: string;
}> = ({ region, alt = "", size = "md", className = "" }) => (
  <img
    src={STAMP_MAP[region]}
    alt={alt}
    draggable={false}
    className={`story-chapter-stamp story-chapter-stamp-${size} ${className}`.trim()}
  />
);

/** Crisp inline SVG botanical oak-leaf ornamental divider for chapter prose breaks. */
export const StoryChapterDivider: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div aria-hidden="true" className={`story-chapter-divider ${className}`.trim()}>
    <span className="story-chapter-divider-line story-chapter-divider-line-start" />
    <svg
      width="44"
      height="18"
      viewBox="0 0 44 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="story-chapter-divider-svg"
    >
      <path
        d="M22 3C19.5 6.5 19.5 11.5 22 15C24.5 11.5 24.5 6.5 22 3Z"
        fill="#F59E0B"
        fillOpacity="0.85"
      />
      <path
        d="M17 9C13 6.5 9 6.5 5 9C9 11.5 13 11.5 17 9Z"
        stroke="#6366F1"
        strokeWidth="1.3"
        fill="#E0E7FF"
      />
      <path
        d="M27 9C31 6.5 35 6.5 39 9C35 11.5 31 11.5 27 9Z"
        stroke="#6366F1"
        strokeWidth="1.3"
        fill="#E0E7FF"
      />
      <circle cx="22" cy="9" r="1.6" fill="#4F46E5" />
    </svg>
    <span className="story-chapter-divider-line story-chapter-divider-line-end" />
  </div>
);
