import { loadResearchVault, validateResearchVaultIntegrity } from "../lib/research/vault-loader";
import { countOpenAssumptions } from "../lib/research/vault-schema";

async function main() {
  const vault = await loadResearchVault();
  const integrity = await validateResearchVaultIntegrity(vault);

  if (!integrity.ok) {
    console.error("Research vault validation failed:");
    for (const err of integrity.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    [
      "Research vault valid:",
      `${vault.assumptions.length} assumptions (${countOpenAssumptions(vault.assumptions)} open/investigating)`,
      `${vault.sources.length} sources`,
      `${vault.dossiers.length} dossiers`,
      `${vault.changelog.length} changelog entries`,
    ].join(" · "),
  );
}

main().catch((error) => {
  console.error("Research vault validation error:", error instanceof Error ? error.message : error);
  process.exit(1);
});
