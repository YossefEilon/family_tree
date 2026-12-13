import { personStoryDataSchema, type PersonStoryData } from "./types";

export const hershMendelPudlowskiStoryEn: PersonStoryData = personStoryDataSchema.parse({
  slug: "hersh-mendel-pudlowski",
  personId: "pudlowski-hersh-mendel-1920",
  theme: "slate",
  relatedFamilyStoryId: "podlowski",
  hero: {
    imageSrc: "/assets/person-stories/hersh-mendel-pudlowski/siberia-letter-hero.jpg",
    imageAlt:
      "Period-style illustration of Hersh Mendel Pudlowski's survival and memory journey: a steam train crossing snowy Siberian forests alongside a handwritten letter and fountain pen on a sunlit desk",
    imageCaption:
      "Period-style illustration: the train journey into Siberian exile and the letters of remembrance he wrote in America.",
    badge: "Personal Biography · Bełchatów, Poland → Siberia → New York → Israel",
    name: "Hersh Mendel (Mendel) Pudlowski",
    dates: "May 15, 1920 – July 14, 2008 (27 Iyar 5680 – 11 Tammuz 5768)",
    role: "Son of Bund leaders Zalman and Rachel Pudlowski and father of Rachel (Rochelle) Eissenstat. In September 1939 he helped organize a breach in the fence of a Nazi detention camp in Bełchatów through which he escaped with his father — a breakout that enabled Zalman's rescue via Sugihara Visa #1981. He fought in the Polish Army, survived exile in Siberia, built a new home in New York, and was laid to rest in Israel.",
    stats: [
      { value: "88", label: "Years of Life (1920–2008)" },
      { value: "2", label: "Children (Rachel [Rochelle] & David Lazer)" },
      { value: "1939", label: "Turning Point · Fence Escape & Polish Army" },
      { value: "9", label: "Documented Sources" },
    ],
  },
  facts: [
    {
      label: "Birth",
      value: "May 15, 1920 (27 Iyar 5680), Poland (Bełchatów or Piotrków, his mother's hometown)",
      note: "Verified (SSDI transcription on AncientFaces + direct testimony of daughter Rachel Eissenstat)",
    },
    {
      label: "Parents",
      value: "Zalman (David) Pudlowski (Sept 13, 1893 – June 10, 1970) & Rachel (Rochel) Pudlowski (c. 1892–perished in the Holocaust)",
      note: "Verified (Bełchatów Yizkor Book + SSDI + Forverts + family tree)",
    },
    {
      label: "Sister",
      value: "Rivka (Rivche) Pudlowski (1922–1944, murdered at Stutthof)",
      note: "Verified (Bełchatów Yizkor Book + EHRI Stutthof link on Mendel's letter + family testimony)",
    },
    {
      label: "Education & Youth",
      value: "Secular Yiddish Folkshule and SKIF youth movement in Bełchatów; Yiddish boys' gymnasium in Piotrków",
      note: "Verified (daughter Rachel's testimony + Yizkor Book p. 341; YIVO Yugfor #532 lead from 1939)",
    },
    {
      label: "World War II",
      value:
        "Escaped Nazi detention camp in Bełchatów (September 1939), served in the Polish Army, captured as POW and exiled to Siberia until the end of the war",
      note: "Verified (testimony of daughter Rachel Eissenstat, December 2026)",
    },
    {
      label: "Spouse & Children",
      value: "Chana Pearl née Friedman (Nov 20, 1923, Łódź – Aug 30, 1998, Milwaukee); children: Rachel (Rochelle) Eissenstat and David Lazer",
      note: "Verified (Jewish Museum Milwaukee + SS-5 + family tree)",
    },
    {
      label: "Death & Burial",
      value: "July 14, 2008 (11 Tammuz 5768; SSDI: July 13 after sunset), aged 88 · Burial: Israel",
      note: "Verified (family headstone photo + family testimony)",
    },
  ],
  narrative: {
    heading: "Life Story",
    blocks: [
      {
        type: "paragraph",
        text: "Hersh Mendel (Mendel) Pudlowski was born on May 15, 1920 (27 Iyar 5680, per the SSDI) in Poland — in Bełchatów or Piotrków, his mother's hometown — as the eldest child of Zalman and Rachel (Rochel) Pudlowski, two of the foremost figures in the Bund movement and the Bełchatów City Council. He grew up alongside his younger sister Rivka (Rivche, born 1922) in a home that effectively served as the movement's headquarters and a bustling public library.",
      },
      {
        type: "paragraph",
        text: "As a boy, Mendel attended the secular Jewish Folkshule in Bełchatów and was active in the Bund's SKIF youth movement. He later studied at a secular Yiddish boys' gymnasium in Piotrków — an institution that gave students not only a broad general education and rich Yiddish culture, but also basic military training in discipline and marksmanship. That training would prove decisive for his own fate and his father's in September 1939.",
      },
      {
        type: "paragraph",
        text: "When Nazi Germany invaded Poland and German forces entered Bełchatów in September 1939, 19-year-old Mendel was at his parents' home. Arriving with a prepared list of potential resistance leaders, the Germans immediately arrested Zalman and Mendel and placed them in a makeshift detention camp. With extraordinary courage and resourcefulness, Mendel helped organize a breach in the camp fence through which he, his father, and other prisoners escaped. That breakout was the fateful turning point that enabled the Bund to smuggle Zalman out of Poland to Lithuania — and from there to Chiune Sugihara's rescue Visa #1981.",
      },
      {
        type: "paragraph",
        text: "Mendel's own path was no less harrowing. Immediately after escaping, he joined his unit in the Polish Army and fought until Poland's surrender roughly three weeks after the German-Soviet invasion. In captivity came a decisive twist of fate: the Germans, not taking time to separate Jewish soldiers from among the Polish POWs, loaded the prisoners onto trains and transferred them to the Soviet side. The Soviets deported them to Siberia — and there, amid harsh conditions thousands of kilometers from the gas chambers, Mendel survived until the end of the war. (Bund sources also note his and his sister Rivka's underground activity; his mother Rachel, sister Rivka, and grandparents perished in the Holocaust.)",
      },
      {
        type: "paragraph",
        text: 'After the war, Mendel reunited with his father Zalman and settled in New York, where he built a family with his wife Chana Pearl née Friedman (Nov 20, 1923, Łódź – Aug 30, 1998, Milwaukee — her Łódź birth is independently verified by both her SS-5 and the Jewish Museum Milwaukee index); together they had two children, Rachel (Rochelle) and David Lazer. Around 1950, Mendel sent a three-page letter to the Yiddish newspaper Forverts for its "My New Home America" contest — a rare personal document preserved in the Yad Vashem Archives (O.22/5595116) and indexed on EHRI under the keyword Stutthof camp, serving as early corroboration of his sister Rivka\'s fate.',
      },
      {
        type: "quote",
        text: '"Where are our cousins?"',
        attribution:
          "— The question from his daughter Rachel that prompted Mendel to write his memoir in the Belchatower Bulletin (August 1980, pp. 98–101)",
      },
      {
        type: "paragraph",
        text: 'Decades after the war, Mendel closed a deeply moving circle by corresponding with the son of Japanese diplomat and Righteous Among the Nations Chiune Sugihara, personally thanking him for his father\'s heroism in saving Zalman. In 1980, a decade after Zalman\'s passing, Mendel published a poignant personal memoir in the Belchatower Bulletin in response to his daughter Rachel\'s innocent question: "Where are our cousins?"',
      },
      {
        type: "paragraph",
        text: "Hersh Mendel Pudlowski passed away on 11 Tammuz 5768 (July 14, 2008) at age 88, and was laid to rest in Israel — the land where his daughter Rachel made her home in Jerusalem with her husband Richard (Rick) Eissenstat.",
      },
      {
        type: "photo",
        src: "/assets/person-stories/hersh-mendel-pudlowski/tombstone.jpg",
        alt: "Tombstone of Hersh Mendel son of Zalman and Rachel Pudlowski in Israel",
        caption:
          'Tombstone of Hersh Mendel Pudlowski in Israel: "Here lies Hersh Mendel son of Zalman and Rachel z\\"l Pudlowski · Beloved and devoted husband, father, and grandfather · Passed away 11 Tammuz 5768 · 1920–2008."',
      },
    ],
    footnote:
      "Methodological note: Hersh Mendel Pudlowski's biography is cross-checked against direct testimony from his daughter Rachel (Rochelle) Eissenstat (December 7, 2026), the Bełchatów Yizkor Book, the Belchatower Bulletin (August 1980), Yad Vashem Archives file O.22/5595116, and his family headstone in Israel.",
  },
  timeline: {
    heading: "Chronological Timeline",
    events: [
      {
        year: "May 15, 1920",
        title: "Birth in Poland (27 Iyar 5680)",
        detail: "Born in Poland (Bełchatów or Piotrków) to Bund leaders Zalman and Rachel Pudlowski.",
      },
      {
        year: "1920s–1930s",
        title: "Folkshule, SKIF & Piotrków Gymnasium",
        detail:
          "Educated at the Yiddish Folkshule and SKIF youth movement in Bełchatów, and attended a Yiddish boys' gymnasium in Piotrków that included basic military training.",
      },
      {
        year: "September 1939",
        title: "Fence Breakout from Bełchatów Detention Camp",
        detail:
          "Arrested with his father Zalman when German troops entered Bełchatów; helped organize a breach in the camp fence through which both escaped.",
      },
      {
        year: "Autumn 1939",
        title: "Polish Army Service & Transfer to Soviet Side",
        detail:
          "Joined his Polish Army unit until Poland's surrender; captured by German forces and sent by train to the Soviet zone.",
      },
      {
        year: "1939–1945",
        title: "Exile & Survival in Siberia",
        detail: "Deported by the Soviets to Siberia, where he survived until the end of World War II.",
      },
      {
        year: "c. 1950",
        title: 'New York & "My New Home America" Letter',
        detail:
          'Settled in New York with his wife Chana Pearl née Friedman; wrote a 3-page letter to Forverts for the "My New Home America" contest (Yad Vashem Archives O.22/5595116).',
      },
      {
        year: "August 1980",
        title: "Memoir Published in Belchatower Bulletin",
        detail:
          'Published a personal memoir in the Bełchatów survivors\' journal answering his daughter Rachel\'s question: "Where are our cousins?"',
      },
      {
        year: "Aug 30, 1998",
        title: "Passing of His Wife Chana Pearl in Milwaukee",
        detail: "Death of his wife Chana Pearl née Friedman (born November 20, 1923 in Łódź).",
      },
      {
        year: "July 14, 2008",
        title: "Passing at Age 88 & Burial in Israel",
        detail: "11 Tammuz 5768 (July 14, 2008) — passed away at age 88 and was buried in Israel.",
      },
    ],
  },
  family: {
    heading: "Family Map",
    intro:
      "Immediate family of Hersh Mendel (Mendel) Pudlowski from the family tree, Bełchatów Yizkor Book, and testimony of his daughter Rachel (Rochelle) Eissenstat.",
    members: [
      {
        name: "Zalman (David) Pudlowski",
        dates: "Sept 13, 1893 – June 10, 1970",
        note: "Father. Bund leader and Bełchatów City Councilor; escaped the detention camp with Mendel in 1939, saved via Sugihara Visa #1981, and sailed aboard the SS President Pierce.",
        personId: "pudlowski-zalman",
      },
      {
        name: "Rachel (Rochel) Pudlowski",
        dates: "c. 1892–perished in the Holocaust",
        note: "Mother. Born in Piotrków, Bełchatów City Councilor and Bund activist; perished in the Holocaust.",
      },
      {
        name: "Rivka (Rivche) Pudlowski",
        dates: "1922–1944",
        note: "Younger sister. Bund youth activist and anti-Nazi underground member, murdered at Stutthof (corroborated by EHRI link on Mendel's letter).",
      },
      {
        name: "Chana Pearl Pudlowski née Friedman",
        dates: "Nov 20, 1923 – Aug 30, 1998",
        note: "Wife in New York and mother of his children; born in Łódź (verified by Jewish Museum Milwaukee & SS-5).",
      },
      {
        name: "Rachel (Rochelle) Eissenstat",
        note: "Daughter. Married Richard (Rick) Eissenstat (son of Paul Eissenstat) and made Aliyah to Jerusalem.",
      },
      {
        name: "David Lazer",
        note: "Son of Hersh Mendel.",
      },
    ],
  },
  findings: {
    heading: "Research Findings & Archival Cross-Checks",
    intro: "Each key detail is rated by source strength and archival corroboration:",
    legend: [
      { grade: "ok", label: "Verified", description: "Primary/archival source or direct family testimony" },
      { grade: "prob", label: "Probable", description: "Single reliable source or well-founded inference" },
      { grade: "lead", label: "Lead", description: "Research direction requiring further verification" },
      { grade: "nf", label: "Not Found", description: "Not yet located in open sources" },
    ],
    rows: [
      {
        topic: "Birth Date & Birthplace",
        detail: "May 15, 1920 (27 Iyar 5680), Poland (Bełchatów or Piotrków, his mother's hometown)",
        grade: "ok",
        gradeLabel: "Verified",
        source: "AncientFaces / SSDI; Testimony of daughter Rachel Eissenstat (Dec 7, 2026)",
      },
      {
        topic: "Surname Spelling",
        detail: "Polish: Pudłowski; Yiddish: פּוּדלאָווסקי",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Testimony of daughter Rachel Eissenstat (Dec 7, 2026)",
      },
      {
        topic: "Education & Training in Poland",
        detail: "Folkshule and SKIF in Bełchatów; Yiddish boys' gymnasium in Piotrków including basic military training",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Daughter Rachel's testimony; Bełchatów Yizkor Book p. 341",
      },
      {
        topic: "1939 Escape, Polish Army & Siberia",
        detail: "Organized a fence breach at the Bełchatów detention camp in Sept 1939 with his father; fought in the Polish Army, captured and exiled to Siberia",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Direct testimony of daughter Rachel Eissenstat (Dec 2026)",
      },
      {
        topic: 'Forverts Letter (c. 1950) & Stutthof Link',
        detail: 'Mecker Collection, signature O.22 / 5595116, indexed on EHRI under keyword Stutthof camp (ehri_terms-843) — early independent corroboration of his sister Rivka\'s fate',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Yad Vashem Archives / EHRI (Mecker Collection, O.22 / 5595116)",
      },
      {
        topic: "Memoir Article (August 1980)",
        detail: 'His August 1980 article is titled "A recollection of the People\'s School of Belchatow" (original p. 25 / JewishGen pp. 98–101), answering daughter Rachel\'s question "Where are our cousins?"',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Belchatower Bulletin, August 1980 (JewishGen)",
      },
      {
        topic: "Death & Burial",
        detail: "11 Tammuz 5768 (July 14, 2008; SSDI lists July 13 due to passing after sunset); buried in Israel",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Family headstone photo; SSDI; daughter Rachel's testimony",
      },
      {
        topic: "Siberian Camps & Route to New York",
        detail: "Specific Siberian camps/settlements (1939–1945) and postwar emigration records to the U.S. not yet located",
        grade: "nf",
        gradeLabel: "Not Found",
        source: "—",
      },
      {
        topic: "YIVO Youth Autobiography (Piotrków, 1939)",
        detail: "Entry Yugfor #532 (Summary #200, folder 3876) under Pudlowski from Piotrków — possibly authored by Hersh Mendel as a gymnasium student, Rivka, or a relative",
        grade: "lead",
        gradeLabel: "Archival Lead",
        source: "YIVO Index / Yugfor #532 (1939)",
      },
    ],
  },
  deepDives: [
    {
      id: "death-date-sunset-2008",
      heading: "Reconciling the Date of Death (July 13 vs. 14, 2008)",
      intro:
        "The Social Security Death Index (SSDI) lists July 13, 2008, whereas the headstone and family record give the Hebrew date 11 Tammuz 5768 (July 14, 2008) — a natural difference explained by passing after sunset on the evening of July 13.",
    },
    {
      id: "yad-vashem-forverts-letter",
      heading: 'The Forverts Letter in Yad Vashem Archives (Mecker Collection, O.22 / 5595116)',
      intro:
        'The 3-page letter Mendel wrote around 1950 is preserved in the Mecker Collection at Yad Vashem Archives and cataloged on EHRI under signature O.22 / 5595116, with the official description: "Letter written by the Holocaust survivor Hersh Pudlowski in New York to the New York Forverts editorial board on his new home in the United States."',
    },
    {
      id: "spelling-note",
      heading: "Original Surname Spelling",
      bullets: [
        {
          bold: "Original spelling:",
          text: "According to his daughter Rachel Eissenstat (December 7, 2026), the original Polish spelling is Pudłowski and the Yiddish spelling is פּוּדלאָווסקי.",
        },
      ],
    },
  ],
  openQuestions: {
    heading: "Open Questions for Further Research",
    items: [
      {
        title: "Exact Birthplace (May 15, 1920) & Author of Yugfor #532",
        detail:
          "Was Mendel born in Bełchatów or Piotrków, and was the 1939 youth autobiography (YIVO Yugfor #532, folder 3876) written by him?",
      },
      {
        title: "Siberian Exile & Postwar Route West (1939–1948)",
        detail:
          "In which camps or settlements in Siberia was Mendel held, and how did he travel from Poland/USSR to New York after the war?",
      },
      {
        title: "Correspondence with Sugihara's Son & Forverts Letter",
        detail:
          "Can a digital copy of the Yad Vashem letter (O.22/5595116) be requested, and can the letters exchanged with the Sugihara family be located?",
      },
    ],
    nextStepsHeading: "Next Steps for Verification",
    nextSteps: [
      "Request digital scans of file O.22/5595116 from Yad Vashem Archives and Yugfor #532 (folder 3876) from YIVO.",
      "Search DP records (ITS Arolsen / JDC), U.S. ship manifests (1946–1950), and file FOIA requests for the SS-5 forms of Hersz Pudlowski and Chana Pearl Pudlowski.",
      "Check family archives for the thank-you correspondence with Chiune Sugihara's son and exact Israeli burial plot.",
    ],
  },
  sources: {
    heading: "Documented Sources & Links",
    items: [
      {
        title: "Bełchatów Yizkor Book — pp. 323–357 (p. 341)",
        url: "https://jewishgen.org/yizkor/Belchatow/bel323.html",
        note: "JewishGen · Documentation of Bund youth, SKIF, and underground activity in Bełchatów.",
      },
      {
        title: "Belchatower Bulletin (August 1980) — pp. 98–101",
        url: "https://www.jewishgen.org/yizkor/Belchatow2/bel2_098.html",
        note: 'Mendel Pudlowski\'s personal memoir ("A recollection of the People\'s School of Belchatow," original p. 25) answering his daughter Rachel\'s question: "Where are our cousins?".',
      },
      {
        title: "Belchatower Bulletin (1980) — Full Table of Contents",
        url: "https://www.jewishgen.org/yizkor/Belchatow2/belchatow2.html",
        note: "JewishGen · Complete table of contents of the Bełchatów landsleit journal.",
      },
      {
        title: "Yad Vashem Archives / EHRI — Mecker Collection, Signature O.22 / 5595116",
        url: "https://portal.ehri-project.eu/keywords/ehri_terms-904?dlid=sh?dlid=sh&page=147&sort=score",
        note: 'Direct EHRI record link for the 3-page letter written by Hersh Pudlowski in New York to the Forverts editorial board ("Letter written by the Holocaust survivor Hersh Pudlowski...").',
      },
      {
        title: "Direct Family Testimony of Daughter Rachel (Rochelle) Eissenstat (Dec 7, 2026)",
        note: "Firsthand account of the Piotrków gymnasium, 1939 fence escape, Siberia, Sugihara correspondence, and original Pudłowski spelling.",
      },
      {
        title: "Family Headstone Photograph in Israel & SSDI (AncientFaces)",
        url: "https://www.ancientfaces.com/surname/pudlowski-family-history/731472",
        note: "Verification of birth date (May 15, 1920), Hebrew death date (11 Tammuz 5768 / July 14, 2008; SSDI: July 13), and burial in Israel.",
      },
      {
        title: "Jewish Museum Milwaukee — Łódź Birth Verification for Chana Pearl (Nov 20, 1923)",
        url: "https://jewishmuseummilwaukee.org/death-burials/page/29/?letter=p",
        note: "Second independent verification (alongside SS-5) that his wife Chana Pearl was born in Łódź on November 20, 1923 and died August 30, 1998.",
      },
      {
        title: "YIVO Archive — Youth Autobiography Index (Yugfor #532, Piotrków 1939)",
        url: "https://forum.j-roots.info/download/file.php?id=58793",
        note: "Entry for Pudlowski, Piotrków Trybunalski (Summary #200, folder 3876) — open archival lead.",
      },
      {
        title: "EHRI Portal — Keyword 'Stutthof camp' on File O.22/5595116",
        url: "https://portal.ehri-project.eu/keywords/ehri_terms-843?dlid=nld?dlid%3Dnld?dlid%3Dnld?dlid%3Dnld&lang=eng&page=155&sort=detail",
        note: "Links Hersh Mendel's letter to Stutthof camp (fate of his sister Rivka).",
      },
    ],
  },
  footerNote:
    "Documented biography for record pudlowski-hersh-mendel-1920 in the family tree. All key facts are cross-checked against direct testimony from his daughter Rachel Eissenstat, the Bełchatów Yizkor Book, the Belchatower Bulletin (1980), Yad Vashem Archives (O.22/5595116), and his headstone in Israel. The hero artwork is a period-style illustration.",
});
