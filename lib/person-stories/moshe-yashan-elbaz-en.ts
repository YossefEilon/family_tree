import { personStoryDataSchema, type PersonStoryData } from "./types";

export const mosheYashanElbazStoryEn: PersonStoryData = personStoryDataSchema.parse({
  slug: "moshe-yashan-elbaz",
  personId: "36107051-6bd9-4023-8519-476a39bce9e2",
  theme: "warm",
  relatedFamilyStoryId: "elbaz",
  hero: {
    imageSrc: "/assets/person-stories/moshe-yashan-elbaz/demnate-atlas-heritage.jpg",
    imageAlt:
      "Panoramic archival illustration of the Demnate mellah at the foot of the High Atlas Mountains in 19th-century Morocco",
    imageCaption:
      "Archival view of the mountain town of Demnate and its mellah beneath the High Atlas peaks — the home of Rabbi Moshe (\"Yashan\") Elbaz and his wife Aisha.",
    badge: "Personal Life Story · Demnate · Mount of Olives · Har HaMenuchot",
    name: 'Rabbi Moshe ("Yashan") & Aisha Elbaz',
    dates: "First quarter of the 19th century (c. 1804–1824), Demnate, Morocco",
    role: 'Patriarch of the Elbaz dynasty of Demnate in Morocco\'s High Atlas and his wife Aisha — parents of the Kabbalist Rabbi Yosef Elbaz (Ghardaïa and Mount of Olives) and the scholar Rabbi Shalom Elbaz (Sages of the Maghrebi Community in Jerusalem, ancestors of Rebbetzin Tzvia Eliyahu).',
    stats: [
      { value: "Demnate", label: "High Atlas origin, Morocco" },
      { value: "~1804–1824", label: "Estimated birth window" },
      { value: "Aisha", label: "Wife (graves 67054, 67730)" },
      { value: "67054 · 67730", label: "Sons' Mount of Olives graves" },
    ],
  },
  facts: [
    {
      label: "Name & Epithet",
      value: 'Rabbi Moshe ("Yashan") Elbaz',
      note: 'The epithet "Moshe Yashan" is verified by great-grandson Rabbi Elazar Elbaz\'s recorded testimony (huVfIakmhTQ) and the epigraphic inscription on Rabbi Yosef\'s Mount of Olives tombstone (card 67054: "son of Moshe Yashan and Aisha z\\"l")',
    },
    {
      label: "Wife (Research Breakthrough)",
      value: "Aisha Elbaz",
      note: 'Cross-verified on both sons\' Mount of Olives tombstones: card 67054 ("son of Moshe Yashan and Aisha z\\"l") and card 67730 ("Rabbi Shalom Elbaz, son of Aisha")',
    },
    {
      label: "Origin & Residence",
      value: "Demnate, High Atlas Mountains, Morocco",
      note: 'Verified by great-grandson Rabbi Elazar Elbaz\'s recorded testimony ("Rabbi Yosef Elbaz ben Rabbi Moshe of Demnate in Morocco"); Rabbi Yosef\'s tombstone notes generally "born in Morocco, exiled to Algeria"',
    },
    {
      label: "Estimated Birth Window",
      value: "c. 1804–1824 (first quarter of the 19th century)",
      note: "Calculated from son Rabbi Yosef's birth around 1844 with a standard 20–40 year paternal generation gap; balouka.net (IND=5759) lists ELBAZ Moshe (<1814) without primary citation",
    },
    {
      label: "Verified Sons",
      value: "The Kabbalist Rabbi Yosef Elbaz (1844–1927) & Rabbi Shalom Elbaz (d. Sivan 5691 / 1931)",
      note: "Both rose to prominent Torah leadership roles in Ghardaïa and Jerusalem, and both rest on the Mount of Olives",
    },
    {
      label: "Granddaughter & Chelouche–Eliyahu Line",
      value: "Rebbetzin Saada Mazal Chelouche (daughter of Rabbi Shalom & Esther; d. 12 Tevet 5747 / 1987)",
      note: "Wife of Rabbi Yosef Yitzhak Chelouche (Av Beit Din & Rabbi of Jerusalem's Maghrebi community), mother of Rabbis David and Avraham Chelouche, and grandmother of Rebbetzin Tzvia Eliyahu",
    },
    {
      label: "Death & Burial",
      value: "Unrecorded in writing; most likely lived out his life and was buried in Demnate",
      note: "No Jerusalem burial is recorded for the father; research notes that the introduction to \"Mar Deror\" (2018, ch. 2) surveys Demnate's scholars and cemetery",
    },
  ],
  narrative: {
    heading: "Life Story & Research",
    blocks: [
      {
        type: "paragraph",
        text: 'At the head of the Elbaz family tree, at the foot of the High Atlas Mountains in Morocco, stand Rabbi Moshe ("Yashan") Elbaz and his wife Aisha in the mountain town of Demnate. Although no independent Moroccan archival document naming him directly has surfaced yet, the recorded oral testimony of his great-grandson Rabbi Elazar Elbaz (1936–2021) and two rediscovered stone inscriptions on the Mount of Olives in Jerusalem now establish the core foundation of the founding generation and their sons\' migrations to Algeria and the Land of Israel.',
      },
      {
        type: "quote",
        text: '"His father is Rabbi Moshe Yashan... My holy grandfather, the Kabbalist Rabbi Yosef Elbaz ben Rabbi Moshe of Demnate in Morocco... immigrated to the Land of Israel, lived for two years with his brother Rabbi Shalom in the Old City of Jerusalem."',
        attribution:
          "— Great-grandson Rabbi Elazar Elbaz (Chief Rabbi of Giv'at Shmuel), recorded interview on Rabbi Avraham Assouline's channel (video huVfIakmhTQ, 01:58–02:58)",
      },
      {
        type: "paragraph",
        text: 'The epigraphic breakthrough came from cross-referencing the Mount of Olives burial records of both sons. On the tombstone of his son, the Kabbalist Rabbi Yosef Elbaz (card 67054, Gush Chassidim, Middle Upper Plot 7, Row Zayin, Grave 8; located and restored by grandsons Eliyahu and Shimon, sons of Rabbi Amram Sebban), the Hebrew inscription explicitly reads: "son of Moshe Yashan and Aisha z\\"l ... born in Morocco, exiled to Algeria, at the end of his days ascended to the Land of Israel and dwelt within the walls, passed away Erev Yom Kippur 5688." On his brother\'s tombstone, the scholar Shalom Elbaz of the Maghrebi Sages of Jerusalem (card 67730, Harav Pardes plot, Row Heh, Grave 10; d. 14–15 Sivan 5691 / 1931), the inscription reads: "Rabbi Shalom Elbaz, son of Aisha."',
      },
      {
        type: "paragraph",
        text: 'This dual maternal reference — Aisha — conclusively proves the full paternal and maternal brotherhood of Rabbi Yosef and Rabbi Shalom, and explains why Rabbi Yosef named his daughter born in Ghardaïa Aisha (later wife of Rabbi Amran Sebban). Moreover, cross-checking the Western (Maghrebi) Chevra Kadisha registers at Har HaMenuchot revealed that Rabbi Shalom\'s wife and Rebbetzin Saada Mazal Chelouche\'s mother was Esther (Elbaz–Avichzer) — a folk eye healer who remarried after widowhood (after Adar 5701 / 1941) to Jerusalem Chief Rabbinate head Rabbi Avraham Avichzer, passed away on 23 Shevat 5725 (1965), and rests just two rows from her daughter Saada Chelouche (d. 12 Tevet 5747 / 1987).',
      },
      {
        type: "paragraph",
        text: 'While his exact communal office in Demnate (teacher, ritual slaughterer, or local scholar), exact birth and death years (estimated birth c. 1804–1824), and Moroccan burial site remain undocumented in writing, the rise of both sons to prominent rabbinic roles in Ghardaïa and Jerusalem points to a learned household in Demnate. Chronologically, Rabbi Yosef\'s eastward move to Ghardaïa (no later than the late 1880s, before Ben-Zion\'s birth in 1892) coincides with the severe persecutions and riots in Demnate (1875, 1884–1885, and 1887), whereas Rabbi Shalom\'s settlement in Jerusalem\'s Old City aligns with emissary (shadar) networks and Maghrebi migration.',
      },
    ],
    footnote:
      'Methodological note: In this family research, direct first-hand family testimonies (great-grandson Rabbi Elazar Elbaz\'s recording and the "Vayikach Amram" p. 148 chart) carry equal verification weight (ok) alongside official archival and epigraphic records, here reinforced by Mount of Olives and Har HaMenuchot tombstones.',
  },
  timeline: {
    heading: "Estimated & Verified Timeline",
    events: [
      {
        year: "~1804–1824",
        title: 'Birth of Rabbi Moshe ("Yashan") Elbaz (generational estimate)',
        detail:
          "Calculated from son Rabbi Yosef's birth around 1844 with a standard 20–40 year paternal gap; lived in the High Atlas Jewish community of Demnate, Morocco.",
      },
      {
        year: "1844",
        title: "Birth of son, Kabbalist Rabbi Yosef Elbaz, in Demnate",
        detail:
          "Confirmed by grandson Rabbi Elazar Elbaz and yahrzeit calendars; later married his first wife in Morocco, fathering grandson Moshe ben Yosef.",
      },
      {
        year: "1875–1887",
        title: "Demnate persecutions & Rabbi Yosef's migration to Ghardaïa",
        detail:
          "Following the 1875 killing of 20 Jews, the 1884 El-Jilali crisis, and Demnate appeals to the AIU and London (Nov–Dec 1884), Rabbi Yosef settled in the Ghardaïa oasis in Algeria by the late 1880s.",
      },
      {
        year: "Early 20th C.",
        title: "Son Rabbi Shalom & wife Esther settle in Jerusalem",
        detail:
          "Rabbi Shalom Elbaz of the Maghrebi Sages lived in Jerusalem's Old City and later hosted his brother Rabbi Yosef; their daughter Saada Mazal married Rabbi Yosef Yitzhak Chelouche.",
      },
      {
        year: "Oct 5, 1927 · May 30, 1931",
        title: "Deaths and Mount of Olives burials of both sons",
        detail:
          'Rabbi Yosef passed away on 9 Tishrei 5688 (card 67054, "son of Moshe Yashan and Aisha z\\"l"), and Rabbi Shalom on 14–15 Sivan 5691 (card 67730, "son of Aisha").',
      },
      {
        year: "1965 · 1987",
        title: "Deaths of Esther Elbaz–Avichzer & Rebbetzin Saada Chelouche",
        detail:
          "Rabbi Shalom's widow Esther (d. 23 Shevat 5725 / 1965) and their daughter Rebbetzin Saada Mazal Chelouche (d. 12 Tevet 5747 / 1987) rest two rows apart in Rabbanim A at Har HaMenuchot.",
      },
    ],
  },
  family: {
    heading: "Immediate Family in the Tree",
    intro:
      'Family connections of Rabbi Moshe ("Yashan") and Aisha Elbaz across Demnate, Ghardaïa, and Jerusalem:',
    members: [
      {
        name: "Aisha Elbaz",
        dates: "19th century, Demnate (?)",
        note: 'Wife of Rabbi Moshe and mother of the sons — verified on both Mount of Olives tombstones: Rabbi Yosef ("son of Moshe Yashan and Aisha z\\"l") and Rabbi Shalom ("son of Aisha").',
        personId: "aisha-elbaz-demnate",
      },
      {
        name: "Kabbalist Rabbi Yosef Elbaz",
        dates: "1844, Demnate — 9 Tishrei 5688 (Oct 5, 1927), Jerusalem",
        note: 'Son; migrated to Ghardaïa (author of "Seder Pesach u-Milah"), made Aliyah to the Old City, and rests on the Mount of Olives (card 67054).',
        personId: "60756090-6629-4f88-a2d9-5ef24f4c0953",
      },
      {
        name: "Rabbi Shalom Elbaz",
        dates: "d. 14–15 Sivan 5691 (May 30–31, 1931), Jerusalem",
        note: 'Son; of the Maghrebi Sages of Jerusalem, resident of the Old City, buried on the Mount of Olives (card 67730, "son of Aisha").',
        personId: "shalom-elbaz-sr",
      },
      {
        name: "Esther Elbaz–Avichzer",
        dates: "d. 23 Shevat 5725 (Jan 25–26, 1965), Jerusalem",
        note: "Daughter-in-law (wife of Rabbi Shalom) and mother of Rebbetzin Saada Chelouche; folk eye healer who remarried Rabbi Avraham Avichzer, buried at Har HaMenuchot.",
        personId: "esther-elbaz-avichzer",
      },
      {
        name: "Rebbetzin Saada Mazal Chelouche",
        dates: "d. 12 Tevet 5747 (Jan 12–13, 1987), Jerusalem",
        note: "Granddaughter (daughter of Rabbi Shalom & Esther), wife of Rabbi Yosef Yitzhak Chelouche, mother of Rabbis David and Avraham Chelouche, and grandmother of Rebbetzin Tzvia Eliyahu.",
        personId: "saada-chelouche-elbaz",
      },
      {
        name: "Rabbi Yosef Yitzhak Chelouche",
        dates: "1891, Marrakesh — 1 Tammuz 5720 (Jun 25, 1960), Jerusalem",
        note: "Husband of Saada; Av Beit Din, head of the Chevra Kadisha, and Chief Rabbi of Jerusalem's Maghrebi community.",
        personId: "rabbi-yosef-chelouche",
      },
      {
        name: "Moshe Yashan Elbaz (Jr. / Grandson)",
        dates: "Morocco, late 19th century",
        note: 'Grandson — eldest son of Rabbi Yosef Elbaz from his first marriage in Morocco, named after his grandfather and likely the reason the patriarch received the epithet "Yashan".',
        personId: "moshe-yeshan-elbaz-jr",
      },
    ],
  },
  findings: {
    heading: "Findings & Archival Verification Table",
    intro:
      "Structured assessment of verified facts, plausible hypotheses, and open gaps from the December 13, 2026 deep-research report:",
    legend: [
      {
        grade: "ok",
        label: "Verified (Testimony / Epigraphy / Archive)",
        description:
          "Direct family testimony (equal weight to official records) or direct epigraphic and archival evidence from tombstones and registers.",
      },
      {
        grade: "prob",
        label: "Highly Plausible",
        description:
          "Chronological or historical conclusion supported by cross-referencing documented records without a direct personal document.",
      },
      {
        grade: "lead",
        label: "Lead / Open for Review",
        description:
          "Lead from online trees or secondary literature not yet verified against a primary source.",
      },
      {
        grade: "nf",
        label: "Not Found in Checked Databases",
        description:
          "Systematically searched in online databases with no direct record located so far.",
      },
    ],
    rows: [
      {
        topic: 'Name & Epithet "Moshe Yashan"',
        detail:
          'Appears in Rabbi Elazar Elbaz\'s recorded testimony ("His father is Rabbi Moshe Yashan") and on Rabbi Yosef\'s Mount of Olives tombstone (card 67054: "son of Moshe Yashan and Aisha z\\"l"), restored by grandsons Eliyahu and Shimon Sebban.',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Video huVfIakmhTQ + Mount of Olives 67054",
      },
      {
        topic: "Identity of Wife & Mother — Aisha",
        detail:
          'Rabbi Yosef\'s tombstone (67054: "son of Moshe Yashan and Aisha z\\"l") and Rabbi Shalom\'s tombstone (67730: "son of Aisha") jointly confirm their mother\'s name as Aisha.',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Mount of Olives 67054 & 67730",
      },
      {
        topic: "Rabbi Shalom, Esther & Saada Chelouche Branch",
        detail:
          "Rabbi Shalom passed away 14–15 Sivan 5691 (1931, Mount of Olives 67730); his widow Esther remarried Rabbi Avraham Avichzer (d. 23 Shevat 5725 / 1965) and rests at Har HaMenuchot two rows from her daughter Saada Mazal Chelouche (d. 12 Tevet 5747 / 1987).",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Ashual & Ovadia (2025) + Maghrebi Chevra Kadisha",
      },
      {
        topic: "Demnate Origin (Morocco)",
        detail:
          'Verified by great-grandson Rabbi Elazar Elbaz and his son\'s yahrzeit calendars; tombstone 67054 confirms generally "born in Morocco, exiled to Algeria".',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Rabbi Elazar interview + tombstone 67054",
      },
      {
        topic: "Birth Window (~1804–1824) & Moroccan Burial",
        detail:
          "Generational calculation from Rabbi Yosef's 1844 birth; absence of a Jerusalem burial for the father aligns with his remaining and passing away in Demnate.",
        grade: "prob",
        gradeLabel: "Highly Plausible",
        source: "Chronological analysis in 2026 report",
      },
      {
        topic: "Link to Demnate Persecutions (1875–1887)",
        detail:
          "Rabbi Yosef's move to Ghardaïa (no later than the late 1880s) overlaps chronologically with the 1884–1885 El-Jilali crisis and the construction of the fortified mellah.",
        grade: "prob",
        gradeLabel: "Highly Plausible",
        source: "AIU / Diarna / Prof. Eliezer Bashan",
      },
      {
        topic: 'Origin of "Yashan" & balouka.net Lead',
        detail:
          'Most likely a generational distinction ("the Elder" / l\'Ancien) separating him from grandson Moshe ben Yosef, or a local laqab; balouka.net (IND=5759/5703) lists ELBAZ Moshe (<1814) with mother Saada and 6 additional siblings without primary source.',
        grade: "lead",
        gradeLabel: "Open Lead",
        source: "Manual chart + balouka.net IND=5759",
      },
      {
        topic: "Direct Moroccan Records & JPress Obituaries",
        detail:
          "No direct entries found in Malkei Rabbanan, Arzei HaLevanon, NLI/Ktiv, or visual browsing of Doar HaYom (1927, 1931); Haaretz, Davar, and Kol Yisrael still await visual browsing.",
        grade: "nf",
        gradeLabel: "Not Found Yet",
        source: "NLI / Ktiv / JPress survey (2026)",
      },
    ],
  },
  deepDives: [
    {
      id: "yashan-epithet",
      heading: 'The Epithet "Yashan": Analyzing Three Hypotheses',
      intro:
        'The epigraphic discovery on Rabbi Yosef\'s tombstone ("son of Moshe Yashan and Aisha z\\"l") proved that the epithet "Yashan" was not a momentary slip in Rabbi Elazar Elbaz\'s interview, but a shared family tradition preserved by Rabbi Yosef\'s Sebban grandchildren as well. Three hypotheses were evaluated:',
      bullets: [
        {
          bold: 'Generational distinction ("the Elder" / l\'Ancien — highest probability):',
          text: 'From his first marriage in Morocco, Rabbi Yosef had an eldest son named Moshe (and his brother Rabbi Avraham later had a son named Moshe-Yishai). Attaching "Yashan" (old/ancient, paralleling Judeo-Arabic al-Kabir/al-Qadim) immediately distinguished the Demnate patriarch from his grandson.',
        },
        {
          bold: "Local Judeo-Arabic or Tamazight laqab:",
          text: "Demnate's Jews lived in a Tamazight-speaking Atlas environment where similar-sounding names like Ichen appear, though no documentary evidence of a Jewish family epithet Ichen/Yashan in Demnate has surfaced.",
        },
        {
          bold: "Weakened hypothesis — spontaneous interview slip:",
          text: "The possibility of a momentary phonetic slip for Yashish or Chazan is largely ruled out by the Mount of Olives tombstone inscription.",
        },
      ],
    },
    {
      id: "shalom-esther-jerusalem",
      heading: "Rabbi Shalom & Esther Elbaz–Avichzer in Jerusalem",
      intro:
        'Cross-referencing Mount of Olives and Har HaMenuchot burial records with Ofer Ashual and Moshe Ovadia\'s study ("Mada VeHaSechel" 1, 2025) completed a key Jerusalem chapter:',
      bullets: [
        {
          bold: "Rabbi Shalom Elbaz (card 67730):",
          text: 'Scholar of the Maghrebi Sages of Jerusalem (d. 14–15 Sivan 5691 / May 30–31, 1931; 14 Sivan on stone, 15 Sivan in Chevra Kadisha books, likely Saturday night), buried in the Harav Pardes section on the Mount of Olives as "son of Aisha".',
        },
        {
          bold: "His wife Esther (Elbaz–Avichzer):",
          text: "Mother of Rebbetzin Saada Chelouche, a folk eye healer who remarried after widowhood (after the passing of his second wife Rebbetzin Tzofi on 1 Adar 5701 / 1941 in Tiberias, and after his first wife Rachel) as the third wife of Jerusalem Chief Rabbinate head Rabbi Avraham Avichzer (1866–1944). She died on 23 Shevat 5725 (1965) and is buried at Har HaMenuchot (Rabbanim A, Row 7, Grave 18).",
        },
        {
          bold: "Rebbetzin Saada Mazal Chelouche:",
          text: 'Buried at Har HaMenuchot two rows away (Row 5, Grave 23, d. 12 Tevet 5747 / 1987) next to her husband Rabbi Yosef Chelouche (Row 5, Grave 22). This family bond explains why Saada gave personal testimony on Rabbi Avichzer and why Esther\'s great-grandson Rabbi Yosef Chelouche (son of Rabbi David Haim and Dina) authored his biography in "Zechor LeAvraham" (pp. 26–35).',
        },
      ],
    },
    {
      id: "disambiguation-six",
      heading: "Strict Disambiguation from Six Namesakes",
      intro:
        "The prevalence of Moshe, Yosef, and Shalom Elbaz across Morocco and Israel requires sharp separation from six documented namesakes:",
      bullets: [
        {
          bold: 'Rabbi Raphael Moshe Elbaz ("HaRama of Sefrou", 1823–1896) — main trap:',
          text: 'Chief Dayan of Sefrou and author of "Halacha LeMoshe" and "Ateret Paz". Exact 19th-century contemporary; most citations in Malkei Rabbanan, Arzei HaLevanon, and NLI manuscripts belong to him.',
        },
        {
          bold: "Rabbi Moshe ben Maimon Elbaz (Taroudant, late 16th century):",
          text: 'Early Kabbalist and author of "Heichal HaKodesh" (whose student wrote "Sefer HaZaken") — separated by ~250 years.',
        },
        {
          bold: "Rabbi Moshe & Shalom Elbaz of the Marrakesh Beit Din Register (1948–1949):",
          text: "Double namesake trap in Ms. Heb. 2°7579 (990025590420205171): the identical pair signed 232 testimonies in Marrakesh, generations later.",
        },
        {
          bold: "Additional excluded namesakes:",
          text: "Rabbi Moshe Elbaz (uncle of Rabbi Shlomo Elbaz, 20th-century Beersheba), grandson Moshe ben Yosef Elbaz (late 19th century), and namesakes of Yosef and Shalom in Holon (1984), Lod, Hadera (1920–2001), Casablanca, Fez (1891), and Meknes.",
        },
      ],
    },
  ],
  openQuestions: {
    heading: "Open Questions & Future Research",
    items: [
      {
        title: "Rabbi Moshe's Communal Role, Dates & Grave in Demnate",
        detail:
          'Direct Moroccan documentation of his exact dates (~1804–1824), communal role, and burial in Demnate remains to be found; the introduction to "Mar Deror" (Jerusalem 2018, ch. 2 on Demnate sages and its cemetery) may preserve 19th-century gravestone lists.',
      },
      {
        title: 'Final Confirmation of "Yashan" & 1927 Wording of Grave 67054',
        detail:
          'Interviews with Rabbi Ben-Zion Elbaz (son of Rabbi Elazar) and Eliyahu and Shimon Sebban are needed to verify whether "ben Moshe Yashan" on grave 67054 came from 1927 stone fragments or family memory, and to photograph Rabbi Yosef\'s handwritten marginalia.',
      },
      {
        title: "Esther Avichzer's Maiden Name, Bashan's Demnate Clue & balouka.net (IND=5759)",
        detail:
          'Reviewing "Emet LeDavid" (2017, Otzar HaChochma b/641438 pp. 53–68) confirmed Rabbi Moshe Yashan\'s 8 children (via Rabbi Elazar Elbaz\'s 6 Iyar 5775 testimony), revealed Saada\'s sister Aisha, and surfaced a 1904 (12 Shevat 5664) letter praising Rabbi Shalom Elbaz — yet Esther is named only as "Marat Esther a\\"h" without a maiden surname, leaving "Zachor LeAvraham" (2021 p. 11), Yalouz (1934), and Ovadia (2010) to be checked. Prof. Bashan (Brit 30) cites a Demnate riot testimony (~1884–1885) naming "Freiha bat Moshe Elbaz" — a primary clue requiring AIU verification.',
      },
    ],
    nextStepsHeading: "Targeted Next Steps",
    nextSteps: [
      'Consult Rabbi Ben-Zion Elbaz, the sons of Rabbi Avraham Elbaz, and Eliyahu & Shimon Sebban (meaning of "Yashan", photographing Rabbi Yosef\'s marginalia and Rabbi Avraham\'s "Likutim", and checking Ben-Zvi Institute materials found by editor "Eli / Rabbi Eliyahu").',
      'Check library copies of "Zachor LeAvraham" (2021 p. 11), Yalouz (1934), Ovadia (2010), "Mar Deror" (2018 ch. 2), Prof. Eliezer Bashan\'s articles (Brit 30, 36), "Malkei Yeshurun", and "Shalom Rav" (to clarify Rabbi Shalom Elbaz of Hadera).',
      "Visually browse Haaretz, Davar, and Kol Yisrael in JPress (Oct 1927 & May–Jun 1931), order KET 800 ketubah photos, and review AIU Bulletins (1884–1886).",
    ],
  },
  sources: {
    heading: "Sources & References",
    items: [
      {
        title: 'Deep-Research Report: Rabbi Moshe ("Yashan") Elbaz of Demnate (2026)',
        url: "https://docs.google.com/document/d/1XUCef53AArIJ61nZwugVHMfdp023nzAtYaHYSYJS5KY/edit?usp=drivesdk",
        note: "Full research report synthesizing Mount of Olives tombstones (67054, 67730), Har HaMenuchot registers, Demnate history (1875–1887), JPress checks, and 6-namesake disambiguation.",
      },
      {
        title: "Mount of Olives Burial Cards: Rabbi Yosef Elbaz (67054) & Rabbi Shalom Elbaz (67730)",
        note: 'City of David / Sephardic Chevra Kadisha database: "son of Moshe Yashan and Aisha z\\"l" (9 Tishrei 5688, photo 67054.jpg) and "Rabbi Shalom Elbaz, son of Aisha" (14–15 Sivan 5691).',
      },
      {
        title: "Ashual & Ovadia (Mada VeHaSechel 1, 2025) & Har HaMenuchot Maghrebi Registers",
        note: "Verifies Esther Elbaz–Avichzer (d. 23 Shevat 5725, Row 7 Grave 18) and her daughter Rebbetzin Mazal Saada Chelouche (d. 12 Tevet 5747, Row 5 Grave 23).",
      },
      {
        title: "Filmed Interview with Rabbi Elazar Elbaz (1936–2021) — Rabbi Avraham Assouline Channel",
        url: "https://www.youtube.com/watch?v=huVfIakmhTQ",
        note: 'Direct family testimony (01:58–02:58): "His father is Rabbi Moshe Yashan ... of Demnate in Morocco", his brother Rabbi Shalom in the Old City, and the Chelouche link.',
      },
      {
        title: 'Family Chart in "Vayikach Amram" (Rabbi Amran ben Peretz Sebban, p. 148)',
        note: "Documents Rabbi Moshe-Yashan, Rabbi Yosef, Rabbi Shalom Elbaz, grandson Moshe ben Yosef, and Rebbetzin Saada Chelouche.",
      },
      {
        title: "Demnate Persecution Records (1875, 1884–1885, 1887): AIU, Diarna & E. Bashan",
        note: "Bulletin de l'AIU (1884–1885), Souffrances des Juifs à Fès et à Demnate (NYPL b18886352), and Prof. Eliezer Bashan's studies (Brit 30, 36).",
      },
      {
        title: "JPress Newspaper Checks (Doar HaYom 1927/1931) & balouka.net Audit (IND=5759/5703)",
        note: "Visual browsing of Doar HaYom and critical review of balouka.net entry ELBAZ Moshe (<1814) awaiting primary verification.",
      },
      {
        title: '"Emet LeDavid" (2017, Otzar HaChochma b/641438 pp. 53–68)',
        url: "https://tablet.otzar.org/#/b/641438/p/69",
        note: "Includes Rabbi Elazar Elbaz's 6 Iyar 5775 testimony on Rabbi Moshe Yashan's 8 children, photo of Saada Chelouche's sister Aisha, 1904 letter praising Rabbi Shalom Elbaz, and Esther's marriage to Rabbi Avraham Abikhzir.",
      },
    ],
  },
  footerNote:
    "This life story and research page was compiled from the December 13, 2026 research report, Elbaz family testimonies, and Mount of Olives and Har HaMenuchot tombstones. Uncovering the exact parents' names in Jerusalem nearly a century later shows the power of pairing oral tradition with epigraphy.",
});
