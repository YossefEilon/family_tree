import React from "react";

// Tokens that should always be isolated as LTR inside RTL Hebrew text:
// 1. Full dates & date ranges (e.g. "02.08.1972", "1899–02.08.1972", "13.09.1893–10.06.1970")
// 2. Slash-separated year lists (e.g. "1924 / 1957 / 1964")
// 3. Year/number ranges with optional ~ or ? (e.g. "1925–2016", "~1785–1860", "1918–?", "4–5")
// 4. Ordinals (e.g. "10th", "19th", "1st")
// 5. Approximate years ("~1815"), maqaf-prefixed numbers ("מ־1785" -> "1785"), visa/tag numbers ("#1981"), percentages ("58.9%"), archive codes ("O.22")
// 6. Latin runs (including initials like "M. Bension ELBAZ" and Latin Extended-A/B like Pudłowski, Bełchatów) with optional leading street number or trailing abbreviation dot
const BIDI_LTR_TOKEN_RE =
  /(\d{4}\s*[–-]\s*\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{1,2}\s*[–-]\s*\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{1,2}[./]\d{1,2}[./]\d{2,4}(?:\s*[–-]\s*(?:\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}|\?))?|\d{4}(?:\s*\/\s*\d{4})+|\~?\d{1,4}[–-](?:\~?\d{1,4}|\?)|\d+(?:st|nd|rd|th)\b|\~\d{1,4}|#\d+|\d+(?:\.\d+)?%|[A-Za-z]\.\d+|(?:\d+\s+)?(?:[A-Za-z]\.\s+)*[A-Za-z\u00C0-\u024F]{2,}(?:[\s.,'’&/-]+[A-Za-z0-9\u00C0-\u024F]+)*(?:(?<=\b(?:St|Ave|Rd|Dr|Jr|Sr))\.)?|(?<=־)\d{1,4}|(?<![,\d])\d{2,}(?=,))/g;

const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+)*)/g;

/**
 * Isolates LTR dates, numeric ranges, ordinals, percentages, visa numbers, and Latin phrases
 * inside `<bdi dir="ltr">` so RTL punctuation and numbers never flip.
 * When `isRtl` is false (English LTR mode), returns text untouched.
 */
export function renderBidiText(text: string, isRtl = true): React.ReactNode {
  if (!text || typeof text !== "string" || !isRtl) return text;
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

  return <span className="bidi-run">{parts}</span>;
}

/**
 * Renders rich story text with both Arabic script isolation (`lang="ar" dir="rtl"`)
 * and LTR BiDi token isolation when in RTL mode.
 */
export function renderRichText(text: string, isRtl = true): React.ReactNode {
  if (!text || typeof text !== "string") return text;
  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
  if (!hasArabic) {
    return renderBidiText(text, isRtl);
  }

  const parts = text.split(ARABIC_RUN_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={`ar-${idx}`} lang="ar" dir="rtl" className="font-arabic">
        {part}
      </span>
    ) : (
      <React.Fragment key={`seg-${idx}`}>
        {renderBidiText(part, isRtl)}
      </React.Fragment>
    )
  );
}

/**
 * Renders inline markdown-style links `[label](https://...)` inside story text
 * while isolating BiDi-sensitive tokens in all segments.
 */
export function renderWithLinks(text: string, isRtl = true): React.ReactNode {
  if (!text || typeof text !== "string") return text;
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  if (!regex.test(text)) return renderBidiText(text, isRtl);

  regex.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${lastIndex}`}>
          {renderBidiText(text.slice(lastIndex, match.index), isRtl)}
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
        {renderBidiText(label, isRtl)}
      </a>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`txt-${lastIndex}`}>
        {renderBidiText(text.slice(lastIndex), isRtl)}
      </React.Fragment>
    );
  }
  return parts;
}
