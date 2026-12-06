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
  discrepancies: z.array(eissenstatDiscrepancySchema),
  sources: z.array(eissenstatSourceSchema),
  colophon: z.string(),
});

export type EissenstatChapter = z.infer<typeof eissenstatChapterSchema>;
export type EissenstatShtetl = z.infer<typeof eissenstatShtetlSchema>;
export type EissenstatAddress = z.infer<typeof eissenstatAddressSchema>;
export type EissenstatYahrzeit = z.infer<typeof eissenstatYahrzeitSchema>;
export type EissenstatFigure = z.infer<typeof eissenstatFigureSchema>;
export type EissenstatDiscrepancy = z.infer<typeof eissenstatDiscrepancySchema>;
export type EissenstatSource = z.infer<typeof eissenstatSourceSchema>;
export type EissenstatStoryData = z.infer<typeof eissenstatStorySchema>;

export const eissenstatStoryHe: EissenstatStoryData = {
  "id": "eissenstat",
  "title": "מפאריץ׳ ורדושקוביצ׳י אל רחוב טרנמן: מאה שנה למשפחת אייזנשטט ברוצ׳סטר",
  "subtitle": "שישה דורות שמתחילים בשלוש עיירות באימפריה הרוסית, מכים שורש ברדיוס הליכה אחד ברובע 8 של רוצ׳סטר, ונפרשים עד לאוניברסיטאות ארה״ב, הבית הלבן וירושלים.",
  "heroBadge": "כרוניקה משפחתית מתועדת · פאריץ׳ · רדושקוביצ׳י · פומפיאן · רוצ׳סטר · איטיי · ירושלים",
  "leadVerdict": "בסיס הנתונים מרכז כיום 95 בני משפחה בענף אייזנשטט–גורדון–רובין–רוגצ׳בסקי — מהם 50 דמויות היסטוריות ו־45 בני משפחה חיים — הנשענים על 64 מקורות ארכיון וציבור מקושרים. מול הסיפור הטרגי של משפחת פודלובסקי שנעקרה מפולין בשואה, ענף אייזנשטט מספר את הקשת המשלימה של ההגירה היהודית: קבלני בניין, חייטים ונגרים שהגיעו לניו יורק ערב מלחמת העולם הראשונה, הקימו שושלת חריגה באריכות ימיה, ושני דורות אחר כך הפכו לפרופסורים, מדענים, חלוצת נדל״ן ובכיר בממשל האמריקאי.",
  "heroImage": {
    "src": "/stories/eissenstat-ward8.jpg",
    "alt": "איור בצבעי מים ודיו של רחוב מגורים שקט ברוצ׳סטר ניו יורק בשנות השלושים בשעות אחר הצהריים הסתוויות, עם בתי עץ בעלי מרפסות מוארות, חנות לבנים בפינה ועצי אדר בשלכת",
    "caption": "איור עריכתי בהשראת הרחובות ההיסטוריים של רובע 8 ברוצ׳סטר (Trenaman St., Hand St., Avenue A, Avenue B, Nassau St.), שבהם התגוררו בני אייזנשטט, גורדון ורוגצ׳בסקי בשנות ה־30 של המאה ה־20."
  },
  "stats": {
    "marriageYears": "70 שנה",
    "marriageYearsDesc": "שנות נישואין של פול וג׳ודי אייזנשטט (1950–2021) — הציר שחיבר את כל הענף",
    "people": "95 דמויות",
    "peopleDesc": "50 דמויות היסטוריות ו־45 חיים בשמונה תת־ענפים מחוברים (72 מאומתות ישירות)",
    "longevity": "91.8 שנה",
    "longevityDesc": "גיל פטירה ממוצע של ארבעת ילדי הארי ונלי: פול (99), ברני (96), ליליאן (86) וסילביה (86)",
    "sources": "64 מקורות",
    "sourcesDesc": "60 תעודות ארכיון ומקורות ציבוריים + 4 מקורות היסטוריים על עיירות המוצא"
  },
  "shtetls": [
    {
      "id": "parycy",
      "title": "פאריץ׳ (Paryčy), בלארוס",
      "region": "פלך מינסק · האימפריה הרוסית",
      "stat": "14.2% יהודים בפלך (1897)",
      "desc": "עיירת המוצא של הארי (הרש) אייזנשטט ואחיו בפלך מינסק, בלב אזור העיירות היהודיות של מזרח בלארוס. אנה (חנה) לבית רוגצ׳בסקי היגרה לארה״ב ב־1912 והארי הצטרף אליה ב־1914 בגיל 19.",
      "members": [
        "פיליפ (פנחס) ואנה אייזנשטט",
        "הארי (הרש) · היגר 1914",
        "ג׳ייקוב, לינה וויליאם"
      ],
      "sourceLabel": "YIVO — יהדות בלארוס",
      "sourceUrl": "https://encyclopedia.yivo.org/article/2003"
    },
    {
      "id": "radoshkovichi",
      "title": "רדושקוביצ׳י, בלארוס",
      "region": "פלך וילנה / מינסק",
      "stat": "1,519 יהודים · 58.9% (1897)",
      "desc": "עיירתה של נלי (נעכע) רובין (נ. 1 באוגוסט 1900). קהילה תוססת של מתנגדים, סוחרי עץ ותבואה ובעלי מלאכה, לצד בית ספר ״תרבות״ וספרייה עברית ע״ש המשורר מרדכי צבי מאנה. משפחת אברהם ואנה רובין עלתה לארה״ב לפני 1915.",
      "members": [
        "אברהם ואנה רובין",
        "נלי (נעכע) רובין · 1900–1981",
        "בארני, ג׳ייקוב, איזידור וסנה"
      ],
      "sourceLabel": "Jewish Virtual Library — רדושקוביצ׳י",
      "sourceUrl": "https://jewishvirtuallibrary.org/radoshkovichi"
    },
    {
      "id": "pumpenai",
      "title": "פומפיאן (Pumpėnai), ליטא",
      "region": "צפון ליטא · פלך קובנה",
      "stat": "1,017 יהודים · 69% (1897)",
      "desc": "עיירתה של בלאנש (בלומה) קאדר גורדון (נ. 15 במאי 1894), בת יודל קאדר. המשורר יליד העיירה בנימין ביאלוסטוצקי תיאר את כיכר השוק שלה כ״כף יד פתוחה״ שממנה יצאו חמישה רחובות — והאגודל הוליך ישר אל בית הכנסת.",
      "members": [
        "יודל קאדר",
        "בלאנש (בלומה) גורדון · היגרה ~1909",
        "מקס גורדון ו־4 ילדיהם"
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
      "details": "ביתם של ג׳ייקוב וסופי עם בנותיהם ברטה (ספרית) ופרל ובנם פיליפ.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1940",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf"
    },
    {
      "id": "huntington",
      "address": "64 Huntington Park",
      "residents": "ג׳ייקוב אייזנשטט",
      "occupation": "קבלן בניין",
      "years": "1931–1932",
      "details": "כתובתו המוקדמת של ג׳ייקוב אייזנשטט לפני המעבר ל־26 Avenue A.",
      "sourceLabel": "מדריך העיר רוצ׳סטר 1932",
      "sourceUrl": "https://www.libraryweb.org/rochcitydir/images/1932/1932d-f.pdf"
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
    }
  ],
  "iteuil": {
    "title": "״טאנט קלייר״ מהכפר איטיי — סיפור ההצלה שהתחבר לענף ברוצ׳סטר",
    "intro": "למרות שענף אייזנשטט היגר לאמריקה עשרות שנים לפני מלחמת העולם השנייה, סיפור השואה פגש את המשפחה דרך נישואיו של פיליפ אייזנשטט (1929–2025, בנו של ג׳ייקוב ובן־דודו של פול) לז׳קלין הליס (1936–1999), ילידת פריז.",
    "storyParagraphs": [
      "בשנת 1942, בגיל שש וחצי, שלחו הוריה של ז׳קלין אותה ואת אחותה התינוקת פלורנס (בת 18 חודשים) ברכבת אל הכפר הקטן איטיי (Iteuil) בחבל פואטו שבצרפת, בחסות שכנה נוצרייה שהציגה אותן כילדותיה. איכרי הכפר התכנסו והחליטו להגן על הילדות בקשר שתיקה מוחלט; אלמנה ואם לשניים, מאדאם קלייר שובו (״טאנט קלייר״), התנדבה להכניס אותן לביתה ולגדל אותן במשך שנתיים וחצי תחת זהות נוצרית בדויה.",
      "חודשים אחדים אחר כך הצליחו גם ההורים להגיע לכפר והוסתרו בחדר סתרים מאחורי ארון בגדים בבית חווה — ובכל יום ראשון לקחה טאנט קלייר את האחיות לכנסייה כשהיא נושאת סל קש מכוסה ובו מזון להוריהן המסתתרים. כששאלה אותה ז׳קלין שנים לאחר מכן מדוע סיכנה את חייה, השיבה קלייר שלא יכלה ״פשוט להשאיר אותן ברחוב״.",
      "ב־1974 כתבה ז׳קלין לעיתון צרפתי כדי שסיפורה ייוודע; ב־1975 העניקה לה צרפת מדליית כבוד, וב־1976 הכירה בה ישראל כחסידת אומות העולם ונטעה עץ לכבודה. ברוצ׳סטר הרבתה ז׳קלין לדבר בפני תלמידים, ולאחר מותה הוקמה על שמה Jacqueline Eissenstat Holocaust Memorial Fund."
    ],
    "timeline": [
      {
        "year": "1942",
        "label": "פריז → איטיי",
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
  "mountHopeSummary": "17 בני משפחה נטמנו יחד ב־Mount Hope Cemetery ברוצ׳סטר: 8 בחלקת Range 9a (אנה, הארי, נלי, ג׳ייקוב, סופי, ויליאם, מרסיה וז׳קלין), 4 ממש בסמוך ב־Range 9c (לינה, נתן, הארי וד״ר היימן רוגצ׳בסקי), ו־5 נוספים (פול, ג׳ודי, ליליאן, סילביה ופיליפ).",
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
      "plot": "מונצח ב־TBE ו־TBD",
      "sourceLabel": "עלון Temple Beth David 2022",
      "sourceUrl": "http://www.tbdrochester.org/wp-content/uploads/2021/12/2022-January-Bulletin.pdf"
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
      "era": "1860–1914",
      "loc": "פאריץ׳ · רדושקוביצ׳י · פומפיאן",
      "title": "שלוש עיירות באימפריה הרוסית מתנקזות למחוז מונרו",
      "body": [
        "במפקדי האוכלוסין האמריקאיים של תחילת המאה ה־20 נרשמו כמעט כל בני דור המייסדים פשוט תחת הכותרת ״רוסיה״. הצלבה בין המפקדים, תעודת הנישואין המקורית ממחוז מונרו ואילן המשפחה שמנהל ריק אייזנשטט מחזירה למפה שלוש עיירות יהודיות מובהקות בתחום המושב — שתיים בבלארוס (פאריץ׳ ורדושקוביצ׳י) ואחת בליטא (פומפיאן) — שמהן יצאו הצעירים בגל ההגירה הגדול שבין 1909 ל־1914, שנים ספורות לפני מלחמת העולם הראשונה והמהפכה.",
        "פיליפ (פנחס) אייזנשטט (נ. ~1860) ואשתו אנה (חנה) לבית רוגצ׳בסקי (נ. ~1867) הקימו בבלארוס משפחה בת שישה ילדים: לינה (1890), ג׳ייקוב (1892), הארי (1895), ויליאם (1900), סיידי וסופיה. לפי מפקד 1920 היגרה אנה לארצות הברית ב־1912, והארי (הרש) הצטרף אליה ב־1914 בגיל 19.",
        "במקביל, משפחת אברהם ואנה רובין יצאה מרדושקוביצ׳י (שבה היו היהודים 58.9% מהתושבים ב־1897) והגיעה לרוצ׳סטר לפני 1915 עם בתם נלי (נעכע); ובלאנש (בלומה) קאדר יצאה מפומפיאן שבליטא (69% יהודים) בסביבות 1909 ונישאה למקס גורדון. כך התלכדו ארבעה קווי מוצא ממזרח אירופה בעיר אחת בצפון מדינת ניו יורק."
      ],
      "quote": "״כיכר השוק של פומפיאן נראתה ככף יד פתוחה שממנה יצאו חמישה רחובות — והאגודל הוליך ישר אל בית הכנסת.״",
      "cite": "המשורר בנימין ביאלוסטוצקי, יליד פומפיאן (מתוך Litvak Shtetls)",
      "highlights": [
        {
          "label": "פאריץ׳ (בלארוס)",
          "val": "מוצא פיליפ, אנה והארי (היגר 1914)"
        },
        {
          "label": "רדושקוביצ׳י (בלארוס)",
          "val": "1,519 יהודים (58.9%) — עיירת נלי רובין"
        },
        {
          "label": "פומפיאן (ליטא)",
          "val": "1,017 יהודים (69%) — עיירת בלאנש קאדר"
        }
      ]
    },
    {
      "id": "ch2_ward8",
      "era": "1931–1940",
      "loc": "רובע 8, רוצ׳סטר, ניו יורק",
      "title": "רשת של שבע כתובות: בנאים, חייטים ונגרים ברובע 8",
      "body": [
        "מדריכי העיר ההיסטוריים של רוצ׳סטר (1931–1940) חושפים עולם קהילתי צפוף להפליא בצפון־מזרח מרכז העיר, סביב צירי St. Paul, Clinton Ave. North ו־Joseph Ave. — הלב ההיסטורי של יהדות רוצ׳סטר. בני המשפחה לא רק חיו במרחק דקות הליכה זה מזה; הם התפרנסו ממלאכות כפיים ונדל״ן (הארי וג׳ייקוב קבלני בניין, נתן נגר, צ׳ארלס חייט, ויליאם בעלי מפעל כימיקלים ומורה), קנו נכסים יחד, ושלחו את ילדיהם לאותו תיכון ציבורי — Benjamin Franklin High School.",
        "שני ממצאים בלשיים בולטים מתוך הכתובות האלה. הראשון נגע למקס גורדון, אביה של ג׳ודי: שלושה מדריכי עיר (1935–1939) הראו את אמה בלאנש בכתובת 127 Hand St. כ־“Blanche wid Max” (אלמנת מקס), ממש באותו בניין שבו פעל גיסה החייט צ׳ארלס גורדון (129 Hand St.). מקס נפטר ב־1928 כשג׳ודי הייתה תינוקת, והצלבת ספר הזיכרון 2025 של Temple Beth El נעלה את הזיהוי.",
        "התעלומה השנייה נגעה לשם רוגצ׳בסקי: מכיוון ששם נעוריה של הסבתא אנה היה רוגצ׳בסקי, נחשד בתחילה שנתן רוגצ׳בסקי היה אחיה. בדיקת NUMIDENT ומודעת הפטירה של הארי רוגצ׳בסקי (2013) הוכיחו שנתן היה למעשה חתנה — בעלה של בתה לינה לבית אייזנשטט. האישור האנושי החם ביותר הופיע בספר התנחומים של ג׳ודי באפריל 2021, כשנכדם דייב רוגצ׳בסקי פנה לפול במילים ״Cousin Paul״."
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
          "label": "11 Trenaman St.",
          "val": "בית הארי ונלי וארבעת ילדיהם"
        },
        {
          "label": "127–129 Hand St.",
          "val": "בלאנש אלמנת מקס + מתפרת צ׳ארלס"
        },
        {
          "label": "פיצוח תעלומת ״Cousin Paul״",
          "val": "נתן רוגצ׳בסקי היה חתנה של אנה (בעל לינה)"
        }
      ]
    },
    {
      "id": "ch3_longevity",
      "era": "1923–2025",
      "loc": "רוצ׳סטר · אוקלהומה · טורונטו",
      "title": "שושלת של מאריכי ימים, פורצת דרך אחת ו־22 באפריל אחד",
      "body": [
        "ב־25 במרץ 1923 נישאו הארי אייזנשטט ונלי רובין במחוז מונרו, ניו יורק. בארבע השנים הבאות — ועד 1932 — נולדו להם ארבעה ילדים ברוצ׳סטר, וכל אחד מהם האריך ימים באופן יוצא דופן: פול (1924–2023, בן 99), ליליאן (1925–2011, בת 86), ברנרד (1927–2024, בן 96) וסילביה (1932–2018, בת 86). ממוצע הגילאים של ארבעתם עומד על 91.75 שנה — ותופעת אריכות הימים חוזרת גם אצל בני הדודים: הארי רוגצ׳בסקי (95), פיליפ אייזנשטט בן ג׳ייקוב (95), הדודה לינה (92), והסבתא בלאנש גורדון (94).",
        "פול וג׳ודי נישאו ב־25 ביוני 1950 וחיו יחד 70 שנות נישואין. פול התגייס ל־Army Air Corps במלחמת העולם השנייה עוד לפני שסיים את התיכון, השלים תואר ראשון באוניברסיטת רוצ׳סטר בגיל 45 (מחזור 1969) במקביל לעבודה וגידול ארבעה בנים, והתנדב עשרות שנים בקהילה. ג׳ודי עבדה בספריית תיכון Irondequoit, הובילה את ילדיה ונכדיה לצפרות בפארקים, רקדה Square Dancing ושיחקה ברידג׳.",
        "צירוף מקרים מרגש קושר בין אם לבתה בענף גורדון: בלאנש נפטרה ב־22 באפריל 1989 בגיל 94 (י״ז בניסן תשמ״ט); בדיוק 32 שנה מאוחר יותר, ב־22 באפריל 2021, נפטרה בתה ג׳ודי בגיל 93. לצד פול בלטה אחותו ליליאן ס. פייס (1925–2011) שהייתה מתווכת הנדל״ן המורשית הראשונה (האישה הראשונה) בעיר רוצ׳סטר — המשך ישיר אך פורץ דרך לענף הבנייה של אביה הארי ודודה ג׳ייקוב."
      ],
      "quote": "״70 שנות נישואין של פול וג׳ודי — העוגן הקהילתי שחיבר את כל הענף ברוצ׳סטר במשך יותר משבעה עשורים.״",
      "cite": "מתוך מודעות הפטירה של ג׳ודי (2021) ופול (2023) ב־Brighton Memorial Chapel",
      "emphasis": {
        "numeral": "70",
        "caption": "שנות נישואין של פול (99) וג׳ודי (93) אייזנשטט · 25 ביוני 1950 – 22 באפריל 2021"
      },
      "highlights": [
        {
          "label": "ממוצע ילדי הארי ונלי",
          "val": "91.8 שנה (99, 96, 86, 86)"
        },
        {
          "label": "22 באפריל (1989 / 2021)",
          "val": "בלאנש (94) ובתה ג׳ודי (93) נפטרו בדיוק באותו יום"
        },
        {
          "label": "ליליאן ס. פייס",
          "val": "מתווכת הנדל״ן המורשית הראשונה ברוצ׳סטר"
        }
      ]
    },
    {
      "id": "ch4_iteuil",
      "era": "1942–1976",
      "loc": "פריז · איטיי (צרפת) · רוצ׳סטר",
      "title": "״טאנט קלייר״ מהכפר איטיי — סיפור ההצלה שהתחבר לענף",
      "body": [
        "למרות שענף אייזנשטט היגר לאמריקה עשרות שנים לפני מלחמת העולם השנייה, סיפור השואה פגש את המשפחה דרך נישואיו של פיליפ אייזנשטט (1929–2025, בנו של ג׳ייקוב ובן־דודו של פול) לז׳קלין הליס (1936–1999), ילידת פריז.",
        "בשנת 1942, בגיל שש וחצי, שלחו הוריה של ז׳קלין אותה ואת אחותה התינוקת פלורנס (בת 18 חודשים) ברכבת אל הכפר הקטן איטיי (Iteuil) בחבל פואטו שבצרפת. איכרי הכפר החליטו להגן על הילדות בקשר שתיקה מוחלט; אלמנה ואם לשניים, מאדאם קלייר שובו (״טאנט קלייר״), הכניסה אותן לביתה וגידלה אותן שנתיים וחצי תחת זהות נוצרית בדויה. כשהוריהן הצליחו להגיע לכפר והוסתרו מאחורי ארון בגדים בבית חווה, לקחה קלייר בכל יום ראשון את האחיות לכנסייה כשהיא נושאת סל קש מכוסה ובו מזון להוריהן.",
        "ב־1974 כתבה ז׳קלין לעיתון צרפתי כדי שסיפורה ייוודע; ב־1975 העניקה לה צרפת מדליית כבוד, וב־1976 הכירה בה ישראל כחסידת אומות העולם ונטעה עץ לכבודה. ברוצ׳סטר הרבתה ז׳קלין להרצות בפני תלמידים, ולאחר מותה הוקמה על שמה Jacqueline Eissenstat Holocaust Memorial Fund."
      ],
      "quote": "״אני רוצה שהעולם יידע על ׳טאנט קלייר׳, שדאגה לנו, האכילה אותנו, אהבה אותנו באותם ימים נוראים, והעניקה לנו את המתנה היקרה ביותר — מתנת החיים.״",
      "cite": "ז׳קלין (הליס) אייזנשטט בהרצאה לתלמידים ברוצ׳סטר — Brighton Post, 15 במאי 1985",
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
          "label": "ז׳קלין (הליס) אייזנשטט",
          "val": "1936–1999 · רעיית פיליפ · Range 9a"
        },
        {
          "label": "17 קברים ב־Mount Hope",
          "val": "8 ב־Range 9a, 4 ב־Range 9c ו־5 נוספים"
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
      "desc": "עיירתה של נלי (נעכע) רובין (נ. 1900). במפקד 1897 חיו בה 1,519 יהודים (58.9% מהתושבים), עם בית ספר ״תרבות״ וספרייה עברית ע״ש מרדכי צבי מאנה.",
      "figures": [
        "אברהם ואנה רובין",
        "נלי (נעכע)",
        "בארני (בערל)",
        "ג׳ייקוב (יענקל)",
        "איזידור וסנה"
      ],
      "memorial": "מתועד ב־Jewish Virtual Library ובמפקדי ניו יורק 1915 ו־1920."
    },
    {
      "id": "pumpenai",
      "name": "פומפיאן (Pumpėnai)",
      "region": "צפון ליטא · עד ~1909",
      "branch": "שושלת קאדר–גורדון",
      "desc": "עיירתה של בלאנש (בלומה) קאדר גורדון, בת יודל קאדר. במפקד 1897 מנתה הקהילה 1,017 יהודים (69% מהתושבים) סביב כיכר השוק בצורת ״כף יד פתוחה״.",
      "figures": [
        "יודל קאדר",
        "בלאנש (בלומה) קאדר גורדון"
      ],
      "memorial": "בית העלמין היהודי בפומפיאן (ESJF) ותיעוד Litvak Shtetls."
    },
    {
      "id": "rochester_ward8",
      "name": "רובע 8 ו־Mount Hope, רוצ׳סטר",
      "region": "מחוז מונרו, ניו יורק · 1912–2025",
      "branch": "אייזנשטט · גורדון · רוגצ׳בסקי",
      "desc": "העוגן האמריקאי של הענף במשך למעלה ממאה שנה: שבע כתובות ברדיוס הליכה אחד (Trenaman, Hand, Avenue A/B, Gorham, Nassau), תיכון פרנקלין, אוניברסיטת רוצ׳סטר, בתי הכנסת TBE, TBD ו־Beth Sholom, ו־17 קברים משפחתיים ב־Mount Hope (חלקות Range 9a ו־9c).",
      "figures": [
        "הארי ונלי",
        "פול וג׳ודי (70 שנות נישואין)",
        "ליליאן פייס",
        "ג׳ייקוב וסופי",
        "נתן ולינה רוגצ׳בסקי",
        "בלאנש ומקס גורדון"
      ],
      "memorial": "מדריכי העיר 1931–1940, מרשם Mount Hope Range 9a/9c וספרי הזיכרון של TBE/TBD."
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
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962",
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "num": 6
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "num": 49
        },
        {
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "num": 29
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "num": 49
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
        }
      ]
    },
    {
      "key": "eiss_fig_3",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "אברהם רובין",
      "dates": "לא ידוע",
      "rel": "אבי נלי · רוסיה/בלארוס",
      "bio": "מאומת מתעודת הנישואין המקורית של הארי ונלי (1923, מחוז מונרו).",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "num": 29
        }
      ]
    },
    {
      "key": "eiss_fig_4",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "אנה רובין",
      "dates": "לא ידוע",
      "rel": "אם נלי (סבירה) · רוסיה",
      "bio": "רשומה עם אברהם וילדיהם במפקדי רוצ׳סטר 1915 (Reuben) ו־1920.",
      "certLevel": "low",
      "certLabel": "סבירה",
      "links": [
        {
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "num": 30
        }
      ]
    },
    {
      "key": "eiss_fig_5",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "זאב גורדון",
      "dates": "נפטר 1918",
      "rel": "סב ג׳ודי מצד אביה",
      "bio": "בעל הינדה ואבי מקס, ראובן, רוז וצ׳ארלס (לפי אילן MyHeritage).",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
        }
      ]
    },
    {
      "key": "eiss_fig_6",
      "group": "founders",
      "groupLabel": "דור המייסדים (נולדו ~1860–1875)",
      "name": "הינדה גורדון",
      "dates": "לא ידוע",
      "rel": "סבת ג׳ודי מצד אביה",
      "bio": "אשת זאב גורדון ואם ארבעת ילדיהם (לפי אילן MyHeritage).",
      "certLevel": "mid",
      "certLabel": "גבוהה (אילן)",
      "links": [
        {
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9c",
          "num": 17
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "num": 59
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9c",
          "num": 17
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "num": 59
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
          "url": "https://www.bethsholomrochester.org/yahrzeits",
          "title": "Congregation Beth Sholom, רוצ׳סטר — לוח יארצייט (אנה וג׳ייקוב אייזנשטט)",
          "num": 28
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1932 (D–F) — ג׳ייקוב אייזנשטט (64 Huntington Park) והארי (11 Trenaman St.)",
          "num": 46
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "num": 49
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
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
        },
        {
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "num": 10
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
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "num": 29
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1936/1936d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1936 (D–F) — הארי (11 Trenaman St.) וג׳ייקוב (26 Avenue A)",
          "num": 47
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf",
          "title": "עלון Temple Beth David — מאי–יוני 2021 (יארצייט הארי כ״ז באייר ונלי י״ח בסיוון)",
          "num": 3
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
          "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
          "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
          "num": 29
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/04/2021-May-June-Bulletin-Copy.pdf",
          "title": "עלון Temple Beth David — מאי–יוני 2021 (יארצייט הארי כ״ז באייר ונלי י״ח בסיוון)",
          "num": 3
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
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
          "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
          "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
          "num": 49
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932busdir.pdf",
          "title": "מדריך העסקים רוצ׳סטר 1932 — Wilpe Chemical Mfg Co (ויליאם פ. אייזנשטט)",
          "num": 45
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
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
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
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
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962",
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "num": 6
        }
      ]
    },
    {
      "key": "eiss_fig_17",
      "group": "immigrants",
      "groupLabel": "דור המהגרים לרוצ׳סטר — ילדי פיליפ ואנה, רובין וגורדון",
      "name": "סופיה אייזנשטט",
      "dates": "לא ידוע",
      "rel": "בת פיליפ ואנה",
      "bio": "מתועדת בפרופיל FamilySearch של אחיה הארי; פרטים נוספים בבדיקה.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "url": "https://ancestors.familysearch.org/en/LKN3-T68/harry-eissenstat-1895-1962",
          "title": "FamilySearch — פרופיל משפחתי: Harry Eissenstat (1895–1962)",
          "num": 6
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "num": 30
        },
        {
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "num": 30
        },
        {
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "num": 30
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
          "num": 30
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
          "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
          "num": 58
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2021/12/2022-January-Bulletin.pdf",
          "title": "עלון Temple Beth David — ינואר 2022 (יארצייט מקס גורדון כ׳ בשבט)",
          "num": 4
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "num": 48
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.surname=Gordon&q.givenName=Blanche&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1930–1950 ו־NUMIDENT, בלאנש גורדון",
          "num": 32
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "num": 48
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2025/06/2024-June-July-Bulletin.pdf",
          "title": "עלון Temple Beth David — 2024 (יארצייט בלאנש גורדון י״ז בניסן)",
          "num": 5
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
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "num": 48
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
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
          "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
          "num": 52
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
          "url": "https://brightonmc.com/obituaries/paul-eissenstat/2664/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Paul Eissenstat (2023, בן 99)",
          "num": 9
        },
        {
          "url": "https://www.rochester.edu/adv/class/memoriam?page=15",
          "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
          "num": 55
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf",
          "title": "עלון Temple Beth David, רוצ׳סטר — מאי–יוני 2017",
          "num": 2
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
          "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Judith (Judy) Eissenstat (2021)",
          "num": 7
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2017/05/2017MayJune.pdf",
          "title": "עלון Temple Beth David, רוצ׳סטר — מאי–יוני 2017",
          "num": 2
        },
        {
          "url": "http://www.tbdrochester.org/wp-content/uploads/2012/05/June-2012.pdf",
          "title": "עלון Temple Beth David, רוצ׳סטר — יוני 2012",
          "num": 1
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
          "num": 36
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf",
          "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
          "num": 57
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
          "num": 36
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf",
          "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
          "num": 57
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
          "url": "https://obituaries.stwnewspress.com/obituary/bernard-eissenstat-1090256361",
          "title": "The Stillwater NewsPress — מודעת פטירה: פרופ׳ Bernard Eissenstat (2024)",
          "num": 23
        },
        {
          "url": "https://emeriti.okstate.edu/in-memory/eissenstat_bernard.pdf",
          "title": "Oklahoma State University Emeriti — לזכרו של פרופ׳ Bernard Eissenstat (2024)",
          "num": 11
        },
        {
          "url": "https://www.rochester.edu/adv/class/memoriam?page=15",
          "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
          "num": 55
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
      "bio": "בוגרת תיכון פרנקלין (1950); עברה לטורונטו; קבורה ב־Mount Hope, רוצ׳סטר.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
          "num": 37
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
          "num": 37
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
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "num": 10
        },
        {
          "url": "https://www.legacy.com/us/obituaries/name/phillip-eissenstat-obituary?id=58368629",
          "title": "Legacy — מודעת פטירה: Phillip Eissenstat (2025)",
          "num": 41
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
          "url": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf",
          "title": "Brighton Post (15 במאי 1985) / Yad Vashem France — סיפור ההצלה של ז׳קלין אייזנשטט ו״טאנט קלייר״",
          "num": 60
        },
        {
          "url": "https://jewishrochester-chai-archive.s3.us-east-2.amazonaws.com/E.html",
          "title": "Jewish Federation of Rochester CHAI Archive — קרן הזיכרון לז׳קלין אייזנשטט",
          "num": 13
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
          "num": 16
        }
      ]
    },
    {
      "key": "eiss_fig_36",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "אסתר (אייזנשטט) לופטין",
      "dates": "נפטרה לפני 2025",
      "rel": "בת ג׳ייקוב וסופי",
      "bio": "דודנית ראשונה של פול אייזנשטט (מוזכרת במודעת אחיה פיליפ, 2025).",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "num": 10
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
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "num": 10
        }
      ]
    },
    {
      "key": "eiss_fig_38",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ברטה (אייזנשטט) אפשטיין",
      "dates": "נפטרה לפני 2025",
      "rel": "בת ג׳ייקוב וסופי",
      "bio": "ספרית ב־26 Avenue A (מדריך 1940); נפטרה לפני מאי 2025.",
      "certLevel": "high",
      "certLabel": "מאומתת",
      "links": [
        {
          "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
          "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
          "num": 10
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
        },
        {
          "url": "https://keces.com/getperson.php?personID=I14640&tree=tree1",
          "title": "Keces Genealogy — פיליפ נתן רוגצ׳בסקי (1911–1998)",
          "num": 14
        },
        {
          "url": "https://tompkins.historyforge.net/buildings/45",
          "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
          "num": 25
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
          "url": "https://keces.com/getperson.php?personID=i14630&tree=tree1",
          "title": "Keces Genealogy — תמר (גולדמן) רוגצ׳בסקי",
          "num": 15
        },
        {
          "url": "https://tompkins.historyforge.net/buildings/45",
          "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
          "num": 25
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "num": 59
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9c",
          "num": 17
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
          "url": "https://www.legacy.com/us/obituaries/name/miriam-rogachefsky-obituary?id=31520393",
          "title": "Legacy — מודעת פטירה: Miriam S. Rogachefsky (2021, בת 89)",
          "num": 40
        },
        {
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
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
          "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
          "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
          "num": 35
        },
        {
          "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
          "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9c",
          "num": 17
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
          "num": 59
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
          "url": "https://www.libraryweb.org/~digitized/yearbooks/Franklin/1934_January.pdf",
          "title": "ספר מחזור תיכון בנג׳מין פרנקלין, ינואר 1934 — לאונרד גורדון",
          "num": 50
        },
        {
          "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
          "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
          "num": 48
        },
        {
          "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf",
          "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
          "num": 58
        }
      ]
    },
    {
      "key": "eiss_fig_45",
      "group": "first_american",
      "groupLabel": "הדור האמריקאי הראשון — ילדי הארי, ג׳ייקוב, לינה ובלאנש",
      "name": "ליליאן גורדון",
      "dates": "~1918–לא ידוע",
      "rel": "אחות ג׳ודי",
      "bio": "רישיון נישואין מ־16.3.1936 עם סידני שטרסמן (סירקיוז), כתובת 127 Hand St.",
      "certLevel": "mid",
      "certLabel": "מוצלבת",
      "links": [
        {
          "url": "https://mcnygenealogy.com/vr/daily-record-1936a.htm",
          "title": "Rochester Daily Record — רישיונות נישואין, מרץ 1936 (ליליאן גורדון, 127 Hand St.)",
          "num": 18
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
          "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1927&q.surname=Gordon&q.givenName=Judith&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
          "title": "FamilySearch — מפקדי 1930–1940, משק בית בלאנש וג׳ודית גורדון",
          "num": 31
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
          "url": "https://vineyardgazette.com/obituaries/2017/09/18/christine-prada-eissenstat-volunteer-and-community-leader/",
          "title": "Vineyard Gazette — הספד לכריסטין (כריס) פראדה אייזנשטט (2017)",
          "num": 27
        },
        {
          "url": "https://www.mvtimes.com/2017/09/18/christine-eissenstat/",
          "title": "MV Times — הספד לכריסטין אייזנשטט (2017)",
          "num": 51
        },
        {
          "url": "https://www.legacy.com/us/obituaries/fredericknewspost/name/christine-eissenstat-obituary?id=16496370",
          "title": "Frederick News-Post / Legacy — מודעת פטירה: Christine Eissenstat (2017)",
          "num": 38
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
          "url": "https://www.legacy.com/us/obituaries/legacyremembers/bernard-bernie-eissenstat-obituary?id=55691393",
          "title": "Legacy Remembers — מודעת פטירה: Bernard (Bernie) Eissenstat (2024)",
          "num": 39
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
          "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272",
          "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
          "num": 42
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
          "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272",
          "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
          "num": 42
        }
      ]
    }
  ],
  "figuresNote": "מראה מלאה של כלל 50 הדמויות ההיסטוריות בענף אייזנשטט–גורדון–רובין–רוגצ׳בסקי (45 בני המשפחה החיים נשמרים במסד הנתונים בלבד מטעמי פרטיות). לחצו על כל כרטיס לפרופיל מלא, קישורי ארכיון וצפייה בעץ.",
  "discrepancies": [
    {
      "topic": "אביה של נלי רובין",
      "primaryRecord": "Abraham Rubin בתעודת הנישואין המקורית (25.3.1923, מונרו).",
      "treeGap": "באילן MyHeritage מופיע השם ״Peretz״.",
      "statusLabel": "סתירה",
      "statusType": "mid",
      "nextStep": "לברר מול ריק אם מדובר בשם אמצעי/יידי או במקור משפחתי אחר."
    },
    {
      "topic": "שנת פטירת הארי",
      "primaryRecord": "31 במאי 1962 (כ״ז באייר תשכ״ב — מאומת ביארצייט TBD).",
      "treeGap": "באילן MyHeritage רשום 1961.",
      "statusLabel": "1962 מאומת",
      "statusType": "high",
      "nextStep": "לעדכן את ריק על הראיה הראשונית מ־1962; להציג 1962 באפליקציה."
    },
    {
      "topic": "שנת פטירת פיליפ",
      "primaryRecord": "נפטר לפני 1940 (wid Philip), וכנראה לפני 1929 (נכדו פיליפ).",
      "treeGap": "באילן MyHeritage רשום ~1900 (סמוך ללידת ויליאם).",
      "statusLabel": "לבדיקה",
      "statusType": "mid",
      "nextStep": "לאמת אם נפטר בבלארוס לפני הגירת אנה (1912) או בארה״ב."
    },
    {
      "topic": "Irving ו־Roy Gordon",
      "primaryRecord": "אינם משויכים כרגע במפקדי 1930–1940 של בלאנש.",
      "treeGap": "מופיעים באילן ריק לצד משפחת גורדון; גם Goodman (לבית גורדון).",
      "statusLabel": "פתוח",
      "statusType": "low",
      "nextStep": "לאמת מול ריק האם הם בני צ׳ארלס/ראובן או אחיה של ג׳ודי."
    },
    {
      "topic": "האיות Edmund / Edwin",
      "primaryRecord": "Edmund Darwin Leif Eissenstat במודעת Legacy.",
      "treeGap": "ב־PDF של OSU Emeriti נפלה שגיאה ״Edwin (Margo)״.",
      "statusLabel": "הוכרע",
      "statusType": "high",
      "nextStep": "לשמור על Edmund ולציין את טעות הדפוס של OSU כהערה בלבד."
    },
    {
      "topic": "סדר הלידה: פול וליליאן",
      "primaryRecord": "פול נולד 8.1.1924, ליליאן ב־1925.",
      "treeGap": "בסיפור החיים של ליליאן ב־DB כתוב בטעות ״אחותו הגדולה של פול״.",
      "statusLabel": "תיקון DB",
      "statusType": "mid",
      "nextStep": "לתקן בניסוח ב־DB ל״אחותו של פול (נולדה שנה אחריו)״."
    },
    {
      "topic": "הורי אנה רוגצ׳בסקי",
      "primaryRecord": "ידוע רק שם הנעורים (Rochofsky / Rogachefsky) ושמה חנה.",
      "treeGap": "טרם אותרו תעודת פטירה מ־1951 (טעות אינדוקס ״Ulster״) ומניפסט 1912.",
      "statusLabel": "פתוח",
      "statusType": "low",
      "nextStep": "להזמין העתק תעודת פטירה ממחוז מונרו או לחפש מניפסט 1912."
    },
    {
      "topic": "סיידי קפלן, סופיה ו־2 אחיות",
      "primaryRecord": "סיידי וסופיה ב־FamilySearch; ויויאן דורן וליליאן גורדון (1936).",
      "treeGap": "טרם אותרו תעודות נישואין ישירות ללינה ונתן או מפקדים מאוחרים לסיידי וסופיה.",
      "statusLabel": "פתוח",
      "statusType": "low",
      "nextStep": "להשלים חיפוש נישואין במחוז מונרו ולהמשיך סריקת האתר של ריק."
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
      "title": "Brighton Memorial Chapel — מודעת פטירה: Judith (Judy) Eissenstat (2021)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/",
      "category": "archive"
    },
    {
      "id": 8,
      "title": "Brighton Memorial Chapel — ספר תנחומים לג׳ודי אייזנשטט (\"Cousin Paul\", 2021)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/judith-eissenstat/2323/guestbook/",
      "category": "archive"
    },
    {
      "id": 9,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Paul Eissenstat (2023, בן 99)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/paul-eissenstat/2664/",
      "category": "archive"
    },
    {
      "id": 10,
      "title": "Brighton Memorial Chapel — מודעת פטירה: Phillip Eissenstat (2025, בן 95)",
      "host": "brightonmc.com",
      "url": "https://brightonmc.com/obituaries/phillip-eissenstat/2887/",
      "category": "archive"
    },
    {
      "id": 11,
      "title": "Oklahoma State University Emeriti — לזכרו של פרופ׳ Bernard Eissenstat (2024)",
      "host": "emeriti.okstate.edu",
      "url": "https://emeriti.okstate.edu/in-memory/eissenstat_bernard.pdf",
      "category": "archive"
    },
    {
      "id": 12,
      "title": "Wikipedia — Everett Eissenstat (ביוגרפיה ציבורית)",
      "host": "en.wikipedia.org",
      "url": "https://en.wikipedia.org/wiki/Everett_Eissenstat",
      "category": "archive"
    },
    {
      "id": 13,
      "title": "Jewish Federation of Rochester CHAI Archive — קרן הזיכרון לז׳קלין אייזנשטט",
      "host": "jewishrochester-chai-archive.s3.us-east-2.amazonaws.com",
      "url": "https://jewishrochester-chai-archive.s3.us-east-2.amazonaws.com/E.html",
      "category": "archive"
    },
    {
      "id": 14,
      "title": "Keces Genealogy — פיליפ נתן רוגצ׳בסקי (1911–1998)",
      "host": "keces.com",
      "url": "https://keces.com/getperson.php?personID=I14640&tree=tree1",
      "category": "archive"
    },
    {
      "id": 15,
      "title": "Keces Genealogy — תמר (גולדמן) רוגצ׳בסקי",
      "host": "keces.com",
      "url": "https://keces.com/getperson.php?personID=i14630&tree=tree1",
      "category": "archive"
    },
    {
      "id": 16,
      "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9a",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-9a.htm",
      "category": "archive"
    },
    {
      "id": 17,
      "title": "Monroe County Genealogy — בית העלמין Mount Hope, חלקה Range 9c",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/cem/mthope-range-9c.htm",
      "category": "archive"
    },
    {
      "id": 18,
      "title": "Rochester Daily Record — רישיונות נישואין, מרץ 1936 (ליליאן גורדון, 127 Hand St.)",
      "host": "mcnygenealogy.com",
      "url": "https://mcnygenealogy.com/vr/daily-record-1936a.htm",
      "category": "archive"
    },
    {
      "id": 19,
      "title": "University of Virginia Miller Center — פרופיל Everett Eissenstat",
      "host": "millercenter.org",
      "url": "https://millercenter.org/experts/everett-eissenstat",
      "category": "archive"
    },
    {
      "id": 20,
      "title": "OSU Global Studies News — Everett Eissenstat (2023)",
      "host": "news.okstate.edu",
      "url": "https://news.okstate.edu/articles/global-studies/2023/global_briefing_series_everett_eissenstat",
      "category": "archive"
    },
    {
      "id": 21,
      "title": "Arizona Daily Sun (26 באוגוסט 1972) — הצטרפות מרתה אייזנשטט לסגל NAU",
      "host": "newspaperarchive.com",
      "url": "https://newspaperarchive.com/arizona-daily-sun-aug-26-1972-p-1/",
      "category": "archive"
    },
    {
      "id": 22,
      "title": "Lawrence Journal-World (19 ביוני 1963) — דיווח לידה בלורנס, קנזס",
      "host": "newspaperarchive.com",
      "url": "https://newspaperarchive.com/lawrence-journal-world-jun-19-1963-p-2/",
      "category": "archive"
    },
    {
      "id": 23,
      "title": "The Stillwater NewsPress — מודעת פטירה: פרופ׳ Bernard Eissenstat (2024)",
      "host": "obituaries.stwnewspress.com",
      "url": "https://obituaries.stwnewspress.com/obituary/bernard-eissenstat-1090256361",
      "category": "archive"
    },
    {
      "id": 24,
      "title": "University of Idaho — תוכניית טקס בוגרים, מאי 1981 (David Eissenstat)",
      "host": "objects.lib.uidaho.edu",
      "url": "https://objects.lib.uidaho.edu/commencement/commencement-may1981.pdf",
      "category": "archive"
    },
    {
      "id": 25,
      "title": "HistoryForge Tompkins County — מפקד 1950 באיתקה, ניו יורק (פיליפ ותמר רוגצ׳בסקי)",
      "host": "tompkins.historyforge.net",
      "url": "https://tompkins.historyforge.net/buildings/45",
      "category": "archive"
    },
    {
      "id": 26,
      "title": "Modern Drama (מאי 1962) — ביבליוגרפיית ארתור מילר מאת Martha Turnquist Eissenstat",
      "host": "utppublishing.com",
      "url": "https://utppublishing.com/doi/abs/10.3138/md.5.1.93",
      "category": "archive"
    },
    {
      "id": 27,
      "title": "Vineyard Gazette — הספד לכריסטין (כריס) פראדה אייזנשטט (2017)",
      "host": "vineyardgazette.com",
      "url": "https://vineyardgazette.com/obituaries/2017/09/18/christine-prada-eissenstat-volunteer-and-community-leader/",
      "category": "archive"
    },
    {
      "id": 28,
      "title": "Congregation Beth Sholom, רוצ׳סטר — לוח יארצייט (אנה וג׳ייקוב אייזנשטט)",
      "host": "bethsholomrochester.org",
      "url": "https://www.bethsholomrochester.org/yahrzeits",
      "category": "archive"
    },
    {
      "id": 29,
      "title": "FamilySearch — תעודת נישואין מקורית: הארי אייזנשטט ונלי רובין (25 במרץ 1923, מחוז מונרו)",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/ark:/61903/1:1:KZ97-DS5?lang=en",
      "category": "archive"
    },
    {
      "id": 30,
      "title": "FamilySearch — מפקדי 1915 ו־1920, משפחת אברהם ואנה רובין, רוצ׳סטר",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1900&q.surname=Rubin&q.givenName=Nellie&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 31,
      "title": "FamilySearch — מפקדי 1930–1940, משק בית בלאנש וג׳ודית גורדון",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.birthLikeDate.from=1927&q.surname=Gordon&q.givenName=Judith&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 32,
      "title": "FamilySearch — מפקדי 1930–1950 ו־NUMIDENT, בלאנש גורדון",
      "host": "familysearch.org",
      "url": "https://www.familysearch.org/en/search/discovery/results?tab=records&page=1&results=12&q.surname=Gordon&q.givenName=Blanche&q.anyPlace=Rochester%2C%20Monroe%2C%20New%20York%2C%20United%20States",
      "category": "archive"
    },
    {
      "id": 33,
      "title": "GenealogyBuff Arizona — רישום Turnquist (אריזונה)",
      "host": "genealogybuff.com",
      "url": "https://www.genealogybuff.com/az/state/webbbs_config.pl/noframes/read/818",
      "category": "archive"
    },
    {
      "id": 34,
      "title": "Inter-American Development Bank (IDB) — ביוגרפיה רשמית: Everett Eissenstat, EVP & COO",
      "host": "iadb.org",
      "url": "https://www.iadb.org/en/who-we-are/how-we-are-organized/management-biographies/everett-eissenstat",
      "category": "archive"
    },
    {
      "id": 35,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Harry Rogachefsky (2013, בן 95)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/harry-rogachefsky-obituary?id=24068774",
      "category": "archive"
    },
    {
      "id": 36,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Lillian S. Pies (2011, בת 86)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/lillian-pies-obituary?id=26681028",
      "category": "archive"
    },
    {
      "id": 37,
      "title": "Democrat & Chronicle / Legacy — מודעת פטירה: Sylvia Jean Vicker (2018, בת 86)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/democratandchronicle/name/sylvia-vicker-obituary?id=17037387",
      "category": "archive"
    },
    {
      "id": 38,
      "title": "Frederick News-Post / Legacy — מודעת פטירה: Christine Eissenstat (2017)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/fredericknewspost/name/christine-eissenstat-obituary?id=16496370",
      "category": "archive"
    },
    {
      "id": 39,
      "title": "Legacy Remembers — מודעת פטירה: Bernard (Bernie) Eissenstat (2024)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/legacyremembers/bernard-bernie-eissenstat-obituary?id=55691393",
      "category": "archive"
    },
    {
      "id": 40,
      "title": "Legacy — מודעת פטירה: Miriam S. Rogachefsky (2021, בת 89)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/miriam-rogachefsky-obituary?id=31520393",
      "category": "archive"
    },
    {
      "id": 41,
      "title": "Legacy — מודעת פטירה: Phillip Eissenstat (2025)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/phillip-eissenstat-obituary?id=58368629",
      "category": "archive"
    },
    {
      "id": 42,
      "title": "Legacy — מודעת פטירה: Stephen Philip Pies (2023)",
      "host": "legacy.com",
      "url": "https://www.legacy.com/us/obituaries/name/stephen-pies-obituary?id=51590272",
      "category": "archive"
    },
    {
      "id": 43,
      "title": "LegiStorm — ביוגרפיית קונגרס וממשל: Everett Harry Eissenstat",
      "host": "legistorm.com",
      "url": "https://www.legistorm.com/person/bio/8070/Everett_Harry_Eissenstat.html",
      "category": "archive"
    },
    {
      "id": 44,
      "title": "מדריך העיר רוצ׳סטר 1931 (Q–R) — נתן ולינה רוגצ׳בסקי, 79 Nassau St.",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1931/1931q-r.pdf",
      "category": "archive"
    },
    {
      "id": 45,
      "title": "מדריך העסקים רוצ׳סטר 1932 — Wilpe Chemical Mfg Co (ויליאם פ. אייזנשטט)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932busdir.pdf",
      "category": "archive"
    },
    {
      "id": 46,
      "title": "מדריך העיר רוצ׳סטר 1932 (D–F) — ג׳ייקוב אייזנשטט (64 Huntington Park) והארי (11 Trenaman St.)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1932/1932d-f.pdf",
      "category": "archive"
    },
    {
      "id": 47,
      "title": "מדריך העיר רוצ׳סטר 1936 (D–F) — הארי (11 Trenaman St.) וג׳ייקוב (26 Avenue A)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1936/1936d-f.pdf",
      "category": "archive"
    },
    {
      "id": 48,
      "title": "מדריך העיר רוצ׳סטר 1939 (G–I) — בלאנש אלמנת מקס וצ׳ארלס גורדון, 127–129 Hand St.",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1939/1939g-i.pdf",
      "category": "archive"
    },
    {
      "id": 49,
      "title": "מדריך העיר רוצ׳סטר 1940 (D–F) — אנה אלמנת פיליפ וויליאם (281 Avenue B), ג׳ייקוב (26 Avenue A)",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/rochcitydir/images/1940/1940d-f.pdf",
      "category": "archive"
    },
    {
      "id": 50,
      "title": "ספר מחזור תיכון בנג׳מין פרנקלין, ינואר 1934 — לאונרד גורדון",
      "host": "libraryweb.org",
      "url": "https://www.libraryweb.org/~digitized/yearbooks/Franklin/1934_January.pdf",
      "category": "archive"
    },
    {
      "id": 51,
      "title": "MV Times — הספד לכריסטין אייזנשטט (2017)",
      "host": "mvtimes.com",
      "url": "https://www.mvtimes.com/2017/09/18/christine-eissenstat/",
      "category": "archive"
    },
    {
      "id": 52,
      "title": "MyHeritage — אתר המשפחה Eissenstat Web Site (בניהול ריק אייזנשטט)",
      "host": "myheritage.co.il",
      "url": "https://www.myheritage.co.il/family-sites/eissenstat/OYYV6QQ4GYFAWTJTLUCCWVXJS2ZC7NA",
      "category": "archive"
    },
    {
      "id": 53,
      "title": "Penn State News — פרישת פרופ׳ David Eissenstat לאחר שלושה עשורים",
      "host": "psu.edu",
      "url": "https://www.psu.edu/news/academics/story/eissenstat-retires-college-ag-sciences-after-three-decades-penn-state",
      "category": "archive"
    },
    {
      "id": 54,
      "title": "Resthaven Memorial Gardens — מודעת פטירה: Christine Eissenstat (2017)",
      "host": "resthaven.us",
      "url": "https://www.resthaven.us/obituaries/christine-eissenstat-46726/obituary",
      "category": "archive"
    },
    {
      "id": 55,
      "title": "University of Rochester In Memoriam — פול (מחזור 1969) וברנרד (מחזור 1957) אייזנשטט",
      "host": "rochester.edu",
      "url": "https://www.rochester.edu/adv/class/memoriam?page=15",
      "category": "archive"
    },
    {
      "id": 56,
      "title": "St. Lawrence University — פרופיל סגל: פרופ׳ Howard Eissenstat",
      "host": "stlawu.edu",
      "url": "https://www.stlawu.edu/people/dr-howard-eissenstat",
      "category": "archive"
    },
    {
      "id": 57,
      "title": "Temple Beth El, רוצ׳סטר — ביטאון קהילתי 2017 (ליליאן ולסטר פייס)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2019/12/tbe_kol_jan_feb_mar_17_f_sp.pdf",
      "category": "archive"
    },
    {
      "id": 58,
      "title": "Temple Beth El — ספר הזיכרון 2025 (פול, ג׳ודי, הארי, נלי, מקס, בלאנש ולאונרד גורדון)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2026/08/2025-TBE-Remembrance-Book-Correct-Copy-Ready-to-Print-1.pdf",
      "category": "archive"
    },
    {
      "id": 59,
      "title": "Temple Beth El — ספר הזיכרון 2026 (ענף רוגצ׳בסקי)",
      "host": "tberoc.org",
      "url": "https://www.tberoc.org/wp-content/uploads/2026/10/2026-Remembrance-Book-most-recent.pdf",
      "category": "archive"
    },
    {
      "id": 60,
      "title": "Brighton Post (15 במאי 1985) / Yad Vashem France — סיפור ההצלה של ז׳קלין אייזנשטט ו״טאנט קלייר״",
      "host": "yadvashem-france.org",
      "url": "https://yadvashem-france.org/wp-content/uploads/2020/08/Brighton-Post_15-mai-1985.pdf",
      "category": "archive"
    },
    {
      "id": 61,
      "title": "Jewish Virtual Library — תולדות קהילת רדושקוביצ׳י (מפקד 1897: 1,519 יהודים, 58.9%)",
      "host": "jewishvirtuallibrary.org",
      "url": "https://jewishvirtuallibrary.org/radoshkovichi",
      "category": "shtetl"
    },
    {
      "id": 62,
      "title": "ESJF Jewish Cemeteries — קהילת פומפיאן, ליטא (מפקד 1897: 1,017 יהודים, 69%)",
      "host": "jewishcemeteries.eu",
      "url": "https://www.jewishcemeteries.eu/cemeteries/pumpenai-jewish-cemetery",
      "category": "shtetl"
    },
    {
      "id": 63,
      "title": "Litvak Shtetls — פומפיאן (פומפיאן: כיכר השוק בצורת כף יד פתוחה)",
      "host": "litvakshtetls.com",
      "url": "https://litvakshtetls.com/pumpenai-pumpyan/",
      "category": "shtetl"
    },
    {
      "id": 64,
      "title": "YIVO Encyclopedia of Jews in Eastern Europe — יהדות בלארוס במאות ה־19–20",
      "host": "encyclopedia.yivo.org",
      "url": "https://encyclopedia.yivo.org/article/2003",
      "category": "shtetl"
    }
  ],
  "colophon": "הופק מתוך family_tree_DB (ענף אייזנשטט: 95 דמויות — 50 היסטוריות ו־45 חיות; 60 מקורות ארכיון + 4 מקורות היסטוריים על עיירות המוצא). כל שלושת האיורים בכרוניקה הם איורי עריכה מקוריים ולא תצלומי ארכיון."
};
