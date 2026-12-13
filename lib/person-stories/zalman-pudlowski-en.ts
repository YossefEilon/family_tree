import { personStoryDataSchema, type PersonStoryData } from "./types";

export const zalmanPudlowskiStoryEn: PersonStoryData = personStoryDataSchema.parse({
  slug: "zalman-pudlowski",
  personId: "pudlowski-zalman",
  theme: "slate",
  relatedFamilyStoryId: "podlowski",
  hero: {
    imageSrc: "/assets/person-stories/zalman-pudlowski/belchatow-hero.jpg",
    imageAlt:
      "Period-style illustration of a street in the Polish textile town of Bełchatów in the 1920s, showing 'Zalman's Well' water pump, textile factory chimneys, and a lit community library",
    imageCaption:
      "Period-style illustration: an interwar street in Bełchatów featuring 'Zalman's Well,' textile factory chimneys, and the Bund library.",
    badge: "Personal Biography · Tomaszów Mazowiecki → Bełchatów → Vilna → Japan → San Francisco → New York",
    name: "Zalman (David) Pudlowski",
    dates: "Zalman David Pudlowsky · Pudłowski · פּוּדלאָווסקי | Sept 13, 1893, Tomaszów Mazowiecki – June 10, 1970, New York",
    role: 'Son of a Ger Hasidic scholar who became the beloved leader of the Bund and textile workers in Bełchatów, served three terms on the City Council, and gave poor residents "Zalman\'s Well." In September 1939 he escaped a Nazi detention camp through a breach in the fence organized by his son Mendel, survived via Chiune Sugihara\'s transit visa #1981, and sailed from Kobe to San Francisco aboard the SS President Pierce (March 1941).',
    stats: [
      { value: "76", label: "Years of Life (1893–1970)" },
      { value: "2", label: "Children (Hersh Mendel & Rivka)" },
      { value: "#1981", label: "Rescue Visa (Sugihara, 1940)" },
      { value: "16", label: "Documented Sources" },
    ],
  },
  facts: [
    {
      label: "Birth",
      value: "September 13, 1893 (3 Tishrei 5654), Tomaszów Mazowiecki, Poland",
      note: "Verified (SSDI transcription on AncientFaces, Kobe list #262, and San Francisco manifest NARA M1410)",
    },
    {
      label: "Parents",
      value: 'Moshe Eliezer Pudlowski/Tomashever ("Der Tomashever Lamdan," 1872–1942) & Rachel née Glazer (1870–1942)',
      note: "Verified (Rachel Eissenstat testimony + Bełchatów Yizkor Book)",
    },
    {
      label: "Spouse",
      value: "Rachel (Rochel) Pudlowski (born c. 1892 in Piotrków; perished in the Holocaust)",
      note: "Bund activist, teacher at the underground Bund school with Dina Winer, and City Councilor. Photo with daughter Rivka at AJA (MS-361, Box J1, item 87)",
    },
    {
      label: "Public Role",
      value: "Secretary & head of the Bełchatów Bund, Vice President of the Textile Workers Union, City Councilor (3 terms), National Bund Council member",
      note: "Verified (Bełchatów Yizkor Book, pp. 323–357)",
    },
    {
      label: "Rescue & Emigration",
      value: "Flight from Bełchatów (Sept 1939) → Vilna → Sugihara visa #1981 (Aug 19, 1940) → U.S. visitor visa in Moscow (Feb 1941) → Kobe (#262) → SS President Pierce (Mar 14–29, 1941, San Francisco) → New York",
      note: "Verified (Sugihara Visas Archive #1981, NARA M1410 roll 368, JLC sponsorship)",
    },
    {
      label: "Death",
      value: "June 10, 1970 (6 Sivan 5730), New York, USA",
      note: 'Verified (Forverts obituary of June 13, 1970 + SSDI record in the Bronx, NY)',
    },
    {
      label: "Children",
      value: "Hersh Mendel (Mendel) Pudlowski (May 15, 1920 – July 14, 2008) & Rivka (Rivtche) Pudlowski (1922–1944, murdered at Stutthof)",
      note: "Verified (SSDI + family testimony + family tree)",
    },
  ],
  narrative: {
    heading: "Life Story",
    blocks: [
      {
        type: "paragraph",
        text: 'Zalman (David) Pudlowski was born on September 13, 1893 (3 Tishrei 5654) in Tomaszów Mazowiecki, Poland — as confirmed by the San Francisco passenger manifest (which also revealed his middle name, Zalman David Pudlowsky), the Kobe refugee list, and the SSDI — and grew up in the textile town of Bełchatów as the second of four sons of Moshe Eliezer Tomashever and Rachel née Glazer. Known throughout the town as "Der Tomashever Lamdan," his father was a respected Ger Hasid and Torah scholar, and Zalman grew up in a devoutly observant home. Throughout his youth he studied day and night in the Beit Midrash and local yeshiva, absorbing the spiritual intensity of the Ger Hasidic shtiebel. Even decades later, as a secular socialist leader, he recalled the High Holiday prayers with deep reverence:',
      },
      {
        type: "quote",
        text: '"Something exalted and mystical hovered in the air of the Ger Hasidic shtiebel during the High Holidays."',
        attribution: '— Zalman Pudlowski, from his memoir "On the Border of Two Centuries" (Bełchatów Yizkor Book, p. 110)',
      },
      {
        type: "paragraph",
        text: 'Yet alongside the traditional study house, the ideological currents of the era reached the quiet town. In secret, together with his friends Eli Twardowski, Aharon Pinchas Bornstein, and Moshe Shmulevitz, Zalman began reading Haskalah literature and the Hebrew and Yiddish press (Ha-Tsefira, Fraynt). In his essay "On the Border of Two Centuries," he captured the awakening of his generation:',
      },
      {
        type: "quote",
        text: '"On the border of two centuries, the 19th and the 20th, when Jewish life in Eastern Europe was marked by fierce national and social storms — something began to stir in the stagnant marshes that had remained indifferent to Jewish hardship and poverty in Bełchatów."',
        attribution: '— Zalman Pudlowski, "On the Border of Two Centuries" (Bełchatów Yizkor Book, p. 110)',
      },
      {
        type: "paragraph",
        text: 'In 1915 he co-founded the "Kultur" society and the local branch of the Jewish Labor Bund in Bełchatów. Sent to forced labor during World War I, he returned immediately upon his release and rebuilt the movement that became his life\'s work.',
      },
      {
        type: "paragraph",
        text: "Between the two world wars, Zalman Pudlowski became one of the most central, beloved, and influential figures in Jewish Bełchatów. The home he shared with his wife Rachel (Rochel) — a formidable Bund activist in her own right, born in Piotrków and co-founder of the Socialist Artisans Union — served for years as the movement's headquarters and public library.",
      },
      {
        type: "paragraph",
        text: 'As Vice President of the Textile Workers Union, which organized thousands of Jewish and Polish workers, Zalman stood at the forefront of the town\'s labor struggles. His stature peaked during the famous five-month strike of 1932: when Polish police entered the workers\' assembly and expelled Zalman from the hall, the workers rose as one and walked out singing "The Internationale."',
      },
      {
        type: "paragraph",
        text: 'The townspeople repaid his devotion with extraordinary trust, electing him to the Bełchatów City Council for three consecutive terms — in 1925, in 1927, and to a third council alongside his wife Rachel (four of the seven Jewish councilors were Bundists). Zalman broke convention by delivering his inaugural council address in Yiddish, fought for subsidies for the secular Jewish school, championed renaming impoverished Pabianicer Street to I. L. Peretz Street, and secured municipal funding for a public water well and pump for the street\'s poor residents — a lifeline known to Jews and Poles alike as "Zalman\'s Well."',
      },
      {
        type: "paragraph",
        text: 'His influence reached well beyond Bełchatów: in 1928 he was elected to the Piotrków district health fund council, served on the national Bund council in Poland, and in 1937 was awarded a medal in Warsaw by Bund leader Henryk Ehrlich as a top "shock-worker" distributor who achieved a record circulation of 600 copies of the Bund newspaper Folkstsaytung.',
      },
      {
        type: "paragraph",
        text: "When Nazi Germany invaded Poland and entered Bełchatów in September 1939, Zalman was among the first on the occupiers' list of local leaders. He and his nineteen-year-old son Hersh Mendel were arrested immediately and placed in a makeshift detention camp. According to his granddaughter Rachel (Rochelle) Eissenstat, Mendel helped organize a breach in the camp fence, through which father and son narrowly escaped.",
      },
      {
        type: "paragraph",
        text: "From that moment, the family was tragically separated. His wife Rachel, his young daughter Rivka (Rivtche, a Bund youth and anti-Nazi underground activist murdered at Stutthof in 1944), and his parents Moshe Eliezer and Rachel all perished in the Holocaust. Because Zalman was a marked man, the Bund leadership smuggled him north out of Poland. In his historical testimony recorded in Vilna in the winter of 1939–1940 (preserved in the EHRI archive), he recounted his harrowing flight from Bełchatów to Łódź, his arrest for forced labor in Błonie and Warsaw, and his arrival in Vilna.",
      },
      {
        type: "paragraph",
        text: "On August 19, 1940, in Kovno, Zalman received transit visa #1981 from Japanese Consul and Righteous Among the Nations Chiune Sugihara (listed as Zelman Pudlowski, textile clerk). In February 1941 he obtained a U.S. visitor visa at the American consulate in Moscow, crossed the Soviet Union to Japan, and registered with the Kobe community (list #262, p. 49). On March 14, 1941, he sailed from Kobe aboard the SS President Pierce and landed in San Francisco on March 29, 1941 (NARA M1410, roll 368), sponsored by the Jewish Labor Committee (JLC). The manifest lists a cousin in Brooklyn as his destination, while the Kobe list names a relative recorded as \"brother\" named Reiter (6409 Enright Ave, St. Louis, MO) — a key lead toward his wife Rachel's maiden surname. Decades after the war, his son Mendel — who survived through the Polish Army and Siberia and reunited with his father — wrote to Sugihara's son to thank him for saving his father's life.",
      },
      {
        type: "paragraph",
        text: 'In New York, Zalman remained a public servant at heart. According to his Forverts obituary, he worked in a workshop and remained active in the Bund and the Workmen\'s Circle (Arbeter Ring). He aided Bełchatów survivors arriving in America and devoted his later years to writing Yiddish memoirs published in the Bełchatów Yizkor Book ("On the Border of Two Centuries") and Belchatower Bulletin. Yet his heart remained in the destroyed shtetl: eight years after reaching America, he wrote painfully that giant New York was a tragedy for him, and that Bełchatów had been perfect.',
      },
      {
        type: "paragraph",
        text: 'Zalman Pudlowski passed away in New York on June 10, 1970 (6 Sivan 5730, aged 76), and an obituary appeared in the Forverts on June 13, 1970. A decade later, in the August 1980 issue of the Bełchatów landsleit journal in Buenos Aires (Belchatower Bulletin), his posthumous essay "Belchatow, My Shtetl Belchatow" (p. 12 in the original) was published alongside the tenth-anniversary memorial tribute by Shlomo Zitnicki ("Zalman Pudlowski -- On the 10th Anniversary of His Death," p. 32 in the original) and his portrait photograph — testimony to his enduring place in the community\'s memory.',
      },
    ],
    footnote:
      'Methodological note: His birth date (September 13, 1893) is verified by the SSDI (AncientFaces, Bronx), and his birthplace (Tomaszów Mazowiecki) is confirmed by Kobe list #262 and the San Francisco manifest (SS President Pierce, March 29, 1941), resolving the discrepancy in the 1940 Vilna refugee list ("1895, Ostrów Mazowiecka"). His death date (June 10, 1970) is verified by his June 13, 1970 Forverts obituary. The original Polish spelling is Pudłowski (Yiddish: פּוּדלאָווסקי).',
  },
  timeline: {
    heading: "Chronological Timeline",
    events: [
      {
        year: "Sept 13, 1893",
        title: "Born in Tomaszów Mazowiecki, Poland",
        detail: 'Born to Moshe Eliezer ("Der Tomashever Lamdan") and Rachel née Glazer; raised in Bełchatów.',
      },
      {
        year: "1915",
        title: 'Co-founder of "Kultur" and the Bełchatów Bund',
        detail: 'Co-founds the "Kultur" society and the local branch of the Jewish Labor Bund.',
      },
      {
        year: "1914–1918",
        title: "WWI forced labor and rebuilding",
        detail: "Sent to forced labor during World War I; upon release, returns and rebuilds the Bund in Bełchatów.",
      },
      {
        year: "1920",
        title: "Birth of eldest son Hersh Mendel (Mendel)",
        detail: "Birth of his eldest son, Hersh Mendel (Mendel) Pudlowski.",
      },
      {
        year: "1922",
        title: "Birth of daughter Rivka (Rivtche)",
        detail: "Birth of his daughter, Rivka (Rivtche) Pudlowski.",
      },
      {
        year: "1925 / 1927",
        title: 'Three terms on City Council & "Zalman\'s Well"',
        detail:
          'Elected twice consecutively to the Bełchatów City Council, and later to a third term alongside his wife Rachel; secures the public well known as "Zalman\'s Well."',
      },
      {
        year: "1928",
        title: "Piotrków district health fund council",
        detail: "Elected to the Piotrków district health fund council.",
      },
      {
        year: "1932",
        title: "Five-month textile workers' strike",
        detail: "As Vice President of the Textile Workers Union, leads the famous five-month strike in Bełchatów.",
      },
      {
        year: "1937",
        title: "Bund medal in Warsaw",
        detail: "Awarded a medal in Warsaw by Bund leader Henryk Ehrlich for a record distribution of 600 copies of Folkstsaytung.",
      },
      {
        year: "Sept 1939",
        title: "Arrest and escape through the camp fence",
        detail: "Arrested with his son Mendel when German forces enter Bełchatów; escapes through a breach in the fence and is smuggled to Vilna.",
      },
      {
        year: "1939–1940",
        title: "Historical testimony in Vilna",
        detail: "Records a firsthand testimony in Vilna on the destruction of Polish Jewry (preserved in the EHRI archive).",
      },
      {
        year: "1940–1941",
        title: "Sugihara visa #1981 & rescue voyage to San Francisco",
        detail: "Receives transit visa #1981 in Kovno (Aug 19, 1940) and U.S. visitor visa in Moscow (Feb 1941), sails from Kobe (Mar 14, 1941) on the SS President Pierce, and lands in San Francisco (Mar 29, 1941) via JLC sponsorship.",
      },
      {
        year: "1942–1944",
        title: "Loss of family in the Holocaust",
        detail: "His parents Moshe Eliezer and Rachel, wife Rachel, and daughter Rivka perish in the Holocaust (Bełchatów Ghetto, Chełmno, and Stutthof).",
      },
      {
        year: "1951",
        title: "Memoirs published in the Bełchatów Yizkor Book",
        detail: 'Publication of his memoirs ("On the Border of Two Centuries" and others) in the Bełchatów Yizkor Book.',
      },
      {
        year: "June 10, 1970",
        title: "Passing in New York & Forverts obituary",
        detail: "Passed away on 6 Sivan 5730 (June 10, 1970) in New York; obituary published in the Forverts on June 13, 1970.",
      },
    ],
  },
  family: {
    heading: "Family Map",
    intro:
      "Zalman Pudlowski's immediate family as documented in the family tree, the Bełchatów Yizkor Book, and the testimony of his granddaughter Rachel (Rochelle) Eissenstat.",
    members: [
      {
        name: "Moshe Eliezer Pudlowski (Tomashever)",
        dates: "1872–1942",
        note: 'Father. "Der Tomashever Lamdan" — respected Ger Hasid and scholar. Murdered in the Bełchatów Ghetto.',
      },
      {
        name: "Rachel (Rochel) Pudlowski née Glazer",
        dates: "1870–1942",
        note: "Mother. Born in Tomaszów Mazowiecki; murdered at the Chełmno extermination camp.",
      },
      {
        name: "Rachel (Rochel) Pudlowski",
        dates: "born c. 1892",
        note: "Wife. Born in Piotrków; Bund activist, teacher at the underground Bund school with Dina Winer, and City Councilor; photo with Rivka at AJA (MS-361).",
      },
      {
        name: "Hersh Mendel (Mendel) Pudlowski",
        dates: "May 15, 1920 – July 14, 2008",
        note: "Eldest son. Helped organize their escape from the detention camp in September 1939, survived via the Polish Army and Siberia, settled in New York, and was buried in Israel.",
        personId: "pudlowski-hersh-mendel-1920",
      },
      {
        name: "Rivka (Rivtche) Pudlowski",
        dates: "1922–1944",
        note: "Daughter. Bund youth and anti-Nazi underground activist; murdered at Stutthof (corroborated by EHRI link on Mendel's letter).",
      },
      {
        name: "Documented Siblings in the Tree",
        note: "Leah Leib (1891–1942), Elimelech (Melech) Pudlowski (?–May 8, 1972, HaDarom), Leibel Pudlowski (1899–Aug 2, 1972, HaDarom), and Feiga Eisen (1900–1942).",
      },
      {
        name: "Grandchildren (via Mendel)",
        note: "Rachel (Rochelle) Eissenstat (married to Rick Eissenstat, son of Paul Eissenstat, in Jerusalem) and David Lazer.",
      },
    ],
  },
  findings: {
    heading: "Research Findings & Archival Cross-Checks",
    intro: "Each key detail is rated by source strength and corroboration:",
    legend: [
      { grade: "ok", label: "Verified", description: "Primary source, two independent sources, or direct family testimony" },
      { grade: "prob", label: "Cross-Checked / Inferred", description: "Inferred or corroborated from historical records" },
      { grade: "lead", label: "DB Note / Lead", description: "Requires database correction or further verification" },
      { grade: "nf", label: "Not Found", description: "Not yet located in open sources" },
    ],
    rows: [
      {
        topic: "Surname Spelling & Middle Name",
        detail: "Original Polish spelling is Pudłowski and Yiddish פּוּדלאָווסקי; listed as Zalman David Pudlowsky on the San Francisco manifest",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Rachel Eissenstat testimony (Dec 2026); NARA M1410; Sugihara list #1981",
      },
      {
        topic: "Birth Date & Place (Sept 13, 1893)",
        detail: "Sept 13, 1893 (3 Tishrei 5654) in Tomaszów Mazowiecki (resolving the 1940 Vilna list discrepancy: '1895, Ostrów Mazowiecka')",
        grade: "ok",
        gradeLabel: "Verified",
        source: "AncientFaces / SSDI; Kobe list #262; San Francisco manifest",
      },
      {
        topic: "Bund & City Council Leadership",
        detail: 'Co-founder of Bełchatów Bund (1915), Textile Workers Union VP, 3 terms on City Council, "Zalman\'s Well," Henryk Ehrlich medal (1937)',
        grade: "ok",
        gradeLabel: "Verified",
        source: "Bełchatów Yizkor Book (pp. 110–143, 323–357)",
      },
      {
        topic: "Sept 1939 Escape & Vilna Testimony",
        detail: "Arrest and escape with son Mendel through a fence breach; detailed Vilna testimony covering Łódź, forced labor in Błonie and Warsaw",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Rachel Eissenstat testimony; EHRI archive (1939–1940)",
      },
      {
        topic: "Sugihara #1981 & SS President Pierce Manifest",
        detail: "Sugihara visa #1981 (Aug 19, 1940), Moscow U.S. visitor visa (Feb 1941), Kobe #262, sailed Mar 14, 1941 and landed San Francisco Mar 29, 1941 (JLC)",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Sugihara Visas Archive #1981; NARA M1410 roll 368",
      },
      {
        topic: "Death (June 10, 1970) & Forverts Obituary",
        detail: "Died June 10, 1970 (6 Sivan 5730) in New York; Forverts obituary (June 13, 1970) notes workshop trade and Bund / Workmen's Circle activity",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Forverts (June 13, 1970, JPress); SSDI; Belchatower Bulletin (1980)",
      },
      {
        topic: "NY Burial Plot & U.S. Relatives",
        detail: "Workmen's Circle burial plot in NY, identity of Brooklyn cousin, and 'brother' Reiter at 6409 Enright Ave, St. Louis await retrieval",
        grade: "lead",
        gradeLabel: "Archival Lead",
        source: "Kobe list #262; SS President Pierce manifest",
      },
    ],
  },
  deepDives: [
    {
      id: "surname-and-birth",
      heading: "Disambiguation: Tomaszów Birth (1893) vs. Vilna List (1895, Ostrów)",
      bullets: [
        {
          bold: "Original surname & middle name:",
          text: "Per his granddaughter Rachel Eissenstat, the original Polish spelling is Pudłowski and in Yiddish פּוּדלאָווסקי. The FamilySearch index of the San Francisco manifest gives his full name as Zalman David Pudlowsky.",
        },
        {
          bold: "Tomaszów Mazowiecki birth (September 13, 1893):",
          text: "The Kobe list (#262) and San Francisco manifest (March 29, 1941) explicitly record Tomaszów Mazowiecki (c. 1893–1894), matching the SSDI date (Sept 13, 1893) and his parents' residence there. This explains the 1940 Vilna refugee list entry ('1895, Ostrów Mazowiecka') as a clerical error or two-year age reduction.",
        },
      ],
    },
    {
      id: "death-and-1980-bulletin",
      heading: "Death Verification (June 10, 1970), Forverts Obituary & Brothers' Graves in Israel",
      bullets: [
        {
          bold: "Forverts obituary (June 13, 1970) & August 1980 Bulletin:",
          text: 'The Forverts obituary establishes his death on June 10, 1970 and notes he worked in a workshop and remained active in the Bund and Workmen\'s Circle. A decade later, the August 1980 Belchatower Bulletin published his essay "Belchatow, My Shtetl Belchatow" (p. 12) and Shlomo Zitnicki\'s tenth-anniversary tribute (p. 32).',
        },
        {
          bold: "Brothers Elimelech & Leib at HaDarom Cemetery (1972):",
          text: "Evel.co.il records Elimelech's death on May 8, 1972 (24 Iyar 5732, HaDarom Block 3, Area 7, Row 3, Plot 17) and Leib's death on August 2, 1972 (23 Av 5732, HaDarom Block 6, Area 2) — less than three months apart.",
        },
      ],
    },
  ],
  openQuestions: {
    heading: "Open Questions for Further Research",
    items: [
      {
        title: "Forverts obituary scan & exact New York cemetery",
        detail:
          "Retrieve the full June 13, 1970 Forverts obituary scan on JPress to identify the Workmen's Circle cemetery section (Mount Carmel / Mount Lebanon) and list of mourners.",
      },
      {
        title: "U.S. relatives (Reiter in St. Louis & Brooklyn cousin)",
        detail:
          "Inspect the original SS President Pierce manifest scan (NARA M1410, roll 368) and check the 1940 U.S. Census for Reiter at 6409 Enright Ave, St. Louis — a key clue to Rachel's maiden name.",
      },
      {
        title: "AJA (MS-361) & Yad Vashem photos of Rachel & Rivka",
        detail:
          "Order the scan of Ruchla and daughter Rywka Pudlowska (AJA MS-361, Box J1, item 87) and check the Piotrków exhibition photo at Yad Vashem.",
      },
      {
        title: "Completing siblings & Generation 4 (Ujazd 1873/63, Tomaszów 1892/24 & Łowicz)",
        detail:
          "JRI-Poland locates Moshe Eliezer & Ruchla Glajs's marriage in Tomaszów (1892/24), Zalma Dawid's birth (1894/9), and the leading candidate for Moshe Eliezer's birth in Ujazd (1873, Akta 63, microfilm 1,733,564 verified on JewishGen) — alongside Łyszkowice records at AP Warszawa Łowicz and Wolbórz house 131 (Berek 1820 × Hana d. 1851, unmerged).",
      },
    ],
    nextStepsHeading: "Next Steps for Verification",
    nextSteps: [
      "Retrieve the June 13, 1970 Forverts obituary scan (JPress) and file a FOIA request for Zalmen Pudlowski's SS-5 form.",
      "Inspect the SS President Pierce manifest scan (NARA M1410 roll 368) and 1940 Census for 6409 Enright Ave, St. Louis.",
      "Order Ujazd 1873/63 scan (microfilm 1,733,564), Tomaszów 1892/24 marriage, AJA MS-361 Box J1 item 87, and Piotrków archive scans for Wolbórz house 131 & Bełchatów house 265 (p. 110).",
    ],
  },
  sources: {
    heading: "Documented Sources & Links",
    items: [
      {
        title: "Bełchatów Yizkor Book (JewishGen) — pp. 323–357",
        url: "https://jewishgen.org/yizkor/Belchatow/bel323.html",
        note: "History of the Bund in Bełchatów (M. Gliksman) — City Council, Zalman's Well, 1932 strike, and 1937 medal.",
      },
      {
        title: 'Zalman Pudlowski Memoirs (JewishGen) — pp. 110–143 ("On the Border of Two Centuries")',
        url: "https://www.jewishgen.org/yizkor/belchatow/bel110.html",
        note: "Zalman's own Yiddish memoir on the Ger Hasidic shtiebel, Haskalah awakening, and early Bund movement.",
      },
      {
        title: "EHRI Archive — Zalman Pudlowski Vilna Testimony (1939–1940)",
        url: "https://portal.ehri-project.eu/units/il-002820-9932929395104146-990004382290304146",
        note: "Primary testimony describing flight from Bełchatów to Łódź, forced labor in Błonie and Warsaw, and arrival in Vilna at age 46.",
      },
      {
        title: "Sugihara List (Numbered) — Transit Visa #1981",
        url: "https://personal.math.ubc.ca/~bluman/Sugihara_List_numbered_August_27_2021.pdf",
        note: "Lists Zelman Pudlowski (age 47, textile clerk), August 1940.",
      },
      {
        title: "Sugihara List (Alphabetized) — August 1940",
        url: "https://personal.math.ubc.ca/~bluman/Sugihara_List_alphabetized_August_27_2021.pdf",
        note: "Alphabetical cross-check of transit visa #1981.",
      },
      {
        title: "Belchatower Bulletin (Buenos Aires, 1980) — pp. 98–101",
        url: "https://www.jewishgen.org/yizkor/Belchatow2/bel2_098.html",
        note: "Ten-year memorial tribute (August 1980).",
      },
      {
        title: "Belchatower Bulletin (1980) — Photo Index & Portrait",
        url: "https://www.jewishgen.org/yizkor/Belchatow2/bel2_000.html",
        note: "Photo index listing Zalman Pudlowski's portrait.",
      },
      {
        title: "Belchatower Bulletin (August 1980) — Portrait of Zalman Pudlowski (p. 32)",
        url: "https://www.jewishgen.org/yizkor/Belchatow2/belph2_032.html",
        note: "Direct link to his portrait photograph published alongside Shlomo Zitnicki's 10th-anniversary tribute.",
      },
      {
        title: "Bełchatów Yizkor Book (JewishGen) — p. 19",
        url: "https://www.jewishgen.org/yizkor/belchatow/bel019.html",
        note: "Additional mention in the Bełchatów community history.",
      },
      {
        title: "Bełchatów Yizkor Book (JewishGen) — pp. 61–80",
        url: "https://jewishgen.org/yizkor/Belchatow/bel061.html",
        note: "Interwar town life in Bełchatów.",
      },
      {
        title: "Bełchatów Yizkor Book (JewishGen) — p. 391",
        url: "https://jewishgen.org/yizkor/Belchatow/bel391.html",
        note: "Leib Pudlowski's testimony on the persecution of Rachel and Rivka and Rachel's teaching with Dina Winer.",
      },
      {
        title: "Family Testimony — Rachel (Rochelle) Eissenstat (December 2026)",
        note: "Documented testimony from his granddaughter regarding the fence-breach escape, Pudłowski spelling, and family lineage.",
      },
      {
        title: "Sugihara Visas Archive #1981 & San Francisco Manifest (SS President Pierce, NARA M1410)",
        url: "https://sugiharavisas.org/register/1981",
        note: "Records middle name (Zalman David Pudlowsky), Tomaszów Mazowiecki, Moscow (Feb 1941), Kobe #262 (Reiter in St. Louis), and San Francisco arrival Mar 29, 1941.",
      },
      {
        title: "AncientFaces / SSDI Transcription — Zalman Pudlowski (Sept 13, 1893)",
        url: "https://www.ancientfaces.com/surname/pudlowski-family-history/731472",
        note: "Exact birth date (September 13, 1893) and death in the Bronx, New York (June 1970).",
      },
      {
        title: "Forverts Newspaper (June 13, 1970, JPress) — Zalman Pudlowski Obituary",
        note: "Confirms death date (June 10, 1970), workshop trade, and Bund / Workmen's Circle activity.",
      },
      {
        title: "AJA (MS-361, Box J1, item 87) & Evel.co.il Burial Index (Elimelech & Leib, 1972)",
        url: "http://collections.americanjewisharchives.org/ms/ms0361/ms0361j.html",
        note: "Photo of Ruchla and daughter Rywka at AJA; graves of Elimelech (May 8, 1972) and Leib (Aug 2, 1972) at HaDarom Cemetery.",
      },
    ],
  },
  footerNote:
    "Documented personal biography for family tree record pudlowski-zalman. Core facts are cross-checked against the Bełchatów Yizkor Book, EHRI archive, Sugihara visa lists (#1981), SS President Pierce manifest (NARA M1410), Forverts obituary (June 13, 1970), SSDI, and granddaughter testimony. The header illustration is an artistic period-style rendering.",
});
