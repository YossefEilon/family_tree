import type { Person } from "./domain";
import unifiedPortraitIds from "./unified-portraits.json";

const UNIFIED_SET = new Set<string>(unifiedPortraitIds as string[]);

export function sanitizePortraitId(personId: string): string {
  return personId.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export function hasUnifiedPortrait(personId: string): boolean {
  return UNIFIED_SET.has(sanitizePortraitId(personId));
}

export function getUnifiedPortraitUrl(personId: string): string {
  return `/assets/portraits/${encodeURIComponent(sanitizePortraitId(personId))}.webp`;
}

export function normalizeGender(gender?: string | null): Person["gender"] {
  const g = (gender ?? "").trim().toLowerCase();
  if (g === "female" || g === "f" || g === "נקבה" || g === "woman" || g === "girl") return "female";
  if (g === "male" || g === "m" || g === "זכר" || g === "man" || g === "boy") return "male";
  return "neutral";
}

export function getCameoAvatarUrl(gender?: string | null): string | undefined {
  const normalized = normalizeGender(gender);
  if (normalized === "male") return "/assets/ui/avatar-ancestor-male.webp";
  if (normalized === "female") return "/assets/ui/avatar-ancestor-female.webp";
  return undefined;
}

/**
 * Returns ordered candidate image URLs for a person's portrait:
 * 1. Pre-generated offline unified WebP portrait (if present in manifest)
 * 2. Original profileImageUrl from the family graph
 * 3. Phase 1 cameo ancestor avatar (if gender is male/female)
 */
export function getPortraitCandidates(
  person: Pick<Person, "id" | "profileImageUrl"> & { gender?: string | null },
  manifestIds: ReadonlySet<string> = UNIFIED_SET
): string[] {
  const candidates: string[] = [];
  const safeId = sanitizePortraitId(person.id);
  if (manifestIds.has(safeId)) {
    candidates.push(getUnifiedPortraitUrl(person.id));
  }
  if (person.profileImageUrl?.trim()) {
    candidates.push(person.profileImageUrl.trim());
  }
  const cameo = getCameoAvatarUrl(person.gender);
  if (cameo) {
    candidates.push(cameo);
  }
  return candidates;
}
