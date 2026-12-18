"use client";

import React from "react";
import type { AmzalagFigure } from "@/lib/amzalag-story-data";
import type { Locale } from "@/lib/i18n";
import { ResponsiveSvgScroll } from "../components/responsive-svg-scroll";
import styles from "./amzalag-monograph.module.css";

interface InteractiveLineageProps {
  locale: Locale;
  figures: AmzalagFigure[];
  onSelectFigure: (figure: AmzalagFigure) => void;
}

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
    <div id="amzalag-lineage" className={styles.lineageFolio}>
      <p className={styles.lineageHint}>
        {isEn
          ? "Tap any ancestor card in the tree to view their profile, family links, and full biography."
          : "לחצו על כל דמות בתרשים לפתיחת תעודת הדמות, קשרי המשפחה והביוגרפיה המלאה."}
      </p>
      <ResponsiveSvgScroll locale={locale} diagramDir={isEn ? "ltr" : "rtl"}>
        <svg
          className="podlowski-viz-svg"
          viewBox="0 0 860 290"
          direction="ltr"
          role="img"
          aria-label={
            isEn
              ? "Interactive Amzallag and Chriqui genealogical convergence diagram from Spain and Morocco to Israel"
              : "תרשים התלכדות אינטראקטיבי של שושלות אמזלג ושריקי מספרד ומרוקו אל ישראל"
          }
        >
          <text x="840" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A4058">
            {isEn ? "Gen 1 · Mellah (1881)" : "דור 1 · המלאח (1881)"}
          </text>
          <text x="656" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A4058">
            {isEn ? "Gen 2 · Founders" : "דור 2 · דור הסבים"}
          </text>
          <text x="458" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A4058">
            {isEn ? "Gen 3 · Casablanca (1952)" : "דור 3 · קזבלנקה (1952)"}
          </text>
          <text x="272" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A4058">
            {isEn ? "Gen 4 · Aliyah (1964)" : "דור 4 · עלייה (1964)"}
          </text>
          <text x="114" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A4058">
            {isEn ? "Gen 5 · Union" : "דור 5 · איחוד"}
          </text>
          <line x1="16" y1="34" x2="844" y2="34" stroke="#CBD8E4" strokeWidth="1" />

          <g stroke="#6D87A3" strokeWidth="1.6" fill="none">
            <path d="M 696 206 L 664 206" />
            <path d="M 508 94 L 484 94 L 484 148 L 464 148" />
            <path d="M 508 206 L 484 206 L 484 148" />
            <path d="M 306 148 L 288 148 L 288 82 L 270 82" />
            <path d="M 288 148 L 288 150 L 270 150" />
            <path d="M 288 148 L 288 218 L 270 218" />
            <path d="M 134 82 L 116 82" stroke="#1E4D7B" strokeWidth="2.2" />
          </g>

          {/* Col 1: Gen 1 (Shlomo & Yamna) */}
          <g {...nodeProps("shlomo_yamna", isEn ? "Shlomo & Yamna Chriqui" : "שלמה ויאמנה שריקי")}>
            <rect x="696" y="168" width="146" height="76" rx="6" fill="#FFFFFF" stroke="#C28B37" strokeWidth="2" />
            <text x="832" y="191" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
              {isEn ? "Shlomo & Yamna" : "שלמה ויאמנה שריקי"}
            </text>
            <text x="832" y="210" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Spanish Subject · 1881" : "נתין ספרדי · נישאו 1881"}
            </text>
            <text x="832" y="227" textAnchor="end" fontSize="10.5" fill="#1E4D7B">
              {isEn ? "Treasurer · Full Bio" : "גזבר הוועד · ביוגרפיה"}
            </text>
          </g>

          {/* Col 2: Gen 2 */}
          <g {...nodeProps("yosef_am", isEn ? "Yosef & Rachel Amzallag" : "יוסף ורחל אמזלג")}>
            <rect x="508" y="60" width="156" height="68" rx="6" fill="#FFFFFF" stroke="#1E4D7B" strokeWidth="1.8" />
            <text x="652" y="84" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
              {isEn ? "Yosef & Rachel Amzallag" : "יוסף ורחל אמזלג"}
            </text>
            <text x="652" y="102" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "b. ~1893 · Son of Moshe z\"l" : "יליד ~1893 · בן משה ז״ל"}
            </text>
            <text x="652" y="118" textAnchor="end" fontSize="10.5" fill="#1E4D7B">
              {isEn ? "d. 1982 (89) · Tirat Carmel" : "נפ׳ תשמ״ב (89) · טירת הכרמל"}
            </text>
          </g>

          <g {...nodeProps("shalom_sh", isEn ? "Shalom & Sultana Chriqui" : "שלום וסולטנה שריקי")}>
            <rect x="508" y="170" width="156" height="72" rx="6" fill="#FFFFFF" stroke="#C28B37" strokeWidth="1.8" />
            <text x="652" y="194" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
              {isEn ? "Shalom & Sultana Chriqui" : "שלום וסולטנה שריקי"}
            </text>
            <text x="652" y="213" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Shalom (d. 1968) · Tirat Carmel" : "בן שלמה (נפ׳ 1968) · טירת הכרמל"}
            </text>
            <text x="652" y="229" textAnchor="end" fontSize="10.5" fill="#8A641E">
              {isEn ? "Sultana (d. Dec 1948) · Casa" : "סולטנה (נפ׳ 12/1948) · קזבלנקה"}
            </text>
          </g>

          {/* Col 3: Gen 3 */}
          <g {...nodeProps("moshe_m", isEn ? "Moshe (Maurice) & Perla Amzallag" : "משה (מוריס) ופרלה אמזלג")}>
            <rect x="306" y="110" width="158" height="76" rx="6" fill="#F2F7FC" stroke="#1E4D7B" strokeWidth="2.2" />
            <text x="452" y="135" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#13263A">
              {isEn ? "Moshe (Maurice) & Perla" : "משה (מוריס) ופרלה"}
            </text>
            <text x="452" y="154" textAnchor="end" fontSize="11" fill="#1E4D7B">
              {isEn ? "Married 1952 · Casablanca" : "נישאו 1952 · קזבלנקה"}
            </text>
            <text x="452" y="173" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Operation Yachin (1964)" : "עלו במבצע יכין (1964)"}
            </text>
          </g>

          {/* Col 4: Gen 4 */}
          <g {...nodeProps("yitzhak_livnat", isEn ? "Yitzhak Eilon (b. 1960)" : "יצחק אילון (יליד 1960)")}>
            <rect x="134" y="56" width="136" height="52" rx="6" fill="#F2F7FC" stroke="#1E4D7B" strokeWidth="1.8" />
            <text x="258" y="78" textAnchor="end" fontSize="12" fontWeight="700" fill="#13263A">
              {isEn ? "Yitzhak Eilon (b. 1960)" : "יצחק אילון (יליד 1960)"}
            </text>
            <text x="258" y="97" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Casablanca → Israel" : "קזבלנקה ← ישראל"}
            </text>
          </g>

          <g {...nodeProps("moshe_m", isEn ? "Irene & Patrick Amzallag" : "אירן ופטריק אמזלג")}>
            <rect x="134" y="124" width="136" height="52" rx="6" fill="#FFFFFF" stroke="#6D87A3" strokeWidth="1.5" />
            <text x="258" y="146" textAnchor="end" fontSize="12" fontWeight="700" fill="#13263A">
              {isEn ? "Irene & Patrick" : "אירן ופטריק אמזלג"}
            </text>
            <text x="258" y="165" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Born in Casablanca" : "ילידי קזבלנקה"}
            </text>
          </g>

          <g {...nodeProps("perla", isEn ? "Rachel Ben-Yosef" : "רחל בן יוסף")}>
            <rect x="134" y="192" width="136" height="52" rx="6" fill="#FFFFFF" stroke="#6D87A3" strokeWidth="1.5" />
            <text x="258" y="214" textAnchor="end" fontSize="12" fontWeight="700" fill="#13263A">
              {isEn ? "Rachel Ben-Yosef" : "רחל בן יוסף"}
            </text>
            <text x="258" y="233" textAnchor="end" fontSize="10.5" fill="#465D75">
              {isEn ? "Named after Rachel" : "ע״ש סבתא רחל"}
            </text>
          </g>

          {/* Col 5: Gen 5 */}
          <g {...nodeProps("yitzhak_livnat", isEn ? "Yitzhak & Livnat Eilon" : "יצחק ולבנת אילון")}>
            <rect x="16" y="50" width="100" height="64" rx="7" fill="#1E4D7B" />
            <text x="106" y="74" textAnchor="end" fontSize="12" fontWeight="700" fill="#FFFFFF">
              {isEn ? "Yitzhak & Livnat" : "יצחק ולבנת"}
            </text>
            <text x="106" y="92" textAnchor="end" fontSize="10.5" fill="#DCE9F7">
              {isEn ? "Eilon (1981)" : "אילון (1981)"}
            </text>
            <text x="106" y="106" textAnchor="end" fontSize="10" fill="#DCE9F7">
              {isEn ? "9 children" : "9 ילדים"}
            </text>
          </g>
        </svg>
      </ResponsiveSvgScroll>
    </div>
  );
}
