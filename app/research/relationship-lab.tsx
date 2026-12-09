"use client";

import { useMemo, useState } from "react";
import type { Person } from "@/lib/domain";
import { personName } from "@/lib/i18n";
import type { RelationshipResult } from "@/lib/relationship";
import type { ResearchGraphIndex } from "@/lib/research/graph-index";
import { analyzeRelationshipLab } from "@/lib/research/relationships";
import { useLanguage } from "../language-provider";
import { PersonAvatar } from "../person-avatar";
import { SwapIcon } from "../ui-icon";
import { ResearchPersonPicker } from "./person-picker";

export interface RelationshipLabProps {
  index: ResearchGraphIndex;
  onSelectPerson: (id: string) => void;
  onShowPathOnMap: (result: RelationshipResult) => void;
}

export function RelationshipLab({
  index,
  onSelectPerson,
  onShowPathOnMap,
}: RelationshipLabProps) {
  const { locale, t } = useLanguage();
  const [fromId, setFromId] = useState<string | null>(() => {
    const root = index.graph.people.find(p => p.name.trim() === "יצחק אילון");
    return root?.id ?? index.graph.people[0]?.id ?? null;
  });
  const [toId, setToId] = useState<string | null>(null);

  const labResult = useMemo(() => {
    if (!fromId || !toId) return null;
    return analyzeRelationshipLab(index, fromId, toId, locale, 12);
  }, [index, fromId, toId, locale]);

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-lab-pickers">
          <ResearchPersonPicker
            label={t.research.lab.personA}
            placeholder={t.research.lab.pickerPlaceholder}
            people={index.graph.people}
            selectedId={fromId}
            excludeId={toId}
            onSelect={setFromId}
          />
          <button
            type="button"
            className="button ghost research-swap-btn"
            onClick={swap}
            title={t.research.lab.swapBtn}
            aria-label={t.research.lab.swapBtn}
          >
            <SwapIcon />
          </button>
          <ResearchPersonPicker
            label={t.research.lab.personB}
            placeholder={t.research.lab.pickerPlaceholder}
            people={index.graph.people}
            selectedId={toId}
            excludeId={fromId}
            onSelect={setToId}
          />
        </div>
      </div>

      {!labResult ? (
        <div className="research-empty-state">
          <p>{t.research.lab.emptyPrompt}</p>
        </div>
      ) : (
        <div className="research-lab-results">
          <div className="research-lab-summary-grid">
            <div className="research-panel-card">
              <h3>{t.research.lab.kinshipTitle}</h3>
              <p className="research-kinship-headline">
                {locale === "en" ? labResult.kinshipLabelEn : labResult.kinshipLabelHe}
              </p>
              <p className="research-kinship-sub">
                {locale === "en" ? labResult.kinshipLabelHe : labResult.kinshipLabelEn}
              </p>
              {labResult.shortest?.summary && (
                <p className="research-muted-note">{labResult.shortest.summary}</p>
              )}
              {labResult.shortest?.connected && !labResult.shortest.samePerson && (
                <button
                  type="button"
                  className="button small-btn primary"
                  onClick={() => onShowPathOnMap(labResult.shortest!)}
                >
                  {t.research.lab.showOnMap}
                </button>
              )}
            </div>

            <div className="research-panel-card dna-card">
              <div className="research-card-title-row">
                <h3>{t.research.lab.dnaTitle}</h3>
                {labResult.dna.hasMultipleBranches && (
                  <span className="research-badge gold">
                    {t.research.lab.multiBranchBadge(labResult.dna.independentPathCount)}
                  </span>
                )}
              </div>
              <p className="research-dna-percent">
                {t.research.lab.dnaPercentLabel(labResult.dna.estimatedPercent)}
              </p>
              <p className="research-dna-cm">
                {t.research.lab.dnaCmLabel(
                  labResult.dna.estimatedCm,
                  labResult.dna.cmRange[0],
                  labResult.dna.cmRange[1]
                )}
              </p>
              <p className="research-muted-note">{t.research.lab.dnaDisclaimer}</p>
            </div>
          </div>

          <div className="research-panel-card">
            <h3>{t.research.lab.mrcaTitle}</h3>
            {labResult.mrcas.length === 0 ? (
              <p className="research-muted-note">{t.research.lab.noMrca}</p>
            ) : (
              <div className="research-chip-list">
                {labResult.mrcas.map(mrca => (
                  <button
                    key={mrca.id}
                    type="button"
                    className="research-person-chip"
                    onClick={() => onSelectPerson(mrca.id)}
                  >
                    <PersonAvatar person={mrca} size="small" />
                    <span>{personName(mrca, locale)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {labResult.ancestralPaths.length > 0 && (
            <div className="research-panel-card">
              <h3>{t.research.lab.ancestralPathsTitle(labResult.ancestralPaths.length)}</h3>
              <div className="research-paths-stack">
                {labResult.ancestralPaths.slice(0, 16).map((ap, idx) => (
                  <div key={`${ap.ancestor.id}-${idx}`} className="research-path-row">
                    <div className="research-path-meta">
                      <span className="research-badge indigo">
                        {t.research.lab.stepsCount(
                          ap.meioticSteps,
                          Number(ap.dnaPercent.toFixed(2))
                        )}
                      </span>
                    </div>
                    <div className="research-path-chain">
                      {ap.path.map((p: Person, stepIdx: number) => {
                        const isAncestor = p.id === ap.ancestor.id;
                        return (
                          <span key={`${p.id}-${stepIdx}`} className="research-chain-item">
                            <button
                              type="button"
                              className={`research-person-chip compact${isAncestor ? " mrca-highlight" : ""}`}
                              onClick={() => onSelectPerson(p.id)}
                            >
                              <PersonAvatar person={p} size="small" />
                              <span>{personName(p, locale)}</span>
                            </button>
                            {stepIdx < ap.path.length - 1 && (
                              <span className="research-chain-arrow" aria-hidden="true">
                                {locale === "he" ? "←" : "→"}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {labResult.shortest && labResult.shortest.path.length > 1 && labResult.ancestralPaths.length === 0 && (
            <div className="research-panel-card">
              <h3>{t.research.lab.shortestPathTitle}</h3>
              <div className="research-path-chain">
                {labResult.shortest.path.map((p: Person, idx: number) => (
                  <span key={`${p.id}-${idx}`} className="research-chain-item">
                    <button
                      type="button"
                      className="research-person-chip compact"
                      onClick={() => onSelectPerson(p.id)}
                    >
                      <PersonAvatar person={p} size="small" />
                      <span>{personName(p, locale)}</span>
                    </button>
                    {idx < labResult.shortest!.path.length - 1 && (
                      <span className="research-chain-arrow" aria-hidden="true">
                        {locale === "he" ? "←" : "→"}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
