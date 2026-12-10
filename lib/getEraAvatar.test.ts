import { describe, expect, it } from "vitest";
import { getEraAvatar, normalizeGender, resolveAvatarEra } from "./getEraAvatar";

describe("getEraAvatar", () => {
  it("normalizes Hebrew and English gender strings", () => {
    expect(normalizeGender("female")).toBe("female");
    expect(normalizeGender("F")).toBe("female");
    expect(normalizeGender("woman")).toBe("female");
    expect(normalizeGender("נקבה")).toBe("female");
    expect(normalizeGender("אישה")).toBe("female");
    expect(normalizeGender("male")).toBe("male");
    expect(normalizeGender("זכר")).toBe("male");
    expect(normalizeGender("neutral")).toBe("male");
    expect(normalizeGender(undefined)).toBe("male");
  });

  it("maps generations 1-8 to eras 1-4", () => {
    expect(resolveAvatarEra(1)).toBe(1);
    expect(resolveAvatarEra(2)).toBe(1);
    expect(resolveAvatarEra(3)).toBe(2);
    expect(resolveAvatarEra(4)).toBe(2);
    expect(resolveAvatarEra(5)).toBe(3);
    expect(resolveAvatarEra(6)).toBe(3);
    expect(resolveAvatarEra(7)).toBe(4);
    expect(resolveAvatarEra(8)).toBe(4);
  });

  it("falls back to birthYear or ISO birthDate when generation is missing", () => {
    expect(resolveAvatarEra(undefined, 1890)).toBe(1);
    expect(resolveAvatarEra(undefined, 1914)).toBe(1);
    expect(resolveAvatarEra(undefined, 1915)).toBe(2);
    expect(resolveAvatarEra(undefined, 1959)).toBe(2);
    expect(resolveAvatarEra(undefined, "1974-05-12")).toBe(3);
    expect(resolveAvatarEra(undefined, 1999)).toBe(3);
    expect(resolveAvatarEra(undefined, 2000)).toBe(4);
    expect(resolveAvatarEra(undefined, "2018-01-01")).toBe(4);
  });

  it("prefers generation over birthYear and defaults to era 2 when unknown", () => {
    expect(resolveAvatarEra(1, 2005)).toBe(1);
    expect(resolveAvatarEra(7, 1900)).toBe(4);
    expect(resolveAvatarEra(undefined, undefined)).toBe(2);
    expect(resolveAvatarEra(null, "unknown")).toBe(2);
  });

  it("builds the static WebP path for era and gender", () => {
    expect(getEraAvatar({ gender: "נקבה", generation: 1 })).toBe("/assets/avatars/avatar-era1-female.webp");
    expect(getEraAvatar({ gender: "male", generation: 3 })).toBe("/assets/avatars/avatar-era2-male.webp");
    expect(getEraAvatar({ gender: "female", birthYear: 1982 })).toBe("/assets/avatars/avatar-era3-female.webp");
    expect(getEraAvatar({ gender: "male", generation: 8 })).toBe("/assets/avatars/avatar-era4-male.webp");
  });
});
