import type { FamilyGraph, Person } from "./domain";
import { personBirthCountry, personBurialPlace, personName, type Locale } from "./i18n";
import { calculateFamilyLayout } from "./layout";

export type LocationMode = "birth" | "burial";
export type LivingFilter = "all" | "alive" | "deceased";

export type CountryEntry = {
  iso: string; // 3-digit ISO 3166-1 numeric code (matches world-atlas countries-110m.json)
  code: string; // ISO alpha-2
  nameHe: string;
  nameEn: string;
  flag: string;
  regionHe: string;
  regionEn: string;
  coords: [number, number]; // [lon, lat]
  aliases: string[];
  placeKeywords?: string[]; // Cities, cemeteries, regions that imply this country
};

export type ResolvedLocation = {
  country: CountryEntry;
  rawLabel: string;
};

export type LocatedPerson = {
  person: Person;
  rawLocation: string;
  generationIndex?: number;
};

export type CountryLocationStats = {
  country: CountryEntry;
  count: number;
  sharePct: number;
  livingCount: number;
  deceasedCount: number;
  earliestYear?: number;
  latestYear?: number;
  color: string;
  softBg: string;
  people: LocatedPerson[];
  topPlaces: Array<{ label: string; count: number }>;
};

export type FlowMember = {
  person: Person;
  parent?: Person;
  year?: number;
  fromRawLabel: string;
  toRawLabel: string;
};

export type LocationFlow = {
  id: string;
  from: CountryEntry;
  to: CountryEntry;
  count: number;
  earliestYear?: number;
  latestYear?: number;
  members: FlowMember[];
  examples: Array<{ label: string; year?: number }>;
};

export type JourneyStopKind = "birth" | "residence" | "burial";

export type JourneyStop = {
  kind: JourneyStopKind;
  country: CountryEntry;
  rawLabel: string;
  year?: number;
};

export type PersonJourney = {
  person: Person;
  stops: JourneyStop[];
  hasArc: boolean;
  sameCountry: boolean;
  missingBirth: boolean;
  missingBurial: boolean;
  unmappedBirthRaw?: string;
  unmappedBurialRaw?: string;
};

export type PersonFamilyContext = {
  parents: Person[];
  spouses: Person[];
};

export type RegionBreakdown = {
  regionHe: string;
  regionEn: string;
  count: number;
  sharePct: number;
  countryCount: number;
};

export type GenerationGeoShift = {
  generationIndex: number;
  total: number;
  otherCount: number;
  otherSharePct: number;
  topCountries: Array<{
    iso: string;
    nameHe: string;
    nameEn: string;
    flag: string;
    count: number;
    sharePct: number;
    color: string;
  }>;
};

export type WorldMapSummary = {
  totalScopedPeople: number;
  mappedCount: number;
  unknownCount: number;
  unmappedCount: number;
  undatedExcludedCount: number;
  coveragePct: number;
  countryCount: number;
  regionCount: number;
  flowCount: number;
  topCountry?: { country: CountryEntry; count: number; sharePct: number };
  earliestYear?: number;
  latestYear?: number;
  topFlow?: LocationFlow;
};

export type WorldMapData = {
  mode: LocationMode;
  countries: CountryLocationStats[];
  countryByIso: Map<string, CountryLocationStats>;
  flows: LocationFlow[];
  regions: RegionBreakdown[];
  generationShifts: GenerationGeoShift[];
  unknownPeople: Person[];
  unmappedEntries: Array<{ person: Person; rawValue: string }>;
  yearBounds: { minYear: number; maxYear: number };
  summary: WorldMapSummary;
};

const BIRTH_PALETTE = [
  { color: "#4f46e5", softBg: "#eef2ff" },
  { color: "#6366f1", softBg: "#e0e7ff" },
  { color: "#d97706", softBg: "#fef3c7" },
  { color: "#4338ca", softBg: "#eef2ff" },
  { color: "#7c3aed", softBg: "#f5f3ff" },
  { color: "#f59e0b", softBg: "#fef3c7" },
  { color: "#3730a3", softBg: "#e0e7ff" },
  { color: "#818cf8", softBg: "#eef2ff" },
];

const BURIAL_PALETTE = [
  { color: "#4338ca", softBg: "#e0e7ff" },
  { color: "#b45309", softBg: "#fef3c7" },
  { color: "#4f46e5", softBg: "#eef2ff" },
  { color: "#6d28d9", softBg: "#f5f3ff" },
  { color: "#d97706", softBg: "#fef3c7" },
  { color: "#3730a3", softBg: "#e0e7ff" },
  { color: "#6366f1", softBg: "#eef2ff" },
  { color: "#92400e", softBg: "#fef3c7" },
];

export const WORLD_COUNTRIES: CountryEntry[] = [
  {
    iso: "376",
    code: "IL",
    nameHe: "ישראל",
    nameEn: "Israel",
    flag: "🇮🇱",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [35.08, 31.42],
    aliases: ["ישראל", "ארץ ישראל", "אי", "מדינת ישראל", "פלשתינה", "פלסטינה", "israel", "eretz israel", "palestine", "mandatory palestine", "il"],
    placeKeywords: [
      "ירושלים", "הר המנוחות", "הר הזיתים", "גבעת שאול", "תל אביב", "יפו", "חולון", "ירקון", "קריית שאול", "קרית שאול",
      "סגולה", "פתח תקווה", "פתח תקוה", "חיפה", "טבריה", "צפת", "באר שבע", "אשדוד", "אשקלון", "נתניה",
      "ראשון לציון", "רחובות", "בני ברק", "רמת גן", "גבעתיים", "בת ים", "הרצליה", "רעננה", "כפר סבא", "הוד השרון",
      "חדרה", "עפולה", "עכו", "נהריה", "אילת", "לוד", "רמלה", "מודיעין", "בית שמש", "דימונה", "ערד", "ירוחם",
      "קריית גת", "קרית גת", "קריית שמונה", "קרית שמונה", "קריית אתא", "קרית אתא", "קריית ביאליק", "קריית מוצקין",
      "קריית ים", "מגדל העמק", "נתיבות", "אופקים", "שדרות", "כרמיאל", "טירת כרמל", "עומר", "מעלה אדומים", "יבנה",
      "גדרה", "זכרון יעקב", "ראש פינה", "מטולה", "אריאל", "נס ציונה", "אור יהודה", "יהוד", "גבעת שמואל", "שוהם",
      "ראש העין", "אלעד", "ביתר עילית", "מודיעין עילית", "נשר", "יקנעם", "בית שאן", "חצור הגלילית", "מעלות",
      "רמת השרון", "טבעון", "קיבוץ", "מושב", "נחלת יצחק", "טרומפלדור", "מורשה", "גני אסתר", "כפר נחמן", "הר הרצל",
      "jerusalem", "tel aviv", "haifa", "tiberias", "safed", "tzfat", "beer sheva", "beersheba", "ashdod", "ashkelon",
      "netanya", "holon", "yarkon", "har hamenuchot", "mount of olives", "petah tikva", "rishon lezion", "rehovot",
      "bnei brak", "ramat gan", "herzliya", "raanana", "kfar saba", "hadera", "afula", "acre", "nahariya", "eilat",
    ],
  },
  {
    iso: "504",
    code: "MA",
    nameHe: "מרוקו",
    nameEn: "Morocco",
    flag: "🇲🇦",
    regionHe: "צפון אפריקה",
    regionEn: "North Africa",
    coords: [-7.09, 31.79],
    aliases: ["מרוקו", "מארוקו", "מראכש", "morocco", "maroc", "ma"],
    placeKeywords: [
      "פאס", "פס", "מרקש", "מראכש", "קזבלנקה", "קזאבלנקה", "רבאט", "מקנס", "טנגיר", "טנג'יר", "מוגדור", "אסואירה",
      "אגאדיר", "אוגדה", "אוג'דה", "תטואן", "סאפי", "מזגאן", "אופראן", "דמנאת", "תאפילאלת", "וורזאזאת", "תרודאנת",
      "אל גדידה", "ספרו", "אראפוד", "אטלס", "fez", "fes", "marrakech", "marrakesh", "casablanca", "rabat", "meknes",
      "tangier", "mogador", "essaouira", "agadir", "oujda", "tetouan", "safi", "sefrou",
    ],
  },
  {
    iso: "616",
    code: "PL",
    nameHe: "פולין",
    nameEn: "Poland",
    flag: "🇵🇱",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [19.15, 51.92],
    aliases: ["פולין", "פולניה", "poland", "polska", "pl"],
    placeKeywords: [
      "ורשה", "וורשה", "קרקוב", "לודז", "לודז'", "בלכטוב", "בלחטוב", "ביאליסטוק", "לובלין", "גדנסק", "פוזנן",
      "ורוצלב", "קטוביץ", "רדום", "קילצה", "אושוויץ", "טרבלינקה", "מיידנק", "סוביבור", "חלמנו", "בלזץ", "פיוטרקוב",
      "גליציה", "warsaw", "krakow", "cracow", "lodz", "belchatow", "bialystok", "lublin", "gdansk", "poznan",
      "wroclaw", "auschwitz", "treblinka", "majdanek", "galicia",
    ],
  },
  {
    iso: "840",
    code: "US",
    nameHe: "ארצות הברית",
    nameEn: "United States",
    flag: "🇺🇸",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-98.58, 39.83],
    aliases: ["ארצות הברית", "ארהב", "ארה\"ב", "ארה״ב", "אמריקה", "united states", "usa", "us", "u.s.a", "u.s", "america"],
    placeKeywords: [
      "ניו יורק", "ברוקלין", "מנהטן", "קווינס", "לוס אנגלס", "לוס אנג'לס", "מיאמי", "שיקגו", "בוסטון", "פילדלפיה",
      "וושינגטון", "סן פרנסיסקו", "אטלנטה", "דטרויט", "קליפורניה", "פלורידה", "טקסס", "ניו גרזי", "ניו ג'רזי",
      "new york", "brooklyn", "manhattan", "los angeles", "miami", "chicago", "boston", "philadelphia", "washington",
      "san francisco", "california", "florida", "texas", "new jersey",
    ],
  },
  {
    iso: "250",
    code: "FR",
    nameHe: "צרפת",
    nameEn: "France",
    flag: "🇫🇷",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [2.21, 46.23],
    aliases: ["צרפת", "france", "fr"],
    placeKeywords: ["פריז", "פאריז", "מרסיי", "מארסיי", "ליון", "שטרסבורג", "ניס", "טולוז", "בורדו", "paris", "marseille", "lyon", "strasbourg", "nice"],
  },
  {
    iso: "826",
    code: "GB",
    nameHe: "בריטניה",
    nameEn: "United Kingdom",
    flag: "🇬🇧",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [-2.5, 54.0],
    aliases: ["בריטניה", "אנגליה", "הממלכה המאוחדת", "סקוטלנד", "united kingdom", "uk", "england", "britain", "great britain", "scotland", "gb"],
    placeKeywords: ["לונדון", "מנצסטר", "מנצ'סטר", "ליברפול", "לידס", "גלזגו", "london", "manchester", "liverpool", "leeds", "glasgow"],
  },
  {
    iso: "276",
    code: "DE",
    nameHe: "גרמניה",
    nameEn: "Germany",
    flag: "🇩🇪",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [10.45, 51.17],
    aliases: ["גרמניה", "germany", "deutschland", "de"],
    placeKeywords: ["ברלין", "מינכן", "פרנקפורט", "המבורג", "קלן", "ברגן בלזן", "דכאו", "בוכנוולד", "berlin", "munich", "frankfurt", "hamburg", "cologne"],
  },
  {
    iso: "643",
    code: "RU",
    nameHe: "רוסיה",
    nameEn: "Russia",
    flag: "🇷🇺",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [60.0, 58.0],
    aliases: ["רוסיה", "ברית המועצות", "בריהם", "בריה\"מ", "בריה״מ", "russia", "ussr", "soviet union", "russian empire", "ru"],
    placeKeywords: ["מוסקבה", "סנט פטרסבורג", "לנינגרד", "סיביר", "moscow", "saint petersburg", "leningrad", "siberia"],
  },
  {
    iso: "804",
    code: "UA",
    nameHe: "אוקראינה",
    nameEn: "Ukraine",
    flag: "🇺🇦",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [31.17, 48.38],
    aliases: ["אוקראינה", "ukraine", "ua"],
    placeKeywords: ["קייב", "אודסה", "לבוב", "אומן", "חארקוב", "חרקוב", "ברדיצב", "ברדיצ'ב", "דניפרו", "kyiv", "kiev", "odessa", "lviv", "uman", "kharkiv"],
  },
  {
    iso: "112",
    code: "BY",
    nameHe: "בלארוס",
    nameEn: "Belarus",
    flag: "🇧🇾",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [27.95, 53.71],
    aliases: ["בלארוס", "רוסיה הלבנה", "בלרוס", "belarus", "byelorussia", "by"],
    placeKeywords: ["מינסק", "פינסק", "ברסט", "גרודנו", "גומל", "ויטבסק", "minsk", "pinsk", "brest", "grodno"],
  },
  {
    iso: "440",
    code: "LT",
    nameHe: "ליטא",
    nameEn: "Lithuania",
    flag: "🇱🇹",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [23.88, 55.17],
    aliases: ["ליטא", "lithuania", "lt"],
    placeKeywords: ["וילנה", "קובנה", "vilnius", "vilna", "kaunas", "kovno"],
  },
  {
    iso: "642",
    code: "RO",
    nameHe: "רומניה",
    nameEn: "Romania",
    flag: "🇷🇴",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [24.97, 45.94],
    aliases: ["רומניה", "romania", "rumania", "ro"],
    placeKeywords: ["בוקרשט", "יאסי", "קלוז", "טימישוארה", "bucharest", "iasi", "cluj"],
  },
  {
    iso: "348",
    code: "HU",
    nameHe: "הונגריה",
    nameEn: "Hungary",
    flag: "🇭🇺",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [19.5, 47.16],
    aliases: ["הונגריה", "hungary", "hu"],
    placeKeywords: ["בודפשט", "דברצן", "budapest", "debrecen"],
  },
  {
    iso: "203",
    code: "CZ",
    nameHe: "צ׳כיה",
    nameEn: "Czechia",
    flag: "🇨🇿",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [15.47, 49.82],
    aliases: ["צכיה", "צ'כיה", "צ׳כיה", "צכוסלובקיה", "צ'כוסלובקיה", "czechia", "czech republic", "czechoslovakia", "bohemia", "cz"],
    placeKeywords: ["פראג", "ברנו", "טרזין", "prague", "brno", "terezin"],
  },
  {
    iso: "703",
    code: "SK",
    nameHe: "סלובקיה",
    nameEn: "Slovakia",
    flag: "🇸🇰",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [19.7, 48.67],
    aliases: ["סלובקיה", "slovakia", "sk"],
    placeKeywords: ["ברטיסלבה", "פרשבורג", "bratislava"],
  },
  {
    iso: "040",
    code: "AT",
    nameHe: "אוסטריה",
    nameEn: "Austria",
    flag: "🇦🇹",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [14.55, 47.52],
    aliases: ["אוסטריה", "austria", "at"],
    placeKeywords: ["וינה", "vienna"],
  },
  {
    iso: "756",
    code: "CH",
    nameHe: "שווייץ",
    nameEn: "Switzerland",
    flag: "🇨🇭",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [8.23, 46.82],
    aliases: ["שוויץ", "שווייץ", "switzerland", "ch"],
    placeKeywords: ["ציריך", "זנבה", "ז'נבה", "באזל", "zurich", "geneva", "basel"],
  },
  {
    iso: "528",
    code: "NL",
    nameHe: "הולנד",
    nameEn: "Netherlands",
    flag: "🇳🇱",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [5.29, 52.13],
    aliases: ["הולנד", "netherlands", "holland", "nl"],
    placeKeywords: ["אמסטרדם", "רוטרדם", "האג", "amsterdam", "rotterdam"],
  },
  {
    iso: "056",
    code: "BE",
    nameHe: "בלגיה",
    nameEn: "Belgium",
    flag: "🇧🇪",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [4.47, 50.5],
    aliases: ["בלגיה", "belgium", "be"],
    placeKeywords: ["אנטוורפן", "בריסל", "antwerp", "brussels"],
  },
  {
    iso: "380",
    code: "IT",
    nameHe: "איטליה",
    nameEn: "Italy",
    flag: "🇮🇹",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [12.57, 41.87],
    aliases: ["איטליה", "italy", "it"],
    placeKeywords: ["רומא", "מילאנו", "ונציה", "פירנצה", "rome", "milan", "venice", "florence"],
  },
  {
    iso: "724",
    code: "ES",
    nameHe: "ספרד",
    nameEn: "Spain",
    flag: "🇪🇸",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [-3.75, 40.46],
    aliases: ["ספרד", "spain", "es"],
    placeKeywords: ["מדריד", "ברצלונה", "טולדו", "סביליה", "קורדובה", "madrid", "barcelona", "toledo"],
  },
  {
    iso: "300",
    code: "GR",
    nameHe: "יוון",
    nameEn: "Greece",
    flag: "🇬🇷",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [21.82, 39.07],
    aliases: ["יוון", "יון", "greece", "gr"],
    placeKeywords: ["אתונה", "סלוניקי", "רודוס", "athens", "thessaloniki", "salonika"],
  },
  {
    iso: "100",
    code: "BG",
    nameHe: "בולגריה",
    nameEn: "Bulgaria",
    flag: "🇧🇬",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [25.49, 42.73],
    aliases: ["בולגריה", "bulgaria", "bg"],
    placeKeywords: ["סופיה", "פלובדיב", "sofia"],
  },
  {
    iso: "498",
    code: "MD",
    nameHe: "מולדובה",
    nameEn: "Moldova",
    flag: "🇲🇩",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [28.37, 47.41],
    aliases: ["מולדובה", "בסרביה", "moldova", "bessarabia", "md"],
    placeKeywords: ["קישינב", "chisinau", "kishinev"],
  },
  {
    iso: "012",
    code: "DZ",
    nameHe: "אלג׳יריה",
    nameEn: "Algeria",
    flag: "🇩🇿",
    regionHe: "צפון אפריקה",
    regionEn: "North Africa",
    coords: [1.66, 28.03],
    aliases: ["אלגיריה", "אלג'יריה", "אלג׳יריה", "אלגיר", "אלג'יר", "algeria", "dz"],
    placeKeywords: ["אלגיר", "אוראן", "קונסטנטין", "תלמסאן", "algiers", "oran", "constantine", "tlemcen"],
  },
  {
    iso: "788",
    code: "TN",
    nameHe: "תוניסיה",
    nameEn: "Tunisia",
    flag: "🇹🇳",
    regionHe: "צפון אפריקה",
    regionEn: "North Africa",
    coords: [9.54, 33.89],
    aliases: ["תוניסיה", "טוניסיה", "תוניס", "טוניס", "tunisia", "tunis", "tn"],
    placeKeywords: ["גרבה", "ג'רבה", "ספקס", "djerba", "sfax"],
  },
  {
    iso: "434",
    code: "LY",
    nameHe: "לוב",
    nameEn: "Libya",
    flag: "🇱🇾",
    regionHe: "צפון אפריקה",
    regionEn: "North Africa",
    coords: [17.23, 26.34],
    aliases: ["לוב", "טריפולי", "libya", "ly"],
    placeKeywords: ["טריפולי", "בנגזי", "tripoli", "benghazi"],
  },
  {
    iso: "818",
    code: "EG",
    nameHe: "מצרים",
    nameEn: "Egypt",
    flag: "🇪🇬",
    regionHe: "צפון אפריקה",
    regionEn: "North Africa",
    coords: [30.8, 26.82],
    aliases: ["מצרים", "מצריים", "egypt", "eg"],
    placeKeywords: ["קהיר", "אלכסנדריה", "cairo", "alexandria"],
  },
  {
    iso: "368",
    code: "IQ",
    nameHe: "עיראק",
    nameEn: "Iraq",
    flag: "🇮🇶",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [43.68, 33.22],
    aliases: ["עיראק", "עירק", "בבל", "iraq", "babylon", "iq"],
    placeKeywords: ["בגדד", "בגדאד", "בצרה", "מוסול", "כורדיסטן", "baghdad", "basra", "mosul"],
  },
  {
    iso: "887",
    code: "YE",
    nameHe: "תימן",
    nameEn: "Yemen",
    flag: "🇾🇪",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [48.52, 15.55],
    aliases: ["תימן", "yemen", "ye"],
    placeKeywords: ["צנעא", "עדן", "sanaa", "aden"],
  },
  {
    iso: "364",
    code: "IR",
    nameHe: "איראן",
    nameEn: "Iran",
    flag: "🇮🇷",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [53.69, 32.43],
    aliases: ["איראן", "אירן", "פרס", "iran", "persia", "ir"],
    placeKeywords: ["טהראן", "טהרן", "איספהאן", "שיראז", "משהד", "tehran", "isfahan", "shiraz"],
  },
  {
    iso: "792",
    code: "TR",
    nameHe: "טורקיה",
    nameEn: "Turkey",
    flag: "🇹🇷",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [35.24, 38.96],
    aliases: ["טורקיה", "תורכיה", "האימפריה העותמאנית", "turkey", "turkiye", "ottoman empire", "tr"],
    placeKeywords: ["איסטנבול", "איזמיר", "אנקרה", "istanbul", "izmir", "ankara"],
  },
  {
    iso: "760",
    code: "SY",
    nameHe: "סוריה",
    nameEn: "Syria",
    flag: "🇸🇾",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [38.99, 34.8],
    aliases: ["סוריה", "ארם צובא", "syria", "sy"],
    placeKeywords: ["דמשק", "חלב", "חאלב", "damascus", "aleppo"],
  },
  {
    iso: "422",
    code: "LB",
    nameHe: "לבנון",
    nameEn: "Lebanon",
    flag: "🇱🇧",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [35.86, 33.85],
    aliases: ["לבנון", "lebanon", "lb"],
    placeKeywords: ["ביירות", "צידון", "beirut", "sidon"],
  },
  {
    iso: "231",
    code: "ET",
    nameHe: "אתיופיה",
    nameEn: "Ethiopia",
    flag: "🇪🇹",
    regionHe: "אפריקה",
    regionEn: "Africa",
    coords: [40.49, 9.15],
    aliases: ["אתיופיה", "חבש", "ethiopia", "et"],
    placeKeywords: ["אדיס אבבה", "גונדר", "addis ababa", "gondar"],
  },
  {
    iso: "710",
    code: "ZA",
    nameHe: "דרום אפריקה",
    nameEn: "South Africa",
    flag: "🇿🇦",
    regionHe: "אפריקה",
    regionEn: "Africa",
    coords: [22.94, -30.56],
    aliases: ["דרום אפריקה", "south africa", "za"],
    placeKeywords: ["יוהנסבורג", "קייפטאון", "johannesburg", "cape town"],
  },
  {
    iso: "124",
    code: "CA",
    nameHe: "קנדה",
    nameEn: "Canada",
    flag: "🇨🇦",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-106.35, 56.13],
    aliases: ["קנדה", "canada", "ca"],
    placeKeywords: ["טורונטו", "מונטריאול", "ונקובר", "אוטווה", "toronto", "montreal", "vancouver"],
  },
  {
    iso: "032",
    code: "AR",
    nameHe: "ארגנטינה",
    nameEn: "Argentina",
    flag: "🇦🇷",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-63.62, -38.42],
    aliases: ["ארגנטינה", "argentina", "ar"],
    placeKeywords: ["בואנוס איירס", "רוסאריו", "buenos aires", "rosario"],
  },
  {
    iso: "076",
    code: "BR",
    nameHe: "ברזיל",
    nameEn: "Brazil",
    flag: "🇧🇷",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-51.93, -14.24],
    aliases: ["ברזיל", "brazil", "brasil", "br"],
    placeKeywords: ["סאו פאולו", "ריו דה זניירו", "sao paulo", "rio de janeiro"],
  },
  {
    iso: "484",
    code: "MX",
    nameHe: "מקסיקו",
    nameEn: "Mexico",
    flag: "🇲🇽",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-102.55, 23.63],
    aliases: ["מקסיקו", "mexico", "mx"],
    placeKeywords: ["מקסיקו סיטי", "mexico city"],
  },
  {
    iso: "036",
    code: "AU",
    nameHe: "אוסטרליה",
    nameEn: "Australia",
    flag: "🇦🇺",
    regionHe: "אוקיאניה",
    regionEn: "Oceania",
    coords: [133.78, -25.27],
    aliases: ["אוסטרליה", "australia", "au"],
    placeKeywords: ["סידני", "מלבורן", "sydney", "melbourne"],
  },
  {
    iso: "356",
    code: "IN",
    nameHe: "הודו",
    nameEn: "India",
    flag: "🇮🇳",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [78.96, 20.59],
    aliases: ["הודו", "india", "in"],
    placeKeywords: ["מומבאי", "בומביי", "קוצין", "קוצ'ין", "mumbai", "bombay", "cochin"],
  },
  {
    iso: "268",
    code: "GE",
    nameHe: "גאורגיה",
    nameEn: "Georgia",
    flag: "🇬🇪",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [43.36, 42.32],
    aliases: ["גאורגיה", "גרוזיה", "georgia", "ge"],
    placeKeywords: ["טביליסי", "כותאיסי", "tbilisi", "kutaisi"],
  },
  {
    iso: "860",
    code: "UZ",
    nameHe: "אוזבקיסטן",
    nameEn: "Uzbekistan",
    flag: "🇺🇿",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [64.59, 41.38],
    aliases: ["אוזבקיסטן", "בוכרה", "uzbekistan", "bukhara", "uz"],
    placeKeywords: ["טשקנט", "סמרקנד", "בוכרה", "tashkent", "samarkand", "bukhara"],
  },
  {
    iso: "031",
    code: "AZ",
    nameHe: "אזרבייג׳ן",
    nameEn: "Azerbaijan",
    flag: "🇦🇿",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [47.58, 40.14],
    aliases: ["אזרבייגן", "אזרבייג'ן", "אזרבייג׳ן", "קווקז", "azerbaijan", "az"],
    placeKeywords: ["באקו", "baku"],
  },
  {
    iso: "398",
    code: "KZ",
    nameHe: "קזחסטן",
    nameEn: "Kazakhstan",
    flag: "🇰🇿",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [66.92, 48.02],
    aliases: ["קזחסטן", "kazakhstan", "kz"],
  },
  {
    iso: "752",
    code: "SE",
    nameHe: "שוודיה",
    nameEn: "Sweden",
    flag: "🇸🇪",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [18.64, 60.13],
    aliases: ["שוודיה", "שבדיה", "sweden", "se"],
  },
  {
    iso: "208",
    code: "DK",
    nameHe: "דנמרק",
    nameEn: "Denmark",
    flag: "🇩🇰",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [9.5, 56.26],
    aliases: ["דנמרק", "denmark", "dk"],
  },
  {
    iso: "620",
    code: "PT",
    nameHe: "פורטוגל",
    nameEn: "Portugal",
    flag: "🇵🇹",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [-8.22, 39.4],
    aliases: ["פורטוגל", "portugal", "pt"],
  },
  {
    iso: "152",
    code: "CL",
    nameHe: "צ׳ילה",
    nameEn: "Chile",
    flag: "🇨🇱",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-71.54, -35.68],
    aliases: ["צילה", "צ'ילה", "צ׳ילה", "chile", "cl"],
  },
  {
    iso: "858",
    code: "UY",
    nameHe: "אורוגוואי",
    nameEn: "Uruguay",
    flag: "🇺🇾",
    regionHe: "אמריקה",
    regionEn: "Americas",
    coords: [-55.77, -32.52],
    aliases: ["אורוגוואי", "אורוגואי", "uruguay", "uy"],
  },
  {
    iso: "156",
    code: "CN",
    nameHe: "סין",
    nameEn: "China",
    flag: "🇨🇳",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [104.2, 35.86],
    aliases: ["סין", "china", "cn"],
    placeKeywords: ["שנחאי", "שנגחאי", "חרבין", "shanghai", "harbin"],
  },
  {
    iso: "392",
    code: "JP",
    nameHe: "יפן",
    nameEn: "Japan",
    flag: "🇯🇵",
    regionHe: "אסיה",
    regionEn: "Asia",
    coords: [138.25, 36.2],
    aliases: ["יפן", "japan", "jp"],
  },
  {
    iso: "428",
    code: "LV",
    nameHe: "לטביה",
    nameEn: "Latvia",
    flag: "🇱🇻",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [24.6, 56.88],
    aliases: ["לטביה", "latvia", "lv"],
    placeKeywords: ["ריגה", "riga"],
  },
  {
    iso: "688",
    code: "RS",
    nameHe: "סרביה",
    nameEn: "Serbia",
    flag: "🇷🇸",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [21.01, 44.02],
    aliases: ["סרביה", "יוגוסלביה", "serbia", "yugoslavia", "rs"],
    placeKeywords: ["בלגרד", "belgrade"],
  },
  {
    iso: "191",
    code: "HR",
    nameHe: "קרואטיה",
    nameEn: "Croatia",
    flag: "🇭🇷",
    regionHe: "אירופה",
    regionEn: "Europe",
    coords: [15.2, 45.1],
    aliases: ["קרואטיה", "croatia", "hr"],
  },
  {
    iso: "196",
    code: "CY",
    nameHe: "קפריסין",
    nameEn: "Cyprus",
    flag: "🇨🇾",
    regionHe: "המזרח התיכון",
    regionEn: "Middle East",
    coords: [33.43, 35.13],
    aliases: ["קפריסין", "cyprus", "cy"],
  },
];

function normalizeToken(value: string): string {
  return value
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'״׳“”‘’.,;:()\[\]]/g, "")
    .replace(/[-–—/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function stripHebrewPrefix(word: string): string[] {
  const variants = [word];
  if (/^[במלהוכ]/.test(word) && word.length >= 3) {
    variants.push(word.slice(1));
  }
  if (/^(וב|ומ|ול|וה|שב|שמ|של|שה)/.test(word) && word.length >= 4) {
    variants.push(word.slice(2));
  }
  return variants;
}

// Precomputed lookup indices for fast deterministic resolution
const EXACT_COUNTRY_MAP = new Map<string, CountryEntry>();
const PLACE_KEYWORD_LIST: Array<{ keyword: string; country: CountryEntry }> = [];

for (const entry of WORLD_COUNTRIES) {
  for (const alias of [entry.nameHe, entry.nameEn, ...entry.aliases]) {
    const norm = normalizeToken(alias);
    if (norm && !EXACT_COUNTRY_MAP.has(norm)) {
      EXACT_COUNTRY_MAP.set(norm, entry);
    }
  }
  for (const kw of entry.placeKeywords ?? []) {
    const norm = normalizeToken(kw);
    if (norm) {
      PLACE_KEYWORD_LIST.push({ keyword: norm, country: entry });
    }
  }
}
// Longest keywords first so multi-word names like "הר המנוחות" match before single words
PLACE_KEYWORD_LIST.sort((a, b) => b.keyword.length - a.keyword.length);

function matchSingleText(raw: string): CountryEntry | null {
  const full = normalizeToken(raw);
  if (!full) return null;

  // 1. Exact full match against country names & aliases
  const exact = EXACT_COUNTRY_MAP.get(full);
  if (exact) return exact;

  // 2. Check comma/dash/slash separated segments from right to left (e.g. "קזבלנקה, מרוקו" -> "מרוקו")
  const segments = raw
    .split(/[,;/()\-–—]+/)
    .map(normalizeToken)
    .filter(Boolean)
    .reverse();

  for (const seg of segments) {
    const hit = EXACT_COUNTRY_MAP.get(seg);
    if (hit) return hit;
    for (const variant of stripHebrewPrefix(seg)) {
      const prefixHit = EXACT_COUNTRY_MAP.get(variant);
      if (prefixHit) return prefixHit;
    }
  }

  // 3. Check individual words (with Hebrew prefix stripping) against country aliases
  const words = full.split(" ").filter(w => w.length >= 2);
  for (let i = words.length - 1; i >= 0; i -= 1) {
    for (const variant of stripHebrewPrefix(words[i])) {
      // Avoid 2-letter Latin codes colliding with common words unless exact full string
      if (variant.length <= 2 && /^[a-z]+$/.test(variant)) continue;
      const hit = EXACT_COUNTRY_MAP.get(variant);
      if (hit) return hit;
    }
  }

  // 4. Check multi-word and single-word city / cemetery keywords
  const expandedText = ` ${words.flatMap(stripHebrewPrefix).join(" ")} `;
  for (const { keyword, country } of PLACE_KEYWORD_LIST) {
    if (keyword.includes(" ")) {
      if (full.includes(keyword) || expandedText.includes(` ${keyword} `)) {
        return country;
      }
    } else if (expandedText.includes(` ${keyword} `)) {
      return country;
    }
  }

  return null;
}

export function resolveLocationCountry(
  rawHe?: string | null,
  rawEn?: string | null
): CountryEntry | null {
  if (rawHe && rawHe.trim()) {
    const hit = matchSingleText(rawHe);
    if (hit) return hit;
  }
  if (rawEn && rawEn.trim()) {
    const hit = matchSingleText(rawEn);
    if (hit) return hit;
  }
  return null;
}

export function isPersonDeceased(person: Person): boolean {
  return (
    !person.isAlive ||
    person.deathYear !== undefined ||
    Boolean(person.hebrewDeathDate?.trim()) ||
    Boolean(person.burialPlace?.trim()) ||
    Boolean(person.burialPlaceEn?.trim())
  );
}

export function resolvePersonLocation(
  person: Person,
  mode: LocationMode,
  locale: Locale
): ResolvedLocation | null {
  if (mode === "birth") {
    const rawLabel = personBirthCountry(person, locale);
    if (!rawLabel && !person.birthCountry && !person.birthCountryEn) return null;
    const country = resolveLocationCountry(person.birthCountry, person.birthCountryEn);
    if (!country) return null;
    return { country, rawLabel: rawLabel ?? (locale === "en" ? country.nameEn : country.nameHe) };
  }

  const rawLabel = personBurialPlace(person, locale);
  if (!rawLabel && !person.burialPlace && !person.burialPlaceEn) return null;
  const country = resolveLocationCountry(person.burialPlace, person.burialPlaceEn);
  if (!country) return null;
  return { country, rawLabel: rawLabel ?? (locale === "en" ? country.nameEn : country.nameHe) };
}

export function countryDisplayName(country: CountryEntry, locale: Locale): string {
  return locale === "en" ? country.nameEn : country.nameHe;
}

export function regionDisplayName(country: Pick<CountryEntry, "regionHe" | "regionEn">, locale: Locale): string {
  return locale === "en" ? country.regionEn : country.regionHe;
}

function personRelevantYear(person: Person, mode: LocationMode): number | undefined {
  return mode === "birth" ? person.birthYear : (person.deathYear ?? person.birthYear);
}

export type GenerationRange = [number, number];

export function buildWorldMapData(
  graph: FamilyGraph,
  locale: Locale,
  options?: {
    mode?: LocationMode;
    maxYear?: number | null;
    livingFilter?: LivingFilter;
    generationRange?: GenerationRange | null;
  }
): WorldMapData {
  const mode: LocationMode = options?.mode ?? "birth";
  const maxYear = options?.maxYear ?? null;
  const livingFilter: LivingFilter = mode === "burial" ? "deceased" : (options?.livingFilter ?? "all");
  const generationRange = options?.generationRange ?? null;

  // Compute generation index per person matching TreeMap's deterministic layout
  const generationById = new Map<string, number>();
  if (graph.people.length > 0) {
    const layout = calculateFamilyLayout(graph);
    const levels = [...new Set(layout.people.map(p => p.level))].sort((a, b) => a - b);
    const levelToGen = new Map(levels.map((lvl, idx) => [lvl, idx + 1]));
    for (const p of layout.people) {
      const gen = levelToGen.get(p.level);
      if (gen !== undefined) generationById.set(p.id, gen);
    }
  }

  // Scope people based on mode and filters
  const scopedBase = graph.people.filter(person => {
    const deceased = isPersonDeceased(person);
    if (mode === "burial" && !deceased) return false;
    if (mode === "birth") {
      if (livingFilter === "alive" && deceased) return false;
      if (livingFilter === "deceased" && !deceased) return false;
    }
    if (generationRange) {
      const gen = generationById.get(person.id);
      if (gen === undefined || gen < generationRange[0] || gen > generationRange[1]) {
        return false;
      }
    }
    return true;
  });

  // Compute year bounds across scoped people (before maxYear cut so scrubber bounds stay stable)
  const currentYear = new Date().getFullYear();
  const validYears = scopedBase
    .map(p => personRelevantYear(p, mode))
    .filter((y): y is number => typeof y === "number" && Number.isFinite(y) && y >= 1650 && y <= currentYear);
  const yearBounds = validYears.length > 0
    ? { minYear: Math.min(...validYears), maxYear: Math.max(...validYears, currentYear) }
    : { minYear: currentYear - 100, maxYear: currentYear };

  let undatedExcludedCount = 0;
  const scopedPeople = maxYear === null
    ? scopedBase
    : scopedBase.filter(person => {
        const year = personRelevantYear(person, mode);
        if (year === undefined) {
          undatedExcludedCount += 1;
          return false;
        }
        return year <= maxYear;
      });

  const palette = mode === "birth" ? BIRTH_PALETTE : BURIAL_PALETTE;
  const bucketMap = new Map<string, { country: CountryEntry; people: LocatedPerson[] }>();
  const resolvedByPersonId = new Map<string, ResolvedLocation>();
  const unknownPeople: Person[] = [];
  const unmappedEntries: Array<{ person: Person; rawValue: string }> = [];

  for (const person of scopedPeople) {
    const rawValue = mode === "birth"
      ? (personBirthCountry(person, locale) ?? person.birthCountry ?? person.birthCountryEn ?? "").trim()
      : (personBurialPlace(person, locale) ?? person.burialPlace ?? person.burialPlaceEn ?? "").trim();

    if (!rawValue) {
      unknownPeople.push(person);
      continue;
    }

    const resolved = resolvePersonLocation(person, mode, locale);
    if (!resolved) {
      unmappedEntries.push({ person, rawValue });
      continue;
    }

    resolvedByPersonId.set(person.id, resolved);
    const existing = bucketMap.get(resolved.country.iso);
    const located: LocatedPerson = {
      person,
      rawLocation: resolved.rawLabel,
      generationIndex: generationById.get(person.id),
    };
    if (existing) {
      existing.people.push(located);
    } else {
      bucketMap.set(resolved.country.iso, { country: resolved.country, people: [located] });
    }
  }

  // Keep a full-graph birth location map for cross-generation parent->child flow attribution
  const allBirthResolvedById = new Map<string, ResolvedLocation>();
  if (mode === "birth" && generationRange) {
    for (const person of graph.people) {
      const loc = resolvePersonLocation(person, "birth", locale);
      if (loc) allBirthResolvedById.set(person.id, loc);
    }
  }

  const mappedCount = resolvedByPersonId.size;
  const countries: CountryLocationStats[] = [...bucketMap.values()]
    .sort((a, b) => b.people.length - a.people.length || countryDisplayName(a.country, locale).localeCompare(countryDisplayName(b.country, locale), locale))
    .map((bucket, idx) => {
      const swatch = palette[idx % palette.length];
      let livingCount = 0;
      let deceasedCount = 0;
      const years: number[] = [];
      const placeCounts = new Map<string, number>();

      for (const item of bucket.people) {
        if (isPersonDeceased(item.person)) deceasedCount += 1;
        else livingCount += 1;
        const y = personRelevantYear(item.person, mode);
        if (typeof y === "number" && Number.isFinite(y)) years.push(y);
        const label = item.rawLocation.trim();
        if (label) placeCounts.set(label, (placeCounts.get(label) ?? 0) + 1);
      }

      const topPlaces = [...placeCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], locale))
        .slice(0, 6)
        .map(([label, count]) => ({ label, count }));

      return {
        country: bucket.country,
        count: bucket.people.length,
        sharePct: mappedCount > 0 ? Math.round((bucket.people.length / mappedCount) * 100) : 0,
        livingCount,
        deceasedCount,
        earliestYear: years.length > 0 ? Math.min(...years) : undefined,
        latestYear: years.length > 0 ? Math.max(...years) : undefined,
        color: swatch.color,
        softBg: swatch.softBg,
        people: bucket.people.sort((a, b) => {
          const ya = personRelevantYear(a.person, mode) ?? 9999;
          const yb = personRelevantYear(b.person, mode) ?? 9999;
          if (ya !== yb) return ya - yb;
          return personName(a.person, locale).localeCompare(personName(b.person, locale), locale);
        }),
        topPlaces,
      };
    });

  const countryByIso = new Map(countries.map(c => [c.country.iso, c]));
  const colorByIso = new Map(countries.map(c => [c.country.iso, c.color]));

  // Compute flows:
  // - Birth mode: Parent -> Child cross-country migration
  // - Burial mode: Same person's Birth Country -> Burial Country life journey
  const flowMap = new Map<string, LocationFlow>();
  const personById = new Map(graph.people.map(p => [p.id, p]));

  if (mode === "birth") {
    const seenPairs = new Set<string>();
    for (const rel of graph.relationships) {
      if (rel.type !== "parent") continue;
      const toLoc = resolvedByPersonId.get(rel.targetId);
      const fromLoc = generationRange
        ? (resolvedByPersonId.get(rel.sourceId) ?? allBirthResolvedById.get(rel.sourceId))
        : resolvedByPersonId.get(rel.sourceId);
      if (!fromLoc || !toLoc || fromLoc.country.iso === toLoc.country.iso) continue;

      // Deduplicate by child + fromCountry -> toCountry so two parents from the same country count as 1 child migration
      const dedupKey = `${rel.targetId}|${fromLoc.country.iso}|${toLoc.country.iso}`;
      if (seenPairs.has(dedupKey)) continue;
      seenPairs.add(dedupKey);

      const flowKey = `${fromLoc.country.iso}->${toLoc.country.iso}`;
      const parent = personById.get(rel.sourceId);
      const child = personById.get(rel.targetId);
      if (!child) continue;
      const exampleLabel = parent
        ? `${personName(parent, locale)} → ${personName(child, locale)}`
        : personName(child, locale);
      const member: FlowMember = {
        person: child,
        parent,
        year: child.birthYear,
        fromRawLabel: fromLoc.rawLabel,
        toRawLabel: toLoc.rawLabel,
      };
      const existing = flowMap.get(flowKey);
      if (existing) {
        existing.count += 1;
        existing.members.push(member);
        if (exampleLabel && existing.examples.length < 5) {
          existing.examples.push({ label: exampleLabel, year: child.birthYear });
        }
      } else {
        flowMap.set(flowKey, {
          id: flowKey,
          from: fromLoc.country,
          to: toLoc.country,
          count: 1,
          members: [member],
          examples: exampleLabel ? [{ label: exampleLabel, year: child.birthYear }] : [],
        });
      }
    }
  } else {
    for (const person of scopedPeople) {
      const burialLoc = resolvedByPersonId.get(person.id);
      if (!burialLoc) continue;
      const birthLoc = resolvePersonLocation(person, "birth", locale);
      if (!birthLoc || birthLoc.country.iso === burialLoc.country.iso) continue;

      const flowKey = `${birthLoc.country.iso}->${burialLoc.country.iso}`;
      const exampleLabel = personName(person, locale);
      const year = person.deathYear ?? person.birthYear;
      const member: FlowMember = {
        person,
        year,
        fromRawLabel: birthLoc.rawLabel,
        toRawLabel: burialLoc.rawLabel,
      };
      const existing = flowMap.get(flowKey);
      if (existing) {
        existing.count += 1;
        existing.members.push(member);
        if (existing.examples.length < 5) {
          existing.examples.push({ label: exampleLabel, year: person.deathYear });
        }
      } else {
        flowMap.set(flowKey, {
          id: flowKey,
          from: birthLoc.country,
          to: burialLoc.country,
          count: 1,
          members: [member],
          examples: [{ label: exampleLabel, year: person.deathYear }],
        });
      }
    }
  }

  for (const flow of flowMap.values()) {
    flow.members.sort((a, b) => {
      const ya = a.year ?? 9999;
      const yb = b.year ?? 9999;
      if (ya !== yb) return ya - yb;
      return personName(a.person, locale).localeCompare(personName(b.person, locale), locale);
    });
    const flowYears = flow.members
      .map(m => m.year)
      .filter((y): y is number => typeof y === "number" && Number.isFinite(y));
    if (flowYears.length > 0) {
      flow.earliestYear = Math.min(...flowYears);
      flow.latestYear = Math.max(...flowYears);
    }
    flow.examples = flow.members.slice(0, 5).map(m => ({
      label: mode === "birth" && m.parent
        ? `${personName(m.parent, locale)} → ${personName(m.person, locale)}`
        : personName(m.person, locale),
      year: m.year,
    }));
  }

  const flows = [...flowMap.values()].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));

  // Region breakdown
  const regionMap = new Map<string, { regionHe: string; regionEn: string; count: number; isos: Set<string> }>();
  for (const stat of countries) {
    const key = stat.country.regionEn;
    const existing = regionMap.get(key);
    if (existing) {
      existing.count += stat.count;
      existing.isos.add(stat.country.iso);
    } else {
      regionMap.set(key, {
        regionHe: stat.country.regionHe,
        regionEn: stat.country.regionEn,
        count: stat.count,
        isos: new Set([stat.country.iso]),
      });
    }
  }
  const regions: RegionBreakdown[] = [...regionMap.values()]
    .sort((a, b) => b.count - a.count)
    .map(r => ({
      regionHe: r.regionHe,
      regionEn: r.regionEn,
      count: r.count,
      sharePct: mappedCount > 0 ? Math.round((r.count / mappedCount) * 100) : 0,
      countryCount: r.isos.size,
    }));

  // Generational geographic shift
  const genBuckets = new Map<number, Map<string, { country: CountryEntry; count: number }>>();
  for (const stat of countries) {
    for (const item of stat.people) {
      if (item.generationIndex === undefined) continue;
      let byCountry = genBuckets.get(item.generationIndex);
      if (!byCountry) {
        byCountry = new Map();
        genBuckets.set(item.generationIndex, byCountry);
      }
      const existing = byCountry.get(stat.country.iso);
      if (existing) existing.count += 1;
      else byCountry.set(stat.country.iso, { country: stat.country, count: 1 });
    }
  }

  const generationShifts: GenerationGeoShift[] = [...genBuckets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([generationIndex, byCountry]) => {
      const total = [...byCountry.values()].reduce((sum, item) => sum + item.count, 0);
      const topCountries = [...byCountry.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 4)
        .map(item => ({
          iso: item.country.iso,
          nameHe: item.country.nameHe,
          nameEn: item.country.nameEn,
          flag: item.country.flag,
          count: item.count,
          sharePct: total > 0 ? Math.round((item.count / total) * 100) : 0,
          color: colorByIso.get(item.country.iso) ?? "#6366f1",
        }));
      const topCountSum = topCountries.reduce((sum, item) => sum + item.count, 0);
      const otherCount = Math.max(0, total - topCountSum);
      const otherSharePct = total > 0 && otherCount > 0
        ? Math.max(1, 100 - topCountries.reduce((sum, item) => sum + item.sharePct, 0))
        : 0;
      return { generationIndex, total, otherCount, otherSharePct, topCountries };
    });

  const allMappedYears = countries
    .flatMap(c => [c.earliestYear, c.latestYear])
    .filter((y): y is number => typeof y === "number");

  const summary: WorldMapSummary = {
    totalScopedPeople: scopedPeople.length,
    mappedCount,
    unknownCount: unknownPeople.length,
    unmappedCount: unmappedEntries.length,
    undatedExcludedCount,
    coveragePct: scopedPeople.length > 0 ? Math.round((mappedCount / scopedPeople.length) * 100) : 0,
    countryCount: countries.length,
    regionCount: regions.length,
    flowCount: flows.length,
    topCountry: countries[0]
      ? { country: countries[0].country, count: countries[0].count, sharePct: countries[0].sharePct }
      : undefined,
    earliestYear: allMappedYears.length > 0 ? Math.min(...allMappedYears) : undefined,
    latestYear: allMappedYears.length > 0 ? Math.max(...allMappedYears) : undefined,
    topFlow: flows[0],
  };

  return {
    mode,
    countries,
    countryByIso,
    flows,
    regions,
    generationShifts,
    unknownPeople,
    unmappedEntries,
    yearBounds,
    summary,
  };
}

/**
 * Builds the geographic life journey for a single person (birth, optional residence, and burial).
 */
export function buildPersonJourney(person: Person, locale: Locale): PersonJourney {
  const birthRaw = (personBirthCountry(person, locale) ?? person.birthCountry ?? person.birthCountryEn ?? "").trim();
  const burialRaw = (personBurialPlace(person, locale) ?? person.burialPlace ?? person.burialPlaceEn ?? "").trim();

  const birthLoc = resolvePersonLocation(person, "birth", locale);
  const burialLoc = resolvePersonLocation(person, "burial", locale);

  const stops: JourneyStop[] = [];
  if (birthLoc) {
    stops.push({
      kind: "birth",
      country: birthLoc.country,
      rawLabel: birthLoc.rawLabel,
      year: person.birthYear,
    });
  }
  if (burialLoc) {
    stops.push({
      kind: "burial",
      country: burialLoc.country,
      rawLabel: burialLoc.rawLabel,
      year: person.deathYear,
    });
  }

  const distinctIsos = new Set(stops.map(s => s.country.iso));
  const deceased = isPersonDeceased(person);

  return {
    person,
    stops,
    hasArc: stops.length >= 2 && distinctIsos.size >= 2,
    sameCountry: stops.length >= 2 && distinctIsos.size === 1,
    missingBirth: !birthLoc,
    missingBurial: deceased && !burialLoc,
    unmappedBirthRaw: !birthLoc && birthRaw ? birthRaw : undefined,
    unmappedBurialRaw: !burialLoc && burialRaw ? burialRaw : undefined,
  };
}

/**
 * Returns direct parents and spouses for a person to provide identifying context in missing-data lists.
 */
export function buildPersonFamilyContext(
  graph: FamilyGraph,
  personId: string,
  locale: Locale
): PersonFamilyContext {
  const personById = new Map(graph.people.map(p => [p.id, p]));
  const parents: Person[] = [];
  const spousesList: Person[] = [];
  const seenParent = new Set<string>();
  const seenSpouse = new Set<string>();

  for (const rel of graph.relationships) {
    if (rel.type === "parent" && rel.targetId === personId) {
      if (!seenParent.has(rel.sourceId)) {
        const parent = personById.get(rel.sourceId);
        if (parent) {
          seenParent.add(rel.sourceId);
          parents.push(parent);
        }
      }
    } else if (rel.type === "spouse" && (rel.sourceId === personId || rel.targetId === personId)) {
      const otherId = rel.sourceId === personId ? rel.targetId : rel.sourceId;
      if (!seenSpouse.has(otherId)) {
        const spouse = personById.get(otherId);
        if (spouse) {
          seenSpouse.add(otherId);
          spousesList.push(spouse);
        }
      }
    }
  }

  const sortByName = (a: Person, b: Person) =>
    personName(a, locale).localeCompare(personName(b, locale), locale);

  return {
    parents: parents.sort(sortByName),
    spouses: spousesList.sort(sortByName),
  };
}
