import React from "react";

// Tokens that should always be isolated as LTR inside RTL Hebrew text:
// 1. Slash-separated year lists (e.g. "1924 / 1957 / 1964")
// 2. Year/number ranges with optional ~ or ? (e.g. "1925–2016", "~1785–1860", "1918–?", "4–5")
// 3. Approximate years ("~1815"), visa/tag numbers ("#1981"), percentages ("58.9%"), archive codes ("O.22")
// 4. Latin runs with optional leading street number or trailing abbreviation dot (e.g. "11 Trenaman St.", "Pudłowski", "Peretz & Rive")
const BIDI_LTR_TOKEN_RE =
  /(\d{4}(?:\s*\/\s*\d{4})+|\~?\d{1,4}[–-](?:\~?\d{1,4}|\?)|\~\d{1,4}|#\d+|\d+(?:\.\d+)?%|[A-Za-z]\.\d+|(?:\d+\s+)?[A-Za-z\u00C0-\u024F]{2,}(?:[\s.,'&/-]+[A-Za-z0-9\u00C0-\u024F]+)*(?:(?<=\b(?:St|Ave|Rd|Dr|Jr|Sr))\.)?)/g;

/**
 * Isolates LTR numeric ranges, percentages, visa numbers, and Latin phrases
 * inside `<bdi dir="ltr">` so RTL punctuation and numbers never flip.
 */
export function renderBidiText(text: string): React.ReactNode {
  if (!text || typeof text !== "string") return text;
  BIDI_LTR_TOKEN_RE.lastIndex = 0;
  if (!BIDI_LTR_TOKEN_RE.test(text)) return text;

  BIDI_LTR_TOKEN_RE.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = BIDI_LTR_TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    parts.push(
      <bdi key={`bdi-${match.index}`} dir="ltr">
        {token}
      </bdi>
    );
    lastIndex = BIDI_LTR_TOKEN_RE.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Renders inline markdown-style links `[label](https://...)` inside story text
 * while isolating BiDi-sensitive tokens in all segments.
 */
export function renderWithLinks(text: string): React.ReactNode {
  if (!text || typeof text !== "string") return text;
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  if (!regex.test(text)) return renderBidiText(text);

  regex.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${lastIndex}`}>
          {renderBidiText(text.slice(lastIndex, match.index))}
        </React.Fragment>
      );
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <a
        key={`${match.index}-${url}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="story-inline-link"
        onClick={(e) => e.stopPropagation()}
      >
        {renderBidiText(label)}
      </a>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`txt-${lastIndex}`}>
        {renderBidiText(text.slice(lastIndex))}
      </React.Fragment>
    );
  }
  return parts;
}
