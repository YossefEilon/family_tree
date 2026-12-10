import { describe, expect, it } from "vitest";
import { toVisualRtl, toVisualRtlLines } from "./bidi";

describe("toVisualRtl", () => {
  it("reorders pure Hebrew words into visual LTR order", () => {
    expect(toVisualRtl("משפחת אילון")).toBe("ןוליא תחפשמ");
  });

  it("preserves numbers, year ranges, and mirrored brackets while reordering surrounding Hebrew", () => {
    const visual = toVisualRtl("אברהם כהן · 1930–2010 (דור 1)");
    expect(visual).toContain("1930–2010");
    expect(visual).toContain("ןהכ םהרבא");
    expect(visual).toContain("(1 רוד)");
    expect(visual).not.toMatch(/[\u2066-\u2069]/);
  });

  it("handles empty strings", () => {
    expect(toVisualRtl("")).toBe("");
  });
});

describe("toVisualRtlLines", () => {
  it("wraps long Hebrew names in logical reading order before visual reversal", () => {
    const lines = toVisualRtlLines("בן ציון אלבז אמזלג הלוי", 14, 2);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(toVisualRtl("בן ציון אלבז"));
    expect(lines[1]).toBe(toVisualRtl("אמזלג הלוי"));
  });

  it("appends ellipsis when text exceeds maxLines", () => {
    const lines = toVisualRtlLines("שושלת אלבז אמזלג מקזבלנקה ועד ירושלים", 14, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain("…");
  });

  it("returns empty array for blank input", () => {
    expect(toVisualRtlLines("   ")).toEqual([]);
  });
});
