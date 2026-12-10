export type AvatarEra = 1 | 2 | 3 | 4;
export type NormalizedGender = "male" | "female";

export interface EraAvatarInput {
  gender?: string | null;
  generation?: number | null;
  birthYear?: number | string | null;
}

/** Normalize Hebrew or English gender values into "male" | "female". */
export function normalizeGender(gender?: string | null): NormalizedGender {
  const g = (gender ?? "").trim().toLowerCase();
  if (
    g === "f" ||
    g === "female" ||
    g === "woman" ||
    g === "נקבה" ||
    g === "אישה"
  ) {
    return "female";
  }
  return "male";
}

/** Determine visual cameo era (1..4) using generation first, then birthYear fallback. */
export function resolveAvatarEra(
  generation?: number | null,
  birthYear?: number | string | null
): AvatarEra {
  if (typeof generation === "number" && Number.isFinite(generation) && generation > 0) {
    if (generation <= 2) return 1;
    if (generation <= 4) return 2;
    if (generation <= 6) return 3;
    return 4;
  }

  const parsedYear =
    typeof birthYear === "number"
      ? birthYear
      : typeof birthYear === "string"
        ? Number.parseInt(birthYear.match(/\d{4}/)?.[0] ?? "", 10)
        : NaN;

  if (Number.isFinite(parsedYear)) {
    if (parsedYear < 1915) return 1;
    if (parsedYear < 1960) return 2;
    if (parsedYear < 2000) return 3;
    return 4;
  }

  return 2; // Balanced heritage default when neither generation nor birthYear is known
}

/** Return the static WebP path for the era- and gender-matched cameo medallion. */
export function getEraAvatar(input: EraAvatarInput): string {
  const gender = normalizeGender(input.gender);
  const era = resolveAvatarEra(input.generation, input.birthYear);
  return `/assets/avatars/avatar-era${era}-${gender}.webp`;
}
