import bidiFactory from "bidi-js";

const bidi = bidiFactory();

// Strip invisible BiDi formatting/isolate characters after visual reordering
// so Satori never renders missing-glyph boxes for control codepoints.
const BIDI_CONTROL_CHARS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

// Keep numeric ranges like "1930–2010" or "1930-2010" in left-to-right order
// inside an RTL sentence by isolating them before running UBA reordering.
const NUMERIC_RANGE_RE = /\d{3,4}[–-]\d{3,4}/g;

/**
 * Reorder logical Hebrew / mixed RTL+LTR text into visual left-to-right order
 * for Satori (`next/og`), which lays out characters strictly left-to-right
 * without applying the Unicode Bidirectional Algorithm.
 */
export function toVisualRtl(text: string): string {
  if (!text) return "";

  const isolated = text.replace(NUMERIC_RANGE_RE, (match) => `\u2066${match}\u2069`);
  const embeddingLevels = bidi.getEmbeddingLevels(isolated, "rtl");
  const reordered = bidi.getReorderedString(isolated, embeddingLevels);
  return reordered.replace(BIDI_CONTROL_CHARS, "");
}
