"use client";

import React from "react";
import type { PersonStoryCertaintyGrade, PersonStoryData } from "@/lib/person-stories";
import { renderRichText } from "../../components/render-links";
import { PERSON_MONOGRAPH_SECTION_IDS } from "./helpers";
import styles from "./person-monograph.module.css";

interface PersonFindingsBandProps {
  isEn: boolean;
  isContentRtl: boolean;
  findings: PersonStoryData["findings"];
  deepDives: PersonStoryData["deepDives"];
  openDeepDives: Record<string, boolean>;
  onToggleDeepDive: (id: string, isOpen: boolean) => void;
}

export function PersonFindingsBand({
  isEn,
  isContentRtl,
  findings,
  deepDives,
  openDeepDives,
  onToggleDeepDive,
}: PersonFindingsBandProps) {
  const rt = (text: string) => renderRichText(text, isContentRtl);

  const chipClass = (grade: PersonStoryCertaintyGrade) => {
    if (grade === "ok") return styles.chipOk;
    if (grade === "prob") return styles.chipProb;
    if (grade === "lead") return styles.chipLead;
    return styles.chipNf;
  };

  return (
    <section id={PERSON_MONOGRAPH_SECTION_IDS.findings} className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act IV · Evidence & Deep Dives" : "מערכה ד׳ · ממצאי מחקר וצלילות עומק"}
          </span>
          <h2 className={styles.sectionTitle}>{rt(findings.heading)}</h2>
          <p className={styles.sectionIntro}>{rt(findings.intro)}</p>
        </div>
      </div>

      <article className={styles.folioCard}>
        <div className={styles.legendRow}>
          {findings.legend.map((item) => (
            <span key={item.grade} className={styles.legendItem}>
              <span className={`${styles.chip} ${chipClass(item.grade)}`}>{item.label}</span>
              <span>{item.description}</span>
            </span>
          ))}
        </div>

        <div className={styles.findingsTableWrap}>
          <table className={styles.findingsTable}>
            <thead>
              <tr>
                <th>{isEn ? "Topic" : "נושא"}</th>
                <th>{isEn ? "Detail" : "פרט"}</th>
                <th>{isEn ? "Certainty" : "ודאות"}</th>
                <th>{isEn ? "Source" : "מקור"}</th>
              </tr>
            </thead>
            <tbody>
              {findings.rows.map((row, idx) => (
                <tr key={`${row.topic}-${idx}`}>
                  <td>
                    <strong>{rt(row.topic)}</strong>
                  </td>
                  <td>{rt(row.detail)}</td>
                  <td>
                    <span className={`${styles.chip} ${chipClass(row.grade)}`}>{row.gradeLabel}</span>
                  </td>
                  <td>{rt(row.source)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {deepDives.length > 0 && (
        <div className={styles.deepDiveList}>
          {deepDives.map((dive) => {
            const isOpen = Boolean(openDeepDives[dive.id]);
            return (
              <details
                key={dive.id}
                id={dive.id}
                className={styles.deepDiveDrawer}
                open={isOpen}
                onToggle={(e) => {
                  onToggleDeepDive(dive.id, (e.currentTarget as HTMLDetailsElement).open);
                }}
              >
                <summary className={styles.deepDiveSummary}>
                  <h3 className={styles.deepDiveTitle}>{rt(dive.heading)}</h3>
                  <span className={styles.deepDiveChevron} aria-hidden="true">
                    ▾
                  </span>
                </summary>

                <div className={styles.deepDiveBody}>
                  {dive.intro && <p>{rt(dive.intro)}</p>}

                  {dive.bullets && dive.bullets.length > 0 && (
                    <ul className={styles.cleanList}>
                      {dive.bullets.map((b, idx) => (
                        <li key={idx}>
                          <strong>{rt(b.bold)}</strong> {rt(b.text)}
                        </li>
                      ))}
                    </ul>
                  )}

                  {dive.quotes &&
                    dive.quotes.map((q, idx) => (
                      <blockquote key={idx} className={styles.pullQuote}>
                        <p>{rt(q.text)}</p>
                        <footer>
                          {rt(q.attribution)}
                          {q.unverifiedBadge && (
                            <>
                              {" "}
                              <span className={styles.unverifiedTag}>{q.unverifiedBadge}</span>
                            </>
                          )}
                          {q.afterBadgeNote ? <> {rt(q.afterBadgeNote)}</> : ""}
                        </footer>
                      </blockquote>
                    ))}

                  {dive.closingParagraphs &&
                    dive.closingParagraphs.map((para, idx) => <p key={idx}>{rt(para)}</p>)}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
