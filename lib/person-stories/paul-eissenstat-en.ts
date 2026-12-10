import { personStoryDataSchema, type PersonStoryData } from "./types";

export const paulEissenstatStoryEn: PersonStoryData = personStoryDataSchema.parse({
  slug: "paul-eissenstat",
  personId: "eissenstat-paul-1924",
  theme: "emerald",
  relatedFamilyStoryId: "eissenstat",
  hero: {
    imageSrc: "/assets/person-stories/paul-eissenstat/rochester-hero.jpg",
    imageAlt:
      "Period-style autumn illustration of Rochester, New York: a study window with history books and reading glasses overlooking fall walking trails and the University of Rochester library dome",
    imageCaption:
      "Period-style illustration: a view from a sunlit study filled with history books toward autumn trails and the University of Rochester.",
    badge: "Personal Biography · Rochester, New York, USA",
    name: "Paul (Pinchas) Eissenstat",
    dates: "January 8, 1924 (2 Shevat 5684) – August 3, 2023 (16 Av 5783), Rochester, NY",
    role: "Son of Belarusian immigrants who lived all 99 years of his life in Rochester, New York. He left high school early to serve in the U.S. Army Air Corps during World War II, earned a B.S. from the University of Rochester while working full-time and raising four sons, shared 70 years of marriage with Judith (Judy) Gordon, and devoted decades to quiet community volunteering.",
    stats: [
      { value: "99", label: "Years of Life (1924–2023)" },
      { value: "4 / 10 / 7", label: "Sons · Grandchildren · Great-Grandchildren" },
      { value: "70", label: "Years Married to Judy (1950–2021)" },
      { value: "6", label: "Documented Sources" },
    ],
  },
  facts: [
    {
      label: "Hebrew Name",
      value: "Pinchas (פנחס)",
      note: "Verified (family tradition)",
    },
    {
      label: "Birth",
      value: "January 8, 1924 (2 Shevat 5684), Rochester, New York",
      note: "Gregorian date verified (Brighton Memorial Chapel); Hebrew date derived assuming birth before sunset",
    },
    {
      label: "Parents",
      value: "Harry (Hersh) Eissenstat (1895–1962) & Nellie (Necha) née Rubin (1900–1981)",
      note: "His father was a building contractor who immigrated from Belarus in 1914; his mother was born in Radoshkovichi. Verified (family tree + Bernard Eissenstat obituary)",
    },
    {
      label: "Spouse",
      value: "Judith Jean (Judy) née Gordon (1927–2021)",
      note: "Married June 25, 1950; shared 70 years of marriage. Verified (Brighton Memorial Chapel)",
    },
    {
      label: "Military Service",
      value: "U.S. Army Air Corps, World War II",
      note: "Left high school early to enlist. Verified (Brighton Memorial Chapel)",
    },
    {
      label: "Education",
      value: "B.S., University of Rochester, Class of 1969",
      note: "Completed his degree at age 45 while working full-time and raising four sons. Verified (Rochester Review Fall 2023 + U of R In Memoriam)",
    },
    {
      label: "Community & Volunteering",
      value: "Temple Beth David, Rochester JCC, State Psychiatric Hospital, Jewish Home, and public elementary schools",
      note: "Verified (Brighton Memorial Chapel + Temple Beth David bulletin)",
    },
    {
      label: "Death & Burial",
      value: "August 3, 2023 (16 Av 5783), aged 99",
      note: "Buried beside his wife Judith at Mount Hope Cemetery, Rochester (funeral August 7, 2023). Verified (Brighton Memorial Chapel)",
    },
  ],
  narrative: {
    heading: "Life Story",
    blocks: [
      {
        type: "paragraph",
        text: "Paul (Pinchas) Eissenstat was born on Tuesday, January 8, 1924 (2 Shevat 5684), in Rochester, New York — the city where he was born, grew up, built his family, and lived until his final day at age 99. He was the eldest child of Harry (Hersh) Eissenstat, a building contractor who had immigrated from Belarus to the United States in 1914, and Nellie (Necha) née Rubin, a native of Radoshkovichi, Belarus. At the family home at 11 Trenaman Street, Paul grew up alongside his three younger siblings — Lillian, Bernard (later a history professor), and Sylvia — in an immigrant household that paired deep roots in Jewish tradition with a strong belief in hard work and education.",
      },
      {
        type: "paragraph",
        text: "When World War II broke out, Paul did not wait to finish school. Leaving high school early, he enlisted in the United States military and served in the U.S. Army Air Corps. His wartime service shaped his character and instilled a quiet sense of civic responsibility and composure that remained with him for the next eighty years.",
      },
      {
        type: "paragraph",
        text: "Upon returning to Rochester, Paul built his home with Judith Jean (Judy) Gordon, from a local Jewish family. They married on June 25, 1950, and shared 70 years of marriage until Judy's passing in April 2021 at age 93. Together they raised four sons — Michael, Richard (Rick), David, and Howard — creating a warm household filled with holiday dinners, intellectual curiosity, and a love of nature. While Judy worked at the Irondequoit High School library and took her sons and grandchildren birdwatching and to zoos, Paul shared her passion for reading and nature walks.",
      },
      {
        type: "paragraph",
        text: "One of the defining stories of Paul's perseverance was his academic journey: although he had left high school early to serve in World War II, he never gave up on higher education. While working full-time and raising four young boys, he studied steadily and earned his Bachelor of Science (B.S.) from the University of Rochester in 1969, at age 45. His learning did not end with his diploma — throughout his life, Paul remained an avid student of history and Jewish studies.",
      },
      {
        type: "quote",
        text: '"She was the heart of her family and gave to everyone a part of herself that we will always cherish."',
        attribution:
          "— From the obituary of Judith Eissenstat, Paul's wife of 70 years (Brighton Memorial Chapel, April 2021)",
      },
      {
        type: "paragraph",
        text: "For decades, Paul was a quiet pillar of both the Jewish and broader Rochester communities. He and Judy were active members of Temple Beth David and the Rochester JCC. His distinctive mark was seen in where he chose to volunteer — settings requiring patience, empathy, and long-term dedication: for decades he visited and assisted patients at the State Psychiatric Hospital, volunteered with residents at the Jewish Home of Rochester, and tutored young students in reading at public elementary schools.",
      },
      {
        type: "paragraph",
        text: "In his leisure hours, Paul maintained an active, curious lifestyle — reading, exercising, and walking in nature — habits that contributed to his remarkable longevity. Above all, however, stood his devotion to his family, which spanned four U.S. states and Israel, where his son Richard (Rick) made his home in Jerusalem with his wife Rachel (Rochelle) née Pudlowski.",
      },
      {
        type: "paragraph",
        text: "Paul (Pinchas) Eissenstat passed away peacefully on August 3, 2023 (16 Av 5783) at the age of 99, survived by his four sons, ten grandchildren, and seven great-grandchildren. His funeral was held on Monday, August 7, 2023, at the combined Temples Beth David and Beth El in Rochester, and he was laid to rest beside his wife Judith at Mount Hope Cemetery.",
      },
    ],
    footnote:
      "Methodological note: The Hebrew birth date (2 Shevat 5684) is derived from the verified Gregorian date (Tuesday, January 8, 1924) assuming birth before sunset. All other core facts are cross-checked against official obituaries, University of Rochester publications, and family tradition.",
  },
  timeline: {
    heading: "Chronological Timeline",
    events: [
      {
        year: "1924",
        title: "Born in Rochester, New York",
        detail: "January 8, 1924 (2 Shevat 5684) — born to Harry (Hersh) and Nellie (Necha) Eissenstat in Rochester.",
      },
      {
        year: "1940s",
        title: "Enlistment in World War II",
        detail: "Leaves high school early to enlist in the U.S. military and serves in the U.S. Army Air Corps.",
      },
      {
        year: "1950",
        title: "Marriage to Judith Jean (Judy) Gordon",
        detail: "June 25, 1950 in Rochester — the beginning of 70 years of marriage.",
      },
      {
        year: "1950s–1960s",
        title: "Raising four sons",
        detail: "Raises Michael, Richard, David, and Howard in Rochester while working full-time and studying.",
      },
      {
        year: "1969",
        title: "B.S. Degree from the University of Rochester",
        detail: "Completes his bachelor's degree (Paul Eissenstat '69) at age 45.",
      },
      {
        year: "1970s–2010s",
        title: "Decades of volunteering and community service",
        detail:
          "Volunteers at the State Psychiatric Hospital, the Jewish Home, and Rochester public elementary schools; active at Temple Beth David and the JCC.",
      },
      {
        year: "2021",
        title: "Passing of his wife Judith Jean (Judy)",
        detail: "April 22, 2021 — passed away at age 93 after 70 years of marriage.",
      },
      {
        year: "2023",
        title: "Peaceful passing at age 99",
        detail: "August 3, 2023 (16 Av 5783) in Rochester, New York.",
      },
      {
        year: "Aug 7, 2023",
        title: "Funeral and burial in Rochester",
        detail: "Service at Temples Beth David and Beth El; laid to rest beside Judy at Mount Hope Cemetery.",
      },
    ],
  },
  family: {
    heading: "Family Map",
    intro:
      "Paul (Pinchas) Eissenstat's immediate family as documented in the family tree and official obituaries — four generations bridging Rochester, several U.S. states, and Jerusalem.",
    members: [
      {
        name: "Harry (Hersh) Eissenstat",
        dates: "1895–1962",
        note: "Father. Building contractor who immigrated from Belarus to the United States in 1914 and settled in Rochester.",
      },
      {
        name: "Nellie (Necha) Eissenstat née Rubin",
        dates: "1900–1981",
        note: "Mother. Born in Radoshkovichi, Belarus.",
      },
      {
        name: "Judith Jean (Judy) Eissenstat née Gordon",
        dates: "Sept 2, 1927 – Apr 22, 2021",
        note: "Wife of 70 years (married June 25, 1950). Librarian at Irondequoit High School.",
      },
      {
        name: "Michael Eissenstat",
        note: "Son. Resides in Frederick, MD.",
      },
      {
        name: "Richard (Rick) Eissenstat",
        note: "Son. Married to Rachel (Rochelle) née Pudlowski (granddaughter of Zalman Pudlowski); resides in Jerusalem, Israel.",
      },
      {
        name: "David Eissenstat",
        note: "Son. Married to Brenda; resides in State College, PA.",
      },
      {
        name: "Howard Eissenstat",
        note: "Son. Married to Yasmin; resides in Canton, NY.",
      },
      {
        name: "Siblings",
        note: "Lillian Pace (1925–2011), Prof. Bernard Eissenstat (1927–2024, history professor), and Sylvia Wicker (1932–2018).",
      },
      {
        name: "Grandchildren & Great-Grandchildren",
        note: "10 grandchildren and 7 great-grandchildren at the time of his passing. Six grandchildren are currently linked in the family tree via Rick and Michael: Shoshana, Liora (Teitz), Nechama (Eilon), Devorah Eissenstat, Leah, and Seth Eissenstat.",
      },
    ],
  },
  findings: {
    heading: "Research Findings & Cross-Checks",
    intro: "Each key detail is rated by source strength and corroboration:",
    legend: [
      { grade: "ok", label: "Verified", description: "Primary source or two independent sources" },
      { grade: "prob", label: "Probable / Derived", description: "Single solid source or chronological derivation" },
      { grade: "lead", label: "Lead", description: "Research direction requiring further verification" },
      { grade: "nf", label: "Not Found", description: "Not yet located in open sources" },
    ],
    rows: [
      {
        topic: "Hebrew Name",
        detail: "Pinchas (פנחס)",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Family tradition & family tree",
      },
      {
        topic: "Birth (Gregorian)",
        detail: "January 8, 1924, Rochester, New York",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Brighton Memorial Chapel (August 2023)",
      },
      {
        topic: "Hebrew Birth Date",
        detail: "2 Shevat 5684 — derived from Tuesday, January 8, 1924 (assuming birth before sunset)",
        grade: "prob",
        gradeLabel: "Derived",
        source: "Calendar conversion from verified Gregorian date",
      },
      {
        topic: "Parents & Siblings",
        detail: "Harry (Hersh) Eissenstat & Nellie (Necha) Rubin; family home at 11 Trenaman St.; siblings Lillian, Bernard, and Sylvia",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Family tree; Prof. Bernard Eissenstat obituary (Stillwater News Press)",
      },
      {
        topic: "WWII Service",
        detail: "Left high school early to enlist in the U.S. Army Air Corps; specific unit and rank not yet located",
        grade: "ok",
        gradeLabel: "Verified (partial details)",
        source: "Brighton Memorial Chapel",
      },
      {
        topic: "Marriage & Family",
        detail: "Married Judith Jean (Judy) Gordon on June 25, 1950; 70 years married; 4 sons, 10 grandchildren, 7 great-grandchildren",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Paul (2023) & Judith (2021) obituaries, Brighton Memorial Chapel",
      },
      {
        topic: "Higher Education",
        detail: "B.S., University of Rochester, Class of 1969 (Paul Eissenstat '69), earned at age 45",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Rochester Review (Fall 2023); University of Rochester Alumni In Memoriam",
      },
      {
        topic: "Community & Volunteering",
        detail: "Member of Temple Beth David & Rochester JCC; decades volunteering at the State Psychiatric Hospital, Jewish Home, and public elementary schools",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Brighton Memorial Chapel; Temple Beth David bulletin (May–June 2017)",
      },
      {
        topic: "Death & Burial",
        detail: "August 3, 2023 (16 Av 5783), aged 99; funeral Aug 7, 2023, burial at Mount Hope Cemetery, Rochester",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Brighton Memorial Chapel",
      },
      {
        topic: "Career & Employer",
        detail: "Full-time occupation and employer in Rochester not yet documented in open sources",
        grade: "nf",
        gradeLabel: "Not Found",
        source: "—",
      },
    ],
  },
  deepDives: [
    {
      id: "u-of-r-1969",
      heading: "University of Rochester Degree Verification (1969)",
      intro:
        "The Fall 2023 issue of Rochester Review and the official Alumni In Memoriam page confirm his listing as Paul Eissenstat '69 (B.S.) — a testament to extraordinary perseverance in completing a bachelor's degree at age 45 while working full-time and raising four sons.",
    },
    {
      id: "eissenstat-pudlowski-bridge",
      heading: "The Bridge Between Eissenstat and Pudlowski",
      intro:
        "The marriage of his son Richard (Rick) Eissenstat to Rachel (Rochelle) Pudlowski — granddaughter of Zalman Pudlowski of Bełchatów — directly connects the Rochester Eissenstat branch with the Bełchatów–New York Pudlowski branch and establishes a Jerusalem branch.",
    },
    {
      id: "fourth-generation",
      heading: "Fourth Generation (2021–2023) & Hebrew Birth Date",
      bullets: [
        {
          bold: "Growth of the fourth generation:",
          text: "Comparing Judith's obituary (April 2021 — 10 grandchildren and 5 great-grandchildren) with Paul's obituary (August 2023 — 10 grandchildren and 7 great-grandchildren) documents the birth of two additional great-grandchildren in his final years.",
        },
        {
          bold: "Hebrew birth date (2 Shevat 5684):",
          text: "Derived from Tuesday, January 8, 1924 (assuming birth before sunset). Recommended update to Paul's hebrewBirthDate field in the family tree database.",
        },
      ],
    },
  ],
  openQuestions: {
    heading: "Open Questions for Further Research",
    items: [
      {
        title: "Professional career and employer",
        detail:
          "Where did Paul work full-time in Rochester throughout his career — in local industry such as Kodak or Xerox, in a scientific/engineering field aligned with his B.S., or in a family business?",
      },
      {
        title: "World War II service details",
        detail:
          "Which unit and theater did Paul serve in with the U.S. Army Air Corps (enlistment and discharge dates, rank, and whether he served overseas or stateside)?",
      },
      {
        title: "Completing the remaining 4 grandchildren in the database",
        detail:
          "His obituary lists 10 grandchildren (6 are currently linked in the database via Rick and Michael) — adding the children of David and Howard will complete the branch.",
      },
    ],
    nextStepsHeading: "Next Steps for Verification",
    nextSteps: [
      "Check the 1950 U.S. Census and NARA WWII enlistment records to document his employer and military service details.",
      "Reach out to his sons (Michael, Rick, David, and Howard) for career history, family photographs, and the names of the remaining four grandchildren.",
      "Update the hebrewBirthDate field (2 Shevat 5684) on record eissenstat-paul-1924 in the family tree database.",
    ],
  },
  sources: {
    heading: "Documented Sources & Links",
    items: [
      {
        title: "Brighton Memorial Chapel — Paul Eissenstat Obituary",
        url: "https://brightonmc.com/obituaries/paul-eissenstat/2664/",
        note: "August 2023 · Full biography, birth and death dates, WWII service, volunteering, and burial.",
      },
      {
        title: "Brighton Memorial Chapel — Judith (Judy) Eissenstat Obituary",
        url: "https://brightonmc.com/obituaries/judith-eissenstat/2323/",
        note: "April 2021 · 70 years of marriage, Irondequoit library work, and quoted tribute.",
      },
      {
        title: "Rochester Review (Fall 2023) — In Memoriam",
        url: "http://www.rochester.edu/news/review-pdfs/rr_fall2023.pdf",
        note: "Confirms Paul Eissenstat '69 as a University of Rochester alumnus.",
      },
      {
        title: "University of Rochester — Alumni In Memoriam",
        url: "https://www.rochester.edu/adv/class/memoriam?page=15",
        note: "Official University of Rochester alumni memorial directory.",
      },
      {
        title: "Temple Beth David, Rochester — Synagogue Bulletin (May–June 2017)",
        url: "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf",
        note: "Documents Paul and Judith's community involvement at Temple Beth David.",
      },
      {
        title: "Stillwater News Press — Obituary of his brother Prof. Bernard Eissenstat",
        url: "https://obituaries.stwnewspress.com/obituary/bernard-eissenstat-1090256361",
        note: "Family background on his parents, Rochester family address, and siblings.",
      },
    ],
  },
  footerNote:
    "Documented personal biography for family tree record eissenstat-paul-1924. Core facts are cross-checked against official obituaries, University of Rochester publications, synagogue bulletins, and family tradition. The header illustration is an artistic period-style rendering.",
});
