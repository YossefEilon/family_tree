import React from "react";

// Plain-text linkification for user-written text (e.g. a person's life
// story): bare http(s) URLs and Markdown-style [label](url) links become
// clickable anchors. Anything else stays plain text, so pasting a URL can
// never inject markup — only http/https URLs become links.

export type TextSegment =
  | { type: "text"; text: string }
  | { type: "link"; url: string; label: string };

const MARKDOWN_LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
const BARE_URL_RE = /https?:\/\/[^\s<>"'\]]+/g;

// Strip punctuation that is almost never part of a URL when it trails one
// (end of a sentence, comma in a list, closing paren of a sentence).
function trimTrailingPunctuation(url: string): { url: string; trailing: string } {
  let trimmed = url;
  while (trimmed.length > 0 && /[.,;:!?]/.test(trimmed[trimmed.length - 1])) {
    trimmed = trimmed.slice(0, -1);
  }
  // A trailing ")" belongs to the URL only when the parens balance
  // (e.g. Wikipedia article titles); otherwise it closes the sentence.
  while (
    trimmed.endsWith(")") &&
    (trimmed.match(/\(/g) || []).length < (trimmed.match(/\)/g) || []).length
  ) {
    trimmed = trimmed.slice(0, -1);
  }
  return { url: trimmed, trailing: url.slice(trimmed.length) };
}

function splitBareUrls(chunk: string, out: TextSegment[]): void {
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  BARE_URL_RE.lastIndex = 0;
  while ((match = BARE_URL_RE.exec(chunk)) !== null) {
    const raw = match[0];
    const { url, trailing } = trimTrailingPunctuation(raw);
    if (match.index > lastIndex) {
      out.push({ type: "text", text: chunk.slice(lastIndex, match.index) });
    }
    if (url) out.push({ type: "link", url, label: url });
    if (trailing) out.push({ type: "text", text: trailing });
    lastIndex = match.index + raw.length;
  }
  if (lastIndex < chunk.length) {
    out.push({ type: "text", text: chunk.slice(lastIndex) });
  }
}

export function linkifySegments(text: string): TextSegment[] {
  if (!text) return [];
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  MARKDOWN_LINK_RE.lastIndex = 0;
  while ((match = MARKDOWN_LINK_RE.exec(text)) !== null) {
    splitBareUrls(text.slice(lastIndex, match.index), segments);
    segments.push({ type: "link", url: match[2], label: match[1] });
    lastIndex = match.index + match[0].length;
  }
  splitBareUrls(text.slice(lastIndex), segments);
  return segments;
}

export function renderTextWithLinks(text: string): React.ReactNode {
  const segments = linkifySegments(text);
  if (segments.length === 0) return text;
  if (segments.length === 1 && segments[0].type === "text") return text;
  return segments.map((segment, i) =>
    segment.type === "link" ? (
      <a
        key={i}
        href={segment.url}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className="text-link"
        onClick={(e) => e.stopPropagation()}
      >
        {segment.label}
      </a>
    ) : (
      <React.Fragment key={i}>{segment.text}</React.Fragment>
    )
  );
}
