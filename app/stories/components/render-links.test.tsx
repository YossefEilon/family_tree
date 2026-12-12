import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderBidiText, renderWithLinks } from "./render-links";

function toMarkup(node: React.ReactNode): string {
  return renderToStaticMarkup(<>{node}</>);
}

describe("renderBidiText", () => {
  it("wraps year ranges, approximate years, and slash-separated year lists in <bdi dir=\"ltr\">", () => {
    expect(toMarkup(renderBidiText("1925–2016"))).toBe('<bdi dir="ltr">1925–2016</bdi>');
    expect(toMarkup(renderBidiText("דור 4–5"))).toBe('דור <bdi dir="ltr">4–5</bdi>');
    expect(toMarkup(renderBidiText("(~1815, דמנאת)"))).toBe('(<bdi dir="ltr">~1815</bdi>, דמנאת)');
    expect(toMarkup(renderBidiText("1924 / 1957 / 1964"))).toBe('<bdi dir="ltr">1924 / 1957 / 1964</bdi>');
    expect(toMarkup(renderBidiText("(1918–?)"))).toBe('(<bdi dir="ltr">1918–?</bdi>)');
  });

  it("wraps visa numbers, percentages, archive codes, and Latin phrases in <bdi dir=\"ltr\">", () => {
    expect(toMarkup(renderBidiText("אשרת סוגיהארה #1981"))).toBe(
      'אשרת סוגיהארה <bdi dir="ltr">#1981</bdi>'
    );
    expect(toMarkup(renderBidiText("1,519 יהודים · 58.9% (1897)"))).toBe(
      '1,519 יהודים · <bdi dir="ltr">58.9%</bdi> (1897)'
    );
    expect(toMarkup(renderBidiText("אוסף מקר O.22"))).toBe(
      'אוסף מקר <bdi dir="ltr">O.22</bdi>'
    );
    expect(toMarkup(renderBidiText("פועלת Jacqueline Eissenstat Holocaust Memorial Fund."))).toBe(
      'פועלת <bdi dir="ltr">Jacqueline Eissenstat Holocaust Memorial Fund</bdi>.'
    );
    expect(toMarkup(renderBidiText("נגר ב־79 Nassau St.)"))).toBe(
      'נגר ב־<bdi dir="ltr">79 Nassau St.</bdi>)'
    );
  });

  it("applies BiDi isolation inside renderWithLinks text and link labels", () => {
    const html = toMarkup(
      renderWithLinks("כתב ב[עיתון (1980)](https://example.com) על אשרה #1981")
    );
    expect(html).toContain('<a href="https://example.com"');
    expect(html).toContain('<bdi dir="ltr">#1981</bdi>');
  });

  it("isolates full dates, date ranges, ordinals, maqaf years, and Polish Latin letters", () => {
    expect(toMarkup(renderBidiText("לייבל פודלובסקי (1899–02.08.1972)"))).toBe(
      'לייבל פודלובסקי (<bdi dir="ltr">1899–02.08.1972</bdi>)'
    );
    expect(toMarkup(renderBidiText("מ־1785 ועד 2026"))).toBe(
      'מ־<bdi dir="ltr">1785</bdi> ועד 2026'
    );
    expect(toMarkup(renderBidiText("הגדוד ה־10th"))).toBe(
      'הגדוד ה־<bdi dir="ltr">10th</bdi>'
    );
    expect(toMarkup(renderBidiText("Zalman David Pudlowsky · Pudłowski"))).toBe(
      '<bdi dir="ltr">Zalman David Pudlowsky</bdi> · <bdi dir="ltr">Pudłowski</bdi>'
    );
    expect(toMarkup(renderBidiText("SS President Pierce (14–29.03.1941, סן פרנסיסקו)"))).toBe(
      '<bdi dir="ltr">SS President Pierce</bdi> (<bdi dir="ltr">14–29.03.1941</bdi>, סן פרנסיסקו)'
    );
    expect(toMarkup(renderBidiText("NARA M1410 סרט 368, מימון JLC"))).toBe(
      '<bdi dir="ltr">NARA M1410</bdi> סרט <bdi dir="ltr">368</bdi>, מימון <bdi dir="ltr">JLC</bdi>'
    );
  });
});
