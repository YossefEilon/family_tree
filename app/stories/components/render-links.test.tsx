import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderBidiText, renderWithLinks } from "./render-links";

function toMarkup(node: React.ReactNode): string {
  return renderToStaticMarkup(<>{node}</>);
}

describe("renderBidiText", () => {
  it("wraps year ranges, approximate years, and slash-separated year lists in <bdi dir=\"ltr\">", () => {
    expect(toMarkup(renderBidiText("1925–2016"))).toBe('<span class="bidi-run"><bdi dir="ltr">1925–2016</bdi></span>');
    expect(toMarkup(renderBidiText("דור 4–5"))).toBe('<span class="bidi-run">דור <bdi dir="ltr">4–5</bdi></span>');
    expect(toMarkup(renderBidiText("(~1815, דמנאת)"))).toBe('<span class="bidi-run">(<bdi dir="ltr">~1815</bdi>, דמנאת)</span>');
    expect(toMarkup(renderBidiText("1924 / 1957 / 1964"))).toBe('<span class="bidi-run"><bdi dir="ltr">1924 / 1957 / 1964</bdi></span>');
    expect(toMarkup(renderBidiText("(1918–?)"))).toBe('<span class="bidi-run">(<bdi dir="ltr">1918–?</bdi>)</span>');
  });

  it("wraps visa numbers, percentages, archive codes, and Latin phrases in <bdi dir=\"ltr\">", () => {
    expect(toMarkup(renderBidiText("אשרת סוגיהארה #1981"))).toBe(
      '<span class="bidi-run">אשרת סוגיהארה <bdi dir="ltr">#1981</bdi></span>'
    );
    expect(toMarkup(renderBidiText("1,519 יהודים · 58.9% (1897)"))).toBe(
      '<span class="bidi-run">1,519 יהודים · <bdi dir="ltr">58.9%</bdi> (1897)</span>'
    );
    expect(toMarkup(renderBidiText("אוסף מקר O.22"))).toBe(
      '<span class="bidi-run">אוסף מקר <bdi dir="ltr">O.22</bdi></span>'
    );
    expect(toMarkup(renderBidiText("פועלת Jacqueline Eissenstat Holocaust Memorial Fund."))).toBe(
      '<span class="bidi-run">פועלת <bdi dir="ltr">Jacqueline Eissenstat Holocaust Memorial Fund</bdi>.</span>'
    );
    expect(toMarkup(renderBidiText("נגר ב־79 Nassau St.)"))).toBe(
      '<span class="bidi-run">נגר ב־<bdi dir="ltr">79 Nassau St.</bdi>)</span>'
    );
  });

  it("applies BiDi isolation inside renderWithLinks text and link labels", () => {
    const html = toMarkup(
      renderWithLinks("כתב ב[עיתון (1980)](https://example.com) על אשרה #1981")
    );
    expect(html).toContain('<a href="https://example.com"');
    expect(html).toContain('<bdi dir="ltr">#1981</bdi>');
  });

  it("isolates full dates, date ranges, ordinals, maqaf years, initials, and Polish Latin letters", () => {
    expect(toMarkup(renderBidiText("לייבל פודלובסקי (1899–02.08.1972)"))).toBe(
      '<span class="bidi-run">לייבל פודלובסקי (<bdi dir="ltr">1899–02.08.1972</bdi>)</span>'
    );
    expect(toMarkup(renderBidiText("מ־1785 ועד 2026"))).toBe(
      '<span class="bidi-run">מ־<bdi dir="ltr">1785</bdi> ועד 2026</span>'
    );
    expect(toMarkup(renderBidiText("הגדוד ה־10th"))).toBe(
      '<span class="bidi-run">הגדוד ה־<bdi dir="ltr">10th</bdi></span>'
    );
    expect(toMarkup(renderBidiText("Zalman David Pudlowsky · Pudłowski"))).toBe(
      '<span class="bidi-run"><bdi dir="ltr">Zalman David Pudlowsky</bdi> · <bdi dir="ltr">Pudłowski</bdi></span>'
    );
    expect(toMarkup(renderBidiText("SS President Pierce (14–29.03.1941, סן פרנסיסקו)"))).toBe(
      '<span class="bidi-run"><bdi dir="ltr">SS President Pierce</bdi> (<bdi dir="ltr">14–29.03.1941</bdi>, סן פרנסיסקו)</span>'
    );
    expect(toMarkup(renderBidiText("NARA M1410 סרט 368, מימון JLC"))).toBe(
      '<span class="bidi-run"><bdi dir="ltr">NARA M1410</bdi> סרט <bdi dir="ltr">368</bdi>, מימון <bdi dir="ltr">JLC</bdi></span>'
    );
    expect(toMarkup(renderBidiText("רשימת נשיאי הקהילות (M. Bension ELBAZ)"))).toBe(
      '<span class="bidi-run">רשימת נשיאי הקהילות (<bdi dir="ltr">M. Bension ELBAZ</bdi>)</span>'
    );
    expect(toMarkup(renderBidiText("מכון בן־צבי / הספרייה הלאומית (KET 800)"))).toBe(
      '<span class="bidi-run">מכון בן־צבי / הספרייה הלאומית (<bdi dir="ltr">KET 800</bdi>)</span>'
    );
    expect(toMarkup(renderBidiText("05.10.1927 (תרפ״ח)"))).toBe(
      '<span class="bidi-run"><bdi dir="ltr">05.10.1927</bdi> (תרפ״ח)</span>'
    );
    expect(toMarkup(renderBidiText("67054 ו־67730"))).toBe(
      '<span class="bidi-run">67054 ו־<bdi dir="ltr">67730</bdi></span>'
    );
    expect(toMarkup(renderBidiText("From 1785 to 2026", false))).toBe("From 1785 to 2026");
  });
});
