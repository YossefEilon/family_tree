"use client";

import React from "react";
import type { ElbazFigure } from "@/lib/elbaz-story-data";
import type { Locale } from "@/lib/i18n";
import { storyPortraits } from "@/lib/stories-portraits";
import { renderBidiText } from "../components/render-links";
import { ResponsiveSvgScroll } from "../components/responsive-svg-scroll";
import styles from "./elbaz-monograph.module.css";

interface InteractiveLineageProps {
  locale: Locale;
  figures: ElbazFigure[];
  onSelectFigure: (figure: ElbazFigure) => void;
}

const FOUNDING_PORTRAITS = [
  {
    key: "bentzion",
    heName: "הרב בן ציון אלבז זצ״ל",
    enName: 'Rabbi Ben-Zion Elbaz zt"l',
    heSub: "יליד גרדאיה (1892) · ״אל־קאייד״ באפלו",
    enSub: "Born Ghardaïa (1892) · Al-Qaïd of Aflou",
  },
  {
    key: "nedjma",
    heName: "נג׳מה אלבז לבית זנו",
    enName: "Nedjma Elbaz née Zenou",
    heSub: "בת אברהם זנו · נפטרה כ״א באב תשמ״ב",
    enSub: "Daughter of Avraham Zenou · d. 1982",
  },
  {
    key: "yaakov",
    heName: "יעקב אלבז ז״ל",
    enName: 'Yaakov Elbaz z"l',
    heSub: "בן מרדכי ולבנה · 1946–1985",
    enSub: "Son of Mordechai & Levana · 1946–1985",
  },
] as const;

export function InteractiveLineage({
  locale,
  figures,
  onSelectFigure,
}: InteractiveLineageProps) {
  const isEn = locale === "en";

  const openByKey = (key: string) => {
    const match = figures.find((f) => f.key === key);
    if (match) onSelectFigure(match);
  };

  const nodeProps = (key: string, label: string) => ({
    className: styles.lineageNode,
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    onClick: () => openByKey(key),
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openByKey(key);
      }
    },
  });

  return (
    <section id="elbaz-lineage" className={styles.sectionBand}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>
            {isEn ? "Section II · Genealogical Convergence" : "מדור ב׳ · תרשים השתלשלות הדורות"}
          </span>
          <h2 className={styles.sectionTitle}>
            {isEn
              ? "From Demnate (1785) & Ghardaïa through Aflou to Kiryat Ata"
              : "מדמנאת (1785) וגרדאיה דרך אפלו ועד איחוד בני הדודים בקריית אתא"}
          </h2>
          <p className={styles.sectionSubtitle}>
            {isEn
              ? "Click any ancestor card in the diagram to inspect their archival profile, family links, and full biography."
              : "לחצו על כל דמות בתרשים לפתיחת תעודת הדמות, קשרי המשפחה והביוגרפיה המלאה."}
          </p>
        </div>
      </div>

      <div className={styles.lineageFolio}>
        <ResponsiveSvgScroll locale={locale} diagramDir="rtl" defaultFitOnMobile>
          <svg
            className="podlowski-viz-svg"
            viewBox="0 0 720 340"
            direction="ltr"
            role="img"
            aria-label={
              isEn
                ? "Interactive Elbaz and Zenou genealogical convergence diagram from Demnate to Israel"
                : "תרשים השתלשלות אינטראקטיבי של שושלת אלבז וזנו מדמנאת וגרדאיה ועד ישראל"
            }
          >
            <text x="698" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
              {isEn ? "Gen 1–2 · Demnate & Ghardaïa" : "דור 1–2 · דמנאת וגרדאיה"}
            </text>
            <text x="492" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
              {isEn ? "Gen 3 · Aflou & Aliyah" : "דור 3 · אפלו והעלייה"}
            </text>
            <text x="292" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
              {isEn ? "Gen 4 · Valor & Kiryat Ata" : "דור 4 · גבורה וקריית אתא"}
            </text>
            <text x="118" y="24" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#5A4638">
              {isEn ? "Gen 5 · Union" : "דור 5 · איחוד"}
            </text>
            <line x1="20" y1="34" x2="700" y2="34" stroke="#E0CFC0" strokeWidth="1" />

            <g stroke="#B38D72" strokeWidth="1.6" fill="none">
              <path d="M 550 86 L 522 86 L 522 80 L 496 80" />
              <path d="M 522 86 L 522 152 L 496 152" />
              <path d="M 522 86 L 522 222 L 496 222" />
              <path d="M 550 264 L 522 264 L 522 152" strokeDasharray="4 3" />
              <path d="M 340 80 L 296 80" />
              <path d="M 340 152 L 318 152 L 318 142 L 296 142" />
              <path d="M 318 152 L 318 212 L 296 212" />
              <path d="M 340 222 L 318 222 L 318 282 L 296 282" />
              <path d="M 152 212 L 136 212 L 136 246 L 122 246" stroke="#9A471E" strokeWidth="2.2" />
              <path d="M 152 282 L 136 282 L 136 246" stroke="#9A471E" strokeWidth="2.2" />
            </g>

            {/* Col 1 */}
            <g {...nodeProps("yosef_k", isEn ? "Rabbi Yosef & Gamra Elbaz" : "רבי יוסף וגמרא אלבז")}>
              <rect x="550" y="52" width="150" height="68" rx="6" fill="#FFFFFF" stroke="#9A471E" strokeWidth="2" />
              <text x="688" y="76" textAnchor="end" fontSize="13" fontWeight="700" fill="#2A1C12">
                {isEn ? "R. Yosef & Gamra Elbaz" : "רבי יוסף וגמרא אלבז"}
              </text>
              <text x="688" y="95" textAnchor="end" fontSize="11" fill="#685243">
                {isEn ? "Demnate → Ghardaïa" : "דמנאת ← גרדאיה"}
              </text>
              <text x="688" y="111" textAnchor="end" fontSize="10.5" fill="#9A471E">
                {isEn ? "Aliyah 1924 · Mt. of Olives" : "עלה ב־1924 · הר הזיתים"}
              </text>
            </g>

            <g {...nodeProps("abraham_z", isEn ? "Avraham & Nina Zenou" : "אברהם ונינה זנו")}>
              <rect x="550" y="228" width="150" height="68" rx="6" fill="#FFFFFF" stroke="#2B5B44" strokeWidth="1.6" />
              <text x="688" y="252" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? "Avraham & Nina Zenou" : "אברהם ונינה זנו"}
              </text>
              <text x="688" y="271" textAnchor="end" fontSize="11" fill="#685243">
                {isEn ? "Zenou-Bihi & Sebban-Babi" : "זנו־ביהי וסבן־בבי"}
              </text>
              <text x="688" y="287" textAnchor="end" fontSize="10.5" fill="#2B5B44">
                {isEn ? "Ghardaïa (1848–1935)" : "גרדאיה (\u20661848–1935\u2069)"}
              </text>
            </g>

            {/* Col 2 */}
            <g {...nodeProps("abraham_r", isEn ? "Rabbi Avraham Elbaz" : "הרב אברהם אלבז")}>
              <rect x="340" y="52" width="156" height="54" rx="6" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
              <text x="484" y="75" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? "Rabbi Avraham Elbaz" : "הרב אברהם אלבז"}
              </text>
              <text x="484" y="94" textAnchor="end" fontSize="11" fill="#685243">
                {isEn ? "Aflou · Strasbourg · Jlem" : "אפלו · שטרסבורג · ירושלים"}
              </text>
            </g>

            <g {...nodeProps("bentzion", isEn ? "Rabbi Ben-Zion & Nedjma" : "הרב בן ציון ונג׳מה")}>
              <rect x="340" y="122" width="156" height="60" rx="6" fill="#FFF9F3" stroke="#9A471E" strokeWidth="2" />
              <text x="484" y="146" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? "R. Ben-Zion & Nedjma" : "הרב בן ציון ונג׳מה"}
              </text>
              <text x="484" y="166" textAnchor="end" fontSize="11" fill="#9A471E">
                {isEn ? "Al-Qaïd of Aflou → 1957" : "אל־קאייד באפלו ← 1957"}
              </text>
            </g>

            <g {...nodeProps("mordechai_sr", isEn ? "Mordechai & Levana Elbaz" : "מרדכי ולבנה אלבז")}>
              <rect x="340" y="196" width="156" height="54" rx="6" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
              <text x="484" y="219" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? "Mordechai & Levana" : "מרדכי ולבנה אלבז"}
              </text>
              <text x="484" y="238" textAnchor="end" fontSize="11" fill="#685243">
                {isEn ? "Aflou → Kiryat Ata (1957)" : "אפלו ← קריית אתא (1957)"}
              </text>
            </g>

            {/* Col 3 */}
            <g {...nodeProps("elazar", isEn ? 'Rabbi Elazar Elbaz zt"l' : "הרב אלעזר אלבז זצ״ל")}>
              <rect x="152" y="52" width="144" height="54" rx="6" fill="#FFFFFF" stroke="#B38D72" strokeWidth="1.5" />
              <text x="284" y="75" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A1C12">
                {isEn ? 'R. Elazar Elbaz zt"l' : "הרב אלעזר אלבז זצ״ל"}
              </text>
              <text x="284" y="94" textAnchor="end" fontSize="10.5" fill="#685243">
                {isEn ? "Rabbi of Giv'at Shmuel" : "רבה של גבעת שמואל"}
              </text>
            </g>

            <g {...nodeProps("eliyahu", isEn ? 'Eliyahu Elbaz hy"d' : "אליהו אלבז הי״ד")}>
              <rect x="152" y="116" width="144" height="54" rx="6" fill="#FDF2F2" stroke="#9B2C2C" strokeWidth="1.6" />
              <text x="284" y="139" textAnchor="end" fontSize="12" fontWeight="700" fill="#742A2A">
                {isEn ? 'Eliyahu Elbaz hy"d' : "אליהו אלבז הי״ד"}
              </text>
              <text x="284" y="158" textAnchor="end" fontSize="10.5" fill="#9B2C2C">
                {isEn ? "Martyr (Aflou, 1956)" : "הרוג מלכות (אפלו, 1956)"}
              </text>
            </g>

            <g {...nodeProps("miriam", isEn ? 'Miriam Elbaz z"l' : "מרים אלבז ז״ל")}>
              <rect x="152" y="184" width="144" height="54" rx="6" fill="#FFF9F3" stroke="#B8832E" strokeWidth="1.8" />
              <text x="284" y="207" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? 'Miriam Elbaz z"l' : "מרים אלבז ז״ל"}
              </text>
              <text x="284" y="226" textAnchor="end" fontSize="10.5" fill="#685243">
                {isEn ? "Aflou → Kiryat Ata" : "אפלו ← קריית אתא"}
              </text>
            </g>

            <g {...nodeProps("yaakov", isEn ? 'Yaakov Elbaz z"l' : "יעקב אלבז ז״ל")}>
              <rect x="152" y="254" width="144" height="54" rx="6" fill="#FFF9F3" stroke="#B8832E" strokeWidth="1.8" />
              <text x="284" y="277" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#2A1C12">
                {isEn ? 'Yaakov Elbaz z"l' : "יעקב אלבז ז״ל"}
              </text>
              <text x="284" y="296" textAnchor="end" fontSize="10.5" fill="#685243">
                {isEn ? "1946–1985 · Kiryat Ata" : "1946–1985 · קריית אתא"}
              </text>
            </g>

            {/* Col 4 */}
            <g {...nodeProps("yitzhak_livnat", isEn ? "Livnat & Yitzhak Eilon" : "לבנת ויצחק אילון")}>
              <rect x="18" y="212" width="104" height="68" rx="7" fill="#9A471E" />
              <text x="112" y="238" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
                {isEn ? "Livnat & Yitzhak" : "לבנת ויצחק"}
              </text>
              <text x="112" y="256" textAnchor="end" fontSize="11" fill="#FDE8D7">
                {isEn ? "Eilon (1981)" : "אילון (1981)"}
              </text>
              <text x="112" y="271" textAnchor="end" fontSize="10" fill="#FDE8D7">
                {isEn ? "9 children" : "9 ילדים"}
              </text>
            </g>
          </svg>
        </ResponsiveSvgScroll>
      </div>

      {/* Founding Portraits Strip */}
      <div className={styles.portraitsGrid}>
        {FOUNDING_PORTRAITS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={styles.portraitCard}
            onClick={() => openByKey(item.key)}
          >
            {storyPortraits[item.key] && (
              <img
                src={storyPortraits[item.key]}
                alt={isEn ? item.enName : item.heName}
                className={styles.portraitImg}
              />
            )}
            <div className={styles.portraitCopy}>
              <strong>{renderBidiText(isEn ? item.enName : item.heName)}</strong>
              <span>{renderBidiText(isEn ? item.enSub : item.heSub)}</span>
              <em>{isEn ? "View profile →" : "לתעודת דמות ←"}</em>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
