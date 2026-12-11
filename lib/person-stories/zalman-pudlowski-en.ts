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
    badge: "Personal Biography · Bełchatów, Poland → Vilna → Japan → New York",
    name: "Zalman Pudlowski",
    dates: "Zalman Pudlowski · Pudłowski · פּוּדלאָווסקי | c. 1893, Bełchatów, Poland – c. 1970, New York",
    role: "Son of a Ger Hasidic scholar who became the beloved leader of the Bund and textile workers in Bełchatów, served three terms on the City Council, and gave poor residents 'Zalman's Well.' In September 1939 he escaped a Nazi detention camp through a breach in the fence organized by his son Mendel, survived via Chiune Sugihara's transit visa #1981, and memorialized his destroyed hometown in exile.",
    stats: [
      { value: "~77", label: "Years of Life (c. 1893–1970)" },
      { value: "2", label: "Children (Hersh Mendel & Rivka)" },
      { value: "#1981", label: "Rescue Visa (Chiune Sugihara, 1940)" },
      { value: "12", label: "Documented Sources" },
    ],
  },
  facts: [
    {
      label: "Birth",
      value: "c. 1893, Bełchatów, Poland",
      note: "Cross-checked from age 46 in his Vilna testimony (1939–1940) and age 47 on the Sugihara visa list (August 1940)",
    },
    {
      label: "Parents",
      value: 'Moshe Eliezer Pudlowski/Tomashever ("Der Tomashever Lamdan," 1872–1942) & Rachel née Glazer (1870–1942)',
      note: "Verified (Rachel Eissenstat testimony + Bełchatów Yizkor Book)",
    },
    {
      label: "Spouse",
      value: "Rachel (Rochel) Pudlowski (born c. 1892 in Piotrków; perished in the Holocaust)",
      note: "Prominent Bund activist and Bełchatów City Councilor. Verified (Bełchatów Yizkor Book, pp. 323–357)",
    },
    {
      label: "Public Role",
      value: "Secretary & head of the Bełchatów Bund, Vice President of the Textile Workers Union, City Councilor (3 terms), National Bund Council member",
      note: "Verified (Bełchatów Yizkor Book, pp. 323–357)",
    },
    {
      label: "Rescue & Emigration",
      value: "Flight from Bełchatów in Sept 1939 → Vilna → Sugihara transit visa #1981 (Aug 1940) → USSR & Japan → New York",
      note: "Verified (EHRI archive, Sugihara list, family testimony)",
    },
    {
      label: "Death",
      value: "c. 1970, New York, USA",
      note: "Inferred from the 10-year memorial tribute published in the Bełchatów landsleit bulletin in August 1980",
    },
    {
      label: "Children",
      value: "Hersh Mendel (Mendel) Pudlowski (1920–2008) & Rivka (Rivtche) Pudlowski (1922–1944, murdered at Stutthof)",
      note: "Verified (family testimony + family tree)",
    },
  ],
  narrative: {
    heading: "Life Story",
    blocks: [
      {
        type: "paragraph",
        text: 'Zalman Pudlowski was born around 1893 in the textile town of Bełchatów, Poland, the second of four sons of Moshe Eliezer Tomashever and Rachel née Glazer. Known throughout the town as "Der Tomashever Lamdan," his father was a respected Ger Hasid and Torah scholar, and Zalman grew up in a devoutly observant home. Throughout his youth he studied day and night in the Beit Midrash and local yeshiva, absorbing the spiritual intensity of the Ger Hasidic shtiebel. Even decades later, as a secular socialist leader, he recalled the High Holiday prayers with deep reverence:',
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
        text: "In August 1940, at age 47, Zalman received transit visa #1981 from Japanese Consul and Righteous Among the Nations Chiune Sugihara (listed as Zelman Pudlowski, textile clerk, with his departure documented via the port of Yokohama to a North American destination). With this visa he crossed the Soviet Union, sailed from Yokohama to North America, and reached safety in New York. Decades after the war, his son Mendel — who survived through the Polish Army and Siberia and reunited with his father — wrote to Sugihara's son to thank him for saving his father's life.",
      },
      {
        type: "paragraph",
        text: 'In New York, Zalman remained a public servant at heart. He aided Bełchatów survivors arriving in America and devoted his later years to writing Yiddish memoirs published in the Bełchatów Yizkor Book ("On the Border of Two Centuries") and Belchatower Bulletin. Yet his heart remained in the destroyed shtetl: eight years after reaching America, he wrote painfully that giant New York was a tragedy for him, and that Bełchatów had been perfect.',
      },
      {
        type: "paragraph",
        text: 'Zalman Pudlowski passed away in New York around 1970 (likely around August 1970). A decade later, in the August 1980 issue of the Bełchatów landsleit journal in Buenos Aires (Belchatower Bulletin), his posthumous essay "Belchatow, My Shtetl Belchatow" (p. 12 in the original) was published alongside the tenth-anniversary memorial tribute by Shlomo Zitnicki ("Zalman Pudlowski -- On the 10th Anniversary of His Death," p. 32 in the original) and his portrait photograph — testimony to his enduring place in the community\'s memory.',
      },
    ],
    footnote:
      "Methodological note: His birth year (c. 1893) is cross-checked from his recorded ages in the Vilna testimony (46) and the Sugihara visa list (47). His death year (c. 1970) is inferred from the ten-year memorial article in Belchatower Bulletin (August 1980). The original Polish spelling is Pudłowski (Yiddish: פּוּדלאָווסקי).",
  },
  timeline: {
    heading: "Chronological Timeline",
    events: [
      {
        year: "c. 1893",
        title: "Born in Bełchatów, Poland",
        detail: 'Born to Moshe Eliezer ("Der Tomashever Lamdan") and Rachel née Glazer.',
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
        year: "Aug 1940",
        title: "Sugihara visa #1981 and rescue journey",
        detail: "Receives transit visa #1981 from Chiune Sugihara and travels via the Soviet Union and Japan to New York.",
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
        year: "c. 1970",
        title: "Passing in New York",
        detail: "Passed away in New York (inferred from the ten-year memorial article published in Belchatower Bulletin in August 1980).",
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
        note: "Wife. Born in Piotrków; Bund activist, co-founder of the Socialist Artisans Union, and Bełchatów City Councilor; perished in the Holocaust.",
      },
      {
        name: "Hersh Mendel (Mendel) Pudlowski",
        dates: "1920 – July 14, 2008",
        note: "Eldest son. Helped organize their escape from the detention camp in September 1939, survived via the Polish Army and Siberia, settled in New York, and was buried in Israel.",
        personId: "pudlowski-hersh-mendel-1920",
      },
      {
        name: "Rivka (Rivtche) Pudlowski",
        dates: "1922–1944",
        note: "Daughter. Bund youth and anti-Nazi underground activist; murdered at Stutthof.",
      },
      {
        name: "Documented Siblings in the Tree",
        note: "Leah Leib (1891–1942), Elimelech (Melech) Pudlowski, Leibel Pudlowski (1899 – before 1980), and Feiga Eisen.",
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
      { grade: "ok", label: "Verified", description: "Primary source or two independent sources" },
      { grade: "prob", label: "Cross-Checked / Inferred", description: "Inferred or corroborated from historical records" },
      { grade: "lead", label: "DB Note / Lead", description: "Requires database correction or further verification" },
      { grade: "nf", label: "Not Found", description: "Not yet located in open sources" },
    ],
    rows: [
      {
        topic: "Surname Spelling",
        detail: "Original Polish spelling is Pudłowski and Yiddish פּוּדלאָווסקי (not Podlowski); listed as Zelman Pudlowski on Sugihara list #1981",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Rachel Eissenstat testimony (Dec 2026); Sugihara list #1981",
      },
      {
        topic: "Birth Year (c. 1893)",
        detail: "No surviving birth certificate, but two independent records agree: age 46 in Vilna testimony (1939–1940) and age 47 on Sugihara list (Aug 1940)",
        grade: "prob",
        gradeLabel: "Cross-Checked",
        source: "EHRI archive (Vilna testimony); Sugihara list (August 1940)",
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
        topic: "Sugihara Visa #1981",
        detail: "Transit visa #1981 (August 1940) issued by Chiune Sugihara, listed as Zelman Pudlowski, textile clerk; departure documented via Yokohama port to a North American destination",
        grade: "ok",
        gradeLabel: "Verified",
        source: "Sugihara Lists (numbered & alphabetized)",
      },
      {
        topic: "Death Year (c. 1970) & August 1980 Issue",
        detail: 'In the August 1980 Belchatower Bulletin (Buenos Aires), his posthumous essay "Belchatow, My Shtetl Belchatow" (original p. 12) was published alongside the 10th-anniversary tribute by Shlomo Zitnicki ("Zalman Pudlowski -- On the 10th Anniversary of His Death," original p. 32) and his portrait',
        grade: "prob",
        gradeLabel: "Inferred",
        source: "Belchatower Bulletin, Buenos Aires (August 1980, original pp. 12 & 32 / JewishGen pp. 98–101)",
      },
      {
        topic: "Arrival Manifest & NY Burial",
        detail: "Ship manifest (1940/1941), exact New York residential address, and burial plot have not yet been located",
        grade: "nf",
        gradeLabel: "Not Found",
        source: "—",
      },
    ],
  },
  deepDives: [
    {
      id: "surname-and-birth",
      heading: "Original Surname Spelling & Birth Year Cross-Check (c. 1893)",
      bullets: [
        {
          bold: "Original surname spelling:",
          text: "Per his granddaughter Rachel Eissenstat (December 2026), the original Polish spelling is Pudłowski and in Yiddish פּוּדלאָווסקי (not Podlowski). On Sugihara's list (#1981), his name appears with a slight spelling variation as Zelman Pudlowski.",
        },
        {
          bold: "Birth year cross-check (c. 1893):",
          text: "Although no birth certificate survives, two independent primary documents corroborate ~1893 precisely: age 46 in his Vilna testimony (1939–1940) and age 47 on the Sugihara visa list (August 1940).",
        },
      ],
    },
    {
      id: "death-and-1980-bulletin",
      heading: "Estimated Death Year (c. 1970) & August 1980 Bulletin",
      bullets: [
        {
          bold: "Shlomo Zitnicki's 10th-anniversary tribute & Zalman's essay:",
          text: 'In the August 1980 issue of Belchatower Bulletin (Buenos Aires), Zalman\'s posthumous essay "Belchatow, My Shtetl Belchatow" (original p. 12) appeared alongside Shlomo Zitnicki\'s tenth-anniversary memorial article ("Zalman Pudlowski -- On the 10th Anniversary of His Death," original p. 32) and his portrait photograph.',
        },
      ],
    },
  ],
  openQuestions: {
    heading: "Open Questions for Further Research",
    items: [
      {
        title: "Exact death date and burial place in New York",
        detail:
          "The August 1980 tenth-anniversary article points to a death around August 1970; it remains to locate the exact date and New York cemetery (such as the Bund / Workmen's Circle sections at Mount Carmel or Mount Lebanon).",
      },
      {
        title: "Arrival date and ship manifest",
        detail:
          "On what exact date did Zalman arrive in North America in 1940/1941 after departing Japan, and what was his port of entry?",
      },
      {
        title: "New York life and surviving manuscripts",
        detail:
          "Where precisely did Zalman live in New York (Bronx, Brooklyn, or Manhattan), and do any additional manuscripts or letters survive in family hands?",
      },
      {
        title: "Completing the sibling branch",
        detail:
          "Family tradition holds that Moshe Eliezer and Rachel had 4 sons and 3 daughters, while the database currently lists 5 children (including Zalman). Who were the other two siblings?",
      },
    ],
    nextStepsHeading: "Next Steps for Verification",
    nextSteps: [
      "Search the Social Security Death Index (SSDI) and Workmen's Circle (Arbeter Ring) cemetery sections (Mount Carmel / Mount Lebanon) for his exact death date and grave.",
      "Search 1940–1941 trans-Pacific passenger manifests from Kobe/Yokohama to Vancouver, Seattle, or San Francisco.",
      "Check the Bund Archives at YIVO (New York) and obtain a copy of his portrait from the 1980 Belchatower Bulletin.",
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
        note: "Ten-year memorial tribute (August 1980) — basis for the estimated death year c. 1970.",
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
        note: "Public and communal activity.",
      },
      {
        title: "Family Testimony — Rachel (Rochelle) Eissenstat (December 2026)",
        note: "Documented testimony from his granddaughter regarding the fence-breach escape, Pudłowski spelling, and family lineage.",
      },
    ],
  },
  footerNote:
    "Documented personal biography for family tree record pudlowski-zalman. Core facts are cross-checked against the Bełchatów Yizkor Book, EHRI archive, Sugihara visa lists, Belchatower Bulletin, and granddaughter testimony. The header illustration is an artistic period-style rendering.",
});
