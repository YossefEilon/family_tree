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

/**
 * Splits a long Hebrew string into wrapped lines BEFORE visual BiDi reordering
 * so lines wrap in natural reading order instead of reversing line sequence.
 */
export function toVisualRtlLines(
  text: string,
  maxCharsPerLine = 26,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";
  let truncated = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else if (!current) {
      lines.push(word.slice(0, maxCharsPerLine));
      if (lines.length === maxLines) {
        truncated = i < words.length - 1 || word.length > maxCharsPerLine;
        break;
      }
    } else {
      lines.push(current);
      if (lines.length === maxLines) {
        truncated = true;
        current = "";
        break;
      }
      current = word;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const last = lines[lastIdx];
    lines[lastIdx] =
      last.length >= maxCharsPerLine
        ? `${last.slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd()}…`
        : `${last}…`;
  }

  return lines.map((line) => toVisualRtl(line));
}
