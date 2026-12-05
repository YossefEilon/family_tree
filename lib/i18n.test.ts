import { describe, expect, it } from "vitest";
import {
  enStrings,
  heStrings,
  localeDir,
  resolveLocale,
  translate,
  withLocaleParam,
} from "./i18n";

describe("i18n dictionaries", () => {
  it("have exactly the same keys in Hebrew and English", () => {
    expect(Object.keys(enStrings).sort()).toEqual(Object.keys(heStrings).sort());
  });

  it("have no empty strings in either language", () => {
    for (const [key, value] of Object.entries(heStrings)) {
      expect(value.trim().length, `he.${key}`).toBeGreaterThan(0);
    }
    for (const [key, value] of Object.entries(enStrings)) {
      expect(value.trim().length, `en.${key}`).toBeGreaterThan(0);
    }
  });

  it("replaces {placeholders}", () => {
    expect(translate("he", "brandSubtitle", { count: 311 })).toBe("311 בני משפחה בעץ");
    expect(translate("en", "brandSubtitle", { count: 311 })).toBe("311 people in the tree");
    expect(translate("en", "searchNoResults", { query: "Yosef" })).toBe(
      "No family member named “Yosef”",
    );
  });
});

describe("resolveLocale", () => {
  it("prefers the URL parameter over the stored preference", () => {
    expect(resolveLocale("en", "he")).toBe("en");
    expect(resolveLocale("he", "en")).toBe("he");
  });

  it("falls back to the stored preference, then Hebrew", () => {
    expect(resolveLocale(null, "en")).toBe("en");
    expect(resolveLocale(null, null)).toBe("he");
    expect(resolveLocale("xx", "yy")).toBe("he");
  });
});

describe("localeDir", () => {
  it("maps Hebrew to RTL and English to LTR", () => {
    expect(localeDir("he")).toBe("rtl");
    expect(localeDir("en")).toBe("ltr");
  });
});

describe("withLocaleParam", () => {
  it("writes ?lang=en for English and removes it for Hebrew", () => {
    const en = new URLSearchParams("person=x");
    withLocaleParam(en, "en");
    expect(en.get("lang")).toBe("en");
    expect(en.get("person")).toBe("x");

    const he = new URLSearchParams("person=x&lang=en");
    withLocaleParam(he, "he");
    expect(he.has("lang")).toBe(false);
    expect(he.get("person")).toBe("x");
  });
});
