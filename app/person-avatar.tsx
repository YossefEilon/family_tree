"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Person } from "@/lib/domain";
import { getEraAvatar } from "@/lib/getEraAvatar";
import { getRealPortraitCandidates, normalizeGender } from "@/lib/portraits";

export type PersonAvatarSize = "small" | "large";

const AvatarGenerationContext = createContext<ReadonlyMap<string, number> | null>(null);

export function AvatarGenerationProvider({
  generationById,
  children,
}: {
  generationById: ReadonlyMap<string, number>;
  children: ReactNode;
}) {
  return (
    <AvatarGenerationContext.Provider value={generationById}>
      {children}
    </AvatarGenerationContext.Provider>
  );
}

export function usePersonGeneration(personId?: string | null): number | undefined {
  const map = useContext(AvatarGenerationContext);
  if (!map || !personId) return undefined;
  return map.get(personId);
}

export interface PersonAvatarProps {
  person: Pick<Person, "id" | "profileImageUrl"> & {
    gender?: string | null;
    birthYear?: number | string | null;
    birthDate?: string | null;
    generation?: number | null;
  };
  generation?: number | null;
  size?: PersonAvatarSize;
  variant?: "ring" | "svg";
  className?: string;
  clipPath?: string;
}

/**
 * Shared avatar component across Tree Nodes, Full Profile Modal, Global Search,
 * Directory, Mobile Tree, Research Workbench, and World Map. Falls back to the
 * 8-generation era-matched oak-leaf cameo WebP when no real photo is present.
 */
export function PersonAvatar({
  person,
  generation,
  size = "small",
  variant = "ring",
  className = "",
  clipPath = "url(#studio-avatar-clip)",
}: PersonAvatarProps) {
  const normalizedGender = normalizeGender(person.gender);
  const contextGeneration = usePersonGeneration(person.id);
  const resolvedGeneration = generation ?? person.generation ?? contextGeneration;
  const birthYearOrDate = person.birthYear ?? person.birthDate;

  const candidates = useMemo(
    () => getRealPortraitCandidates(person),
    [person.id, person.profileImageUrl]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [person.id, person.profileImageUrl]);

  const activeSrc = candidates[candidateIndex];
  const fallbackSrc = getEraAvatar({
    gender: person.gender,
    generation: resolvedGeneration,
    birthYear: birthYearOrDate,
  });
  const src = activeSrc ?? fallbackSrc;
  const isCameo = !activeSrc;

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
        preserveAspectRatio={isCameo ? "xMidYMid meet" : "xMidYMid slice"}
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
