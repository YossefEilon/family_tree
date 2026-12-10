"use client";

import { useEffect, useMemo, useState } from "react";
import type { FamilyGraph, Person } from "@/lib/domain";
import type { RelationshipResult } from "@/lib/relationship";
import { analyzeDemographics } from "@/lib/research/analytics";
import { analyzeDataGaps } from "@/lib/research/gaps";
import { buildResearchGraphIndex } from "@/lib/research/graph-index";
import { runGenealogyLinter } from "@/lib/research/linter";
import { useLanguage } from "../language-provider";
import { ResearchIcon, UiIcon } from "../ui-icon";
import { CompletenessRing } from "./completeness-ring";
import { DemographicsPanel } from "./demographics-panel";
import { GapsRadar } from "./gaps-radar";
import { LinterPanel } from "./linter-panel";
import { RelationshipLab } from "./relationship-lab";

type ResearchSubTab = "gaps" | "linter" | "relationships" | "analytics";
const RESEARCH_SUB_TABS: readonly ResearchSubTab[] = ["gaps", "linter", "relationships", "analytics"];

function parseResearchSubTab(value: string | null): ResearchSubTab {
  return value && (RESEARCH_SUB_TABS as readonly string[]).includes(value) ? (value as ResearchSubTab) : "gaps";
}

export interface ResearchWorkbenchProps {
  graph: FamilyGraph;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
  onSuggestEdit: (person: Person) => void;
  onShowPathOnMap: (result: RelationshipResult) => void;
}

export default function ResearchWorkbench({
  graph,
  onSelectPerson,
  onFocusOnMap,
  onSuggestEdit,
  onShowPathOnMap,
}: ResearchWorkbenchProps) {
  const { locale, t } = useLanguage();
  const [subTab, setSubTab] = useState<ResearchSubTab>("gaps");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setSubTab(parseResearchSubTab(params.get("tab")));
  }, []);

  const handleChangeSubTab = (next: ResearchSubTab) => {
    setSubTab(next);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (next !== "gaps") {
      url.searchParams.set("tab", next);
    } else {
      url.searchParams.delete("tab");
    }
    window.history.replaceState({}, "", url.toString());
  };

  const index = useMemo(() => buildResearchGraphIndex(graph), [graph]);
  const gapsSummary = useMemo(() => analyzeDataGaps(index), [index]);
  const linterReport = useMemo(() => runGenealogyLinter(index), [index]);
  const demographics = useMemo(() => analyzeDemographics(index, locale), [index, locale]);

  return (
    <div className="research-workbench" role="region" aria-label={t.research.title}>
      <div className="research-container">
        <header className="research-header">
          <div className="research-header-title">
            <span className="research-header-icon">
              <ResearchIcon />
            </span>
            <div>
              <h2>{t.research.title}</h2>
              <p>{t.research.subtitle}</p>
            </div>
          </div>

          <div className="research-kpi-grid">
            <button
              type="button"
              className="research-kpi-card research-kpi-card-row"
              onClick={() => handleChangeSubTab("gaps")}
            >
              <CompletenessRing percentage={gapsSummary.completenessPercent} />
              <div className="research-kpi-meta">
                <span className="research-kpi-label">{t.research.kpiCompleteness}</span>
                <strong className="research-kpi-value indigo">{gapsSummary.completenessPercent}%</strong>
              </div>
            </button>

            <button
              type="button"
              className="research-kpi-card research-kpi-card-row"
              onClick={() => handleChangeSubTab("gaps")}
            >
              <span className="research-kpi-medallion gold" aria-hidden="true">
                <UiIcon name="research" size="md" />
              </span>
              <div className="research-kpi-meta">
                <span className="research-kpi-label">{t.research.kpiBrickWalls}</span>
                <strong className="research-kpi-value gold">{gapsSummary.brickWallCount}</strong>
              </div>
            </button>

            <button
              type="button"
              className="research-kpi-card research-kpi-card-row"
              onClick={() => handleChangeSubTab("linter")}
            >
              <span className="research-kpi-medallion rose" aria-hidden="true">
                <UiIcon name="hourglass" size="md" />
              </span>
              <div className="research-kpi-meta">
                <span className="research-kpi-label">{t.research.kpiAnomalies}</span>
                <strong className="research-kpi-value rose">{linterReport.issues.length}</strong>
              </div>
            </button>
          </div>

          <nav className="research-subtabs" aria-label={t.research.title}>
            {(
              [
                ["gaps", t.research.tabs.gaps],
                ["linter", t.research.tabs.linter],
                ["relationships", t.research.tabs.relationships],
                ["analytics", t.research.tabs.analytics],
              ] as Array<[ResearchSubTab, string]>
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                className={`research-subtab${subTab === tabKey ? " active" : ""}`}
                onClick={() => handleChangeSubTab(tabKey)}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        {subTab === "gaps" && (
          <GapsRadar
            summary={gapsSummary}
            onSelectPerson={onSelectPerson}
            onFocusOnMap={onFocusOnMap}
            onSuggestEdit={onSuggestEdit}
          />
        )}

        {subTab === "linter" && (
          <LinterPanel
            report={linterReport}
            peopleById={index.peopleById}
            onSelectPerson={onSelectPerson}
            onFocusOnMap={onFocusOnMap}
          />
        )}

        {subTab === "relationships" && (
          <RelationshipLab
            index={index}
            onSelectPerson={onSelectPerson}
            onShowPathOnMap={onShowPathOnMap}
          />
        )}

        {subTab === "analytics" && (
          <DemographicsPanel
            analytics={demographics}
            peopleById={index.peopleById}
            onSelectPerson={onSelectPerson}
          />
        )}
      </div>
    </div>
  );
}
