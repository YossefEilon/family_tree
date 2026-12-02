import { describe, expect, it } from "vitest";
import { linkifySegments } from "./linkify";

describe("linkifySegments", () => {
  it("leaves plain text untouched", () => {
    expect(linkifySegments("סיפור חיים בלי קישורים")).toEqual([
      { type: "text", text: "סיפור חיים בלי קישורים" },
    ]);
  });

  it("turns a bare URL into a link", () => {
    expect(linkifySegments("ראו https://example.com/grave לצילום המצבה")).toEqual([
      { type: "text", text: "ראו " },
      { type: "link", url: "https://example.com/grave", label: "https://example.com/grave" },
      { type: "text", text: " לצילום המצבה" },
    ]);
  });

  it("keeps trailing sentence punctuation out of the URL", () => {
    expect(linkifySegments("הקישור הוא https://example.com.")).toEqual([
      { type: "text", text: "הקישור הוא " },
      { type: "link", url: "https://example.com", label: "https://example.com" },
      { type: "text", text: "." },
    ]);
    expect(linkifySegments("ראו https://a.com, https://b.com")).toEqual([
      { type: "text", text: "ראו " },
      { type: "link", url: "https://a.com", label: "https://a.com" },
      { type: "text", text: "," },
      { type: "text", text: " " },
      { type: "link", url: "https://b.com", label: "https://b.com" },
    ]);
  });

  it("keeps balanced parens in the URL but drops a sentence-closing paren", () => {
    expect(linkifySegments("https://en.wikipedia.org/wiki/PC_Tools_(Central_Point_Software)")).toEqual([
      {
        type: "link",
        url: "https://en.wikipedia.org/wiki/PC_Tools_(Central_Point_Software)",
        label: "https://en.wikipedia.org/wiki/PC_Tools_(Central_Point_Software)",
      },
    ]);
    expect(linkifySegments("(ראו https://example.com)")).toEqual([
      { type: "text", text: "(ראו " },
      { type: "link", url: "https://example.com", label: "https://example.com" },
      { type: "text", text: ")" },
    ]);
  });

  it("supports Markdown-style [label](url) links", () => {
    expect(linkifySegments("מצבה [כאן](https://example.com/grave)")).toEqual([
      { type: "text", text: "מצבה " },
      { type: "link", url: "https://example.com/grave", label: "כאן" },
    ]);
  });

  it("does not linkify non-http(s) schemes", () => {
    expect(linkifySegments("javascript:alert(1) וגם ftp://example.com")).toEqual([
      { type: "text", text: "javascript:alert(1) וגם ftp://example.com" },
    ]);
  });

  it("returns no segments for empty text", () => {
    expect(linkifySegments("")).toEqual([]);
  });
});
