"use client";

import { useEffect, useMemo, useState } from "react";
import type { Person } from "@/lib/domain";
import { getPortraitCandidates, normalizeGender } from "@/lib/portraits";
import { getDefaultAvatarSrc } from "./ui-icon";

export type PersonAvatarSize = "small" | "large";

export interface PersonAvatarProps {
  person: Pick<Person, "id" | "profileImageUrl"> & { gender?: string | null };
  size?: PersonAvatarSize;
  variant?: "ring" | "svg";
  className?: string;
  clipPath?: string;
}

/**
 * Shared avatar component across Tree Nodes, Full Profile Modal, Global Search,
 * Directory, Mobile Tree, and World Map. Always falls back to the gender-aware
 * heritage cameo WebP so neither empty circles nor letter circles ever appear.
 */
export function PersonAvatar({
  person,
  size = "small",
  variant = "ring",
  className = "",
  clipPath = "url(#studio-avatar-clip)",
}: PersonAvatarProps) {
  const normalizedGender = normalizeGender(person.gender);
  const candidates = useMemo(
    () => getPortraitCandidates(person),
    [person.id, person.profileImageUrl, person.gender]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [person.id, person.profileImageUrl, person.gender]);

  const activeSrc = candidates[candidateIndex];
  const fallbackSrc = getDefaultAvatarSrc(normalizedGender);
  const src = activeSrc ?? fallbackSrc;
  const isCameo = !activeSrc || src === fallbackSrc;

  if (variant === "svg") {
    return (
      <image
        className={`profile-image${isCameo ? " cameo-avatar" : ""}${className ? ` ${className}` : ""}`}
        href={src}
        x="17"
        y="26"
        width="44"
        height="44"
        clipPath={clipPath}
        preserveAspectRatio={isCameo ? "xMidYMid slice" : "xMidYMin slice"}
        onError={() => {
          if (activeSrc) {
            setCandidateIndex(idx => idx + 1);
          }
        }}
      />
    );
  }

  return (
    <span className={`mobile-avatar-ring heritage-avatar-ring ${size} ${normalizedGender}${className ? ` ${className}` : ""}`}>
      <img
        className={`mobile-avatar ${size}${isCameo ? " cameo" : ""}`}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        onError={() => {
          if (activeSrc) {
            setCandidateIndex(idx => idx + 1);
          }
        }}
      />
    </span>
  );
}

export default PersonAvatar;
