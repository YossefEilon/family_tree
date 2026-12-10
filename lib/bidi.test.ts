import { describe, expect, it } from "vitest";
import { toVisualRtl } from "./bidi";

describe("toVisualRtl", () => {
  it("reorders pure Hebrew words into visual LTR order", () => {
    expect(toVisualRtl("משפחת אילון")).toBe("ןוליא תחפשמ");
  });

  it("preserves numbers and year ranges while reordering surrounding Hebrew", () => {
    const visual = toVisualRtl("אברהם כהן · 1930–2010 (דור 1)");
    expect(visual).toContain("1930–2010");
    expect(visual).toContain("ןהכ םהרבא");
    expect(visual).not.toMatch(/[\u2066-\u2069]/);
  });

  it("handles empty strings", () => {
    expect(toVisualRtl("")).toBe("");
  });
});
