"use client";

import { useMemo, useState } from "react";
import type { Person } from "@/lib/domain";
import type {
  AssumptionStatus,
  ResearchConfidence,
  ResearchDossier,
  ResearchSourceKind,
  ResearchVault,
} from "@/lib/research/vault-schema";
import { useLanguage } from "../language-provider";

type VaultSection = "assumptions" | "sources" | "dossiers" | "changelog";

export interface VaultPanelProps {
  vault: ResearchVault | null;
  loading: boolean;
  error: string | null;
  peopleById: Map<string, Person>;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
  onRefresh: () => void;
}

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif)$/i;

function isImagePath(filePath: string | undefined): boolean {
  return Boolean(filePath && IMAGE_EXT_REGEX.test(filePath));
}

function renderDossierBody(content: string) {
  const lines = content.split("\n");
  const blocks: Array<{ kind: "h2" | "h3" | "li" | "p"; text: string }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("### ")) {
      blocks.push({ kind: "h3", text: line.slice(4).trim() });
    } else if (line.startsWith("## ")) {
      blocks.push({ kind: "h2", text: line.slice(3).trim() });
    } else if (/^[-*]\s+/.test(line)) {
      blocks.push({ kind: "li", text: line.replace(/^[-*]\s+/, "").trim() });
    } else if (/^\d+\.\s+/.test(line)) {
      blocks.push({ kind: "li", text: line.replace(/^\d+\.\s+/, "").trim() });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }

  return blocks.map((block, index) => {
    if (block.kind === "h2") return <h4 key={index} className="research-vault-md-h2">{block.text}</h4>;
    if (block.kind === "h3") return <h5 key={index} className="research-vault-md-h3">{block.text}</h5>;
    if (block.kind === "li") return <div key={index} className="research-vault-md-li">• {block.text}</div>;
    return <p key={index} className="research-vault-md-p">{block.text}</p>;
  });
}

function confidenceBadgeClass(confidence: ResearchConfidence): string {
  if (confidence === "ok") return "emerald";
  if (confidence === "prob") return "indigo";
  if (confidence === "lead") return "gold";
  return "muted";
}

function statusBadgeClass(status: AssumptionStatus): string {
  if (status === "confirmed") return "emerald";
  if (status === "investigating") return "indigo";
  if (status === "open") return "gold";
  if (status === "refuted") return "rose";
  return "muted";
}

export function VaultPanel({
  vault,
  loading,
  error,
  peopleById,
  onSelectPerson,
  onFocusOnMap,
  onRefresh,
}: VaultPanelProps) {
  const { locale, t } = useLanguage();
  const vt = t.research.vault;

  const [section, setSection] = useState<VaultSection>("assumptions");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<AssumptionStatus | "all">("all");
  const [kindFilter, setKindFilter] = useState<ResearchSourceKind | "all">("all");
  const [selectedDossierSlug, setSelectedDossierSlug] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const personLabel = (id: string) => {
    const p = peopleById.get(id);
    if (!p) return id;
    return locale === "en" && p.nameEn ? p.nameEn : p.name;
  };

  const sourcesById = useMemo(() => {
    const map = new Map<string, ResearchVault["sources"][number]>();
    for (const s of vault?.sources ?? []) {
      map.set(s.id, s);
    }
    return map;
  }, [vault]);

  const filteredAssumptions = useMemo(() => {
    if (!vault) return [];
    return vault.assumptions.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        item.id,
        item.title,
        item.statement,
        ...item.evidenceFor,
        ...item.evidenceAgainst,
        ...item.nextSteps,
        ...item.personIds.map((id) => personLabel(id)),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [vault, statusFilter, normalizedQuery, peopleById, locale]);

  const filteredSources = useMemo(() => {
    if (!vault) return [];
    return vault.sources.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        item.id,
        item.title,
        item.archive ?? "",
        item.notes ?? "",
        item.filePath ?? "",
        ...item.tags,
        ...item.personIds.map((id) => personLabel(id)),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [vault, kindFilter, normalizedQuery, peopleById, locale]);

  const filteredDossiers = useMemo(() => {
    if (!vault) return [];
    if (!normalizedQuery) return vault.dossiers;
    return vault.dossiers.filter((d) => {
      const haystack = [d.slug, d.title, d.summary ?? "", d.content, ...d.tags].join(" ").toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [vault, normalizedQuery]);

  const filteredChangelog = useMemo(() => {
    if (!vault) return [];
    if (!normalizedQuery) return vault.changelog;
    return vault.changelog.filter((c) => {
      const haystack = [
        c.id,
        c.title,
        c.summary,
        c.date,
        c.commitRef ?? "",
        ...c.affectedFiles,
        ...c.personIds.map((id) => personLabel(id)),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [vault, normalizedQuery, peopleById, locale]);

  const activeDossier: ResearchDossier | null = useMemo(() => {
    if (filteredDossiers.length === 0) return null;
    if (selectedDossierSlug) {
      const found = filteredDossiers.find((d) => d.slug === selectedDossierSlug);
      if (found) return found;
    }
    return filteredDossiers[0];
  }, [filteredDossiers, selectedDossierSlug]);

  if (loading && !vault) {
    return (
      <section className="research-section">
        <div className="research-panel-card">
          <p className="research-vault-muted">{vt.loading}</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="research-section">
        <div className="research-panel-card">
          <p className="research-vault-error">{error}</p>
          <button type="button" className="research-pill active" onClick={onRefresh}>
            {vt.retry}
          </button>
        </div>
      </section>
    );
  }

  if (!vault) return null;

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-vault-toolbar">
          <div>
            <span className="research-badge indigo">{vt.adminBadge}</span>
            <p className="research-vault-subtitle">{vt.subtitle}</p>
          </div>
          <button type="button" className="research-pill" onClick={onRefresh}>
            {vt.refresh}
          </button>
        </div>

        <div className="research-mode-pills">
          {(
            [
              ["assumptions", `${vt.sections.assumptions} (${vault.assumptions.length})`],
              ["sources", `${vt.sections.sources} (${vault.sources.length})`],
              ["dossiers", `${vt.sections.dossiers} (${vault.dossiers.length})`],
              ["changelog", `${vt.sections.changelog} (${vault.changelog.length})`],
            ] as Array<[VaultSection, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`research-pill${section === key ? " active" : ""}`}
              onClick={() => setSection(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="research-vault-filters">
          <input
            type="search"
            className="research-vault-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={vt.searchPlaceholder}
            aria-label={vt.searchPlaceholder}
          />

          {section === "assumptions" && (
            <div className="research-mode-pills">
              {(["all", "open", "investigating", "confirmed", "refuted", "parked"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    className={`research-pill${statusFilter === st ? " active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === "all" ? vt.allStatuses : vt.statuses[st]}
                  </button>
                ),
              )}
            </div>
          )}

          {section === "sources" && (
            <div className="research-mode-pills">
              {(
                [
                  "all",
                  "archive_record",
                  "certificate",
                  "census",
                  "photo",
                  "letter",
                  "book",
                  "oral_history",
                  "web",
                  "other",
                ] as const
              ).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={`research-pill${kindFilter === kind ? " active" : ""}`}
                  onClick={() => setKindFilter(kind)}
                >
                  {kind === "all" ? vt.allKinds : vt.sourceKinds[kind]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {section === "assumptions" && (
        <div className="research-vault-list">
          {filteredAssumptions.length === 0 ? (
            <div className="research-panel-card">
              <p className="research-vault-muted">{t.research.common.noResults}</p>
            </div>
          ) : (
            filteredAssumptions.map((item) => (
              <article key={item.id} className="research-panel-card research-vault-card">
                <header className="research-vault-card-head">
                  <div>
                    <code className="research-vault-id">{item.id}</code>
                    <h3>{item.title}</h3>
                  </div>
                  <div className="research-vault-badges">
                    <span className={`research-badge ${statusBadgeClass(item.status)}`}>
                      {vt.statuses[item.status]}
                    </span>
                    <span className={`research-badge ${confidenceBadgeClass(item.confidence)}`}>
                      {vt.confidences[item.confidence]}
                    </span>
                  </div>
                </header>

                <p className="research-vault-statement">{item.statement}</p>

                {item.personIds.length > 0 && (
                  <div className="research-vault-chips">
                    {item.personIds.map((pid) => (
                      <span key={pid} className="research-vault-person-chip">
                        <button type="button" onClick={() => onSelectPerson(pid)}>
                          {personLabel(pid)}
                        </button>
                        {peopleById.has(pid) && (
                          <button
                            type="button"
                            className="research-vault-chip-map"
                            onClick={() => onFocusOnMap(pid)}
                            title={t.research.common.jumpToTree}
                          >
                            {t.research.common.jumpToTree}
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {item.evidenceFor.length > 0 && (
                  <div className="research-vault-block">
                    <strong>{vt.evidenceFor}</strong>
                    <ul>
                      {item.evidenceFor.map((ev, idx) => (
                        <li key={idx}>{ev}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.evidenceAgainst.length > 0 && (
                  <div className="research-vault-block">
                    <strong>{vt.evidenceAgainst}</strong>
                    <ul>
                      {item.evidenceAgainst.map((ev, idx) => (
                        <li key={idx}>{ev}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.nextSteps.length > 0 && (
                  <div className="research-vault-block">
                    <strong>{vt.nextSteps}</strong>
                    <ul>
                      {item.nextSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.resolutionNote && (
                  <div className="research-vault-block">
                    <strong>{vt.resolutionNote}</strong>
                    <p>{item.resolutionNote}</p>
                  </div>
                )}

                <footer className="research-vault-card-foot">
                  <span>{vt.updatedAt}: {item.updatedAt}</span>
                  {item.sourceIds.length > 0 && (
                    <span>
                      {vt.linkedSources}:{" "}
                      {item.sourceIds
                        .map((sid) => sourcesById.get(sid)?.title ?? sid)
                        .join(" · ")}
                    </span>
                  )}
                </footer>
              </article>
            ))
          )}
        </div>
      )}

      {section === "sources" && (
        <div className="research-vault-list">
          {filteredSources.length === 0 ? (
            <div className="research-panel-card">
              <p className="research-vault-muted">{t.research.common.noResults}</p>
            </div>
          ) : (
            filteredSources.map((src) => {
              const fileUrl = src.filePath
                ? `/api/research/files/${src.filePath.split("/").map(encodeURIComponent).join("/")}`
                : null;
              return (
                <article key={src.id} className="research-panel-card research-vault-card">
                  <header className="research-vault-card-head">
                    <div>
                      <code className="research-vault-id">{src.id}</code>
                      <h3>{src.title}</h3>
                    </div>
                    <span className="research-badge indigo">{vt.sourceKinds[src.kind]}</span>
                  </header>

                  <div className="research-vault-meta-row">
                    {src.archive && <span>{src.archive}</span>}
                    {src.date && <span>{src.date}</span>}
                  </div>

                  {src.notes && <p className="research-vault-statement">{src.notes}</p>}

                  {fileUrl && isImagePath(src.filePath) && (
                    <div className="research-vault-preview">
                      <a href={fileUrl} target="_blank" rel="noreferrer">
                        <img src={fileUrl} alt={src.title} loading="lazy" />
                      </a>
                    </div>
                  )}

                  <div className="research-vault-actions">
                    {fileUrl && (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="research-pill active"
                      >
                        {vt.openLocalFile}
                      </a>
                    )}
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="research-pill"
                      >
                        {vt.openExternalLink}
                      </a>
                    )}
                    {src.personIds.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        className="research-pill"
                        onClick={() => onSelectPerson(pid)}
                      >
                        {personLabel(pid)}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {section === "dossiers" && (
        <div className="research-vault-dossiers-grid">
          <aside className="research-panel-card research-vault-dossier-list">
            {filteredDossiers.length === 0 ? (
              <p className="research-vault-muted">{t.research.common.noResults}</p>
            ) : (
              filteredDossiers.map((dossier) => (
                <button
                  key={dossier.slug}
                  type="button"
                  className={`research-vault-dossier-item${
                    activeDossier?.slug === dossier.slug ? " active" : ""
                  }`}
                  onClick={() => setSelectedDossierSlug(dossier.slug)}
                >
                  <strong>{dossier.title}</strong>
                  <small>{dossier.updatedAt}</small>
                </button>
              ))
            )}
          </aside>

          <article className="research-panel-card research-vault-dossier-reader">
            {activeDossier ? (
              <>
                <header className="research-vault-card-head">
                  <div>
                    <code className="research-vault-id">research/dossiers/{activeDossier.slug}.md</code>
                    <h3>{activeDossier.title}</h3>
                  </div>
                  <span className="research-badge indigo">{activeDossier.updatedAt}</span>
                </header>
                {activeDossier.summary && (
                  <p className="research-vault-statement">{activeDossier.summary}</p>
                )}
                {activeDossier.personIds.length > 0 && (
                  <div className="research-vault-chips">
                    {activeDossier.personIds.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        className="research-pill"
                        onClick={() => onSelectPerson(pid)}
                      >
                        {personLabel(pid)}
                      </button>
                    ))}
                  </div>
                )}
                <div className="research-vault-md">{renderDossierBody(activeDossier.content)}</div>
              </>
            ) : (
              <p className="research-vault-muted">{t.research.common.noResults}</p>
            )}
          </article>
        </div>
      )}

      {section === "changelog" && (
        <div className="research-vault-list">
          {filteredChangelog.length === 0 ? (
            <div className="research-panel-card">
              <p className="research-vault-muted">{t.research.common.noResults}</p>
            </div>
          ) : (
            filteredChangelog.map((entry) => (
              <article key={entry.id} className="research-panel-card research-vault-card">
                <header className="research-vault-card-head">
                  <div>
                    <code className="research-vault-id">
                      {entry.date} · {entry.id}
                      {entry.commitRef ? ` · ${entry.commitRef}` : ""}
                    </code>
                    <h3>{entry.title}</h3>
                  </div>
                  <span className="research-badge gold">{vt.changeTypes[entry.type]}</span>
                </header>

                <p className="research-vault-statement">{entry.summary}</p>

                {entry.personIds.length > 0 && (
                  <div className="research-vault-chips">
                    {entry.personIds.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        className="research-pill"
                        onClick={() => onSelectPerson(pid)}
                      >
                        {personLabel(pid)}
                      </button>
                    ))}
                  </div>
                )}

                {entry.affectedFiles.length > 0 && (
                  <div className="research-vault-block">
                    <strong>{vt.affectedFiles}</strong>
                    <div className="research-vault-chips">
                      {entry.affectedFiles.map((file) => (
                        <code key={file} className="research-vault-file-chip">
                          {file}
                        </code>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
