"use client";

import { useMemo, useState } from "react";
import type { Person } from "@/lib/domain";
import { personName } from "@/lib/i18n";
import type { LintCategory, LinterReport, LintIssue, LintSeverity } from "@/lib/research/linter";
import { useLanguage } from "../language-provider";
import { PersonAvatar } from "../person-avatar";

export interface LinterPanelProps {
  report: LinterReport;
  peopleById: Map<string, Person>;
  onSelectPerson: (id: string) => void;
  onFocusOnMap: (id: string) => void;
}

const CATEGORIES: LintCategory[] = ["parent_age", "lifespan", "duplicate", "orphan"];

export function LinterPanel({
  report,
  peopleById,
  onSelectPerson,
  onFocusOnMap,
}: LinterPanelProps) {
  const { locale, t } = useLanguage();
  const [severityFilter, setSeverityFilter] = useState<LintSeverity | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<LintCategory | "all">("all");

  const filteredIssues = useMemo(() => {
    return report.issues.filter(issue => {
      if (severityFilter !== "all" && issue.severity !== severityFilter) return false;
      if (categoryFilter !== "all" && issue.category !== categoryFilter) return false;
      return true;
    });
  }, [report.issues, severityFilter, categoryFilter]);

  const formatIssueMessage = (issue: LintIssue): string => {
    const p = issue.params ?? {};
    if (issue.id.startsWith("parent-too-young-")) {
      return t.research.linter.messages.parentTooYoung(p.ageDiff ?? 0);
    }
    if (issue.id.startsWith("parent-too-old-")) {
      return t.research.linter.messages.parentTooOld(p.ageDiff ?? 0);
    }
    if (issue.id.startsWith("mother-died-before-birth-")) {
      return t.research.linter.messages.motherDiedBeforeBirth(p.deathYear ?? 0, p.birthYear ?? 0);
    }
    if (issue.id.startsWith("father-died-before-birth-")) {
      return t.research.linter.messages.fatherDiedBeforeBirth(p.deathYear ?? 0, p.birthYear ?? 0);
    }
    if (issue.id.startsWith("lifespan-order-")) {
      return t.research.linter.messages.lifespanOrder(p.birthYear ?? 0, p.deathYear ?? 0);
    }
    if (issue.id.startsWith("lifespan-over105-")) {
      return t.research.linter.messages.lifespanOver105(p.age ?? 0, p.birthYear ?? 0);
    }
    if (issue.category === "duplicate") {
      return t.research.linter.messages.duplicateMatch(p.similarity ?? 90);
    }
    return t.research.linter.messages.orphanNode;
  };

  return (
    <section className="research-section">
      <div className="research-controls-card">
        <div className="research-mode-pills">
          <button
            type="button"
            className={`research-pill${severityFilter === "all" ? " active" : ""}`}
            onClick={() => setSeverityFilter("all")}
          >
            {t.research.linter.severityAll} ({report.issues.length})
          </button>
          <button
            type="button"
            className={`research-pill severity-error${severityFilter === "error" ? " active" : ""}`}
            onClick={() => setSeverityFilter("error")}
          >
            {t.research.linter.severityError} ({report.countsBySeverity.error})
          </button>
          <button
            type="button"
            className={`research-pill severity-warning${severityFilter === "warning" ? " active" : ""}`}
            onClick={() => setSeverityFilter("warning")}
          >
            {t.research.linter.severityWarning} ({report.countsBySeverity.warning})
          </button>
          <button
            type="button"
            className={`research-pill severity-info${severityFilter === "info" ? " active" : ""}`}
            onClick={() => setSeverityFilter("info")}
          >
            {t.research.linter.severityInfo} ({report.countsBySeverity.info})
          </button>
        </div>

        <div className="research-gap-toggles">
          {CATEGORIES.map(cat => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`research-filter-chip${active ? " active" : ""}`}
                onClick={() => setCategoryFilter(active ? "all" : cat)}
              >
                <span>{t.research.linter.categories[cat]}</span>
                <span className="research-chip-count">{report.countsByCategory[cat]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredIssues.length === 0 ? (
        <div className="research-empty-state">
          <p>{t.research.linter.noIssues}</p>
        </div>
      ) : (
        <div className="research-issue-list">
          {filteredIssues.slice(0, 150).map(issue => (
            <article key={issue.id} className={`research-issue-card severity-${issue.severity}`}>
              <div className="research-issue-top">
                <span className={`research-severity-badge ${issue.severity}`}>
                  {issue.severity === "error"
                    ? t.research.linter.severityError
                    : issue.severity === "warning"
                    ? t.research.linter.severityWarning
                    : t.research.linter.severityInfo}
                </span>
                <span className="research-category-label">
                  {t.research.linter.categories[issue.category]}
                </span>
              </div>

              <p className="research-issue-message">{formatIssueMessage(issue)}</p>

              <div className="research-issue-people">
                {issue.personIds.map(pid => {
                  const person = peopleById.get(pid);
                  if (!person) return null;
                  return (
                    <div key={pid} className="research-person-chip-row">
                      <button
                        type="button"
                        className="research-person-chip"
                        onClick={() => onSelectPerson(pid)}
                      >
                        <PersonAvatar person={person} size="small" />
                        <span>{personName(person, locale)}</span>
                      </button>
                      <button
                        type="button"
                        className="button small-btn ghost"
                        onClick={() => onFocusOnMap(pid)}
                      >
                        {t.research.common.jumpToTree}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
