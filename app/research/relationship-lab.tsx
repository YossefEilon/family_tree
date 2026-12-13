"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Person } from "@/lib/domain";
import { personName } from "@/lib/i18n";
import type { RelationshipResult } from "@/lib/relationship";
import {
  buildRelationshipSharePayload,
  copyTextToClipboard,
  RELATION_FROM_PARAM,
  RELATION_MODAL_VALUE,
  RELATION_TO_PARAM,
} from "@/lib/relationship-share";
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
    if (typeof window === "undefined") return null;
    const raw = new URLSearchParams(window.location.search).get(RELATION_FROM_PARAM)?.trim();
    return raw && index.peopleById.has(raw) ? raw : null;
  });
  const [toId, setToId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const raw = new URLSearchParams(window.location.search).get(RELATION_TO_PARAM)?.trim();
    return raw && index.peopleById.has(raw) ? raw : null;
  });
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);

  useEffect(() => {
    setCopied(false);
  }, [fromId, toId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("modal") === RELATION_MODAL_VALUE) return;
    const before = url.searchParams.toString();
    if (fromId) url.searchParams.set(RELATION_FROM_PARAM, fromId);
    else url.searchParams.delete(RELATION_FROM_PARAM);
    if (toId) url.searchParams.set(RELATION_TO_PARAM, toId);
    else url.searchParams.delete(RELATION_TO_PARAM);
    if (url.searchParams.toString() !== before) {
      window.history.replaceState({}, "", url.toString());
    }
  }, [fromId, toId]);

  const labResult = useMemo(() => {
    if (!fromId || !toId) return null;
    return analyzeRelationshipLab(index, fromId, toId, locale, 12);
  }, [index, fromId, toId, locale]);

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const shareLabResult = async () => {
    if (!labResult?.shortest || labResult.shortest.samePerson || typeof window === "undefined") return;
    const { title, text, url } = buildRelationshipSharePayload(
      labResult.shortest,
      window.location.href,
      locale,
      { mode: "research" }
    );
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }
    const ok = await copyTextToClipboard(`${text}\n${url}`);
    if (!ok) {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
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
              <div className="path-banner-actions">
                {labResult.shortest?.connected && !labResult.shortest.samePerson && (
                  <button
                    type="button"
                    className="button small-btn primary"
                    onClick={() => onShowPathOnMap(labResult.shortest!)}
                  >
                    {t.research.lab.showOnMap}
                  </button>
                )}
                {labResult.shortest && !labResult.shortest.samePerson && (
                  <button
                    type="button"
                    className="button small-btn"
                    onClick={shareLabResult}
                  >
                    {copied ? t.research.lab.copied : t.research.lab.share}
                  </button>
                )}
              </div>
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
                    <ol className="research-path-chain">
                      {ap.path.map((p: Person, stepIdx: number) => {
                        const isAncestor = p.id === ap.ancestor.id;
                        return (
                          <li key={`${p.id}-${stepIdx}`} className="research-chain-item">
                            <button
                              type="button"
                              className={`research-person-chip compact${isAncestor ? " mrca-highlight" : ""}`}
                              onClick={() => onSelectPerson(p.id)}
                            >
                              <span className="research-chain-step" aria-hidden="true">
                                {stepIdx + 1}
                              </span>
                              <PersonAvatar person={p} size="small" />
                              <span>{personName(p, locale)}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          )}

          {labResult.shortest && labResult.shortest.path.length > 1 && labResult.ancestralPaths.length === 0 && (
            <div className="research-panel-card">
              <h3>{t.research.lab.shortestPathTitle}</h3>
              <ol className="research-path-chain">
                {labResult.shortest.path.map((p: Person, idx: number) => (
                  <li key={`${p.id}-${idx}`} className="research-chain-item">
                    <button
                      type="button"
                      className="research-person-chip compact"
                      onClick={() => onSelectPerson(p.id)}
                    >
                      <span className="research-chain-step" aria-hidden="true">
                        {idx + 1}
                      </span>
                      <PersonAvatar person={p} size="small" />
                      <span>{personName(p, locale)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
