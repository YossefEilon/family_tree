import { describe, expect, it } from "vitest";
import type { Person } from "./domain";
import type { RelationshipResult } from "./relationship";
import {
  applyRelationshipParamsToUrl,
  buildRelationshipSharePayload,
  buildRelationshipShareUrl,
  parseRelationshipModalFromSearch,
} from "./relationship-share";

function makePerson(id: string, name: string, nameEn?: string): Person {
  return {
    id,
    familyId: "eilon",
    name,
    nameEn,
    isAlive: true,
    gender: "male",
  };
}

describe("relationship-share helpers", () => {
  it("parses modal=relation, from, and to from query string", () => {
    expect(parseRelationshipModalFromSearch("?modal=relation&from=p1&to=p2")).toEqual({
      open: true,
      fromId: "p1",
      toId: "p2",
    });

    expect(parseRelationshipModalFromSearch("?modal=relation&from=%20p1%20")).toEqual({
      open: true,
      fromId: "p1",
      toId: null,
    });

    expect(parseRelationshipModalFromSearch("?from=p1&to=p2")).toEqual({
      open: false,
      fromId: "p1",
      toId: "p2",
    });
  });

  it("applies open, update, swap, and close transitions while preserving unrelated params", () => {
    const url = new URL("https://example.com/canvas?lang=en&person=p9");

    expect(
      applyRelationshipParamsToUrl(url, { open: true, fromId: "p1", toId: "p2" })
    ).toBe(true);
    expect(url.searchParams.get("modal")).toBe("relation");
    expect(url.searchParams.get("from")).toBe("p1");
    expect(url.searchParams.get("to")).toBe("p2");
    expect(url.searchParams.get("person")).toBeNull();
    expect(url.searchParams.get("lang")).toBe("en");

    // Idempotent second call
    expect(
      applyRelationshipParamsToUrl(url, { open: true, fromId: "p1", toId: "p2" })
    ).toBe(false);

    // Swap
    expect(
      applyRelationshipParamsToUrl(url, { open: true, fromId: "p2", toId: "p1" })
    ).toBe(true);
    expect(url.searchParams.get("from")).toBe("p2");
    expect(url.searchParams.get("to")).toBe("p1");

    // Close
    expect(
      applyRelationshipParamsToUrl(url, { open: false, fromId: "p2", toId: "p1" })
    ).toBe(true);
    expect(url.searchParams.get("modal")).toBeNull();
    expect(url.searchParams.get("from")).toBeNull();
    expect(url.searchParams.get("to")).toBeNull();
    expect(url.searchParams.get("lang")).toBe("en");
  });

  it("builds localized share URLs for modal and research lab", () => {
    const heUrl = buildRelationshipShareUrl(
      "https://example.com/canvas?person=old&lang=en",
      "p1",
      "p2",
      "he"
    );
    expect(heUrl).toBe("https://example.com/canvas?modal=relation&from=p1&to=p2");

    const enUrl = buildRelationshipShareUrl(
      "https://example.com/explorer",
      "p1",
      "p2",
      "en"
    );
    expect(enUrl).toBe("https://example.com/explorer?modal=relation&from=p1&to=p2&lang=en");

    const researchUrl = buildRelationshipShareUrl(
      "https://example.com/research?modal=relation",
      "p1",
      "p2",
      "he",
      { mode: "research" }
    );
    expect(researchUrl).toBe("https://example.com/research?tab=relationships&from=p1&to=p2");
  });

  it("builds localized share payloads", () => {
    const p1 = makePerson("p1", "יצחק אילון", "Yitzhak Eilon");
    const p2 = makePerson("p2", "יואב אילון", "Yoav Eilon");
    const result: RelationshipResult = {
      connected: true,
      samePerson: false,
      fromPerson: p1,
      toPerson: p2,
      relationLabel: "אב",
      summary: "יצחק אילון הוא אבא של יואב אילון",
      isBloodRelation: true,
      commonAncestors: [],
      path: [p1, p2],
      steps: [{ fromId: "p1", toId: "p2", direction: "down", edgeLabel: "אבא של" }],
    };

    const payload = buildRelationshipSharePayload(result, "https://example.com/", "he");
    expect(payload.title).toContain("יצחק אילון ↔ יואב אילון");
    expect(payload.text).toBe("🔗 יצחק אילון הוא אבא של יואב אילון");
    expect(payload.url).toBe("https://example.com/?modal=relation&from=p1&to=p2");
  });
});
