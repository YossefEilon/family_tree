import { personName, withLocaleParam, type Locale } from "./i18n";
import type { RelationshipResult } from "./relationship";

export const RELATION_MODAL_VALUE = "relation";
export const RELATION_FROM_PARAM = "from";
export const RELATION_TO_PARAM = "to";

export interface RelationshipModalUrlState {
  open: boolean;
  fromId: string | null;
  toId: string | null;
}

function normalizeParam(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function parseRelationshipModalFromSearch(
  search: string | URLSearchParams
): RelationshipModalUrlState {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const open = params.get("modal")?.trim() === RELATION_MODAL_VALUE;
  const fromId = normalizeParam(params.get(RELATION_FROM_PARAM));
  const toId = normalizeParam(params.get(RELATION_TO_PARAM));
  return { open, fromId, toId };
}

export function applyRelationshipParamsToUrl(
  url: URL,
  state: RelationshipModalUrlState
): boolean {
  const before = url.searchParams.toString();

  if (state.open) {
    url.searchParams.set("modal", RELATION_MODAL_VALUE);
    if (state.fromId) url.searchParams.set(RELATION_FROM_PARAM, state.fromId);
    else url.searchParams.delete(RELATION_FROM_PARAM);
    if (state.toId) url.searchParams.set(RELATION_TO_PARAM, state.toId);
    else url.searchParams.delete(RELATION_TO_PARAM);
    url.searchParams.delete("person");
  } else if (url.searchParams.get("modal") === RELATION_MODAL_VALUE) {
    url.searchParams.delete("modal");
    url.searchParams.delete(RELATION_FROM_PARAM);
    url.searchParams.delete(RELATION_TO_PARAM);
  }

  return url.searchParams.toString() !== before;
}

export function buildRelationshipShareUrl(
  baseHref: string,
  fromId: string,
  toId: string,
  locale: Locale,
  options?: { mode?: "modal" | "research" }
): string {
  const url = new URL(baseHref);
  const mode = options?.mode ?? "modal";

  url.searchParams.delete("person");
  if (mode === "research") {
    url.searchParams.delete("modal");
    url.searchParams.set("tab", "relationships");
  } else {
    url.searchParams.set("modal", RELATION_MODAL_VALUE);
  }
  url.searchParams.set(RELATION_FROM_PARAM, fromId);
  url.searchParams.set(RELATION_TO_PARAM, toId);
  withLocaleParam(url.searchParams, locale);
  return url.toString();
}

export function buildRelationshipSharePayload(
  result: RelationshipResult,
  baseHref: string,
  locale: Locale,
  options?: { mode?: "modal" | "research" }
): { title: string; text: string; url: string } {
  const url = buildRelationshipShareUrl(
    baseHref,
    result.fromPerson.id,
    result.toPerson.id,
    locale,
    options
  );
  const fromName = personName(result.fromPerson, locale);
  const toName = personName(result.toPerson, locale);

  const title =
    locale === "en"
      ? `${fromName} ↔ ${toName} — Eilon Family Tree`
      : `${fromName} ↔ ${toName} — עץ משפחת אילון`;

  const text = result.connected
    ? `🔗 ${result.summary}`
    : locale === "en"
      ? `🔗 ${fromName} & ${toName} — Eilon Family Tree`
      : `🔗 ${fromName} ו־${toName} — בדיקת קשר בעץ משפחת אילון`;

  return { title, text, url };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}
