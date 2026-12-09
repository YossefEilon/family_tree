import { describe, expect, it } from "vitest";
import { LocalStorageResearchLogAdapter, type ResearchLogItem } from "./log-storage";

describe("LocalStorageResearchLogAdapter", () => {
  it("exports and validates imported JSON cleanly", () => {
    const adapter = new LocalStorageResearchLogAdapter("test_research_log");
    const items: ResearchLogItem[] = [
      {
        id: "item-1",
        personId: "p-1",
        title: "Check 1922 Belchatow registry",
        hypothesis: "Verify birth year of Yaakov",
        sourcesChecked: ["JewishGen", "JRI-Poland"],
        sourceUrl: "https://www.jewishgen.org/",
        status: "investigating",
        updatedAt: "2026-12-09T12:00:00.000Z",
      },
    ];

    const exported = adapter.exportJson(items);
    const imported = adapter.parseImportJson(exported);
    expect(imported).toEqual(items);

    expect(() => adapter.parseImportJson("{bad json")).toThrow();
    expect(() => adapter.parseImportJson('{"version":1,"items":[{"id":""}]}')).toThrow();
  });
});
