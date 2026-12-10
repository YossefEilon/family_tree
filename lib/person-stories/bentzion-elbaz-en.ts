import { personStoryDataSchema, type PersonStoryData } from "./types";

export const bentzionElbazStoryEn: PersonStoryData = personStoryDataSchema.parse({
  slug: "bentzion-elbaz",
  personId: "1a6bd34c-547f-468f-9562-79ebaf8f6a5c",
  theme: "warm",
  relatedFamilyStoryId: "elbaz_amzalag",
  hero: {
    imageSrc: "/assets/person-stories/bentzion-elbaz/ghardaia-hero.webp",
    imageAlt:
      "Aerial view of the old town of Ghardaïa in the M'zab Valley, Algeria — dense sand-colored houses rising around the mosque minaret",
    imageCaption:
      "Ghardaïa, his birthplace in the M'zab Valley of the Algerian Sahara. Photo: Zoom Algérie (© ASA).",
    badge: "Personal Biography · Ghardaïa · Aflou · Kiryat Ata",
    name: "Ben-Zion Elbaz",
    dates: "January 25, 1892, Ghardaïa, Algeria — December 31, 1974, Bnei Brak, Israel",
    role: 'Head of the Jewish community of Aflou — "Al-Caïd" — and underground Zionist activist. Father of Eliyahu Elbaz (recognized as a Martyr of the State) and Rabbi Elazar Elbaz, Chief Rabbi of Giv\'at Shmuel.',
    stats: [
      { value: "82", label: "Years of Life (1892–1974)" },
      { value: "6", label: "Children" },
      { value: "1957", label: "Aliyah to Israel" },
      { value: "8", label: "Documented Sources" },
    ],
  },
  facts: [
    {
      label: "Birth",
      value: "January 25, 1892, Ghardaïa",
      note: "Date and place verified in Geneanet; the Hebrew date 25 Tevet 5652 is from family tradition only and remains unverified",
    },
    {
      label: "Parents",
      value: "Yosef Elbaz (1844–1927) & Gamra Elbaz",
      note: "From the family tree; no independent online record found",
    },
    {
      label: "Spouse",
      value: "Najma (née Zenou)",
      note: "Passed away 21 Av 5742 (August 11, 1982) and is buried beside him at the Bnei Brak Cemetery. The BillionGraves transcription (August 1, 2010) contains a year transcription error; final confirmation awaits the cemetery registry. See the name analysis under Research & Evidence.",
    },
    {
      label: "Role",
      value: 'Head of the Jewish community of Aflou — "Al-Caïd"',
      note: "Official community leader appointed by the authorities for many years",
    },
    {
      label: "Aliyah",
      value: "1957, Kiryat Ata",
      note: "About six months after the murder of his son Eliyahu",
    },
    {
      label: "Death",
      value: "December 31, 1974, Bnei Brak",
      note: "17 Tevet 5735, aged 82; verified from the BillionGraves headstone record (record #21058599)",
    },
    {
      label: "Burial",
      value: "Bnei Brak Cemetery, Hazon Ish Street",
      note: "Also known as the Ponevezh Cemetery; double plot — Najma is buried beside him. Exact block and plot numbers are not published.",
    },
  ],
  narrative: {
    heading: "Life Story",
    blocks: [
      {
        type: "paragraph",
        text: "Ben-Zion Elbaz was born on January 25, 1892, in Ghardaïa, a desert oasis in southern Algeria home to an ancient and vibrant Jewish community.",
        unverifiedPrefix: "Unverified",
        unverifiedSegment: "He was the son of Yosef and Gamra Elbaz.",
        afterUnverified:
          "Together with his wife Najma (née Zenou), he moved north to Aflou, a town in the Atlas Mountains, where he and his family were among the founders of the Jewish community.",
      },
      {
        type: "paragraph",
        text: 'In Aflou, Ben-Zion served for many years as the head of the Jewish community — an official leader recognized by the authorities and titled "Al-Caïd" (Arabic: قائد, "commander" — a local notable who exercised administrative and judicial functions under French rule). He was deeply respected and beloved: his granddaughter Yehudit recalled that even Muslim neighbors in dispute accepted his arbitration because of his integrity, and remembered him as a man with a warm sense of humor. He also owned a café named "Bordeaux," where he poured mahia — traditional fig brandy — for trusted friends.',
      },
      {
        type: "quote",
        text: '"One does not trade one exile for another."',
        attribution:
          "— Ben-Zion Elbaz, as recounted by his granddaughter Yehudit Itzkovitz in her ANU Museum testimony, when many Jews left Aflou for France and he insisted: we are making Aliyah to the Land of Israel",
      },
      {
        type: "paragraph",
        text: "A Jewish National Fund (JNF) blue box stood in his home, and he hosted emissaries from Israel, persuaded local Jews to make Aliyah, and raised funds for Zionist causes — all secretly under French colonial rule. He and his son walked to synagogue every Friday and Shabbat, and on Simchat Torah they read from numerous Torah scrolls; when the community made Aliyah, each family brought one or two Torah scrolls with them. His eldest son, Eliyahu (born 1923), worked alongside him in the family shop and joined his underground Zionist work.",
      },
      {
        type: "photo",
        src: "/assets/person-stories/bentzion-elbaz/aflou-street.jpg",
        alt: "Early 20th-century black-and-white street photograph of Aflou: low stone buildings, mosque minaret, and café sign",
        caption:
          "A street in Aflou, archival photograph (Nostalgia collection, tenes.info). No photograph of Ben-Zion himself has been found.",
      },
      {
        type: "paragraph",
        text: 'In October–November 1956, father and son intensified their fundraising to purchase arms to aid the IDF during the Sinai Campaign. On Sunday evening, November 25, 1956, near the 7:00 PM curfew, an Arab nationalist entered the family shop and opened fire on both of them. Eliyahu, aged 33, was killed by two shots; Ben-Zion was unharmed — he dropped to the floor, and the gunman assumed both were dead and fled. At home, about 200 meters from the shop, the family heard the gunshots, and his granddaughter Yehudit remembered her grandfather crying out "Shema Yisrael" again and again. Eliyahu\'s wife Anna, then nine months pregnant in Tiaret, could not attend the funeral; eighteen days later she gave birth to a son named Eliyahu (also René) after his father. Eliyahu was buried in the Jewish cemetery of Aflou, and in 2020 the State of Israel officially recognized him as a Martyr of the State (Harug Malchut) after a long campaign by his daughter Yehudit.',
      },
      {
        type: "paragraph",
        text: "About six months after the murder, the family immigrated to Israel: the youngest son, Elazar, went ahead alone at his father's urging, followed by Ben-Zion and Najma together with their daughter-in-law Anna and her children. They settled in Kfar Ata — later Kiryat Ata — where Ben-Zion's brother already lived. Ben-Zion passed away on December 31, 1974 (17 Tevet 5735), and was buried in the Bnei Brak Cemetery on Hazon Ish Street (also known as the Ponevezh Cemetery), with his wife Najma laid to rest beside him. Their son Elazar later became the Chief Rabbi of Giv'at Shmuel and passed down the customs of the Aflou community to the next generation.",
      },
    ],
    footnote:
      'Note on his title: Hebrew Wikipedia refers to him as "Rabbi Ben-Zion," but his granddaughter Yehudit explicitly corrected this in her testimony: "Head of the community — not a rabbi." No evidence of rabbinic ordination or writings has been found, so this biography describes him by his documented role — Head of the Community.',
  },
  timeline: {
    heading: "Timeline",
    events: [
      {
        year: "1892",
        title: "Born in Ghardaïa",
        detail: "January 25, 1892, in the M'zab Valley of southern Algeria.",
      },
      {
        year: "1923",
        title: "Birth of eldest son, Eliyahu",
        detail:
          "10 Adar 5683 (February 26, 1923), in Aflou. Five more children followed — six in total — including Elazar in 1936.",
      },
      {
        year: "1948",
        title: "Eliyahu marries Anna Partouche",
        detail:
          "June 28, 1948; Anna came from Tiaret. They had two daughters and a son born shortly after Eliyahu's murder.",
      },
      {
        year: "1956",
        title: "Fundraising for the Sinai Campaign",
        detail:
          "In October–November 1956, Ben-Zion and Eliyahu stepped up collections to acquire weapons in support of Israel's defense forces.",
      },
      {
        year: "1956",
        title: "Attack at the family shop",
        detail:
          'November 25, 1956 (eve of 22 Kislev 5717): an Arab nationalist shot father and son in their shop. Eliyahu was killed; Ben-Zion survived miraculously. Maariv reported the murder on December 4, 1956, under the headline "A Jew Murdered in the Atlas Mountains."',
      },
      {
        year: "1957",
        title: "Aliyah to Israel",
        detail:
          "About six months after the murder, the family made Aliyah and settled in Kfar Ata (Kiryat Ata), near Ben-Zion's brother.",
      },
      {
        year: "1974",
        title: "Passing of Ben-Zion",
        detail:
          "December 31, 1974 (17 Tevet 5735), aged 82. Buried in Bnei Brak Cemetery, Hazon Ish Street; Najma was buried beside him (BillionGraves headstone record).",
      },
      {
        year: "2020",
        title: "Eliyahu recognized as a Martyr of the State",
        detail:
          "64 years after the murder, following his daughter Yehudit's determined advocacy, the State of Israel officially recognized Eliyahu Elbaz as a Harug Malchut.",
      },
    ],
  },
  family: {
    heading: "Family",
    intro:
      'Ben-Zion and Najma had six children. The National Insurance Institute (Bituah Leumi) records that Eliyahu had "one brother and four sisters" — four daughters in all. The family tree initially listed only three daughters; the fourth was Judith, who died very young before 1950 and after whom granddaughter Yehudit was named (per Yehudit Itzkovitz\'s ANU testimony). The daughters\' names and dates below come from the family tree and testimony, with no additional independent online record located.',
    members: [
      {
        name: "Eliyahu Elbaz",
        dates: "1923–1956",
        note: "Eldest son. Served in the French army, worked with his father in the shop and in Zionist activism, was murdered in the Aflou attack, and was recognized as a Martyr of the State in 2020.",
      },
      {
        name: "Levana (Gabi) Salem",
        dates: "b. 1925",
        note: "From the family tree.",
      },
      {
        name: "Miriam Elbaz",
        note: "From the family tree.",
      },
      {
        name: "Louise (Saada) Elbaz",
        dates: "d. 1957",
        note: "From the family tree.",
      },
      {
        name: "Judith Elbaz",
        note: 'Died very young, before 1950. Ben-Zion\'s granddaughter Yehudit Itzkovitz was named after her (ANU testimony; Bituah Leumi lists Eliyahu as having "a brother and four sisters").',
      },
      {
        name: "Rabbi Elazar Elbaz",
        dates: "1936–2021",
        note: "Immigrated alone in his youth, served as Rabbi of Giv'at Shmuel from 1967 and Chief Rabbi of the city from 1974; passed away 27 Tishrei 5782.",
      },
    ],
    photo: {
      src: "/assets/person-stories/bentzion-elbaz/aflou-overview.jpg",
      alt: "General archival black-and-white view of Aflou: tiled roofs, trees, and the Atlas Mountains on the horizon",
      caption:
        "Aflou — general view, archival photograph (popodoran.afn-sitesmemoriels.fr). Here he led the Jewish community, and here his son was murdered.",
    },
  },
  findings: {
    heading: "Research Findings & Evidence Grading",
    intro:
      "Research was conducted on December 10, 2026, across Hebrew, French, and English sources. Each fact is graded by source strength:",
    legend: [
      { grade: "ok", label: "Verified", description: "Official/primary source or two independent sources" },
      { grade: "prob", label: "Probable", description: "Single reliable source" },
      { grade: "lead", label: "Lead", description: "Requires archival confirmation" },
      { grade: "nf", label: "Not Found", description: "No reliable source located" },
    ],
    rows: [
      {
        topic: "Birth",
        detail: 'January 25, 1892, Ghardaïa — matches the Geneanet entry ("Monday, January 25, 1892")',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Geneanet, Algerian Jewish Families tree",
      },
      {
        topic: "Head of Aflou Community",
        detail: '"Al-Caïd" — official community leader recognized by the authorities for many years',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; Wikipedia (Elazar Elbaz); granddaughter's ANU testimony",
      },
      {
        topic: "Clandestine Zionist Activity",
        detail:
          "Encouraging Aliyah, fundraising for Zionist funds, JNF box at home, hosting Jewish Agency and Israeli emissaries",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; ANU Museum; Wikipedia",
      },
      {
        topic: "Aflou Attack",
        detail:
          "November 25, 1956, around 7:00 PM: an Arab nationalist shot Eliyahu and his father in their shop; Eliyahu was killed, Ben-Zion survived",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; Wikipedia; ANU Museum",
      },
      {
        topic: "Martyr of the State Recognition",
        detail: "Eliyahu was officially recognized as a Harug Malchut in 2020",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; Wikipedia",
      },
      {
        topic: "Arbitrator & Café Owner",
        detail: 'Served as a respected arbitrator even among Muslims; owned Café "Bordeaux" in Aflou',
        grade: "prob",
        gradeLabel: "Probable",
        source: "Yehudit Itzkovitz testimony, ANU Museum (single source)",
      },
      {
        topic: "Aliyah to Israel",
        detail:
          "About six months after the murder (1957); Elazar came alone first; parents, daughter-in-law Anna, and her children settled in Kfar Ata",
        grade: "prob",
        gradeLabel: "Probable",
        source: "Bituah Leumi; Wikipedia; ANU Museum",
      },
      {
        topic: "Brother in Kiryat Ata",
        detail:
          "Ben-Zion's brother already lived in Kiryat Ata before the family arrived; possibly Mordechai from the family tree — unverified",
        grade: "lead",
        gradeLabel: "Lead",
        source: "ANU testimony (unnamed)",
      },
      {
        topic: "Wife's Name",
        detail: 'Najma née Zenou — confirmed by Bituah Leumi ("son of Najma (née Zenou) and Ben-Zion") and Wikipedia',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; Wikipedia",
      },
      {
        topic: "Geneanet Version of Wife",
        detail:
          '"Zarika Zouka Zenou-Bihi", born October 12, 1899, daughter of Avraham Zenou-Bihi and Nina Saban-Babi — the same tree has proven errors on Eliyahu, so this is not accepted as fact',
        grade: "lead",
        gradeLabel: "Lead",
        source: "Geneanet (2005 imported GEDCOM, unsourced)",
      },
      {
        topic: 'The Title "Rabbi"',
        detail:
          'Wikipedia calls him "Rabbi," but his granddaughter explicitly corrects: "Head of the community, not a rabbi." No ordination or writings found',
        grade: "nf",
        gradeLabel: "Unverified",
        source: "Wikipedia vs. ANU testimony",
      },
      {
        topic: "Death & Burial",
        detail:
          "Died December 31, 1974 (17 Tevet 5735) and buried at Bnei Brak Cemetery, Hazon Ish Street — per headstone record. Exact block, plot, and grave numbers are not published",
        grade: "ok",
        gradeLabel: "Verified",
        source: "BillionGraves, record #21058599 (verified live during Najma research, 10.12.2026)",
      },
      {
        topic: "Najma's Burial & Death Date",
        detail:
          'Najma is buried beside her husband in a double plot at the same cemetery (consecutive records). She died 21 Av 5742 (August 11, 1982), per family tradition: the day 21 Av matches the headstone, whereas the BillionGraves year (August 1, 2010 / 5770) is a transcription error that does not fit the Hebrew letters on the stone ("Passed 21 Menachem Av" with a year matching 5742). Final confirmation awaits the cemetery registry',
        grade: "prob",
        gradeLabel: "Probable",
        source: "Family knowledge; headstone photo decipherment; BillionGraves, record #21058600",
      },
      {
        topic: "Najma's Headstone Inscription",
        detail:
          'The stone memorializes her son Eliyahu: "In eternal memory of her son Eliyahu, killed for being a Jew by Arabs, aged 34, on 21 Kislev 5717, HY"D" — matching November 25, 1956. It also mentions her daughter: "Her daughter Saada who passed away 5 Adar 5714" — reading the year as 5714 (1954) conflicts with family information (1957) and requires a sharper photo',
        grade: "lead",
        gradeLabel: "Lead",
        source: "Headstone photo decipherment (BillionGraves, record #21058600) — low-res angled thumbnail",
      },
      {
        topic: "Number of Children",
        detail:
          'Six children — Bituah Leumi states Eliyahu had "one brother and four sisters." The fourth daughter, Judith, died very young before 1950, and granddaughter Yehudit was named after her',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bituah Leumi; Yehudit Itzkovitz testimony, ANU Museum",
      },
    ],
  },
  deepDives: [
    {
      id: "wife",
      heading: "The Question of His Wife's Name: Najma or Zarika?",
      intro:
        'The family, Bituah Leumi, and Wikipedia all call his wife Najma née Zenou. The Geneanet tree "Algerian Jewish Families" lists her as Zarika Zouka Zenou-Bihi (b. October 12, 1899). Assessment in order of likelihood:',
      bullets: [
        {
          bold: "Same woman, parallel names (most likely, unverified):",
          text: 'Among Algerian Jews it was common to carry a civil name, a Judeo-Arabic name, and a pet name. "Najma" (نجمة) means "star"; "Zenou" is likely a shortened form of Zenou-Bihi.',
        },
        {
          bold: "Geneanet error:",
          text: "The same tree contains three proven errors regarding son Eliyahu (birthplace, birth date, and death date) and stems from an unsourced 2005 import — it may have merged a woman from another branch.",
        },
        {
          bold: "Second wife — rejected:",
          text: "There is no evidence for a second marriage, and the family knows Najma as the mother of all six children.",
        },
      ],
      closingParagraphs: [
        "New finding from Najma's research (December 2026): her BillionGraves headstone record names her father as Avraham Zenou — matching the father of Zarika in Geneanet (Avraham Zenou-Bihi). This slightly strengthens the identification hypothesis but does not settle it conclusively.",
        "Conclusion: We continue referring to her as Najma née Zenou. The Geneanet details are preserved as a lead only, pending verification against French colonial civil records (ANOM) or direct inspection of the couple's headstones in Bnei Brak.",
      ],
    },
    {
      id: "inscription",
      heading: "Deciphering Najma's Headstone Inscription",
      intro:
        "Najma's headstone at the Bnei Brak Cemetery also memorializes two of her children. This reading was produced from the BillionGraves photograph — a small, angled image where several lines are blurred or cropped:",
      quotes: [
        {
          text: '"In eternal memory of her son Eliyahu, killed for being a Jew by Arabs, aged 34, on 21 Kislev 5717, may God avenge his blood."',
          attribution:
            "— Memorial to son Eliyahu on his mother's headstone. The date 21 Kislev 5717 matches the exact day of the murder, November 25, 1956",
        },
        {
          text: '"Her daughter Saada who passed away on 5 Adar 5714."',
          attribution: "— Memorial to daughter Saada.",
          unverifiedBadge: "Needs verification",
          afterBadgeNote:
            "Reading the year as 5714 (1954) comes from a blurry image and conflicts with family tradition placing Saada's passing in 1957 — a sharp photograph is needed to decide",
        },
      ],
      closingParagraphs: [
        'At the top of the stone, the inscription reads "Passed 21 Menachem Av" followed by a Hebrew year consistent with 5742 — supporting the conclusion that she passed away on 21 Av 5742 (August 11, 1982).',
      ],
    },
  ],
  openQuestions: {
    heading: "What Remains Unknown",
    items: [
      {
        title: "Exact grave plot",
        detail:
          "At Bnei Brak Cemetery (block/plot/row/grave) — not published on BillionGraves; high-resolution photo and GPS coordinates are behind a subscription paywall.",
      },
      {
        title: "Final confirmation of Najma's passing date",
        detail:
          "Determined from family knowledge and headstone reading as 21 Av 5742 (August 11, 1982), while the BillionGraves transcription (August 1, 2010) is a year error. Final confirmation awaits the cemetery registry.",
      },
      {
        title: "Saada's year of passing",
        detail:
          'The headstone appears to read "5 Adar 5714" (1954), whereas family records say 1957; a sharp photo of the stone is needed.',
      },
      {
        title: "Identity of the assassin",
        detail:
          'In Aflou, the organization behind him, and whether he was ever arrested or tried — sources state only "an Arab nationalist."',
      },
      {
        title: "Specific Zionist organization",
        detail:
          'And the names of the emissaries who stayed at his home — known only as "the Jewish Agency / Israeli institutions."',
      },
      {
        title: "1957 Aliyah ship and route",
        detail: "As well as Ben-Zion's daily life and work in Kiryat Ata.",
      },
      {
        title: "Dates of his tenure",
        detail: "As community head, and the exact year he moved from Ghardaïa to Aflou.",
      },
      {
        title: "Records of parents and brother",
        detail: "(Yosef, Gamra, Mordechai) and the daughters' exact dates — currently documented only in the family tree.",
      },
      {
        title: "Photograph, eulogy, or writings",
        detail:
          "Of Ben-Zion — none found online. Yehudit's ANU video testimony mentions photos of Grandmother Najma in her distinctive headscarf — worth reviewing.",
      },
    ],
    nextStepsHeading: "Suggested Next Steps",
    nextSteps: [
      "Contact the Chevra Kadisha / Bnei Brak Cemetery administration to locate the couple's exact block and plot and confirm Najma's passing date (21 Av 5742 / 1982) in the official registry; a clear straight-on photo of her headstone will also settle Saada's year (5714 vs. 1957).",
      "Request Eliyahu's 2020 Martyr of the State recognition file from the state archives — family affidavits inside may preserve details about his parents.",
      'Consult Eli Salem\'s book "Minhagei Ghardaïa" (2022), pp. 430–435 — cited by Wikipedia as a source on the family.',
      'Check the printed volume behind JewishGen\'s "Rabbis of Algeria" index (Marciano, "Malkhei Yeshurun", 2000).',
      "Search ANOM (French Overseas Archives) civil registries for Ghardaïa and Aflou.",
    ],
  },
  sources: {
    heading: "Sources",
    items: [
      {
        title: "National Insurance Institute (Bituah Leumi) — Martyrs of the State: Eliyahu Elbaz",
        url: "https://www.btl.gov.il/SystemFiles/HarugueiMalchut/details.aspx?key=90",
        note: "Official source; primary record for family details, the 1956 attack, and the 2020 recognition. Checked 10.12.2026.",
      },
      {
        title: "BillionGraves — Ben-Zion Elbaz record (21058599)",
        url: "https://billiongraves.com/grave/%D7%91%D7%9F-%D7%A6%D7%99%D7%95%D7%9F-%D7%90%D7%9C%D7%91%D7%96/21058599",
        note: "Headstone record at Bnei Brak Cemetery, Hazon Ish Street: passed away 31.12.1974 (17 Tevet 5735). Verified live during Najma research, 10.12.2026.",
        extraLinks: [
          {
            label: "Najma Elbaz record (21058600)",
            url: "https://billiongraves.com/grave/%D7%A0%D7%92%27%D7%9E%D7%94-%D7%90%D7%9C%D7%91%D7%96/21058600",
            note: "Buried beside him; the transcribed date (1.8.2010) is a year error — per family knowledge and headstone decipherment she died 21 Av 5742 (August 11, 1982).",
          },
        ],
      },
      {
        title: 'ANU Museum — Testimony of Yehudit Itzkovitz (née Elbaz)',
        url: "https://stv.anumuseum.org.il/en/testimonies/yehudit-itzkovitz-nee-elbaz/",
        note: '"Seeing the Voices" project, filmed 20.9.2023; granddaughter\'s testimony including video.',
      },
      {
        title: 'Hebrew Wikipedia — "Elazar Elbaz"',
        url: "https://he.wikipedia.org/wiki/%D7%90%D7%9C%D7%A2%D7%96%D7%A8_%D7%90%D7%9C%D7%91%D7%96",
        note: 'Secondary source; also cites Maariv, 4.12.1956, "A Jew Murdered in the Atlas Mountains."',
      },
      {
        title: "Geneanet — Bentzion Elbaz entry",
        url: "https://gw.geneanet.org/dgordon?lang=en&n=elbaz&p=bentzion",
        note: "Confirms birth date and place; spouse and son details contain errors (lead only).",
        extraLinks: [
          {
            label: "Zarika Zouka Zenou-Bihi entry",
            url: "https://gw.geneanet.org/dgordon?lang=en&n=zenou+bihi&p=zarika+zouka",
          },
        ],
      },
      {
        title: 'French Wikipedia — "Caïd"',
        url: "https://fr.wikipedia.org/wiki/Ca%C3%AFd",
        note: "Historical background on the role of the Caïd in French Algeria.",
      },
      {
        title: 'JewishGen — "Rabbis of Algeria"',
        url: "https://www.jewishgen.org/databases/algeria/AlgeriaRabbis.html",
        note: "Introduction page only; full database not checked (requires registration).",
      },
      {
        title: "Family Tree — Ben-Zion Elbaz profile",
        url: "https://family-tree-kappa-wine.vercel.app/world?person=1a6bd34c-547f-468f-9562-79ebaf8f6a5c",
        note: "Source of family details: parents, brother, daughters' names and dates.",
      },
    ],
  },
  footerNote:
    'This page was compiled from research conducted on December 10, 2026, and updated with the same day\'s findings on Najma Elbaz (the couple\'s BillionGraves headstone records and decipherment of Najma\'s inscription). Items marked "Unverified," "Lead," or "Not Found" are presented transparently so future generations know what is certain and what remains to be verified.',
});
