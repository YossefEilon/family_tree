"use client";

import React from "react";
import Link from "next/link";
import type { ElbazChapter, ElbazStoryData } from "@/lib/elbaz-story-data";
import { withLocaleParam, type Locale } from "@/lib/i18n";
import { getPersonStoryCatalogBySlug } from "@/lib/person-stories";
import { UiIcon } from "../../ui-icon";
import { renderBidiText, renderWithLinks } from "../components/render-links";
import { inferHeritageStampRegion, StoryChapterStamp } from "../components/story-chapter-ornament";
import { ELBAZ_CHAPTER_MEDIA } from "./elbaz-media-map";
import styles from "./elbaz-monograph.module.css";

interface NarrativeChaptersProps {
  locale: Locale;
  chapters: ElbazChapter[];
  etymologies?: ElbazStoryData["etymologies"];
}

const HEBREW_CHAPTER_NUMS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳"];

/**
 * Strips redundant leading chapter labels (e.g. "פרק ב׳ · " or "Chapter II · ")
 * since the chapter badge pill immediately precedes the era eyebrow.
 */
export function stripChapterPrefix(era: string): string {
  return era.replace(/^(?:פרק\s+[^\s·]+|Chapter\s+[IVX\d]+)\s*·\s*/i, "").trim();
}

export function NarrativeChapters({ locale, chapters, etymologies = [] }: NarrativeChaptersProps) {
  const isEn = locale === "en";
  const isRtl = !isEn;

  const bioHref = (slug: string) => {
    const params = new URLSearchParams();
    withLocaleParam(params, locale);
    const search = params.toString();
    return { pathname: `/stories/people/${slug}`, search: search ? `?${search}` : "" };
  };

  return (
    <section id="elbaz-chapters" className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Act I · The Six Chronicles" : "מערכה א׳ · ששת פרקי השושלת"}
          </span>
          <h2 className={styles.sectionTitle}>
            {isEn ? "Chronicles of the Elbaz & Zenou Dynasty" : "כרוניקת שושלת אלבז וזנו"}
          </h2>
          <p className={styles.sectionSubtitle}>
            {isEn
              ? "From the High Atlas foothills in Demnate to the M'zab oasis, Aflou's underground, and Jerusalem's Mount of Olives."
              : "קריאה רציפה מדמנאת שבהרי האטלס, דרך נווה המדבר גרדאיה והמחתרת באפלו ועד ירושלים וקריית אתא."}
          </p>
        </div>
      </div>

      {/* Quick Chapter Jump Strip (3+3 wrap on phone so Chapter 6 is never hidden) */}
      <div className={styles.chapterJumpStrip} aria-label={isEn ? "Jump to chapter" : "קפיצה מהירה לפרק"}>
        {chapters.map((ch, idx) => (
          <a key={ch.id} href={`#${ch.id}`} className={styles.chapterJumpBtn}>
            <span>{isEn ? `Ch. ${idx + 1}` : `פרק ${HEBREW_CHAPTER_NUMS[idx] ?? idx + 1}`}</span>
          </a>
        ))}
      </div>

      {/* Continuous Chapters Flow */}
      <div className={styles.chaptersStack}>
        {chapters.map((chapter, idx) => {
          const media = ELBAZ_CHAPTER_MEDIA[chapter.id];
          const stampRegion = inferHeritageStampRegion(`${chapter.loc} ${chapter.title}`, "morocco");
          const linkedBios = (media?.bioSlugs ?? [])
            .map((slug) => getPersonStoryCatalogBySlug(slug))
            .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
          const inlineEtymology = idx === 0 ? etymologies[0] : idx === 1 ? etymologies[1] : undefined;
          const prevChapter = idx > 0 ? chapters[idx - 1] : null;
          const nextChapter = idx < chapters.length - 1 ? chapters[idx + 1] : null;

          return (
            <article
              key={chapter.id}
              id={chapter.id}
              className={`${styles.chapterSpread} ${chapter.isMemorial ? styles.chapterSpreadMemorial : ""}`}
            >
              <header className={styles.chapterTopBar}>
                <div className={styles.chapterMeta}>
                  <span className={styles.chapterNumBadge}>
                    {isEn ? `Chapter ${idx + 1}` : `פרק ${HEBREW_CHAPTER_NUMS[idx] ?? idx + 1}`}
                  </span>
                  <span className={styles.chapterEraPill}>
                    {renderBidiText(stripChapterPrefix(chapter.era), isRtl)}
                  </span>
                  <span className={styles.chapterLocPill}>
                    <UiIcon name="location" size="xs" /> {renderBidiText(chapter.loc, isRtl)}
                  </span>
                </div>
                <StoryChapterStamp region={stampRegion} size="sm" />
              </header>

              <h3 className={styles.chapterTitle}>{renderBidiText(chapter.title, isRtl)}</h3>

              {chapter.emphasis && (
                <div className={styles.emphasisCallout}>
                  <span className={styles.emphasisNumeral} dir="ltr">
                    {chapter.emphasis.numeral}
                  </span>
                  <p>{renderBidiText(chapter.emphasis.caption, isRtl)}</p>
                </div>
              )}

              <div className={styles.chapterBodyGrid}>
                <div className={styles.chapterProse}>
                  {chapter.body.map((paragraph, pIdx) => (
                    <p key={pIdx} className={pIdx === 0 ? styles.chapterLeadPara : undefined}>
                      {renderWithLinks(paragraph, isRtl)}
                    </p>
                  ))}
                </div>

                {media && (
                  <figure className={styles.chapterPlate}>
                    <img
                      src={media.src}
                      alt={media.alt[locale]}
                      className={styles.chapterPlateImg}
                      loading="lazy"
                    />
                    <figcaption className={styles.chapterPlateCap}>
                      {renderBidiText(media.caption[locale], isRtl)}
                    </figcaption>
                  </figure>
                )}
              </div>

              {chapter.quote && (
                <blockquote className={styles.chapterQuote}>
                  {renderWithLinks(chapter.quote, isRtl)}
                  {chapter.cite && <cite>— {renderWithLinks(chapter.cite, isRtl)}</cite>}
                </blockquote>
              )}

              {chapter.highlights.length > 0 && (
                <div className={styles.highlightsRow}>
                  {chapter.highlights.map((h, hIdx) => (
                    <div key={hIdx} className={styles.highlightCell}>
                      <span>{renderBidiText(h.label, isRtl)}</span>
                      <strong>{renderWithLinks(h.val, isRtl)}</strong>
                    </div>
                  ))}
                </div>
              )}

              {inlineEtymology && (
                <aside className={styles.etymologyNote}>
                  <span className={styles.etymologyNoteTag}>
                    {isEn ? "Name Origin" : "מקור השם"}
                  </span>
                  <div>
                    <strong>{renderBidiText(inlineEtymology.title, isRtl)}</strong>
                    <p>{renderBidiText(inlineEtymology.desc, isRtl)}</p>
                  </div>
                </aside>
              )}

              {linkedBios.length > 0 && (
                <div className={styles.inlineBiosStrip}>
                  {linkedBios.map((bio) => (
                    <Link key={bio.slug} href={bioHref(bio.slug)} prefetch className={styles.inlineBioPill}>
                      <UiIcon name="stories" size="xs" />
                      <span>
                        {isEn
                          ? `Full Biography: ${bio.title.en}`
                          : `לסיפור החיים המלא: ${bio.title.he}`}
                      </span>
                      <span aria-hidden="true">{isEn ? "→" : "←"}</span>
                    </Link>
                  ))}
                </div>
              )}

              {(prevChapter || nextChapter) && (
                <nav
                  className={styles.chapterFooterNav}
                  aria-label={isEn ? "Chapter navigation" : "מעבר בין פרקים"}
                >
                  {prevChapter ? (
                    <a href={`#${prevChapter.id}`} className={styles.chapterFooterLink}>
                      <span aria-hidden="true">{isEn ? "←" : "→"}</span>
                      <span>
                        {isEn
                          ? `Ch. ${idx}: Previous`
                          : `פרק ${HEBREW_CHAPTER_NUMS[idx - 1] ?? idx}: הקודם`}
                      </span>
                    </a>
                  ) : (
                    <span />
                  )}
                  {nextChapter && (
                    <a href={`#${nextChapter.id}`} className={styles.chapterFooterLink}>
                      <span>
                        {isEn
                          ? `Ch. ${idx + 2}: Next`
                          : `פרק ${HEBREW_CHAPTER_NUMS[idx + 1] ?? idx + 2}: הבא`}
                      </span>
                      <span aria-hidden="true">{isEn ? "→" : "←"}</span>
                    </a>
                  )}
                </nav>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
