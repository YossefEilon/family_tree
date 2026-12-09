import { describe, expect, it } from "vitest";
import { parseLegacyViewParam, pathForTab, pathForView, viewModeFromPathname } from "./routes";

describe("routes helpers", () => {
  it("maps every view mode and nav tab to a dedicated path", () => {
    expect(pathForView("canvas")).toBe("/canvas");
    expect(pathForView("explorer")).toBe("/explorer");
    expect(pathForView("directory")).toBe("/directory");
    expect(pathForView("world")).toBe("/world");
    expect(pathForView("research")).toBe("/research");
    expect(pathForTab("stories")).toBe("/stories");
  });

  it("parses viewMode from pathname", () => {
    expect(viewModeFromPathname("/")).toBeNull();
    expect(viewModeFromPathname("")).toBeNull();
    expect(viewModeFromPathname(null)).toBeNull();
    expect(viewModeFromPathname("/canvas")).toBe("canvas");
    expect(viewModeFromPathname("/canvas/")).toBe("canvas");
    expect(viewModeFromPathname("/explorer")).toBe("explorer");
    expect(viewModeFromPathname("/directory")).toBe("directory");
    expect(viewModeFromPathname("/world")).toBe("world");
    expect(viewModeFromPathname("/research")).toBe("research");
    expect(viewModeFromPathname("/stories")).toBeNull();
    expect(viewModeFromPathname("/unknown")).toBeNull();
  });

  it("parses legacy ?view= params", () => {
    expect(parseLegacyViewParam("canvas")).toBe("canvas");
    expect(parseLegacyViewParam("explorer")).toBe("explorer");
    expect(parseLegacyViewParam("directory")).toBe("directory");
    expect(parseLegacyViewParam("world")).toBe("world");
    expect(parseLegacyViewParam("research")).toBe("research");
    expect(parseLegacyViewParam("stories")).toBeNull();
    expect(parseLegacyViewParam(null)).toBeNull();
  });
});
