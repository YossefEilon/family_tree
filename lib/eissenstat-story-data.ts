import { z } from "zod";
import { geoStationSchema, storyHighlightSchema } from "./stories-data";

export const eissenstatImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string(),
});

export const eissenstatShtetlSchema = z.object({
  id: z.enum(["parycy", "radoshkovichi", "pumpenai"]),
  title: z.string(),
  region: z.string(),
  stat: z.string(),
  desc: z.string(),
  members: z.array(z.string()),
  sourceLabel: z.string(),
  sourceUrl: z.string(),
});

export const eissenstatAddressSchema = z.object({
  id: z.string(),
  address: z.string(),
  residents: z.string(),
  occupation: z.string(),
  years: z.string(),
  details: z.string(),
  sourceLabel: z.string(),
  sourceUrl: z.string(),
});

export const eissenstatYahrzeitSchema = z.object({
  id: z.string(),
  hebrewDate: z.string(),
  name: z.string(),
  gregorianDate: z.string(),
  plot: z.string(),
  sourceLabel: z.string(),
  sourceUrl: z.string(),
});

export const eissenstatChapterSchema = z.object({
  id: z.string(),
  era: z.string(),
  loc: z.string(),
  title: z.string(),
  body: z.array(z.string()),
  quote: z.string(),
  cite: z.string(),
  highlights: z.array(storyHighlightSchema),
  image: eissenstatImageSchema.optional(),
  emphasis: z
    .object({
      numeral: z.string(),
      caption: z.string(),
    })
    .optional(),
  isMemorial: z.boolean().optional(),
});

export const eissenstatFigureLinkSchema = z.object({
  num: z.number(),
  title: z.string(),
  url: z.string(),
});

export const eissenstatFigureSchema = z.object({
  key: z.string(),
  group: z.enum(["founders", "immigrants", "first_american", "next_gen"]),
  groupLabel: z.string(),
  name: z.string(),
  dates: z.string(),
  rel: z.string(),
  bio: z.string(),
  certLevel: z.enum(["high", "mid", "low"]),
  certLabel: z.string(),
  links: z.array(eissenstatFigureLinkSchema),
});

export const eissenstatSubBranchSchema = z.object({
  id: z.string(),
  name: z.string(),
  total: z.number(),
  historical: z.number(),
  living: z.number(),
  years: z.string(),
  summary: z.string(),
  cemeteries: z.string(),
});

export const eissenstatDiscrepancySchema = z.object({
  topic: z.string(),
  primaryRecord: z.string(),
  treeGap: z.string(),
  statusLabel: z.string(),
  statusType: z.enum(["high", "mid", "low"]),
  nextStep: z.string(),
});

export const eissenstatSourceSchema = z.object({
  id: z.number(),
  title: z.string(),
  host: z.string(),
  url: z.string(),
  category: z.enum(["archive", "shtetl"]),
});

export const eissenstatStorySchema = z.object({
  id: z.literal("eissenstat"),
  title: z.string(),
  subtitle: z.string(),
  heroBadge: z.string(),
  leadVerdict: z.string(),
  heroImage: eissenstatImageSchema,
  heroVideo: z.string().optional(),
  stats: z.object({
    marriageYears: z.string(),
    marriageYearsDesc: z.string(),
    people: z.string(),
    peopleDesc: z.string(),
    longevity: z.string(),
    longevityDesc: z.string(),
    sources: z.string(),
    sourcesDesc: z.string(),
  }),
  shtetls: z.array(eissenstatShtetlSchema),
  addresses: z.array(eissenstatAddressSchema),
  iteuil: z.object({
    title: z.string(),
    intro: z.string(),
    storyParagraphs: z.array(z.string()),
    timeline: z.array(
      z.object({
        year: z.string(),
        label: z.string(),
        desc: z.string(),
      })
    ),
    quote: z.string(),
    quoteOriginal: z.string(),
    quoteCite: z.string(),
    image: eissenstatImageSchema,
    sourceLabel: z.string(),
    sourceUrl: z.string(),
  }),
  mountHopeSummary: z.string(),
  yahrzeits: z.array(eissenstatYahrzeitSchema),
  chapters: z.array(eissenstatChapterSchema),
  geoStations: z.array(geoStationSchema),
  figures: z.array(eissenstatFigureSchema),
  figuresNote: z.string(),
  subBranches: z.array(eissenstatSubBranchSchema),
  discrepancies: z.array(eissenstatDiscrepancySchema),
  sources: z.array(eissenstatSourceSchema),
  colophon: z.string(),
});

export type EissenstatChapter = z.infer<typeof eissenstatChapterSchema>;
export type EissenstatShtetl = z.infer<typeof eissenstatShtetlSchema>;
export type EissenstatAddress = z.infer<typeof eissenstatAddressSchema>;
export type EissenstatYahrzeit = z.infer<typeof eissenstatYahrzeitSchema>;
export type EissenstatFigure = z.infer<typeof eissenstatFigureSchema>;
export type EissenstatSubBranch = z.infer<typeof eissenstatSubBranchSchema>;
export type EissenstatDiscrepancy = z.infer<typeof eissenstatDiscrepancySchema>;
export type EissenstatSource = z.infer<typeof eissenstatSourceSchema>;
export type EissenstatStoryData = z.infer<typeof eissenstatStorySchema>;

export const eissenstatStoryHe: EissenstatStoryData = {
  "id": "eissenstat",
  "title": "מפאריץ׳ ורדושקוביצ׳י אל רחוב טרנמן: מאתיים שנה למשפחת אייזנשטט",
  "subtitle": "שבעה דורות — מברוך שטארף (~1827) ושלוש עיירות בתחום המושב, דרך רובע 8 ברוצ׳סטר, ועד לאוניברסיטאות ארה״ב, הבית הלבן וירושלים.",
  "heroBadge": "כרוניקה משפחתית מתועדת · פאריץ׳ · רדושקוביצ׳י · פומפיאן · רוצ׳סטר · איטיי · ירושלים",
  "leadVerdict": "לאחר שילוב מלא של אילן המשפחה ב־MyHeritage ואימות מול עשרות מודעות פטירה ומרשמי קבורה, בסיס הנתונים מרכז כיום 197 בני משפחה בענף אייזנשטט–גורדון–רובין–רוגצ׳בסקי–גולדשטיין–גריי–סקלר (נכון לדצמבר 2026) — מהם 107 דמויות היסטוריות ו־90 בני משפחה חיים — הנשענים על 77 מקורות ארכיון וציבור מקושרים (ו־4 מקורות היסטוריים על עיירות המוצא). מול הטרגדיה של משפחת פודלובסקי בפולין, ענף אייזנשטט מציג שושלת הגירה יוצאת דופן באריכות ימיה — משיא בן 103 שנה (סול גולדשטיין) ועד שני זוגות שחלקו 70 שנות נישואין.",
  "heroImage": {
    "src": "/stories/eissenstat-ward8.jpg",
    "alt": "איור בצבעי מים ודיו של רחוב מגורים שקט ברוצ׳סטר ניו יורק בשנות השלושים בשעות אחר הצהריים הסתוויות, עם בתי עץ בעלי מרפסות מוארות, חנות לבנים בפינה ועצי אדר בשלכת",
    "caption": "איור עריכתי בהשראת הרחובות ההיסטוריים של רובע 8 ברוצ׳סטר (Trenaman St., Hand St., Avenue A, Avenue B, Nassau St.), שבהם התגוררו בני אייזנשטט, גורדון ורוגצ׳בסקי בשנות ה־30 של המאה ה־20."
  },
  "stats": {
    "marriageYears": "70 שנה",
    "marriageYearsDesc": "שנות נישואין של פול וג׳ודי אייזנשטט (1950–2021) — וגם של סימור ובוורלי גריי",
    "people": "197 דמויות",
    "peopleDesc": "107 דמויות היסטוריות ו־90 חיים ב־11 תת־ענפים מחוברים (גידול מ־95 במהדורה הקודמת)",
    "longevity": "103 שנה",
    "longevityDesc": "שיא תוחלת החיים בענף: סול גולדשטיין (1918–2022), לצד ממוצע 91.8 אצל 4 ילדי הארי ונלי",
    "sources": "84 מקורות",
    "sourcesDesc": "77 תעודות ומקורות ממסד הנתונים לצד 4 מקורות היסטוריים על עיירות המוצא"
  },
  "shtetls": [
    {
      "id": "parycy",
      "title": "פאריץ׳ (Paryčy), בלארוס",
      "region": "פלך מינסק · האימפריה הרוסית",
      "stat": "14.2% יהודים בפלך (1897)",
      "desc": "עיירת המוצא של הארי (הרש) אייזנשטט ואחיו בפלך מינסק, בלב מזרח בלארוס. פיליפ (פנחס) ואנה (חנה רוגצ׳בסקי) הביאו לעולם שישה ילדים שכולם קשורים כיום בענפים מאומתים: לינה רוגצ׳בסקי, ג׳ייקוב, הארי, ויליאם, סיידי קפלן וסופי (סוסיה) גולדשטיין.",
      "members": [
        "פיליפ (פנחס) ואנה אייזנשטט",
        "הארי (הרש) · היגר 1914",
        "לינה, ג׳ייקוב, ויליאם, סיידי וסופי"
      ],
      "sourceLabel": "YIVO — יהדות בלארוס",
      "sourceUrl": "https://encyclopedia.yivo.org/article/2003"
    },
    {
      "id": "radoshkovichi",
      "title": "רדושקוביצ׳י, בלארוס",
      "region": "פלך וילנה / מינסק",
      "stat": "1,519 יהודים · 58.9% (1897)",
      "desc": "עיירתה של נלי (נעכע) רובין (נ. 1 באוגוסט 1900). במפקד 1897 חיו בה 1,519 יהודים (58.9% מהתושבים), בעיקר מתנגדים, סוחרי עץ ותבואה ובעלי מלאכה. לצד נלי היגרה גם אחותה לינה (לאה) גריי (1896–1991), אם לשבעה ברוצ׳סטר.",
      "members": [
        "אברהם ואנה רובין",
        "נלי (נעכע) רובין · 1900–1981",
        "לינה (לאה) גריי · 1896–1991 (אם ל־7)"
      ],
      "sourceLabel": "Jewish Virtual Library — רדושקוביצ׳י",
      "sourceUrl": "https://jewishvirtuallibrary.org/radoshkovichi"
    },
    {
      "id": "pumpenai",
      "title": "פומפיאן (Pumpėnai), ליטא",
      "region": "צפון ליטא · פלך קובנה",
      "stat": "1,017 יהודים · 69% (1897)",
      "desc": "עיירתן של האחיות בלאנש (בלומה) גורדון (1894–1989) ובקי (רבקה) סקלר (1892–1986), בנות יודל וינטה קאדר (לבית שטארף). ב־1897 מנתה הקהילה 1,017 יהודים (69%), סביב כיכר שוק שתוארה כ״כף יד פתוחה״ שהאגודל שלה מוליך לבית הכנסת.",
      "members": [
        "לייב ויודל קאדר · ינטה לבית שטארף",
        "בלאנש גורדון (94) ובקי סקלר (~94)",
        "ברוך ומשה מאיר שטארפה (~1827)"
      ],
      "sourceLabel": "Litvak Shtetls — פומפיאן",
      "sourceUrl": "https://litvakshtetls.com/pumpenai-pumpyan/"
    }
  ],
  "addresses": [
    {
      "id": "trenaman",
      "address": "11 Trenaman St.",
      "residents": "הארי ונלי אייזנשטט",
      "occupation": "קבלן בניין / בנאי (bldr)",
      "years": "1932–1940",
      "details": "בית הילדות של פול, ליליאן, ברני וסילביה בלב השכונה היהודית של רובע 8.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1936",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1936/1936d-f.pdf"
    },
    {
      "id": "hand",
      "address": "127–129 Hand St.",
      "residents": "בלאנש גורדון (wid Max) וצ׳ארלס גורדון",
      "occupation": "אלמנת מקס + מתפרת גיסה החייט",
      "years": "1935–1939",
      "details": "ב־127 Hand St. גידלה בלאנש את לאונרד, ליליאן, ויויאן וג׳ודי; בצמוד ב־129 פעל גיסה החייט צ׳ארלס ואדה גורדון.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1939",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf"
    },
    {
      "id": "ave_b",
      "address": "281 Avenue B",
      "residents": "אנה אייזנשטט (wid Philip), ויליאם פ. ומרסיה",
      "occupation": "אם הענף ובנה היזם והמורה",
      "years": "1940",
      "details": "אנה התגוררה לצד בנה הצעיר ויליאם פ. ורעייתו מרסיה, במרחק דקות הליכה מהארי וג׳ייקוב.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1940",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
    },
    {
      "id": "gorham",
      "address": "51 Gorham St.",
      "residents": "אנה וויליאם פ. אייזנשטט",
      "occupation": "בעלי Wilpe Chemical Mfg Co ומורה",
      "years": "1932–1939",
      "details": "כתובת קודמת של אנה וויליאם, שלימד כמורה לאחר שניהל את מפעל הכימיקלים Wilpe Chemical Mfg Co.",
      "sourceLabel": "מדריך העסקים 1932",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1932/1932busdir.pdf"
    },
    {
      "id": "ave_a",
      "address": "26 Avenue A",
      "residents": "ג׳ייקוב וסופי אייזנשטט, ברטה ופרל",
      "occupation": "קבלן בניין ונדל״ן + ברטה הספרית",
      "years": "1936–1940",
      "details": "ביתם של ג׳ייקוב וסופי עם בנותיהם ברטה (ספרית) ופרל ובנם פיליפ (קודם לכן 64 Huntington Park, 1931–1932).",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1940",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
    },
    {
      "id": "nassau",
      "address": "79 Nassau St.",
      "residents": "נתן ולינה (אייזנשטט) רוגצ׳בסקי",
      "occupation": "נגר",
      "years": "1931",
      "details": "ביתם של לינה ונתן רוגצ׳בסקי ובניהם פיליפ נתן, הארי וד״ר היימן.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1931",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1931/1931q-r.pdf"
    },
    {
      "id": "chestnut",
      "address": "215 Chestnut St.",
      "residents": "הרולד לופטין (בעלה של אסתר אייזנשטט)",
      "occupation": "מנהל",
      "years": "1946",
      "details": "כתובתו המתועדת של הרולד לופטין (1917–1996), בעלה של אסתר אייזנשטט (1925–1974), במדריך העיר רוצ׳סטר 1946.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1946",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1946/1946d-f.pdf"
    },
    {
      "id": "thomas",
      "address": "33 / 18 / 31 Thomas St.",
      "residents": "אברם ואני רובין, איזידור וג׳ייקוב רובין",
      "occupation": "רוכל ובעלת מכולת",
      "years": "1931–1943",
      "details": "בלב השכונה היהודית של רחוב ג׳וזף ו־Pryor St.: אברם (רוכל) ב־33 Thomas, אשתו אני (מכולת) ב־18 Thomas, בנם איזידור ב־33 Thomas ובנם ג׳ייקוב (מרים) ב־31 Thomas.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1931–1943",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1934/1934q-r.pdf"
    }
  ],
  "iteuil": {
    "title": "״טאנט קלייר״ מהכפר איטיי — סיפור ההצלה שהתחבר לענף ברוצ׳סטר",
    "intro": "למרות שענף אייזנשטט היגר לאמריקה עשרות שנים לפני מלחמת העולם השנייה, סיפור השואה פגש את המשפחה דרך נישואיו של פיליפ אייזנשטט (1929–2025, בנו של ג׳ייקוב ובן־דודו של פול) לז׳קלין הליס (1936–1999), ילידת פריז.",
    "storyParagraphs": [
      "בשנת 1942, בגיל שש וחצי, שלחו הוריה של ז׳קלין (יצרן בגדים בפריז) אותה ואת אחותה התינוקת פלורנס הליס (בת 18 חודשים, שהתגוררה בהמשך אף היא בברייטון ונפטרה לפני מאי 2025) ברכבת אל הכפר הקטן איטיי (Iteuil) בחבל פואטו שבצרפת, בחסות שכנה נוצרייה שהציגה אותן כילדותיה. איכרי הכפר התכנסו והחליטו להגן על הילדות בקשר שתיקה מוחלט; אלמנה ואם לשניים, מאדאם קלייר שובו (״טאנט קלייר״), התנדבה להכניס אותן לביתה ולגדל אותן במשך שנתיים וחצי תחת זהות נוצרית בדויה.",
      "חודשים אחדים אחר כך הצליחו גם ההורים להגיע לכפר והוסתרו בחדר סתרים מאחורי ארון בגדים בבית חווה — ובכל יום ראשון לקחה טאנט קלייר את האחיות לכנסייה כשהיא נושאת סל קש מכוסה ובו מזון להוריהן המסתתרים. כששאלה אותה ז׳קלין שנים לאחר מכן מדוע סיכנה את חייה, השיבה קלייר שלא יכלה ״פשוט להשאיר אותן ברחוב״.",
      "ב־1974 כתבה ז׳קלין לעיתון צרפתי כדי שסיפורה ייוודע; ב־1975 העניקה לה צרפת מדליית כבוד, וב־1976 הכירה בה ישראל כחסידת אומות העולם ונטעה עץ לכבודה. ברוצ׳סטר הרבתה ז׳קלין לדבר בפני תלמידים, ולאחר מותה הוקמה על שמה Jacqueline Eissenstat Holocaust Memorial Fund."
    ],
    "timeline": [
      {
        "year": "1942",
        "label": "פריז ← איטיי",
        "desc": "ז׳קלין (6.5) ופלורנס (18 חודשים) נשלחות ברכבת לחבל פואטו."
      },
      {
        "year": "1942–1944",
        "label": "בית טאנט קלייר",
        "desc": "שנתיים וחצי במסתור תחת זהות בדויה וסל הקש של יום ראשון להורים."
      },
      {
        "year": "1974–1975",
        "label": "מכתב לעיתון ומדליה",
        "desc": "ז׳קלין כותבת לעיתון צרפתי; צרפת מעניקה לקלייר מדליית כבוד."
      },
      {
        "year": "1976",
        "label": "חסידת אומות העולם",
        "desc": "יד ושם מכיר במאדאם קלייר שובו ונוטע עץ לכבודה בירושלים."
      }
    ],
    "quote": "״אני רוצה שהעולם יידע על ׳טאנט קלייר׳, שדאגה לנו, האכילה אותנו, אהבה אותנו באותם ימים נוראים, והעניקה לנו את המתנה היקרה ביותר — מתנת החיים.״",
    "quoteOriginal": "“I want the world to know about ‘Tante Claire,’ who cared for us, fed us, loved us during those terrible days, and who gave us the most precious gift, the gift of life.”",
    "quoteCite": "ז׳קלין (הליס) אייזנשטט, בת 49, בהרצאה לתלמידים ברוצ׳סטר — Brighton Post, 15 במאי 1985",
    "image": {
      "src": "/stories/eissenstat-iteuil.jpg",
      "alt": "איור פואטי בצבעי גואש וגרפיט של חצר בית חווה מאבן בכפר צרפתי בבוקר ערפילי, עם סל קש מכוסה במפת פשתן על ספסל עץ וארון בגדים עתיק הנראה מבעד לפתח הקשתי",
      "caption": "סל הנצרים של יום ראשון והארון שכיסה את דלת המסתור בכפר איטיי (1942–1944) — על פי עדותה של ז׳קלין אייזנשטט ב־Brighton Post, 15 במאי 1985."
    },
    "sourceLabel": "Brighton Post 1985 (ארכיון יד ושם צרפת)",
    "sourceUrl": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf"
  },
  "mountHopeSummary": "המיפוי המעודכן מתעד 42 בני משפחה בארבעה בתי עלמין ברוצ׳סטר: 25 ב־Mount Hope Cemetery (חלקות Range 9a — אייזנשטט וברטה ודניאל אפשטיין, 9b — הרולד ואסתר לופטין, 9c — רוגצ׳בסקי, 7 — לאונרד סקלר, ו־10a — אייזיק ולינה גריי), 11 ב־Britton Road Cemetery (סול, בל, פרי וג׳ויס גולדשטיין; עדנה, גרסון וקיילה מרקוס; מייקל ובקי סקלר; לסר ושרה גורדון; וכן חלקת Gideon Lodge #785 של אברהם ואנה רובין), 3 ב־Stone Road Cemetery (זאב 1851–1916, הינדה 1856–1940 ומקס 1890–1928 גורדון), ו־3 ב־White Haven Memorial Park (סימור ובוורלי גריי, סטיבן פייס).",
  "yahrzeits": [
    {
      "id": "y_anna",
      "hebrewDate": "כ״ה בתמוז תשי״א",
      "name": "אנה (חנה) אייזנשטט",
      "gregorianDate": "29.7.1951",
      "plot": "Mount Hope · Range 9a",
      "sourceLabel": "לוח יארצייט Beth Sholom",
      "sourceUrl": "https://www.bethsholomrochester.org/yahrzeits"
    },
    {
      "id": "y_sophie",
      "hebrewDate": "ט׳ בתשרי תשי״ב",
      "name": "סופי (מילר) אייזנשטט",
      "gregorianDate": "9.10.1951",
      "plot": "Mount Hope · Range 9a",
      "sourceLabel": "לוח יארצייט Beth Sholom",
      "sourceUrl": "https://www.bethsholomrochester.org/yahrzeits"
    },
    {
      "id": "y_jacob",
      "hebrewDate": "ט״ו בניסן תשט״ו",
      "name": "ג׳ייקוב אייזנשטט",
      "gregorianDate": "7.4.1955",
      "plot": "Mount Hope · Range 9a",
      "sourceLabel": "לוח יארצייט Beth Sholom",
      "sourceUrl": "https://www.bethsholomrochester.org/yahrzeits"
    },
    {
      "id": "y_harry",
      "hebrewDate": "כ״ז באייר תשכ״ב",
      "name": "הארי (הרש) אייזנשטט",
      "gregorianDate": "31.5.1962",
      "plot": "Mount Hope · Range 9a",
      "sourceLabel": "עלון Temple Beth David 2021",
      "sourceUrl": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf"
    },
    {
      "id": "y_nellie",
      "hebrewDate": "י״ח בסיוון תשמ״א",
      "name": "נלי (נעכע) אייזנשטט",
      "gregorianDate": "20.6.1981",
      "plot": "Mount Hope · Range 9a",
      "sourceLabel": "עלון Temple Beth David 2021",
      "sourceUrl": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf"
    },
    {
      "id": "y_blanche",
      "hebrewDate": "י״ז בניסן תשמ״ט",
      "name": "בלאנש (בלומה) גורדון",
      "gregorianDate": "22.4.1989",
      "plot": "רוצ׳סטר (אותו יום כג׳ודי)",
      "sourceLabel": "עלון Temple Beth David 2024",
      "sourceUrl": "http://www.tbdrochester.org/wp-content/uploads/2025/06/2024-June-July-Bulletin.pdf"
    },
    {
      "id": "y_max",
      "hebrewDate": "כ׳ בשבט (1928)",
      "name": "מקס גורדון",
      "gregorianDate": "1928",
      "plot": "Stone Road Cemetery · מונצח ב־TBE ו־TBD",
      "sourceLabel": "מצבת Stone Road + עלון TBD 2022",
      "sourceUrl": "https://mcnygenealogy.com/cem/stone-road-1.htm"
    },
    {
      "id": "y_lillian",
      "hebrewDate": "י״ט באייר תשע״א",
      "name": "ליליאן ס. (אייזנשטט) פייס",
      "gregorianDate": "23.5.2011",
      "plot": "Mount Hope Cemetery",
      "sourceLabel": "Democrat & Chronicle",
      "sourceUrl": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028"
    }
  ],
  "chapters": [
    {
      "id": "ch1_origins",
      "era": "1827–1914",
      "loc": "פאריץ׳ · רדושקוביצ׳י · פומפיאן",
      "title": "משטארף של 1827 ועד שלוש עיירות שמתנקזות למחוז מונרו",
      "body": [
        "חשיפת ענפה של ג׳ודי הרחיבה את האופק ההיסטורי של המשפחה עד לשליש הראשון של המאה ה־19: מעל זאב גורדון (?–1918) ורעייתו הינדה (?–1940) מתועדים באילן משה מאיר שטארפה (~1827–1910), רעייתו בלומה שטארפה (נ. 1828) ואביו ברוך שטארף; ובמקביל, מעל יודל קאדר מפומפיאן מופיעים אביו לייב קאדר ורעייתו ינטה לבית שטארף (בת משה וריבלה שטארף). הופעת השם Starf / Starpe משני צדדיהם של מקס ובלאנש מרמזת על קרבת עיירה או משפחה קדומה בליטא עוד לפני ההגירה.",
        "בגל ההגירה הגדול שבין 1909 ל־1914 יצאו בני הדור הצעיר משלוש עיירות בתחום המושב — שתיים בבלארוס (פאריץ׳ ורדושקוביצ׳י) ואחת בליטא (פומפיאן) — אל מערב מדינת ניו יורק. פיליפ (פנחס) ואנה (חנה רוגצ׳בסקי) אייזנשטט הביאו לעולם שישה ילדים שכולם קשורים כיום בענפים מאומתים: לינה רוגצ׳בסקי, ג׳ייקוב, הארי, ויליאם, סיידי קפלן וסופי (סוסיה) גולדשטיין.",
        "במקביל, משפחת אברהם ואנה רובין יצאה מרדושקוביצ׳י (1,519 יהודים, 58.9% ב־1897) והגיעה לרוצ׳סטר עם בנותיה נלי (נעכע) ולינה (לאה) גריי (אם לשבעה בעיר); ומפומפיאן שבליטא (1,017 יהודים, 69%) הגיעו האחיות בלאנש (בלומה) גורדון ובקי (רבקה) סקלר. כך התלכדו ארבעה קווי מוצא ממזרח אירופה אל 11 תת־ענפים ו־197 בני משפחה."
      ],
      "quote": "״כיכר השוק של פומפיאן נראתה ככף יד פתוחה שממנה יצאו חמישה רחובות — והאגודל הוליך ישר אל בית הכנסת.״",
      "cite": "המשורר בנימין ביאלוסטוצקי, יליד פומפיאן (מתוך Litvak Shtetls)",
      "highlights": [
        {
          "label": "שורש מוקדם (1827)",
          "val": "ברוך ומשה מאיר שטארפה · לייב ויודל קאדר"
        },
        {
          "label": "פאריץ׳ ורדושקוביצ׳י",
          "val": "6 ילדי פיליפ ואנה · נלי ולינה (רובין) גריי"
        },
        {
          "label": "פומפיאן (ליטא)",
          "val": "בלאנש גורדון (94) ואחותה בקי סקלר (~94)"
        }
      ]
    },
    {
      "id": "ch2_ward8",
      "era": "1931–1946",
      "loc": "רובע 8, רוצ׳סטר, ניו יורק",
      "title": "רשת של שבע כתובות: בנאים, חייטים ונגרים ברובע 8",
      "body": [
        "מדריכי העיר ההיסטוריים של רוצ׳סטר (1931–1946) חושפים קהילה צפופה להפליא בצפון־מזרח מרכז העיר, סביב St. Paul, Clinton Ave. North ו־Joseph Ave. בני המשפחה התפרנסו ממלאכות כפיים ונדל״ן, רכשו נכסים יחד ושלחו את ילדיהם לתיכון Benjamin Franklin High School — לאונרד גורדון במחזור ינואר 1934, וסילביה אייזנשטט במחזור 1950 (אומתה בתוכניית הטקס המקורית).",
        "שלוש חידות בלשיות נפתרו מתוך ההצלבה בין מדריכי העיר, המצבות ואילן MyHeritage: (1) מקס גורדון זוהה דרך הרישום “Blanche wid Max” ב־127 Hand St. לצד ספר הזיכרון של Temple Beth El; (2) נתן רוגצ׳בסקי התברר כחתנה של אנה (בעל בתה לינה) ולא אחיה — כפי שאישר נכדם דייב רוגצ׳בסקי שפנה לפול כ״Cousin Paul״ בספר התנחומים של ג׳ודי (2021).",
        "ו־(3) הרולד לופטין (מנהל ב־215 Chestnut St. במדריך העיר 1946) ודניאל אפשטיין ננעלו כבעליהן של אסתר וברטה אייזנשטט על סמך מצבותיהם בחלקות המשפחתיות Mount Hope Range 9a ו־9b."
      ],
      "quote": "״בן־דוד פול והמשפחה, לבי כואב אתכם מאוד. ג׳ודית הייתה אדם נפלא, טוב־לב ואכפתי שתמיד שמחתי לשהות במחיצתו.״",
      "cite": "דייב רוגצ׳בסקי (נכדם של נתן ולינה לבית אייזנשטט), ספר התנחומים לג׳ודי אייזנשטט, 22 באפריל 2021",
      "image": {
        "src": "/stories/eissenstat-ward8.jpg",
        "alt": "רחוב מגורים ברובע 8 ברוצ׳סטר בשנות השלושים",
        "caption": "רחובות רובע 8 ברוצ׳סטר: 11 Trenaman St., 127–129 Hand St., 281 Avenue B, 26 Avenue A ו־79 Nassau St."
      },
      "highlights": [
        {
          "label": "7 כתובות (1931–1946)",
          "val": "Trenaman · Hand · Ave A/B · Gorham · Nassau · Chestnut"
        },
        {
          "label": "תיכון פרנקלין",
          "val": "לאונרד גורדון (1934) וסילביה אייזנשטט (1950)"
        },
        {
          "label": "3 חידות נפתרו",
          "val": "מקס גורדון · נתן רוגצ׳בסקי · לופטין ואפשטיין"
        }
      ]
    },
    {
      "id": "ch3_longevity",
      "era": "1918–2025",
      "loc": "רוצ׳סטר · אוקלהומה · טורונטו",
      "title": "שושלת המאה: בן 103, שני זוגות של 70 שנה ו־22 באפריל הכפול",
      "body": [
        "ב־25 במרץ 1923 נישאו הארי אייזנשטט ונלי רובין במחוז מונרו. ארבעת ילדיהם — פול (99), ליליאן (86), ברנרד (96) וסילביה (86) — הגיעו לממוצע נדיר של 91.8 שנה. אך עם חשיפת ענפי האחיות סופי גולדשטיין ולינה גריי התגלתה תמונה מדהימה עוד יותר: סול גולדשטיין (1918–2022, בן אחותו של הארי) חי עד גיל 103, נבחר להיכל התהילה של הספורט היהודי ברוצ׳סטר (1979), כיהן למעלה מעשור כנשיא Sports for Israel, וחלק 68 שנות נישואין עם בל (זקופסקי).",
        "בצד של נלי, אחותה לינה (לאה רובין) גריי (1896–1991, בת ~95) העמידה שבעה ילדים ובהם סימור גריי (1924–2018, ~94) ורעייתו בוורלי כהן (1927–2024, 96) — שחלקו בדיוק כמו פול וג׳ודי 70 שנות נישואין — ודולורס (גריי) שוורץ (1930–2024, בת 94), מורה ויועצת ב־East High, שחקנית ברידג׳ בדרגת Gold Life Master שטיילה בכל שבע היבשות.",
        "גם בצד של ג׳ודי חוזרת אותה תבנית: אמה בלאנש גורדון (94) ואחותה בקי (רבקה) סקלר (1892–1986, ~94) האריכו ימים, ובלאנש ובתה ג׳ודי נפטרו בדיוק באותו תאריך לועזי — 22 באפריל (1989 ו־2021). פול שירת ב־Army Air Corps במלחמת העולם השנייה וסיים תואר ראשון באוניברסיטת רוצ׳סטר בגיל 45 (1969), ואחותו ליליאן ס. פייס (נ. 1925) פרצה דרך כמתווכת הנדל״ן המורשית הראשונה (האישה הראשונה) ברוצ׳סטר."
      ],
      "quote": "״70 שנות נישואין של פול וג׳ודי — וגם של סימור ובוורלי גריי — לצד שיא בן 103 שנה של סול גולדשטיין.״",
      "cite": "מתוך מודעות הפטירה ב־Brighton Memorial Chapel (2018–2024)",
      "emphasis": {
        "numeral": "70",
        "caption": "שנות נישואין של פול (99) וג׳ודי (93) אייזנשטט — וגם של סימור (94) ובוורלי (96) גריי"
      },
      "highlights": [
        {
          "label": "שיא הענף (103)",
          "val": "סול גולדשטיין (1918–2022) · היכל התהילה של הספורט היהודי"
        },
        {
          "label": "שני זוגות של 70 שנה",
          "val": "פול וג׳ודי אייזנשטט · סימור ובוורלי גריי"
        },
        {
          "label": "22 באפריל הכפול",
          "val": "בלאנש (1989, בת 94) ובתה ג׳ודי (2021, בת 93)"
        }
      ]
    },
    {
      "id": "ch4_iteuil",
      "era": "1942–1976",
      "loc": "פריז · איטיי (צרפת) · רוצ׳סטר",
      "title": "״טאנט קלייר״ מהכפר איטיי — ההצלה של ז׳קלין ופלורנס הליס",
      "body": [
        "דרך נישואיו של פיליפ אייזנשטט (1929–2025, בן ג׳ייקוב) לז׳קלין הליס (1936–1999) נכנס אל לב המשפחה ברוצ׳סטר סיפור הצלה יוצא דופן מהשואה בצרפת. בשנת 1942 שלחו הוריה של ז׳קלין (יצרן בגדים בפריז) אותה בגיל שש וחצי ואת אחותה התינוקת פלורנס הליס (בת 18 חודשים, שהתגוררה בהמשך אף היא בברייטון ונפטרה לפני מאי 2025) למסתור בכפר איטיי (Iteuil).",
        "האלמנה מאדאם קלייר שובו (״טאנט קלייר״) הסתירה את שתי האחיות במשך שנתיים וחצי תחת זהות נוצרית בדויה בקשר שתיקה של הכפר כולו, והעבירה מדי יום ראשון מזון בסל קש מכוסה להוריהן שהסתתרו מאחורי ארון בגדים בבית חווה סמוך. בעקבות מכתבה של ז׳קלין לעיתון צרפתי ב־1974 הוענקה לקלייר מדליית כבוד צרפתית (1975) ותואר חסידת אומות העולם מיד ושם (1976). על שמה של ז׳קלין פועלת Jacqueline Eissenstat Holocaust Memorial Fund.",
        "לצד סיפור איטיי מתעד המיפוי המעודכן 39 קברים משפחתיים בשלושה בתי עלמין ברוצ׳סטר — 25 ב־Mount Hope (חלקות Range 9a, 9b, 9c, 7 ו־10a), 11 ב־Britton Road ו־3 ב־White Haven — ו־7 תאריכי יארצייט עבריים מאומתים."
      ],
      "quote": "״אני רוצה שהעולם יידע על ׳טאנט קלייר׳, שדאגה לנו, האכילה אותנו, אהבה אותנו באותם ימים נוראים, והעניקה לנו את המתנה היקרה ביותר — מתנת החיים.״",
      "cite": "ז׳קלין (הליס) אייזנשטט, בת 49 — Brighton Post, 15 במאי 1985",
      "image": {
        "src": "/stories/eissenstat-iteuil.jpg",
        "alt": "סל קש מכוסה על ספסל עץ וארון בגדים עתיק בחצר בית חווה צרפתי",
        "caption": "סל הנצרים של יום ראשון והארון שכיסה את דלת המסתור בכפר איטיי (1942–1944)."
      },
      "isMemorial": true,
      "highlights": [
        {
          "label": "מאדאם קלייר שובו",
          "val": "הוכרה כחסידת אומות העולם (1976)"
        },
        {
          "label": "ז׳קלין ופלורנס הליס",
          "val": "הוסתרו 2.5 שנים בכפר איטיי (1942–1944)"
        },
        {
          "label": "39 קברים ברוצ׳סטר",
          "val": "25 Mount Hope · 11 Britton Road · 3 White Haven"
        }
      ]
    },
    {
      "id": "ch5_scholars",
      "era": "1957–2026",
      "loc": "אוקלהומה · פן סטייט · וושינגטון · ירושלים",
      "title": "מהפיגומים של רוצ׳סטר אל הקמפוסים, הבית הלבן וירושלים",
      "body": [
        "בתוך שני דורות הפכו סרגל הבנאי והשרטוט לספרי היסטוריה, מחקר אקולוגי ומצפן דיפלומטי. אחיו של פול, פרופ׳ ברנרד (ברני) אייזנשטט (1927–2024), סיים בהצטיינות באוניברסיטת רוצ׳סטר (1957), השלים דוקטורט באוניברסיטת קנזס (1967), ולימד היסטוריה סובייטית ב־Oklahoma State University. אשתו לשעבר מרתה טורנקוויסט הייתה חוקרת ספרות באונ׳ קנזס ו־NAU, ובהמשך גידל ברני את ארבעת בניו (אריק, אדמונד, אוורט ואברט) כאב יחידני. בנו אוורט הארי אייזנשטט כיהן כסגן מנהל המועצה הכלכלית הלאומית בבית הלבן ושרפה לוועידות G7/G20/APEC, סמנכ״ל מדיניות ציבורית ב־GM, ומאמצע 2026 — EVP & COO של הבנק הבין־אמריקאי לפיתוח (IDB).",
        "גם בארבעת בניו של פול וג׳ודי ניכרת המורשת הכפולה של לימוד, מדע, קהילה וטבע: מייקל א. אייזנשטט — חוקר וממציא בכימיה במרילנד (רעייתו המנוחה כריסטין פראדה כיהנה כנשיאת קהילת Beth Sholom בפרדריק וזכתה בפרס מתנדבת השנה ברכיבה טיפולית); פרופ׳ דייוויד מארק אייזנשטט — פרש לאחר כשלושה עשורים כפרופסור לפיזיולוגיה של צמחים מעוצים וראש התוכנית לאקולוגיה ב־Penn State; ופרופ׳ הווארד אייזנשטט — ד״ר מ־UCLA, פרופסור חבר וראש החוג להיסטוריה ב־St. Lawrence University ומומחה לטורקיה המודרנית.",
        "ובירושלים נסגר המעגל בין שני ענפי העץ: ריצ׳ארד (ריק) אייזנשטט עלה לישראל עם רעייתו רחל (רושל) לבית פודלובסקי והקים את ביתם בירושלים — הגשר שחיבר בין ענף פודלובסקי מבלחטוב לענף אייזנשטט מרוצ׳סטר."
      ],
      "quote": "״ברני גידל את ארבעת בניו כאב יחידני — הישג שבניו תיארו כמורשתו האהובה מכול.״",
      "cite": "מתוך מודעת הפטירה של פרופ׳ ברנרד (ברני) אייזנשטט, Legacy Remembers, 2024",
      "image": {
        "src": "/stories/eissenstat-scholars.jpg",
        "alt": "טבע דומם של שולחן אגוז עם סרגל בנאים ושרטוט מימין וספרי היסטוריה, עלה אלון ומצפן משמאל",
        "caption": "המעבר הדורי בין קבלני הבניין, הנגר והחייט ברוצ׳סטר בשנות ה־30 לבין צאצאיהם באקדמיה, במדע, בנדל״ן ובשירות הציבורי."
      },
      "highlights": [
        {
          "label": "פרופ׳ ברני ואוורט אייזנשטט",
          "val": "OSU היסטוריה סובייטית · הבית הלבן ו־IDB"
        },
        {
          "label": "4 בני פול וג׳ודי",
          "val": "מייקל (כימיה), ריק (ירושלים), דייוויד (PSU), הווארד (SLU)"
        },
        {
          "label": "הגשר לענף פודלובסקי",
          "val": "ריק ורחל (רושל) אייזנשטט בירושלים"
        }
      ]
    }
  ],
  "geoStations": [
    {
      "id": "parycy",
      "name": "פאריץ׳ (Paryčy)",
      "region": "פלך מינסק, בלארוס · ~1860–1914",
      "branch": "שושלת אייזנשטט–רוגצ׳בסקי",
      "desc": "עיירת המוצא של פיליפ ואנה (לבית רוגצ׳בסקי) אייזנשטט וששת ילדיהם בלב תחום המושב במזרח בלארוס. מכאן יצאה אנה ב־1912 והארי ב־1914 אל ארצות הברית.",
      "figures": [
        "פיליפ (פנחס) אייזנשטט",
        "אנה (חנה) רוגצ׳בסקי",
        "הארי (הרש)",
        "ג׳ייקוב",
        "לינה וויליאם"
      ],
      "memorial": "קהילות מזרח בלארוס מנו ~14.2% יהודים במפקד 1897 (YIVO Encyclopedia)."
    },
    {
      "id": "radoshkovichi",
      "name": "רדושקוביצ׳י",
      "region": "בלארוס · עד 1915",
      "branch": "שושלת רובין",
      "desc": "עיירתה של נלי (נעכע) רובין (נ. 1900) ואחותה לינה (לאה) גריי (1896–1991). במפקד 1897 חיו בה 1,519 יהודים (58.9% מהתושבים), עם בית ספר ״תרבות״ וספרייה עברית ע״ש מרדכי צבי מאנה.",
      "figures": [
        "אברהם ואנה רובין",
        "נלי (נעכע) אייזנשטט",
        "לינה (לאה) גריי (אם ל־7)",
        "בארני, ג׳ייקוב, איזידור וסנה"
      ],
      "memorial": "מתועד ב־Jewish Virtual Library ובמפקדי ניו יורק 1915 ו־1920."
    },
    {
      "id": "pumpenai",
      "name": "פומפיאן (Pumpėnai)",
      "region": "צפון ליטא · ~1827–1909",
      "branch": "שושלת שטארף–קאדר–גורדון–סקלר",
      "desc": "עיירתן של האחיות בלאנש (בלומה) קאדר גורדון ובקי (רבקה) סקלר, בנות יודל וינטה קאדר (לבית שטארף), לצד שורשי משה מאיר וברוך שטארף (~1827). במפקד 1897 מנתה הקהילה 1,017 יהודים (69%) סביב כיכר השוק בצורת ״כף יד פתוחה״.",
      "figures": [
        "ברוך ומשה מאיר שטארפה (~1827)",
        "לייב ויודל קאדר · ינטה לבית שטארף",
        "בלאנש גורדון (94) ובקי סקלר (~94)"
      ],
      "memorial": "בית העלמין היהודי בפומפיאן (ESJF) ותיעוד Litvak Shtetls."
    },
    {
      "id": "rochester_ward8",
      "name": "רובע 8 ו־39 הקברים ברוצ׳סטר",
      "region": "מחוז מונרו, ניו יורק · 1912–2025",
      "branch": "אייזנשטט · גורדון · רוגצ׳בסקי · גולדשטיין · גריי · סקלר",
      "desc": "העוגן האמריקאי של הענף במשך למעלה ממאה שנה: שבע כתובות ברדיוס הליכה אחד (Trenaman, Hand, Avenue A/B, Gorham, Nassau, Chestnut), תיכון פרנקלין (1934, 1950), אוניברסיטת רוצ׳סטר, בתי הכנסת TBE, TBD ו־Beth Sholom, ו־39 קברים משפחתיים בשלושה בתי עלמין (25 ב־Mount Hope, 11 ב־Britton Road ו־3 ב־White Haven).",
      "figures": [
        "פול וג׳ודי (70 שנות נישואין)",
        "סימור ובוורלי גריי (70 שנות נישואין)",
        "סול גולדשטיין (103) וליליאן פייס",
        "הארי ונלי · בלאנש ומקס · נתן ולינה"
      ],
      "memorial": "מדריכי העיר 1931–1946, מרשמי Mount Hope (9a/9b/9c/7/10a), Britton Road ו־White Haven וספרי הזיכרון של TBE/TBD."
    },
    {
      "id": "iteuil",
      "name": "איטיי (Iteuil), חבל פואטו",
      "region": "צרפת · 1942–1944",
      "branch": "ז׳קלין (הליס) ופיליפ אייזנשטט",
      "desc": "הכפר הצרפתי שבו הסתירה האלמנה מאדאם קלייר שובו (״טאנט קלייר״) את ז׳קלין הליס (לימים אייזנשטט) ואת אחותה התינוקת פלורנס במשך שנתיים וחצי, תוך הברחת מזון בסל קש להוריהן המסתתרים.",
      "figures": [
        "ז׳קלין (הליס) אייזנשטט (1936–1999)",
        "אחותה פלורנס",
        "מאדאם קלייר שובו (חסידת אומות העולם 1976)"
      ],
      "memorial": "עדות Brighton Post (1985), ארכיון יד ושם צרפת וקרן הזיכרון לז׳קלין אייזנשטט ברוצ׳סטר."
    },
    {
      "id": "campuses_dc",
      "name": "סטילווטר, פן סטייט, סט. לורנס ווושינגטון",
      "region": "ארה״ב · 1957–2026",
      "branch": "ענפי פול וברנרד אייזנשטט",
      "desc": "הזינוק האקדמי והציבורי של הדורות השלישי והרביעי: פרופ׳ ברני אייזנשטט ב־OSU, פרופ׳ דייוויד אייזנשטט ב־Penn State, פרופ׳ הווארד אייזנשטט ב־St. Lawrence, מייקל וכריסטין במרילנד, ואוורט אייזנשטט בבית הלבן וב־IDB.",
      "figures": [
        "פרופ׳ ברני אייזנשטט",
        "מרתה טורנקוויסט",
        "אוורט אייזנשטט",
        "מייקל וכריסטין",
        "פרופ׳ דייוויד",
        "פרופ׳ הווארד"
      ],
      "memorial": "ארכיוני OSU Emeriti, Penn State News, SLU, Miller Center ו־IDB."
    },
    {
      "id": "jerusalem_bridge",
      "name": "ירושלים — הגשר לענף פודלובסקי",
      "region": "ישראל · הדור הרביעי וההמשך",
      "branch": "גשר אייזנשטט–פודלובסקי",
      "desc": "עלייתו של ריצ׳ארד (ריק) אייזנשטט לישראל ונישואיו לרחל (רושל) לבית פודלובסקי חיברו בירושלים בין שני קצוות ההגירה היהודית: ענף אייזנשטט שהיגר מבלארוס וליטא לרוצ׳סטר, וענף פודלובסקי ששרד את השואה בפולין דרך אשרת סוגיהארה #1981.",
      "figures": [
        "ריצ׳ארד (ריק) אייזנשטט ורחל (רושל) לבית פודלובסקי ובנותיהם"
      ],
      "memorial": "אתר המשפחה Eissenstat Web Site בניהול ריק אייזנשטט ב־MyHeritage."
    }
  ],
  "figures": [
    {
      "key": "eiss_fig_1",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "פיליפ (פנחס) אייזנשטט",
      "dates": "~1860–לפני 1940",
      "rel": "אבי הענף · בלארוס",
      "bio": "בעל אנה ואבי שישה ילדים; נפטר ככל הנראה לפני 1929 (באילן ריק: ~1900, לבדיקה).",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 6,
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962"
        },
        {
          "num": 64,
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_2",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "אנה (חנה) אייזנשטט",
      "dates": "1867–1951",
      "rel": "אם הענף · לבית רוגצ׳בסקי",
      "bio": "היגרה ~1912; 281 Avenue B; נפטרה 29.7.1951 (כ״ה בתמוז תשי״א), Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 44,
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en"
        },
        {
          "num": 64,
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
        },
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_3",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "אברהם רובין",
      "dates": "1872–1947",
      "rel": "אבי נלי · ראדושקוביץ׳ ← רוצ׳סטר",
      "bio": "רוכל ב־33 Thomas St. (1931–1943), קבור בחלקת Gideon Lodge #785 ב־Britton Road; מהגר ראדושקוביץ׳ 1907 (נבחן הקשר לפרץ רובין 1905 ללא מיזוג).",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 44,
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en"
        },
        {
          "num": 83,
          "title": "טבלת מהגרי ראדושקוביץ׳ באליס איילנד (Peretz 1905, Abram 1907, Neche/Berl/Jankel 1910)",
          "url": "http://www.eilatgordinlevitan.com/radoshkovichi/r_pages/r_ellis.html"
        }
      ]
    },
    {
      "key": "eiss_fig_4",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "אנה (אני) רובין",
      "dates": "1877–1948",
      "rel": "אשת אברהם · מכולת ב־18 Thomas St.",
      "bio": "ניהלה מכולת ב־18 Thomas St. (1932–1936), קבורה לצד אברהם ב־Britton Road (Gideon Lodge #785); רשומה במפקדי 1915 ו־1920.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 45,
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        },
        {
          "num": 84,
          "title": "מדריכי העיר רוצ׳סטר 1931–1943 — Abram & Annie Rubin (33 / 18 / 31 Thomas St.)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1934/1934q-r.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_5",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "זאב (וולף) גורדון",
      "dates": "1851–1916",
      "rel": "סב ג׳ודי מצד אביה",
      "bio": "אביו של מקס ובעלה של הינדה; שנות חייו 1851–1916 וקבורתו ב־Stone Road Cemetery אומתו ממקור ראשוני.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 82,
          "title": "Monroe County Genealogy — תעתיקי מצבות Stone Road Cemetery (זאב 1851–1916, הינדה 1856–1940, מקס 1890–1928)",
          "url": "https://mcnygenealogy.com/cem/stone-road-1.htm"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_6",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "הינדה גורדון",
      "dates": "1856–1940",
      "rel": "סבת ג׳ודי מצד אביה",
      "bio": "אשת זאב גורדון ואם מקס, ראובן, רוז וצ׳ארלס; שנות חייה 1856–1940 וקבורתה ב־Stone Road Cemetery אומתו ממקור ראשוני.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 82,
          "title": "Monroe County Genealogy — תעתיקי מצבות Stone Road Cemetery (זאב 1851–1916, הינדה 1856–1940, מקס 1890–1928)",
          "url": "https://mcnygenealogy.com/cem/stone-road-1.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_7",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "יודל קאדר",
      "dates": "לא ידוע",
      "rel": "סב ג׳ודי מצד אמה · ליטא",
      "bio": "אבי בלאנש (בלומה) גורדון ובת שנישאה למשפחת סקלר; מפומפיאן, ליטא.",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_8",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "לינה (אייזנשטט) רוגצ׳בסקי",
      "dates": "1890–1982",
      "rel": "בת פיליפ ואנה · בת 92",
      "bio": "אשת נתן רוגצ׳בסקי; 79 Nassau St.; אם לפיליפ נתן, הארי וד״ר היימן; Range 9c.",
      "certLevel": "mid",
      "certLabel": "גבוהה",
      "links": [
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        },
        {
          "num": 32,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9c (ענף רוגצ׳בסקי)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm"
        },
        {
          "num": 76,
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_9",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "נתן רוגצ׳בסקי",
      "dates": "1890–1955",
      "rel": "בעל לינה · נגר",
      "bio": "חתנה של אנה (לא אחיה); שותף ברישומי מקרקעין; 79 Nassau St.; Range 9c.",
      "certLevel": "high",
      "certLabel": "מאומתת / מוצלבת",
      "links": [
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        },
        {
          "num": 32,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9c (ענף רוגצ׳בסקי)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm"
        },
        {
          "num": 76,
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_10",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "ג׳ייקוב אייזנשטט",
      "dates": "1892–1955",
      "rel": "בן פיליפ ואנה · קבלן",
      "bio": "64 Huntington Park ו־26 Avenue A; נפטר 7.4.1955 (ט״ו בניסן תשט״ו), Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 43,
          "title": "Congregation Beth Sholom, רוצ׳סטר — לוח יארצייט (אנה וג׳ייקוב אייזנשטט)",
          "url": "https://www.bethsholomrochester.org/yahrzeits"
        },
        {
          "num": 61,
          "title": "מדריך העיר רוצ׳סטר 1932 (D–F) — ג׳ייקוב (64 Huntington Park) והארי (11 Trenaman St.)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932d-f.pdf"
        },
        {
          "num": 64,
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_11",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "סופי (מילר) אייזנשטט",
      "dates": "1895–1951",
      "rel": "אשת ג׳ייקוב",
      "bio": "אם לפיליפ, אסתר, פרל וברטה; קבורה ב־Mount Hope Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        },
        {
          "num": 16,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/"
        }
      ]
    },
    {
      "key": "eiss_fig_12",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "הארי (הרש) אייזנשטט",
      "dates": "1895–1962",
      "rel": "בן פיליפ ואנה · בנאי",
      "bio": "מפאריץ׳, היגר 1914; 11 Trenaman St.; נפטר 31.5.1962 (כ״ז באייר תשכ״ב), Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 44,
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en"
        },
        {
          "num": 62,
          "title": "מדריך העיר רוצ׳סטר 1936 (D–F) — הארי (11 Trenaman St.) וג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1936/1936d-f.pdf"
        },
        {
          "num": 3,
          "title": "עלון Temple Beth David — מאי–יוני 2021 (יארצייט הארי כ״ז באייר ונלי י״ח בסיוון)",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_13",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "נלי (נעכע רובין) אייזנשטט",
      "dates": "1900–1981",
      "rel": "אשת הארי · בת 80",
      "bio": "מרדושקוביצ׳י; נישאה 25.3.1923; נפטרה 20.6.1981 (י״ח בסיוון תשמ״א), Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 44,
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en"
        },
        {
          "num": 3,
          "title": "עלון Temple Beth David — מאי–יוני 2021 (יארצייט הארי כ״ז באייר ונלי י״ח בסיוון)",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf"
        },
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_14",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "ויליאם פ. (וולף) אייזנשטט",
      "dates": "1900–1983",
      "rel": "בן פיליפ ואנה · יזם ומורה",
      "bio": "בעלי Wilpe Chemical Mfg Co (1932) ומורה (1939); 281 Avenue B; Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 64,
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
        },
        {
          "num": 60,
          "title": "מדריך העסקים רוצ׳סטר 1932 — Wilpe Chemical Mfg Co (ויליאם פ. אייזנשטט)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932busdir.pdf"
        },
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_15",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "מרסיה אייזנשטט",
      "dates": "1902–1971",
      "rel": "אשת ויליאם פ.",
      "bio": "איות אומת כ־Marcia במרשם בית העלמין; Mount Hope Range 9.",
      "certLevel": "mid",
      "certLabel": "גבוהה",
      "links": [
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_16",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "סיידי (אייזנשטט) קפלן",
      "dates": "לא ידוע",
      "rel": "בת פיליפ ואנה",
      "bio": "מתועדת בפרופיל FamilySearch של אחיה הארי; המשך הענף בבדיקה.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 6,
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962"
        }
      ]
    },
    {
      "key": "eiss_fig_17",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "סופי (סוסיה אייזנשטט) גולדשטיין",
      "dates": "לא ידוע",
      "rel": "בת פיליפ ואנה · אשת נתן גולדשטיין · אם סול (103)",
      "bio": "אחות הארי אייזנשטט ובעלה נתן גולדשטיין; מייסדי ענף גולדשטיין ברוצ׳סטר (20 דמויות), ובהם בנם סול (בן 103), פרי, ויליאם, עדנה מרקוס ועדה גולדברג.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 6,
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962"
        },
        {
          "num": 18,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Sol Goldstein (1918–2022, בן 103)",
          "url": "https://brightonmc.com/obituaries/sol-goldstein/2469/"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_18",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "בארני (בערל) רובין",
      "dates": "לא ידוע",
      "rel": "אח נלי",
      "bio": "מופיע במפקדי 1915 ו־1920 ובאילן ריק בשמו היידי בערל.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 45,
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_19",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "ג׳ייקוב (יענקל) רובין",
      "dates": "לא ידוע",
      "rel": "אח נלי",
      "bio": "מופיע במפקדי 1915 ו־1920 ובאילן ריק בשמו היידי יענקל.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 45,
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_20",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "איזידור רובין",
      "dates": "לא ידוע",
      "rel": "אח נלי (סביר)",
      "bio": "מופיע במשק הבית של אברהם ואנה רובין במפקדי 1915 ו־1920.",
      "certLevel": "low",
      "certLabel": "סבירה",
      "links": [
        {
          "num": 45,
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        }
      ]
    },
    {
      "key": "eiss_fig_21",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "סנה רובין",
      "dates": "לא ידוע",
      "rel": "אחות נלי (סבירה)",
      "bio": "מופיעה במשק הבית במפקד מדינת ניו יורק 1915 (Sena Reuben).",
      "certLevel": "low",
      "certLabel": "סבירה",
      "links": [
        {
          "num": 45,
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        }
      ]
    },
    {
      "key": "eiss_fig_22",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "מקס גורדון",
      "dates": "נפטר 1928",
      "rel": "אבי ג׳ודי",
      "bio": "מונצח לצד פול וג׳ודי ב־TBE 2025; יארצייט כ׳ בשבט; בלאנש אלמנתו ב־127 Hand St.",
      "certLevel": "mid",
      "certLabel": "מוצלבת חזק",
      "links": [
        {
          "num": 75,
          "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf"
        },
        {
          "num": 4,
          "title": "עלון Temple Beth David — ינואר 2022 (יארצייט מקס גורדון כ׳ בשבט)",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/12/2022-January-Bulletin.pdf"
        },
        {
          "num": 63,
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_23",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "בלאנש (בלומה קאדר) גורדון",
      "dates": "1894–1989",
      "rel": "אם ג׳ודי · בת 94",
      "bio": "מפומפיאן, ליטא; היגרה ~1909; נפטרה 22.4.1989 (י״ז בניסן תשמ״ט) — אותו יום כבתה ג׳ודי.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 47,
          "title": "FamilySearch — מפקדי 1930–1950 ו־NUMIDENT, בלאנש גורדון",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.surname=Gordon&q.givenName=Blanche&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        },
        {
          "num": 63,
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf"
        },
        {
          "num": 5,
          "title": "עלון Temple Beth David — 2024 (יארצייט בלאנש גורדון י״ז בניסן)",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2025/06/2024-June-July-Bulletin.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_24",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "צ׳ארלס גורדון",
      "dates": "לא ידוע",
      "rel": "אח מקס · חייט",
      "bio": "ככל הנראה Chas S. Gordon, בעלי המתפרה ב־129 Hand St. ושכן בלאנש ב־127 Hand St.",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        },
        {
          "num": 63,
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_25",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "ראובן גורדון",
      "dates": "לא ידוע",
      "rel": "אח מקס",
      "bio": "בן זאב והינדה גורדון (לפי אילן MyHeritage).",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_26",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "רוז גורדון",
      "dates": "לא ידוע",
      "rel": "אחות מקס",
      "bio": "בת זאב והינדה גורדון (לפי אילן MyHeritage).",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_27",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פול אייזנשטט",
      "dates": "1924–2023",
      "rel": "בן הארי ונלי · בן 99",
      "bio": "ותיק חיל האוויר במלח״ע II, בוגר UR (1969), 70 שנות נישואין לג׳ודי, מתנדב קהילה.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 15,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Paul Eissenstat (2023, בן 99)",
          "url": "https://brightonmc.com/obituaries/paul-eissenstat/2664/"
        },
        {
          "num": 71,
          "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
          "url": "https://www.rochester.edu/adv/class/memoriam?page=15"
        },
        {
          "num": 2,
          "title": "עלון Temple Beth David, רוצ׳סטר — מאי–יוני 2017",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_28",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ג׳ודית (ג׳ודי גורדון) אייזנשטט",
      "dates": "1927–2021",
      "rel": "אשת פול · בת 93",
      "bio": "ספרנית בתיכון Irondequoit, חובבת צפרות וטבע; נפטרה 22.4.2021; Mount Hope.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 13,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Judith (Judy) Eissenstat (2021, בת 93)",
          "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/"
        },
        {
          "num": 2,
          "title": "עלון Temple Beth David, רוצ׳סטר — מאי–יוני 2017",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf"
        },
        {
          "num": 1,
          "title": "עלון Temple Beth David, רוצ׳סטר — יוני 2012",
          "url": "http://www.tbdrochester.org/wp-content/uploads/2012/05/June-2012.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_29",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ליליאן ס. (אייזנשטט) פייס",
      "dates": "1925–2011",
      "rel": "בת הארי ונלי · בת 86",
      "bio": "מתווכת הנדל״ן המורשית הראשונה ברוצ׳סטר; י״ט באייר תשע״א; Mount Hope.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 51,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028"
        },
        {
          "num": 74,
          "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
          "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_30",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "לסטר פייס",
      "dates": "נפטר לפני 2011",
      "rel": "בעל ליליאן",
      "bio": "אבי סטיבן פיליפ, הארווי, מיטשל ודברה פייס־תומפסון.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 51,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028"
        },
        {
          "num": 74,
          "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
          "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_31",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פרופ׳ ברנרד (ברני) אייזנשטט",
      "dates": "1927–2024",
      "rel": "בן הארי ונלי · בן 96",
      "bio": "ותיק צבא ארה״ב, ד״ר מאונ׳ קנזס, פרופ׳ להיסטוריה סובייטית ב־OSU, אב יחידני לארבעה.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 38,
          "title": "The Stillwater NewsPress — מודעת פטירה: פרופ׳ Bernard Eissenstat (2024)",
          "url": "https://obituaries.stwnewspress.com/obituary/bernard-eissenstat-1090256361"
        },
        {
          "num": 19,
          "title": "Oklahoma State University Emeriti — לזכרו של פרופ׳ Bernard Eissenstat (2024)",
          "url": "https://emeriti.okstate.edu/in-memory/eissenstat_bernard.pdf"
        },
        {
          "num": 71,
          "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
          "url": "https://www.rochester.edu/adv/class/memoriam?page=15"
        }
      ]
    },
    {
      "key": "eiss_fig_32",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "סילביה ג׳ין (אייזנשטט) ויקר",
      "dates": "1932–2018",
      "rel": "בת הארי ונלי · בת 86",
      "bio": "בתם הצעירה של הארי ונלי. בוגרת תיכון Benjamin Franklin High School במחזור 1950 (אומתה בתוכניית הטקס המקורית). עברה לטורונטו עם בעלה פרד ויקר; נפטרה בגיל 86.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 24,
          "title": "תיכון בנג׳מין פרנקלין, רוצ׳סטר — תוכניית הבוגרים 1950 (Sylvia Eissenstat)",
          "url": "https://mcnygenealogy.com/book/franklin-graduation-1950.pdf"
        },
        {
          "num": 52,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387"
        }
      ]
    },
    {
      "key": "eiss_fig_33",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פרד ויקר",
      "dates": "נפטר לפני 2018",
      "rel": "בעל סילביה",
      "bio": "אבי רוברט ופיליפ ויקר.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 52,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387"
        }
      ]
    },
    {
      "key": "eiss_fig_34",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פיליפ אייזנשטט",
      "dates": "1929–2025",
      "rel": "בן ג׳ייקוב וסופי · בן 95",
      "bio": "נקרא ע״ש סבו פיליפ; יוצא צבא ארה״ב, תומך Beth Sholom וחב״ד רוצ׳סטר; Mount Hope.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 16,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/"
        },
        {
          "num": 56,
          "title": "Legacy — מודעת פטירה: Phillip Eissenstat (2025)",
          "url": "https://www.legacy.com/us/obituaries/name/phillip-eissenstat-obituary?id=58368629"
        }
      ]
    },
    {
      "key": "eiss_fig_35",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ז׳קלין (הליס) אייזנשטט",
      "dates": "1936–1999",
      "rel": "אשת פיליפ · ילידת פריז",
      "bio": "ניצולת שואה שהוסתרה בכפר איטיי ע״י ״טאנט קלייר״ (חסידת אומות העולם); Range 9.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 77,
          "title": "Brighton Post (15 במאי 1985) / Yad Vashem France — סיפור ההצלה של ז׳קלין ופלורנס הליס ו״טאנט קלייר״",
          "url": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf"
        },
        {
          "num": 21,
          "title": "Jewish Federation of Rochester CHAI Archive — קרן הזיכרון לז׳קלין אייזנשטט",
          "url": "https://jewishrochester-chai-archive.s3.us-east-2.amazonaws.com/E.html"
        },
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_36",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "אסתר (אייזנשטט) לופטין",
      "dates": "1925–1974",
      "rel": "בת ג׳ייקוב וסופי · אשת הרולד לופטין (1917–1996)",
      "bio": "בת ג׳ייקוב וסופי אייזנשטט, אשת הרולד לופטין (215 Chestnut St., 1946). נטמנה לצד בעלה ב־Mount Hope Cemetery, חלקת Range 9b.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 31,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9b (Esther 1925–1974 & Harold 1917–1996 Lopatin)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9b.htm"
        },
        {
          "num": 65,
          "title": "מדריך העיר רוצ׳סטר 1946 (D–F) — הרולד לופטין (215 Chestnut)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1946/1946d-f.pdf"
        },
        {
          "num": 11,
          "title": "Brighton Memorial Chapel — ספר תנחומים ברוצ׳סטר (2021, אזכור Nelson Lopatin)",
          "url": "https://brightonmc.com/obituaries/esther-essie-germanow/2371/guestbook/"
        }
      ]
    },
    {
      "key": "eiss_fig_37",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פרל (אייזנשטט) אלטמן",
      "dates": "נפטרה לפני 2025",
      "rel": "בת ג׳ייקוב וסופי",
      "bio": "התגוררה ב־26 Avenue A; נפטרה לפני מאי 2025.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 16,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/"
        }
      ]
    },
    {
      "key": "eiss_fig_38",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ברטה (אייזנשטט) אפשטיין",
      "dates": "1919–1993",
      "rel": "בת ג׳ייקוב וסופי · אשת דניאל אפשטיין (1913–2001)",
      "bio": "בת ג׳ייקוב וסופי אייזנשטט (עבדה כספרית ב־26 Avenue A ב־1940), אשת דניאל אפשטיין. נטמנה לצדו בחלקת המשפחה Mount Hope Range 9a.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        },
        {
          "num": 64,
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_39",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "פיליפ נתן רוגצ׳בסקי",
      "dates": "1911–1998",
      "rel": "בן נתן ולינה · בן 87",
      "bio": "התגורר באיתקה, ניו יורק (מפקד 1950); מונצח ב־Temple Beth El.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        },
        {
          "num": 22,
          "title": "Keces Genealogy — פיליפ נתן רוגצ׳בסקי (1911–1998)",
          "url": "https://keces.com/getperson.php?personID=I14640&tree=tree1"
        },
        {
          "num": 40,
          "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
          "url": "https://tompkins.historyforge.net/buildings/45"
        }
      ]
    },
    {
      "key": "eiss_fig_40",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "תמר (גולדמן) רוגצ׳בסקי",
      "dates": "לא ידוע",
      "rel": "אשת פיליפ נתן",
      "bio": "נישאה ~1943, אם לדבורה; מונצחת בספר הזיכרון של Temple Beth El.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 23,
          "title": "Keces Genealogy — תמר (גולדמן) רוגצ׳בסקי",
          "url": "https://keces.com/getperson.php?personID=i14630&tree=tree1"
        },
        {
          "num": 40,
          "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
          "url": "https://tompkins.historyforge.net/buildings/45"
        },
        {
          "num": 76,
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_41",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "הארי רוגצ׳בסקי",
      "dates": "1918–2013",
      "rel": "בן נתן ולינה · בן 95",
      "bio": "נפטר 30.8.2013; אבי ארבעה (בהם דייב שכתב ״Cousin Paul״); Range 9c.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        },
        {
          "num": 32,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9c (ענף רוגצ׳בסקי)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_42",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "מרים ס. (שר) רוגצ׳בסקי",
      "dates": "1932–2021",
      "rel": "אשת הארי · בת 89",
      "bio": "בעלת עסק קטן מצליחה ברוצ׳סטר; אם לארבעת ילדי הארי.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 55,
          "title": "Legacy — מודעת פטירה: Miriam S. Rogachefsky (2021, בת 89)",
          "url": "https://www.legacy.com/us/obituaries/name/miriam-rogachefsky-obituary?id=31520393"
        },
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        }
      ]
    },
    {
      "key": "eiss_fig_43",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ד״ר היימן רוגצ׳בסקי",
      "dates": "1920–1987",
      "rel": "בן נתן ולינה · בן 67",
      "bio": "מונצח בספר הזיכרון של Temple Beth El; Mount Hope Range 9c.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 50,
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774"
        },
        {
          "num": 32,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9c (ענף רוגצ׳בסקי)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm"
        },
        {
          "num": 76,
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_44",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "לאונרד גורדון",
      "dates": "~1916–לא ידוע",
      "rel": "אח ג׳ודי",
      "bio": "בוגר תיכון פרנקלין (ינואר 1934), 127 Hand St.; מונצח ב־TBE 2025.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 66,
          "title": "ספר מחזור תיכון בנג׳מין פרנקלין, ינואר 1934 — לאונרד גורדון",
          "url": "https://www.libraryweb.org/~digitized/yearbooks/Franklin/1934_January.pdf"
        },
        {
          "num": 63,
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf"
        },
        {
          "num": 75,
          "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
          "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_45",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ליליאן (גורדון) גודמן",
      "dates": "~1918–לא ידוע",
      "rel": "בת מקס ובלאנש · אשת מייק גודמן",
      "bio": "אחותה של ג׳ודי אייזנשטט מ־127 Hand St.; באילן ריק נשואה למייק גודמן (אם למייקל, גייל וג׳יימס), וברישום מ־1936 מופיע רישיון נישואין מ־127 Hand St. (בבדיקה).",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "num": 33,
          "title": "Rochester Daily Record — רישיונות נישואין, מרץ 1936 (ליליאן גורדון, 127 Hand St.)",
          "url": "https://mcnygenealogy.com/vr/daily-record-1936a.htm"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_46",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ויויאן (גורדון) דורן",
      "dates": "לא ידוע",
      "rel": "אחות ג׳ודי (סבירה)",
      "bio": "Gordon במפקד 1930, Dorren באותו משק בית במפקד 1940.",
      "certLevel": "low",
      "certLabel": "סבירה",
      "links": [
        {
          "num": 46,
          "title": "FamilySearch — מפקדי 1930–1940, משק בית בלאנש וג׳ודית גורדון",
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1927&q.surname=Gordon&q.givenName=Judith&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States"
        }
      ]
    },
    {
      "key": "eiss_fig_47",
      "group": "next_gen",
      "groupLabel": "בני הדור הבא שהלכו לעולמם",
      "name": "כריסטין (כריס פראדה) אייזנשטט",
      "dates": "1953–2017",
      "rel": "אשת מייקל · בת 64",
      "bio": "נשיאת Beth Sholom בפרדריק (MD), מתנדבת השנה ברכיבה טיפולית 2008; נפטרה ברוצ׳סטר.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 42,
          "title": "Vineyard Gazette — הספד לכריסטין (כריס) פראדה אייזנשטט (2017)",
          "url": "https://vineyardgazette.com/obituaries/2017/09/18/christine-prada-eissenstat-volunteer-and-community-leader/"
        },
        {
          "num": 67,
          "title": "MV Times — הספד לכריסטין אייזנשטט (2017)",
          "url": "https://www.mvtimes.com/2017/09/18/christine-eissenstat/"
        },
        {
          "num": 53,
          "title": "Frederick News-Post / Legacy — מודעת פטירה: Christine Eissenstat (2017)",
          "url": "https://www.legacy.com/us/obituaries/fredericknewspost/name/christine-eissenstat-obituary?id=16496370"
        }
      ]
    },
    {
      "key": "eiss_fig_48",
      "group": "next_gen",
      "groupLabel": "בני הדור הבא שהלכו לעולמם",
      "name": "אברט סטנלי רובין אייזנשטט",
      "dates": "נפטר לפני 2024",
      "rel": "בן ברנרד ומרתה",
      "bio": "שמו האמצעי Rubin משמר את שם נעורי סבתו נלי; נפטר לפני אביו.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 54,
          "title": "Legacy Remembers — מודעת פטירה: Bernard (Bernie) Eissenstat (2024)",
          "url": "https://www.legacy.com/us/obituaries/legacyremembers/bernard-bernie-eissenstat-obituary?id=55691393"
        }
      ]
    },
    {
      "key": "eiss_fig_49",
      "group": "next_gen",
      "groupLabel": "בני הדור הבא שהלכו לעולמם",
      "name": "סטיבן פיליפ פייס",
      "dates": "נפטר 2023",
      "rel": "בן ליליאן ולסטר",
      "bio": "נשוי לסינאה 46 שנה; אב ל־5, סב ל־14 וסבא־רבא ל־8; White Haven Memorial Park.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 57,
          "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
          "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272"
        }
      ]
    },
    {
      "key": "eiss_fig_50",
      "group": "next_gen",
      "groupLabel": "בני הדור הבא שהלכו לעולמם",
      "name": "פרד תומפסון",
      "dates": "נפטר לפני 2023",
      "rel": "בעל דברה פייס־תומפסון",
      "bio": "מוזכר כגיס שנפטר במודעת הפטירה של סטיבן פייס (אפריל 2023).",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "num": 57,
          "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
          "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272"
        }
      ]
    },
    {
      "key": "eiss_fig_51",
      "group": "founders",
      "groupLabel": "דור המייסדים (1827–1875)",
      "name": "ברוך שטארף",
      "dates": "ראשית המאה ה־19",
      "rel": "אבי משה מאיר שטארפה · השורש המוקדם בענף",
      "bio": "הדמות המוקדמת ביותר המתועדת באילן המשפחה המורחב (סביב 1827), אבי משה מאיר שטארפה וסבו של זאב גורדון.",
      "certLevel": "mid",
      "certLabel": "מאילן המשפחה",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_52",
      "group": "founders",
      "groupLabel": "דור המייסדים (1827–1875)",
      "name": "משה מאיר שטארפה",
      "dates": "~1827–1910 (~83)",
      "rel": "בן ברוך שטארף · בעל בלומה · אבי זאב גורדון",
      "bio": "נולד סביב 1827 ונפטר ב־1910 בגיל ~83. אבי זאב גורדון וראש השושלת המוקדמת בצדה של ג׳ודי אייזנשטט.",
      "certLevel": "mid",
      "certLabel": "מאילן המשפחה",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_53",
      "group": "founders",
      "groupLabel": "דור המייסדים (1827–1875)",
      "name": "בלומה שטארפה",
      "dates": "נ. 1828",
      "rel": "אשת משה מאיר שטארפה · אם זאב גורדון",
      "bio": "נולדה ב־1828, רעיית משה מאיר שטארפה ואמו של זאב גורדון.",
      "certLevel": "mid",
      "certLabel": "מאילן המשפחה",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_54",
      "group": "founders",
      "groupLabel": "דור המייסדים (1827–1875)",
      "name": "לייב קאדר",
      "dates": "המאה ה־19",
      "rel": "אבי יודל קאדר · פומפיאן, ליטא",
      "bio": "אביו של יודל קאדר מפומפיאן שבליטא וסבן של האחיות בלאנש גורדון ובקי סקלר.",
      "certLevel": "mid",
      "certLabel": "מאילן המשפחה",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_55",
      "group": "founders",
      "groupLabel": "דור המייסדים (1827–1875)",
      "name": "ינטה (שטארף) קאדר",
      "dates": "המאה ה־19",
      "rel": "בת משה וריבלה שטארף · אשת יודל קאדר",
      "bio": "רעיית יודל קאדר מפומפיאן ואמן של בלאנש גורדון ובקי סקלר. שם נעוריה Starf מרמז על קרבה קדומה למשפחת שטארפה בצד מקס גורדון.",
      "certLevel": "mid",
      "certLabel": "מאילן המשפחה",
      "links": [
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_56",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "נתן גולדשטיין",
      "dates": "המאה ה־20",
      "rel": "בעל סופי (סוסיה אייזנשטט) · אבי סול (103)",
      "bio": "בעלה של סופי (סוסיה) לבית אייזנשטט (אחות הארי) ומייסד ענף גולדשטיין ברוצ׳סטר (20 בני משפחה).",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 18,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Sol Goldstein (1918–2022, בן 103)",
          "url": "https://brightonmc.com/obituaries/sol-goldstein/2469/"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_57",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "לינה (לאה רובין) גריי",
      "dates": "1896–1991 (~95)",
      "rel": "אחות נלי רובין · אשת אייזיק גריי · אם ל־7",
      "bio": "אחותה של נלי אייזנשטט מרדושקוביצ׳י. היגרה לרוצ׳סטר והקימה עם אייזיק גריי משפחה בת שבעה ילדים (17 דמויות בענף). נטמנה ב־Mount Hope, Range 10a.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 28,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 10a (Isaac 1884–1975 & Lena 1896–1991 Gray)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-10a.htm"
        },
        {
          "num": 17,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Seymour Gray (1924–2018, 70 שנות נישואין)",
          "url": "https://brightonmc.com/obituaries/seymour-gray/2280/"
        },
        {
          "num": 10,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Dolores Gray Schwartz (1930–2024, בת 94)",
          "url": "https://brightonmc.com/obituaries/dolores-schwartz/2807/"
        }
      ]
    },
    {
      "key": "eiss_fig_58",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "אייזיק גריי",
      "dates": "1884–1975 (~91)",
      "rel": "בעל לינה (לאה רובין) גריי · אבי 7 ילדים",
      "bio": "בעלה של לינה (לאה רובין) ואבי סימור גריי, דולורס שוורץ וד״ר סילביה בלום. נטמן ב־Mount Hope Cemetery, Range 10a.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 28,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 10a (Isaac 1884–1975 & Lena 1896–1991 Gray)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-10a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_59",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "בקי (רבקה קאדר) סקלר",
      "dates": "1892–1986 (~94)",
      "rel": "אחות בלאנש גורדון · אשת מייקל סקלר",
      "bio": "בת יודל וינטה קאדר מפומפיאן ואחותה של בלאנש גורדון. האריכה ימים עד ~94 ונטמנה לצד בעלה ב־Britton Road Cemetery.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 27,
          "title": "Monroe County Genealogy — Britton Road Cemetery (Michael 1886–1961 & Rebecca 1892–1986 Sklar)",
          "url": "https://mcnygenealogy.com/cem/britton-road-cem-7.htm"
        },
        {
          "num": 73,
          "title": "Temple Beth El, רוצ׳סטר — נובמבר 2014 (יארצייט Rebecca ו־Leonard Sklar)",
          "url": "https://www.tberoc.org/wp-content/uploads/2019/12/november-2014.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_60",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "מייקל סקלר",
      "dates": "1886–1961 (75)",
      "rel": "בעל בקי (רבקה קאדר) סקלר",
      "bio": "בעלה של בקי (רבקה) סקלר ואבי לאונרד (1913–1990), גרטרוד ווילארד סקלר. נטמן ב־Britton Road Cemetery.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 27,
          "title": "Monroe County Genealogy — Britton Road Cemetery (Michael 1886–1961 & Rebecca 1892–1986 Sklar)",
          "url": "https://mcnygenealogy.com/cem/britton-road-cem-7.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_61",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר",
      "name": "לסר גורדון",
      "dates": "1890–1961 (71)",
      "rel": "ענף גורדון–קאדר · בעל שרה גורדון",
      "bio": "מאומת יחד עם רעייתו שרה במרשם Britton Road Cemetery (1890–1961). שיוכו המדויק בין ענף קאדר לענף זאב גורדון נמצא בבדיקה מול ריק.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 25,
          "title": "Monroe County Genealogy — Britton Road Cemetery (Perry Goldstein 1927–1994; Lesser & Sarah Gordon 1890–1961)",
          "url": "https://mcnygenealogy.com/cem/britton-road-cem-3.htm"
        },
        {
          "num": 68,
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA"
        }
      ]
    },
    {
      "key": "eiss_fig_62",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "סול גולדשטיין",
      "dates": "1918–28.4.2022 (103)",
      "rel": "בן סופי ונתן גולדשטיין · בעל בל (68 שנה)",
      "bio": "שיאן תוחלת החיים בענף אייזנשטט (בן 103!). נבחר להיכל התהילה של הספורט היהודי ברוצ׳סטר (1979), כיהן למעלה מעשור כנשיא Sports for Israel, וחלק 68 שנות נישואין עם בל (זקופסקי). נטמן ב־Britton Road.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 18,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Sol Goldstein (1918–2022, בן 103)",
          "url": "https://brightonmc.com/obituaries/sol-goldstein/2469/"
        },
        {
          "num": 7,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Belle Goldstein לבית Zakofsky (2010, בת 88)",
          "url": "https://brightonmc.com/obituaries/belle-goldstein-nee-zakofsky/2468/"
        }
      ]
    },
    {
      "key": "eiss_fig_63",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "בל (זקופסקי) גולדשטיין",
      "dates": "~1922–15.4.2010 (88)",
      "rel": "אשת סול גולדשטיין (68 שנות נישואין)",
      "bio": "רעייתו של סול גולדשטיין במשך 68 שנות נישואין. נפטרה ב־2010 בגיל 88 ונטמנה ב־Britton Road Cemetery.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 7,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Belle Goldstein לבית Zakofsky (2010, בת 88)",
          "url": "https://brightonmc.com/obituaries/belle-goldstein-nee-zakofsky/2468/"
        },
        {
          "num": 18,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Sol Goldstein (1918–2022, בן 103)",
          "url": "https://brightonmc.com/obituaries/sol-goldstein/2469/"
        }
      ]
    },
    {
      "key": "eiss_fig_64",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "פרי גולדשטיין",
      "dates": "1927–1994 (67)",
      "rel": "בן סופי ונתן גולדשטיין · בעל ג׳ויס הופמן",
      "bio": "אחיו של סול גולדשטיין ובעלה של ג׳ויס ל. הופמן (נפטרה ב־2024), הורים לארבעה. נטמן ב־Britton Road Cemetery.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 25,
          "title": "Monroe County Genealogy — Britton Road Cemetery (Perry Goldstein 1927–1994; Lesser & Sarah Gordon 1890–1961)",
          "url": "https://mcnygenealogy.com/cem/britton-road-cem-3.htm"
        },
        {
          "num": 12,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Joyce L. Goldstein לבית Hoffman (2024)",
          "url": "https://brightonmc.com/obituaries/joyce-l-goldstein/2800/"
        }
      ]
    },
    {
      "key": "eiss_fig_65",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "סימור גריי",
      "dates": "1924–11.10.2018 (~94)",
      "rel": "בן לינה ואייזיק גריי · 70 שנות נישואין לבוורלי",
      "bio": "אחיינה של נלי רובין אייזנשטט. חלק עם רעייתו בוורלי כהן 70 שנות נישואין ברוצ׳סטר — בדיוק כמו בן־דודו פול ורעייתו ג׳ודי. נטמן ב־White Haven Memorial Park.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 17,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Seymour Gray (1924–2018, 70 שנות נישואין)",
          "url": "https://brightonmc.com/obituaries/seymour-gray/2280/"
        },
        {
          "num": 9,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Beverly L. Gray לבית Cohen (1927–2024, בת 96)",
          "url": "https://brightonmc.com/obituaries/beverly-l-gray/2740/"
        }
      ]
    },
    {
      "key": "eiss_fig_66",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "בוורלי (כהן) גריי",
      "dates": "1927–1.4.2024 (96)",
      "rel": "אשת סימור גריי (70 שנות נישואין)",
      "bio": "רעייתו של סימור גריי במשך 70 שנות נישואין. נפטרה ב־2024 בגיל 96 ונטמנה לצדו ב־White Haven Memorial Park.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 9,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Beverly L. Gray לבית Cohen (1927–2024, בת 96)",
          "url": "https://brightonmc.com/obituaries/beverly-l-gray/2740/"
        },
        {
          "num": 17,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Seymour Gray (1924–2018, 70 שנות נישואין)",
          "url": "https://brightonmc.com/obituaries/seymour-gray/2280/"
        }
      ]
    },
    {
      "key": "eiss_fig_67",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "דולורס (גריי) שוורץ",
      "dates": "1930–17.10.2024 (94)",
      "rel": "בת לינה ואייזיק גריי · בת־דודתו של פול",
      "bio": "מורה ויועצת בתיכון East High ברוצ׳סטר, שחקנית ברידג׳ בדרגת Gold Life Master שטיילה בכל שבע היבשות. נפטרה בגיל 94.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 10,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Dolores Gray Schwartz (1930–2024, בת 94)",
          "url": "https://brightonmc.com/obituaries/dolores-schwartz/2807/"
        }
      ]
    },
    {
      "key": "eiss_fig_68",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "הרולד לופטין",
      "dates": "1917–1996 (79)",
      "rel": "בעל אסתר (אייזנשטט) לופטין · 215 Chestnut St.",
      "bio": "מנהל ברוצ׳סטר (מתועד ב־215 Chestnut St. במדריך העיר 1946), בעלה של אסתר אייזנשטט. נטמן בחלקה המשפחתית Mount Hope Range 9b.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 31,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9b (Esther 1925–1974 & Harold 1917–1996 Lopatin)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9b.htm"
        },
        {
          "num": 65,
          "title": "מדריך העיר רוצ׳סטר 1946 (D–F) — הרולד לופטין (215 Chestnut)",
          "url": "https://www.libraryweb.org/rochcitydir/images/1946/1946d-f.pdf"
        }
      ]
    },
    {
      "key": "eiss_fig_69",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "דניאל אפשטיין",
      "dates": "1913–2001 (88)",
      "rel": "בעל ברטה (אייזנשטט) אפשטיין",
      "bio": "בעלה של ברטה אייזנשטט (בת ג׳ייקוב וסופי). נטמן לצדה בחלקה המשפחתית Mount Hope Cemetery, Range 9a.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 30,
          "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm"
        }
      ]
    },
    {
      "key": "eiss_fig_70",
      "group": "first_american",
      "groupLabel": "דור אמריקאי ראשון",
      "name": "פלורנס הליס",
      "dates": "~1940–לפני מאי 2025",
      "rel": "אחותה הצעירה של ז׳קלין (הליס) אייזנשטט",
      "bio": "נשלחה בגיל 18 חודשים עם אחותה ז׳קלין (6.5) מפריז למסתור אצל ״טאנט קלייר״ בכפר איטיי (1942–1944). התגוררה בהמשך אף היא בברייטון, רוצ׳סטר, ונפטרה לפני מאי 2025.",
      "certLevel": "high",
      "certLabel": "מאומת",
      "links": [
        {
          "num": 77,
          "title": "Brighton Post (15 במאי 1985) / Yad Vashem France — סיפור ההצלה של ז׳קלין ופלורנס הליס ו״טאנט קלייר״",
          "url": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf"
        },
        {
          "num": 16,
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/"
        }
      ]
    }
  ],
  "figuresNote": "70 דמויות היסטוריות מרכזיות (מתוך 107 דמויות היסטוריות ו־90 בני משפחה חיים — 197 רשומות בסך הכול ב־11 תת־ענפים; דצמבר 2026). לחיצה על כל כרטיס פותחת פרופיל מלא עם קישורים ישירים למקורות הארכיון ולעץ החי.",
  "discrepancies": [
    {
      "topic": "הורי נלי רובין",
      "primaryRecord": "Abraham Rubin בתעודת הנישואין (25.3.1923) ו־Anna במפקדי 1915/1920.",
      "treeGap": "באילן MyHeritage מופיעים ״Peretz Rubin״ ו־״Rive Rubin״.",
      "statusLabel": "סתירה",
      "statusType": "mid",
      "nextStep": "לברר מול ריק אם מדובר בשמות יידיים/אמצעיים או במקור משפחתי אחר."
    },
    {
      "topic": "Irving, Roy ו־Lesser Gordon",
      "primaryRecord": "לסר ושרה גורדון מאומתים ב־Britton Road (1890–1961).",
      "treeGap": "באילן ריק משויכים כילדי יודל וינטה קאדר אך נושאים את השם Gordon.",
      "statusLabel": "לבדיקה",
      "statusType": "mid",
      "nextStep": "לאמת אם עברתו/אמרקנו את Kader ← Gordon או שהם אחי מקס (בני זאב והינדה)."
    },
    {
      "topic": "ליליאן גורדון (1936 vs גודמן)",
      "primaryRecord": "רישיון נישואין 16.3.1936 מ־127 Hand St. עם Sidney Strassman.",
      "treeGap": "באילן ריק נשואה ל־Mike Goodman (אם למייקל, גייל וג׳יימס).",
      "statusLabel": "לבדיקה",
      "statusType": "mid",
      "nextStep": "לברר אם היו נישואין שניים או שמדובר בשכנה Lillian B מ־127 Hand."
    },
    {
      "topic": "שנת פטירת הארי ופיליפ",
      "primaryRecord": "הארי: 31.5.1962 (מאומת ביארצייט TBD). פיליפ: לפני 1940 (וכנראה לפני 1929).",
      "treeGap": "באילן ריק: הארי 1961, פיליפ ~1900.",
      "statusLabel": "1962 מאומת",
      "statusType": "high",
      "nextStep": "לשמור על 1962 באפליקציה ולבדוק מול ריק את שנת פטירת פיליפ."
    },
    {
      "topic": "4 כפילויות באילן ריק + ילדי פיליפ רוגצ׳בסקי",
      "primaryRecord": "ב־DB שלנו: דבורה רוגצ׳בסקי (מפקד 1950 איתקה); אסתר וברטה תחת ג׳ייקוב בלבד.",
      "treeGap": "אצל ריק: David & Neil תחת פיליפ רוגצ׳בסקי; ו־4 כפילויות של Epstein/Lopatin תחת פנחס.",
      "statusLabel": "נוקה ב־DB",
      "statusType": "high",
      "nextStep": "הכפילויות לא הוכנסו ל־DB; לשמור את שלושת ילדי פיליפ עד לאימות."
    },
    {
      "topic": "קשר Starf / Starpe והצד של רחל",
      "primaryRecord": "שני סבים קדומים נושאים שם Starf/Starpe (1827). הצד של רחל ב־MyHeritage טרם נסרק.",
      "treeGap": "נותרו ~50 דמויות מתוך 220 בעץ ריק (בעיקר בצד פודלובסקי).",
      "statusLabel": "פתוח",
      "statusType": "low",
      "nextStep": "לשמור .mht ממסך רחל אם רוצים להשלים את 100% מ־220 הדמויות."
    }
  ],
  "sources": [
    {
      "id": 1,
      "title": "עלון Temple Beth David, רוצ׳סטר — יוני 2012",
      "host": "tbdrochester.org",
      "url": "http://www.tbdrochester.org/wp-content/uploads/2012/05/June-2012.pdf",
      "category": "archive"
    },
    {
      "id": 2,
      "title": "עלון Temple Beth David, רוצ׳סטר — מאי–יוני 2017",
      "host": "tbdrochester.org",
      "url": "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf",
      "category": "archive"
    },
    {
      "id": 3,
      "title": "עלון Temple Beth David — מאי–יוני 2021 (יארצייט הארי כ״ז באייר ונלי י״ח בסיוון)",
      "host": "tbdrochester.org",
      "url": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf",
      "category": "archive"
    },
    {
      "id": 4,
      "title": "עלון Temple Beth David — ינואר 2022 (יארצייט מקס גורדון כ׳ בשבט)",
      "host": "tbdrochester.org",
      "url": "http://www.tbdrochester.org/wp-content/uploads/2021/12/2022-January-Bulletin.pdf",
      "category": "archive"
    },
    {
      "id": 5,
      "title": "עלון Temple Beth David — 2024 (יארצייט בלאנש גורדון י״ז בניסן)",
      "host": "tbdrochester.org",
      "url": "http://www.tbdrochester.org/wp-content/uploads/2025/06/2024-June-July-Bulletin.pdf",
      "category": "archive"
    },
    {
      "id": 6,
      "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
      "host": "ancestors.familysearch.org",
      "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962",
      "category": "archive"
    },
    {
      "id": 7,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Belle Goldstein לבית Zakofsky (2010, בת 88)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/belle-goldstein-nee-zakofsky/2468/",
      "category": "archive"
    },
    {
      "id": 8,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Bernice Sklar לבית Lipchitz (1926–2019)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/bernice-sklar/341/",
      "category": "archive"
    },
    {
      "id": 9,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Beverly L. Gray לבית Cohen (1927–2024, בת 96)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/beverly-l-gray/2740/",
      "category": "archive"
    },
    {
      "id": 10,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Dolores Gray Schwartz (1930–2024, בת 94)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/dolores-schwartz/2807/",
      "category": "archive"
    },
    {
      "id": 11,
      "title": "Brighton Memorial Chapel — ספר תנחומים ברוצ׳סטר (2021, אזכור Nelson Lopatin)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/esther-essie-germanow/2371/guestbook/",
      "category": "archive"
    },
    {
      "id": 12,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Joyce L. Goldstein לבית Hoffman (2024)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/joyce-l-goldstein/2800/",
      "category": "archive"
    },
    {
      "id": 13,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Judith (Judy) Eissenstat (2021, בת 93)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/",
      "category": "archive"
    },
    {
      "id": 14,
      "title": "Brighton Memorial Chapel — ספר תנחומים לג׳ודי אייזנשטט (\"Cousin Paul\", 2021)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/guestbook/",
      "category": "archive"
    },
    {
      "id": 15,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Paul Eissenstat (2023, בן 99)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/paul-eissenstat/2664/",
      "category": "archive"
    },
    {
      "id": 16,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
      "category": "archive"
    },
    {
      "id": 17,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Seymour Gray (1924–2018, 70 שנות נישואין)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/seymour-gray/2280/",
      "category": "archive"
    },
    {
      "id": 18,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Sol Goldstein (1918–2022, בן 103)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/sol-goldstein/2469/",
      "category": "archive"
    },
    {
      "id": 19,
      "title": "Oklahoma State University Emeriti — לזכרו של פרופ׳ Bernard Eissenstat (2024)",
      "host": "emeriti.okstate.edu",
      "url": "https://emeriti.okstate.edu/in-memory/eissenstat_bernard.pdf",
      "category": "archive"
    },
    {
      "id": 20,
      "title": "Wikipedia — Everett Eissenstat (ביוגרפיה ציבורית)",
      "host": "en.wikipedia.org",
      "url": "https://en.wikipedia.org/wiki/Everett_Eissenstat",
      "category": "archive"
    },
    {
      "id": 21,
      "title": "Jewish Federation of Rochester CHAI Archive — קרן הזיכרון לז׳קלין אייזנשטט",
      "host": "jewishrochester-chai-archive.s3.us-east-2.amazonaws.com",
      "url": "https://jewishrochester-chai-archive.s3.us-east-2.amazonaws.com/E.html",
      "category": "archive"
    },
    {
      "id": 22,
      "title": "Keces Genealogy — פיליפ נתן רוגצ׳בסקי (1911–1998)",
      "host": "keces.com",
      "url": "https://keces.com/getperson.php?personID=I14640&tree=tree1",
      "category": "archive"
    },
    {
      "id": 23,
      "title": "Keces Genealogy — תמר (גולדמן) רוגצ׳בסקי",
      "host": "keces.com",
      "url": "https://keces.com/getperson.php?personID=i14630&tree=tree1",
      "category": "archive"
    },
    {
      "id": 24,
      "title": "תיכון בנג׳מין פרנקלין, רוצ׳סטר — תוכניית הבוגרים 1950 (Sylvia Eissenstat)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/book/franklin-graduation-1950.pdf",
      "category": "archive"
    },
    {
      "id": 25,
      "title": "Monroe County Genealogy — Britton Road Cemetery (Perry Goldstein 1927–1994; Lesser & Sarah Gordon 1890–1961)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/britton-road-cem-3.htm",
      "category": "archive"
    },
    {
      "id": 26,
      "title": "Monroe County Genealogy — Britton Road Cemetery (Edna, Garson & Kayla Ann Marcus)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/britton-road-cem-5.htm",
      "category": "archive"
    },
    {
      "id": 27,
      "title": "Monroe County Genealogy — Britton Road Cemetery (Michael 1886–1961 & Rebecca 1892–1986 Sklar)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/britton-road-cem-7.htm",
      "category": "archive"
    },
    {
      "id": 28,
      "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 10a (Isaac 1884–1975 & Lena 1896–1991 Gray)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-10a.htm",
      "category": "archive"
    },
    {
      "id": 29,
      "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 7 (Leonard Sklar 1913–1990)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-7b.htm",
      "category": "archive"
    },
    {
      "id": 30,
      "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9a (אייזנשטט; Bertha 1919–1993 & Daniel 1913–2001 Epstein)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
      "category": "archive"
    },
    {
      "id": 31,
      "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9b (Esther 1925–1974 & Harold 1917–1996 Lopatin)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-9b.htm",
      "category": "archive"
    },
    {
      "id": 32,
      "title": "Monroe County Genealogy — Mount Hope Cemetery, Range 9c (ענף רוגצ׳בסקי)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
      "category": "archive"
    },
    {
      "id": 33,
      "title": "Rochester Daily Record — רישיונות נישואין, מרץ 1936 (ליליאן גורדון, 127 Hand St.)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/vr/daily-record-1936a.htm",
      "category": "archive"
    },
    {
      "id": 34,
      "title": "University of Virginia Miller Center — פרופיל Everett Eissenstat",
      "host": "millercenter.org",
      "url": "https://millercenter.org/experts/everett-eissenstat",
      "category": "archive"
    },
    {
      "id": 35,
      "title": "OSU Global Studies News — Everett Eissenstat (2023)",
      "host": "news.okstate.edu",
      "url": "https://news.okstate.edu/articles/global-studies/2023/global_briefing_series_everett_eissenstat",
      "category": "archive"
    },
    {
      "id": 36,
      "title": "Arizona Daily Sun (26 באוגוסט 1972) — הצטרפות מרתה אייזנשטט לסגל NAU",
      "host": "newspaperarchive.com",
      "url": "https://newspaperarchive.com/arizona-daily-sun-aug-26-1972-p-1/",
      "category": "archive"
    },
    {
      "id": 37,
      "title": "Lawrence Journal-World (19 ביוני 1963) — דיווח לידה בלורנס, קנזס",
      "host": "newspaperarchive.com",
      "url": "https://newspaperarchive.com/lawrence-journal-world-jun-19-1963-p-2/",
      "category": "archive"
    },
    {
      "id": 38,
      "title": "The Stillwater NewsPress — מודעת פטירה: פרופ׳ Bernard Eissenstat (2024)",
      "host": "obituaries.stwnewspress.com",
      "url": "https://obituaries.stwnewspress.com/obituary/bernard-eissenstat-1090256361",
      "category": "archive"
    },
    {
      "id": 39,
      "title": "University of Idaho — תוכניית טקס בוגרים, מאי 1981 (David Eissenstat)",
      "host": "objects.lib.uidaho.edu",
      "url": "https://objects.lib.uidaho.edu/commencement/commencement-may1981.pdf",
      "category": "archive"
    },
    {
      "id": 40,
      "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
      "host": "tompkins.historyforge.net",
      "url": "https://tompkins.historyforge.net/buildings/45",
      "category": "archive"
    },
    {
      "id": 41,
      "title": "Modern Drama (מאי 1962) — ביבליוגרפיית ארתור מילר מאת Martha Turnquist Eissenstat",
      "host": "utppublishing.com",
      "url": "https://utppublishing.com/doi/abs/10.3138/md.5.1.93",
      "category": "archive"
    },
    {
      "id": 42,
      "title": "Vineyard Gazette — הספד לכריסטין (כריס) פראדה אייזנשטט (2017)",
      "host": "vineyardgazette.com",
      "url": "https://vineyardgazette.com/obituaries/2017/09/18/christine-prada-eissenstat-volunteer-and-community-leader/",
      "category": "archive"
    },
    {
      "id": 43,
      "title": "Congregation Beth Sholom, רוצ׳סטר — לוח יארצייט (אנה וג׳ייקוב אייזנשטט)",
      "host": "bethsholomrochester.org",
      "url": "https://www.bethsholomrochester.org/yahrzeits",
      "category": "archive"
    },
    {
      "id": 44,
      "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
      "category": "archive"
    },
    {
      "id": 45,
      "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 46,
      "title": "FamilySearch — מפקדי 1930–1940, משק בית בלאנש וג׳ודית גורדון",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1927&q.surname=Gordon&q.givenName=Judith&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 47,
      "title": "FamilySearch — מפקדי 1930–1950 ו־NUMIDENT, בלאנש גורדון",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.surname=Gordon&q.givenName=Blanche&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 48,
      "title": "GenealogyBuff Arizona — רישום Turnquist (אריזונה)",
      "host": "genealogybuff.com",
      "url": "https://www.genealogybuff.com/az/state/webbbs_config.pl/noframes/read/818",
      "category": "archive"
    },
    {
      "id": 49,
      "title": "Inter-American Development Bank (IDB) — ביוגרפיה רשמית: Everett Eissenstat, EVP & COO",
      "host": "iadb.org",
      "url": "https://www.iadb.org/en/who-we-are/how-we-are-organized/management-biographies/everett-eissenstat",
      "category": "archive"
    },
    {
      "id": 50,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
      "category": "archive"
    },
    {
      "id": 51,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028",
      "category": "archive"
    },
    {
      "id": 52,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387",
      "category": "archive"
    },
    {
      "id": 53,
      "title": "Frederick News-Post / Legacy — מודעת פטירה: Christine Eissenstat (2017)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/fredericknewspost/name/christine-eissenstat-obituary?id=16496370",
      "category": "archive"
    },
    {
      "id": 54,
      "title": "Legacy Remembers — מודעת פטירה: Bernard (Bernie) Eissenstat (2024)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/legacyremembers/bernard-bernie-eissenstat-obituary?id=55691393",
      "category": "archive"
    },
    {
      "id": 55,
      "title": "Legacy — מודעת פטירה: Miriam S. Rogachefsky (2021, בת 89)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/miriam-rogachefsky-obituary?id=31520393",
      "category": "archive"
    },
    {
      "id": 56,
      "title": "Legacy — מודעת פטירה: Phillip Eissenstat (2025)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/phillip-eissenstat-obituary?id=58368629",
      "category": "archive"
    },
    {
      "id": 57,
      "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272",
      "category": "archive"
    },
    {
      "id": 58,
      "title": "LegiStorm — ביוגרפיית קונגרס וממשל: Everett Harry Eissenstat",
      "host": "legistorm.com",
      "url": "https://www.legistorm.com/person/bio/8070/Everett_Harry_Eissenstat.html",
      "category": "archive"
    },
    {
      "id": 59,
      "title": "מדריך העיר רוצ׳סטר 1931 (Q–R) — נתן ולינה רוגצ׳בסקי, 79 Nassau St.",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1931/1931q-r.pdf",
      "category": "archive"
    },
    {
      "id": 60,
      "title": "מדריך העסקים רוצ׳סטר 1932 — Wilpe Chemical Mfg Co (ויליאם פ. אייזנשטט)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932busdir.pdf",
      "category": "archive"
    },
    {
      "id": 61,
      "title": "מדריך העיר רוצ׳סטר 1932 (D–F) — ג׳ייקוב (64 Huntington Park) והארי (11 Trenaman St.)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932d-f.pdf",
      "category": "archive"
    },
    {
      "id": 62,
      "title": "מדריך העיר רוצ׳סטר 1936 (D–F) — הארי (11 Trenaman St.) וג׳ייקוב (26 Avenue A)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1936/1936d-f.pdf",
      "category": "archive"
    },
    {
      "id": 63,
      "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
      "category": "archive"
    },
    {
      "id": 64,
      "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
      "category": "archive"
    },
    {
      "id": 65,
      "title": "מדריך העיר רוצ׳סטר 1946 (D–F) — הרולד לופטין (215 Chestnut)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1946/1946d-f.pdf",
      "category": "archive"
    },
    {
      "id": 66,
      "title": "ספר מחזור תיכון בנג׳מין פרנקלין, ינואר 1934 — לאונרד גורדון",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/~digitized/yearbooks/Franklin/1934_January.pdf",
      "category": "archive"
    },
    {
      "id": 67,
      "title": "MV Times — הספד לכריסטין אייזנשטט (2017)",
      "host": "mvtimes.com",
      "url": "https://www.mvtimes.com/2017/09/18/christine-eissenstat/",
      "category": "archive"
    },
    {
      "id": 68,
      "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
      "host": "myheritage.co.il",
      "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
      "category": "archive"
    },
    {
      "id": 69,
      "title": "Penn State News — פרישת פרופ׳ David Eissenstat לאחר שלושה עשורים",
      "host": "psu.edu",
      "url": "https://www.psu.edu/news/academics/story/eissenstat-retires-college-ag-sciences-after-three-decades-penn-state",
      "category": "archive"
    },
    {
      "id": 70,
      "title": "Resthaven Memorial Gardens — מודעת פטירה: Christine Eissenstat (2017)",
      "host": "resthaven.us",
      "url": "https://www.resthaven.us/obituaries/christine-eissenstat-46726/obituary",
      "category": "archive"
    },
    {
      "id": 71,
      "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
      "host": "rochester.edu",
      "url": "https://www.rochester.edu/adv/class/memoriam?page=15",
      "category": "archive"
    },
    {
      "id": 72,
      "title": "St. Lawrence University — פרופיל סגל: פרופ׳ Howard Eissenstat",
      "host": "stlawu.edu",
      "url": "https://www.stlawu.edu/people/dr-howard-eissenstat",
      "category": "archive"
    },
    {
      "id": 73,
      "title": "Temple Beth El, רוצ׳סטר — נובמבר 2014 (יארצייט Rebecca ו־Leonard Sklar)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2019/12/november-2014.pdf",
      "category": "archive"
    },
    {
      "id": 74,
      "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf",
      "category": "archive"
    },
    {
      "id": 75,
      "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf",
      "category": "archive"
    },
    {
      "id": 76,
      "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
      "category": "archive"
    },
    {
      "id": 77,
      "title": "Brighton Post (15 במאי 1985) / Yad Vashem France — סיפור ההצלה של ז׳קלין ופלורנס הליס ו״טאנט קלייר״",
      "host": "yadvashem-france.org",
      "url": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf",
      "category": "archive"
    },
    {
      "id": 78,
      "title": "Jewish Virtual Library — תולדות קהילת רדושקוביצ׳י (מפקד 1897: 1,519 יהודים, 58.9%)",
      "host": "jewishvirtuallibrary.org",
      "url": "https://jewishvirtuallibrary.org/radoshkovichi",
      "category": "shtetl"
    },
    {
      "id": 79,
      "title": "ESJF Jewish Cemeteries — קהילת פומפיאן, ליטא (מפקד 1897: 1,017 יהודים, 69%)",
      "host": "jewishcemeteries.eu",
      "url": "https://www.jewishcemeteries.eu/cemeteries/pumpenai-jewish-cemetery",
      "category": "shtetl"
    },
    {
      "id": 80,
      "title": "Litvak Shtetls — פומפיאן (כיכר השוק בצורת כף יד פתוחה)",
      "host": "litvakshtetls.com",
      "url": "https://litvakshtetls.com/pumpenai-pumpyan/",
      "category": "shtetl"
    },
    {
      "id": 81,
      "title": "YIVO Encyclopedia of Jews in Eastern Europe — יהדות בלארוס במאות ה־19–20",
      "host": "encyclopedia.yivo.org",
      "url": "https://encyclopedia.yivo.org/article/2003",
      "category": "shtetl"
    },
    {
      "id": 82,
      "title": "Monroe County Genealogy — תעתיקי מצבות Stone Road Cemetery (זאב 1851–1916, הינדה 1856–1940, מקס 1890–1928)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/stone-road-1.htm",
      "category": "archive"
    },
    {
      "id": 83,
      "title": "טבלת מהגרי ראדושקוביץ׳ באליס איילנד (Peretz 1905, Abram 1907, Neche/Berl/Jankel 1910)",
      "host": "eilatgordinlevitan.com",
      "url": "http://www.eilatgordinlevitan.com/radoshkovichi/r_pages/r_ellis.html",
      "category": "archive"
    },
    {
      "id": 84,
      "title": "מדריכי העיר רוצ׳סטר 1931–1943 — Abram & Annie Rubin (33 / 18 / 31 Thomas St.)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1934/1934q-r.pdf",
      "category": "archive"
    }
  ],
  "colophon": "הופק מתוך family_tree_DB (תצלום מאומת: 558 צמתים, 919 קשרים; ענף אייזנשטט: 197 דמויות — 107 היסטוריות ו־90 חיות; 77 מקורות ארכיון + 4 מקורות היסטוריים על עיירות המוצא), דצמבר 2026. שלושת האיורים בכרוניקה הם איורי עריכה מקוריים ולא תצלומי ארכיון.",
  "subBranches": [
    {
      "id": "gordon_kader",
      "name": "גורדון–קאדר–שטארף (ג׳ודי)",
      "total": 46,
      "historical": 33,
      "living": 13,
      "years": "1827–2024",
      "summary": "משה מאיר ובלומה שטארפה, זאב והינדה גורדון (1851–1916, 1856–1940), לייב/יודל וינטה קאדר, מקס (1890–1928) ובלאנש (94), זבל ודורה, לסר ושרה (1890–1961), אירבינג ורוי, משפחות לאונרד, ליליאן גודמן וויויאן.",
      "cemeteries": "Mount Hope · Britton Rd · Stone Rd"
    },
    {
      "id": "core_paul_bernie",
      "name": "פיליפ ואנה, הארי ונלי (פול וברני)",
      "total": 26,
      "historical": 11,
      "living": 15,
      "years": "1860–2026",
      "summary": "מייסדי הענף מפאריץ׳ ורדושקוביצ׳י; הארי (1895–1962) ונלי (1900–1981); ויליאם ומרסיה; פול (99) וג׳ודי (93) וארבעת בניהם (מייקל וכריס, ריק, דייוויד, הווארד); פרופ׳ ברני (96), מרתה טורנקוויסט וארבעת בניהם (כולל אוורט).",
      "cemeteries": "Mount Hope 9a · Fairlawn · Resthaven"
    },
    {
      "id": "goldstein",
      "name": "סופי (סוסיה) ונתן גולדשטיין",
      "total": 20,
      "historical": 11,
      "living": 9,
      "years": "1918–2024",
      "summary": "אחות הארי ובעלה נתן; סול (1918–2022, בן 103) ובל (68 שנות נישואין), פרי (1927–1994) וג׳ויס (ד. 2024) וארבעת ילדיהם, ויליאם ורודה, עדנה (1933–1997), גרסון וקיילה אן מרקוס, ועדה גולדברג.",
      "cemeteries": "Britton Road (6)"
    },
    {
      "id": "pies",
      "name": "ליליאן ולסטר פייס",
      "total": 20,
      "historical": 4,
      "living": 16,
      "years": "1925–2023",
      "summary": "ליליאן ס. (אייזנשטט) פייס (1925–2011, מתווכת הנדל״ן המורשית הראשונה ברוצ׳סטר) ולסטר פייס; סטיבן פיליפ (ד. 2023, 5 ילדים, 14 נכדים, 8 נינים), הארווי, מיטשל ודברה.",
      "cemeteries": "Mount Hope · White Haven"
    },
    {
      "id": "rogachefsky",
      "name": "לינה ונתן רוגצ׳בסקי",
      "total": 19,
      "historical": 7,
      "living": 12,
      "years": "1890–2021",
      "summary": "לינה לבית אייזנשטט (1890–1982) ונתן (1890–1955, נגר ב־79 Nassau St.); פיליפ נתן ותמר (איתקה), הארי (1918–2013, 95) ומרים (89), ד״ר היימן (1920–1987) ודיאנה.",
      "cemeteries": "Mount Hope Range 9c (4)"
    },
    {
      "id": "gray",
      "name": "לינה (לאה רובין) ואייזיק גריי",
      "total": 17,
      "historical": 11,
      "living": 6,
      "years": "1884–2024",
      "summary": "אחות נלי (1896–1991) ואייזיק גריי (1884–1975); 7 ילדים — דולורס שוורץ (1930–2024, 94), סימור (94) ובוורלי (96) גריי (70 שנות נישואין), ד״ר סילביה וד״ר סם בלום, אוולין, מרווין, דייוויד ולואיס.",
      "cemeteries": "Mount Hope 10a · White Haven"
    },
    {
      "id": "jacob_halis",
      "name": "ג׳ייקוב וסופי אייזנשטט (+ הליס)",
      "total": 15,
      "historical": 11,
      "living": 4,
      "years": "1892–2025",
      "summary": "ג׳ייקוב (1892–1955) וסופי מילר (1895–1951); פיליפ (1929–2025, 95) וז׳קלין הליס (1936–1999) + אחותה פלורנס הליס ואביהן; אסתר (1925–1974) והרולד (1917–1996) לופטין; ברטה (1919–1993) ודניאל (1913–2001) אפשטיין; פרל אלטמן.",
      "cemeteries": "Mount Hope Range 9a/9b"
    },
    {
      "id": "rubin",
      "name": "אברהם ואנה רובין (אחי נלי)",
      "total": 15,
      "historical": 9,
      "living": 6,
      "years": "1900–הווה",
      "summary": "אברהם (1872–1947) ואנה (1877–1948) רובין מראדושקוביץ׳ ורוצ׳סטר (33/18 Thomas St., מפקדי 1915/1920; באילן ריק: Peretz & Rive — נבחן ללא מיזוג); בארני/בערל (+ מרי), ג׳ייקוב/יענקל (+ מרי; 31 Thomas St.), איזידור (+ שרה) וסנה.",
      "cemeteries": "Britton Rd (Gideon Lodge #785)"
    },
    {
      "id": "kaplan",
      "name": "סיידי ונתן קפלן",
      "total": 8,
      "historical": 2,
      "living": 6,
      "years": "המאה ה־20",
      "summary": "סיידי (אייזנשטט) קפלן (אחות הארי) ובעלה נתן קפלן; פיל וגייל, פאני ובן, רוז (ג׳ון) וג׳ו רוק.",
      "cemeteries": "בבדיקה"
    },
    {
      "id": "sklar",
      "name": "בקי (קאדר) ומייקל סקלר",
      "total": 6,
      "historical": 6,
      "living": 0,
      "years": "1886–2019",
      "summary": "בקי/רבקה (1892–1986, אחות בלאנש) ומייקל (1886–1961) סקלר; לאונרד (1913–1990), גרטרוד, ווילארד ורעייתו ברניס (1926–2019).",
      "cemeteries": "Britton Rd · Mount Hope 7"
    },
    {
      "id": "vicker",
      "name": "סילביה ופרד ויקר",
      "total": 5,
      "historical": 2,
      "living": 3,
      "years": "1932–2018",
      "summary": "סילביה ג׳ין (אייזנשטט) ויקר (1932–2018, 86; בוגרת פרנקלין 1950; עברה לטורונטו), פרד ויקר, רוברט ופיליפ.",
      "cemeteries": "Mount Hope"
    }
  ]
};
