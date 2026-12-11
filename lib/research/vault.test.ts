import { describe, expect, it } from "vitest";
import {
  loadResearchVault,
  parseDossierMarkdown,
  resolveResearchFilePath,
  validateResearchVaultIntegrity,
} from "./vault-loader";
import { countOpenAssumptions } from "./vault-schema";

describe("Research Vault", () => {
  it("loads and validates the live repository research/ vault with zero integrity errors", async () => {
    const vault = await loadResearchVault();
    expect(vault.assumptions.length).toBeGreaterThan(0);
    expect(vault.sources.length).toBeGreaterThan(0);
    expect(vault.changelog.length).toBeGreaterThan(0);
    expect(vault.dossiers.length).toBeGreaterThan(0);

    const integrity = await validateResearchVaultIntegrity(vault);
    expect(integrity.errors).toEqual([]);
    expect(integrity.ok).toBe(true);
    expect(countOpenAssumptions(vault.assumptions)).toBeGreaterThan(0);
  });

  it("parses dossier YAML frontmatter with inline arrays and multiline lists", () => {
    const md = [
      "---",
      'title: "Test Branch"',
      "status: active",
      "personIds: [p1, p2]",
      "storySlugs:",
      "  - bentzion-elbaz",
      "tags: [test, demo]",
      "updatedAt: 2026-12-11",
      'summary: "Short summary"',
      "---",
      "",
      "## Heading",
      "Body text.",
    ].join("\n");

    const parsed = parseDossierMarkdown("test-branch", md);
    expect(parsed.slug).toBe("test-branch");
    expect(parsed.title).toBe("Test Branch");
    expect(parsed.personIds).toEqual(["p1", "p2"]);
    expect(parsed.storySlugs).toEqual(["bentzion-elbaz"]);
    expect(parsed.tags).toEqual(["test", "demo"]);
    expect(parsed.content).toContain("## Heading");
  });

  it("rejects path traversal, hidden dotfiles, and unsupported file extensions", () => {
    expect(resolveResearchFilePath("../assumptions.json")).toBeNull();
    expect(resolveResearchFilePath("elbaz/../../package.json")).toBeNull();
    expect(resolveResearchFilePath("/etc/passwd")).toBeNull();
    expect(resolveResearchFilePath("C:/Windows/win.ini")).toBeNull();
    expect(resolveResearchFilePath(".gitkeep")).toBeNull();
    expect(resolveResearchFilePath("elbaz/script.exe")).toBeNull();
    expect(resolveResearchFilePath("elbaz\\scan.pdf")).toBeNull();

    const ok = resolveResearchFilePath("elbaz/ketubah-1920.pdf");
    expect(ok).not.toBeNull();
    expect(ok?.mimeType).toBe("application/pdf");
    expect(ok?.fileName).toBe("ketubah-1920.pdf");
  });
});
