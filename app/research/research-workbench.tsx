"use client";

import { useEffect, useMemo, useState } from "react";
import type { FamilyGraph, Person } from "@/lib/domain";
import type { RelationshipResult } from "@/lib/relationship";
import { analyzeDemographics } from "@/lib/research/analytics";
import { analyzeDataGaps } from "@/lib/research/gaps";
import { buildResearchGraphIndex } from "@/lib/research/graph-index";
import { runGenealogyLinter } from "@/lib/research/linter";
import { defaultResearchLogStorage, type ResearchLogItem } from "@/lib/research/log-storage";
import { useLanguage } from "../language-provider";
import { ResearchIcon } from "../ui-icon";
import { DemographicsPanel } from "./demographics-panel";
import { GapsRadar } from "./gaps-radar";
import { LinterPanel } from "./linter-panel";
import { RelationshipLab } from "./relationship-lab";
import { ResearchLogPanel } from "./research-log-panel";

type ResearchSubTab = "gaps" | "linter" | "relationships" | "analytics" | "log";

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
  const { t } = useLanguage();
  const [subTab, setSubTab] = useState<ResearchSubTab>("gaps");
  const [logItems, setLogItems] = useState<ResearchLogItem[]>([]);

  useEffect(() => {
    setLogItems(defaultResearchLogStorage.load());
  }, []);

  const index = useMemo(() => buildResearchGraphIndex(graph), [graph]);
  const gapsSummary = useMemo(() => analyzeDataGaps(index), [index]);
  const linterReport = useMemo(() => runGenealogyLinter(index), [index]);
  const demographics = useMemo(() => analyzeDemographics(index), [index]);

  const openHypothesesCount = useMemo(
    () => logItems.filter(item => item.status !== "verified").length,
    [logItems]
  );

  const handleSaveLogItem = (item: ResearchLogItem) => {
    setLogItems(prev => {
      const exists = prev.some(existing => existing.id === item.id);
      const next = exists
        ? prev.map(existing => (existing.id === item.id ? item : existing))
        : [item, ...prev];
      defaultResearchLogStorage.save(next);
      return next;
    });
  };

  const handleDeleteLogItem = (id: string) => {
    setLogItems(prev => {
      const next = prev.filter(item => item.id !== id);
      defaultResearchLogStorage.save(next);
      return next;
    });
  };

  const handleImportLogItems = (rawJson: string): { count: number } | { error: string } => {
    try {
      const imported = defaultResearchLogStorage.parseImportJson(rawJson);
      setLogItems(prev => {
        const byId = new Map(prev.map(i => [i.id, i]));
        for (const item of imported) byId.set(item.id, item);
        const next = [...byId.values()];
        defaultResearchLogStorage.save(next);
        return next;
      });
      return { count: imported.length };
    } catch {
      return { error: "invalid" };
    }
  };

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
              className="research-kpi-card"
              onClick={() => setSubTab("gaps")}
            >
              <span className="research-kpi-label">{t.research.kpiCompleteness}</span>
              <strong className="research-kpi-value indigo">{gapsSummary.completenessPercent}%</strong>
            </button>

            <button
              type="button"
              className="research-kpi-card"
              onClick={() => setSubTab("gaps")}
            >
              <span className="research-kpi-label">{t.research.kpiBrickWalls}</span>
              <strong className="research-kpi-value gold">{gapsSummary.brickWallCount}</strong>
            </button>

            <button
              type="button"
              className="research-kpi-card"
              onClick={() => setSubTab("linter")}
            >
              <span className="research-kpi-label">{t.research.kpiAnomalies}</span>
              <strong className="research-kpi-value rose">{linterReport.issues.length}</strong>
            </button>

            <button
              type="button"
              className="research-kpi-card"
              onClick={() => setSubTab("log")}
            >
              <span className="research-kpi-label">{t.research.kpiHypotheses}</span>
              <strong className="research-kpi-value indigo">{openHypothesesCount}</strong>
            </button>
          </div>

          <nav className="research-subtabs" aria-label={t.research.title}>
            {(
              [
                ["gaps", t.research.tabs.gaps],
                ["linter", t.research.tabs.linter],
                ["relationships", t.research.tabs.relationships],
                ["analytics", t.research.tabs.analytics],
                ["log", t.research.tabs.log],
              ] as Array<[ResearchSubTab, string]>
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                className={`research-subtab${subTab === tabKey ? " active" : ""}`}
                onClick={() => setSubTab(tabKey)}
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

        {subTab === "log" && (
          <ResearchLogPanel
            items={logItems}
            people={graph.people}
            peopleById={index.peopleById}
            onSaveItem={handleSaveLogItem}
            onDeleteItem={handleDeleteLogItem}
            onImportItems={handleImportLogItems}
            exportJson={() => defaultResearchLogStorage.exportJson(logItems)}
            onSelectPerson={onSelectPerson}
          />
        )}
      </div>
    </div>
  );
}
