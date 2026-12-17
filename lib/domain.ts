import { z } from "zod";

const hebrewDateMonths = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳", "אדר", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() + 1 === month && date.getUTCDate() === day;
}

function isValidHebrewBirthDate(value: string): boolean {
  if (/ ב/.test(value)) {
    const match = value.match(/^(.+?) ב(.+?) (.+)$/);
    if (!match || !hebrewDateMonths.includes(match[2])) return false;
    const day = match[1].replace(/[״׳'"\s]/g, "");
    const year = match[3].replace(/[״׳'"\s]/g, "");
    const hasHebrewNumerals = (part: string) => /^[אבגדהוזחטיכלמנסעפצקרשתךםןףץ]+$/.test(part);
    const validDay = /^\d{1,2}$/.test(day) ? Number(day) >= 1 && Number(day) <= 30 : hasHebrewNumerals(day);
    const validYear = /^\d{4}$/.test(year) ? Number(year) >= 5000 && Number(year) <= 6000 : hasHebrewNumerals(year);
    return validDay && validYear;
  }
  // The full date is not always known: accept a year on its own
  // (e.g. תרצ"ו, ה'תרצ"ו, 5696). A letter-year must carry the conventional
  // ה prefix or geresh/gershayim punctuation so free text isn't mistaken for a year.
  const compact = value.replace(/[״"׳'\s]/g, "");
  if (/^\d{4}$/.test(compact)) return Number(compact) >= 5000 && Number(compact) <= 6000;
  const hasYearMarker = compact.startsWith("ה") || /[״"׳']/.test(value);
  const letters = compact.replace(/^ה/, "");
  return hasYearMarker && /^[אבגדהוזחטיכלמנסעפצקרשתךםןףץ]+$/.test(letters);
}

const significantDateSchema = z.object({ label: z.string().min(1), date: z.string().refine(isValidHebrewBirthDate, "תאריך עברי אינו תקין") });

export const personSchema = z.object({
  id: z.string().min(1), familyId: z.string().default("default"), name: z.string().min(1),
  nameEn: z.string().optional(),
  previousLastName: z.string().optional(), previousLastNameEn: z.string().optional(),
  role: z.string().optional(), roleEn: z.string().optional(),
  birthDate: z.string().refine(isValidIsoDate, "תאריך לידה לועזי אינו תקין").optional(), birthYear: z.number().int().optional(),
  hebrewBirthDate: z.string().refine(isValidHebrewBirthDate, "תאריך לידה עברי אינו תקין").optional(), deathYear: z.number().int().optional(), hebrewDeathDate: z.string().optional(), significantDates: z.array(significantDateSchema).optional(),
  isAlive: z.boolean().default(true), gender: z.enum(["male", "female", "neutral"]).default("neutral"),
  birthCountry: z.string().optional(), birthCountryEn: z.string().optional(),
  burialPlace: z.string().optional(), burialPlaceEn: z.string().optional(),
  lifeStory: z.string().optional(), lifeStoryEn: z.string().optional(),
  profileImageUrl: z.string().refine(value => {
    if (value.startsWith("data:image/")) return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
    if (value.startsWith("/") && !value.startsWith("//")) return !value.includes("..");
    try { return new URL(value).protocol === "https:" || new URL(value).protocol === "http:"; } catch { return false; }
  }, "Invalid profile image URL").optional(),
});
export const relationshipSchema = z.object({
  id: z.string().optional(), familyId: z.string().default("default"), sourceId: z.string(), targetId: z.string(),
  type: z.enum(["parent", "spouse"]), hebrewMarriageDate: z.string().optional(),
});
export const graphSchema = z.object({ people: z.array(personSchema), relationships: z.array(relationshipSchema) });
export type Person = z.infer<typeof personSchema>;
export type Relationship = z.infer<typeof relationshipSchema>;
export type FamilyGraph = z.infer<typeof graphSchema>;
export type MonthlyEvent = { id: string; type: "birthday" | "anniversary" | "memorial" | "significant"; label: string; date: string; personIds: string[] };

export function descendants(graph: FamilyGraph, rootId: string): Set<string> {
  const result = new Set<string>();
  const visit = (id: string) => { if (result.has(id)) return; result.add(id); graph.relationships.filter(r => r.type === "parent" && r.sourceId === id).forEach(r => visit(r.targetId)); };
  visit(rootId); return result;
}
export function spouses(graph: FamilyGraph, id: string): Set<string> {
  return new Set(graph.relationships.filter(r => r.type === "spouse" && (r.sourceId === id || r.targetId === id)).map(r => r.sourceId === id ? r.targetId : r.sourceId));
}
export function childrenOf(graph: FamilyGraph, id: string): Set<string> {
  return new Set(graph.relationships.filter(r => r.type === "parent" && r.sourceId === id).map(r => r.targetId));
}
export function ageOf(person: Person, year = new Date().getFullYear()): number | undefined {
  if (person.birthYear === undefined) return undefined;
  return Math.floor(Math.max(0, (person.deathYear ?? year) - person.birthYear));
}

function formatYears(years: number, locale: "he" | "en"): string {
  if (locale === "en") return years === 1 ? "1 year" : `${years} years`;
  return `${years} שנים`;
}

function formatMonths(months: number, locale: "he" | "en"): string {
  if (locale === "en") return months === 1 ? "1 month" : `${months} months`;
  return `${months} חודשים`;
}

function fullDateAgeLabel(person: Person, date: Date, locale: "he" | "en"): string | undefined {
  if (!person.birthDate) return undefined;
  const match = person.birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return undefined;
  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);
  const endDate = person.deathYear === undefined
    ? date
    : new Date(person.deathYear, 11, 31);
  let age = endDate.getFullYear() - birthYear;
  const birthdayNotReached = endDate.getMonth() + 1 < birthMonth
    || (endDate.getMonth() + 1 === birthMonth && endDate.getDate() < birthDay);
  if (birthdayNotReached) age -= 1;
  age = Math.max(0, age);
  if (age > 0) return formatYears(age, locale);
  const months = Math.max(0, (endDate.getFullYear() - birthYear) * 12 + endDate.getMonth() + 1 - birthMonth - (endDate.getDate() < birthDay ? 1 : 0));
  return formatMonths(months, locale);
}

function legacyAgeLabel(person: Person, date = new Date(), locale: "he" | "en" = "he"): string | undefined {
  const age = ageOf(person, date.getFullYear());
  if (age === undefined) return undefined;
  if (age > 0) return formatYears(age, locale);

  const endMonth = person.deathYear === undefined ? date.getMonth() : 11;
  const months = Math.max(0, (date.getFullYear() - person.birthYear!) * 12 + endMonth);
  return formatMonths(months, locale);
}

const hebrewMonths = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר ב׳", "אדר א׳", "אדר", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];

function normalizeHebrewDate(value: string): string {
  return value.replace(/[״“”\"׳’']/g, "").replace(/\s+/g, " ").trim();
}

const hebrewNumeralValues: Record<string, number> = {
  א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10,
  כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70,
  פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400,
};

function hebrewNumeralValue(value: string, isYear = false): number | undefined {
  // Use explicit Unicode code points for geresh/gershayim. This also handles
  // dates copied from Sheets where the punctuation may not be the same glyph.
  const normalized = value.replace(/[\u05F3\u05F4'"\s]/g, "");
  if (/^\d+$/.test(normalized)) return Number(normalized);
  const total = [...normalized].reduce((sum, letter) => sum + (hebrewNumeralValues[letter] ?? 0), 0);
  return total ? (isYear && total < 1000 ? total + 5000 : total) : undefined;
}

function hebrewDateParts(value: string): { day: number; month: string; year: number } | undefined {
  const match = value.match(/^(.+?) ב(.+?) (.+)$/);
  if (!match) return undefined;
  const day = hebrewNumeralValue(match[1]);
  const year = hebrewNumeralValue(match[3], true);
  const month = hebrewMonthOf(value);
  return day && year && month ? { day, month, year } : undefined;
}

function currentHebrewDateParts(date: Date): { day: number; month: string; year: number } | undefined {
  const parts = new Intl.DateTimeFormat("he-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jerusalem" }).formatToParts(date);
  const day = Number(parts.find(part => part.type === "day")?.value);
  const year = Number(parts.find(part => part.type === "year")?.value);
  const month = parts.find(part => part.type === "month")?.value;
  return day && year && month ? { day, month, year } : undefined;
}

function hebrewMonthIndex(month: string): number {
  const normalized = normalizeHebrewDate(month);
  return hebrewMonths.findIndex(candidate => normalizeHebrewDate(candidate) === normalized);
}

/**
 * Returns true when a person is recorded as deceased OR was born more than
 * 120 years ago without a recorded death year (preventing impossible "alive / age 222" UI).
 */
export function isEffectivelyDeceased(person: Person, date = new Date()): boolean {
  if (!person.isAlive || person.deathYear !== undefined) return true;
  const birthYear =
    person.birthYear ??
    (person.birthDate?.match(/^(\d{4})-/) ? Number(person.birthDate.slice(0, 4)) : undefined);
  if (birthYear !== undefined && date.getFullYear() - birthYear > 120) return true;
  return false;
}

export function ageLabel(person: Person, date = new Date(), locale: "he" | "en" = "he"): string | undefined {
  if (isEffectivelyDeceased(person, date) && person.deathYear === undefined) {
    return undefined;
  }
  const preciseAge = fullDateAgeLabel(person, date, locale);
  if (preciseAge !== undefined) return preciseAge;

  const birth = person.hebrewBirthDate ? hebrewDateParts(person.hebrewBirthDate) : undefined;
  const comparisonDate = person.deathYear === undefined ? date : new Date(person.deathYear, 11, 31);
  const current = birth ? currentHebrewDateParts(comparisonDate) : undefined;
  if (birth && current) {
    const birthMonth = hebrewMonthIndex(birth.month);
    const currentMonth = hebrewMonthIndex(current.month);
    if (birthMonth >= 0 && currentMonth >= 0) {
      const birthdayPassed = currentMonth > birthMonth || (currentMonth === birthMonth && current.day >= birth.day);
      const years = Math.max(0, current.year - birth.year - (birthdayPassed ? 0 : 1));
      if (years > 0) return formatYears(years, locale);
      const months = Math.max(0, (current.year - birth.year) * 12 + currentMonth - birthMonth - (current.day < birth.day ? 1 : 0));
      return formatMonths(months, locale);
    }
  }
  return legacyAgeLabel(person, date, locale);
}

export function formatBirthDate(birthDate?: string): string | undefined {
  if (!birthDate) return undefined;
  const match = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : birthDate;
}

export function formatBirthDateInput(nextValue: string, previousValue = ""): string {
  const trimmed = nextValue.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;

  const isDeleting = nextValue.length < previousValue.length;
  if (!isDeleting) {
    const singleDaySlash = nextValue.match(/^(\d)\/$/);
    if (singleDaySlash) return `0${singleDaySlash[1]}/`;
    const singleMonthSlash = nextValue.match(/^(\d{2})\/(\d)\/$/);
    if (singleMonthSlash) return `${singleMonthSlash[1]}/0${singleMonthSlash[2]}/`;
  }

  const digits = nextValue.replace(/\D/g, "").slice(0, 8);
  if (digits.length === 0) return "";
  if (digits.length === 1) return digits;
  if (digits.length === 2) return isDeleting ? digits : `${digits}/`;
  if (digits.length === 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  if (digits.length === 4) {
    return isDeleting
      ? `${digits.slice(0, 2)}/${digits.slice(2)}`
      : `${digits.slice(0, 2)}/${digits.slice(2)}/`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function parseBirthDateInput(value: string): { iso: string; year: number } | undefined {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return undefined;
  const [, day, month, year] = match;
  const candidate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const parsed = new Date(`${candidate}T00:00:00`);
  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() + 1 !== Number(month) ||
    parsed.getDate() !== Number(day)
  ) {
    return undefined;
  }
  return { iso: candidate, year: Number(year) };
}

export function currentHebrewMonth(date = new Date()): string {
  const jerusalemDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const datePart = (type: string) => Number(jerusalemDate.find(part => part.type === type)?.value);
  const sunset = jerusalemSunsetUtc(datePart("year"), datePart("month"), datePart("day"));
  const hebrewDate = date >= sunset ? new Date(date.getTime() + 24 * 60 * 60 * 1000) : date;
  const parts = new Intl.DateTimeFormat("he-u-ca-hebrew", { month: "long", timeZone: "Asia/Jerusalem" }).formatToParts(hebrewDate);
  return parts.find(part => part.type === "month")?.value ?? "";
}

// Hebrew dates begin at sunset. This uses the NOAA solar-position approximation
// for Jerusalem, avoiding a network dependency.
function jerusalemSunsetUtc(year: number, month: number, day: number): Date {
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayOfYear = Math.floor((date.getTime() - Date.UTC(year, 0, 0)) / 86400000);
  const gamma = (2 * Math.PI / 365) * (dayOfYear - 1);
  const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const declination = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const latitude = 31.7683 * Math.PI / 180;
  const hourAngle = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(latitude) * Math.cos(declination)) - Math.tan(latitude) * Math.tan(declination)) * 180 / Math.PI;
  const sunsetMinutesUtc = 720 - 4 * 35.2137 - equationOfTime + 4 * hourAngle;
  return new Date(date.getTime() + sunsetMinutesUtc * 60000);
}

export function hebrewMonthOf(dateValue: string | undefined): string | undefined {
  if (!dateValue) return undefined;
  const normalized = normalizeHebrewDate(dateValue);
  return hebrewMonths.find(month => normalized.includes(normalizeHebrewDate(month)));
}

export function isPersonDeceased(person: Person): boolean {
  return !person.isAlive || person.deathYear !== undefined || person.hebrewDeathDate !== undefined;
}

export function isBirthdayInCurrentHebrewMonth(person: Person, date = new Date()): boolean {
  if (isPersonDeceased(person)) return false;
  const birthMonth = hebrewMonthOf(person.hebrewBirthDate);
  return Boolean(birthMonth && birthMonth === currentHebrewMonth(date));
}

function hebrewDayAndYear(value: string): { day: number; year: number } {
  const parts = hebrewDateParts(value);
  if (parts) return { day: parts.day, year: parts.year };
  const dayAndMonth = value.match(/^(.+?) ב(.+)$/);
  const day = dayAndMonth ? hebrewNumeralValue(dayAndMonth[1]) : undefined;
  return {
    day: day && day >= 1 && day <= 30 ? day : Number.MAX_SAFE_INTEGER,
    year: Number.MAX_SAFE_INTEGER,
  };
}

export function monthlyEvents(graph: FamilyGraph, date = new Date(), locale: "he" | "en" = "he"): MonthlyEvent[] {
  const month = currentHebrewMonth(date);
  const events: MonthlyEvent[] = [];
  const displayName = (person: Person) => (locale === "en" && person.nameEn?.trim() ? person.nameEn.trim() : person.name);
  const birthdayPrefix = locale === "en" ? "Birthday" : "יום הולדת";
  const memorialPrefix = locale === "en" ? "Memorial Day" : "יום זיכרון";
  const anniversaryPrefix = locale === "en" ? "Anniversary" : "יום נישואין";
  const joiner = locale === "en" ? " & " : " ו-";

  for (const person of graph.people) {
    // A deceased person has no birthday in the events list — only their
    // memorial day. A recorded Hebrew death date alone marks them deceased.
    const isDeceased = isPersonDeceased(person);
    const pName = displayName(person);
    if (!isDeceased && person.hebrewBirthDate && hebrewMonthOf(person.hebrewBirthDate) === month) events.push({ id: `birthday-${person.id}`, type: "birthday", label: `${birthdayPrefix} — ${pName}`, date: person.hebrewBirthDate, personIds: [person.id] });
    if (person.hebrewDeathDate && hebrewMonthOf(person.hebrewDeathDate) === month) events.push({ id: `memorial-${person.id}`, type: "memorial", label: `${memorialPrefix} — ${pName}`, date: person.hebrewDeathDate, personIds: [person.id] });
    for (const [index, event] of (person.significantDates ?? []).entries()) if (hebrewMonthOf(event.date) === month) events.push({ id: `significant-${person.id}-${index}`, type: "significant", label: `${event.label} — ${pName}`, date: event.date, personIds: [person.id] });
  }
  for (const [index, relationship] of graph.relationships.entries()) {
    if (relationship.type !== "spouse" || !relationship.hebrewMarriageDate || hebrewMonthOf(relationship.hebrewMarriageDate) !== month) continue;
    const names = [relationship.sourceId, relationship.targetId]
      .map(id => {
        const p = graph.people.find(person => person.id === id);
        return p ? displayName(p) : undefined;
      })
      .filter(Boolean)
      .join(joiner);
    events.push({ id: `anniversary-${index}`, type: "anniversary", label: `${anniversaryPrefix} — ${names}`, date: relationship.hebrewMarriageDate, personIds: [relationship.sourceId, relationship.targetId] });
  }
  return events.sort((left, right) => {
    const a = hebrewDayAndYear(left.date);
    const b = hebrewDayAndYear(right.date);
    if (a.day !== b.day) return a.day - b.day;
    if (a.year !== b.year) return a.year - b.year;
    return left.label.localeCompare(right.label, locale);
  });
}

export const STORY_KEY_TO_MATCHERS: Record<string, { exactIds?: string[]; nameKeywords: string[] }> = {
  bentzion: {
    exactIds: ["1a6bd34c-547f-468f-9562-79ebaf8f6a5c"],
    nameKeywords: ["בן ציון אלבז", "בן ציון"],
  },
  nedjma: {
    exactIds: ["60c70add-70a8-4f2f-a193-b255a0a042d4"],
    nameKeywords: ["ניג'מה אלבז", "נג'מה אלבז", "ניגמה אלבז", "נגמה אלבז", "ניג'מה", "נג'מה"],
  },
  yaakov: {
    exactIds: ["1783974161539"],
    nameKeywords: ["יעקב אלבז"],
  },
  miriam: {
    exactIds: ["1783884446224"],
    nameKeywords: ["מרים אלבז"],
  },
  moshe_m: {
    exactIds: ["1783966365046"],
    nameKeywords: ["משה מוריס אמזלג", "משה אמזלג"],
  },
  perla: {
    exactIds: ["1783966408171"],
    nameKeywords: ["פרלה אמזלג", "פרלה"],
  },
  yitzhak_livnat: {
    exactIds: ["1", "10"],
    nameKeywords: ["יצחק אילון", "לבנת אילון"],
  },
  elazar: {
    exactIds: ["elazar-elbaz-1936"],
    nameKeywords: ["אלעזר אלבז"],
  },
  eliyahu: {
    exactIds: ["a7b8534c-3aa2-46ff-871e-c23188b33393"],
    nameKeywords: ["אליהו אלבז"],
  },
  saada: {
    exactIds: ["caecd87a-f36b-4061-ba73-2cdd1b0683b4"],
    nameKeywords: ["סעדה אלבז"],
  },
  mordechai_sr: {
    exactIds: ["5f2fbe9d-b876-419a-b0f3-2ae43feee45e"],
    nameKeywords: ["מרדכי אלבז"],
  },
  yosef_am: {
    exactIds: ["97432ff8-ebfc-4cf2-bdac-3cf81f9a6165"],
    nameKeywords: ["יוסף אמזלג"],
  },
  yosef_k: {
    exactIds: ["60756090-6629-4f88-a2d9-5ef24f4c0953"],
    nameKeywords: ["יוסף אלבז"],
  },
  moshe_d: {
    exactIds: ["36107051-6bd9-4023-8519-476a39bce9e2"],
    nameKeywords: ["משה אלבז"],
  },
  gamra: {
    exactIds: ["74a0f66c-10b9-4e9d-8e45-37ef034d68c6"],
    nameKeywords: ["גמרא אלבז", "גמרא"],
  },
  abraham_r: {
    exactIds: ["abraham-elbaz-rabbi"],
    nameKeywords: ["אברהם אלבז"],
  },
  abraham_z: {
    exactIds: [],
    nameKeywords: ["אברהם זנו"],
  },
  shalom_sh: {
    exactIds: [],
    nameKeywords: ["שלום שריקי"],
  },
};

export function normalizeHebrewPersonName(name: string): string {
  return (name || "")
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'״׳“”‘’()\-–—.]/g, " ")
    .replace(/\b(רבי|הרב|זצ״ל|זצל|ז״ל|זל|הי״ד|היד|ב״ר|בר|מרן|הקדוש|אל־קאייד|אל קאייד|לבית|הקדמון)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findPersonInGraph(graph: FamilyGraph, identifier: string | null | undefined): Person | undefined {
  if (!graph || !identifier) return undefined;
  const trimmed = identifier.trim();
  if (!trimmed) return undefined;

  const byId = graph.people.find(p => p.id === trimmed);
  if (byId) return byId;

  const alias = STORY_KEY_TO_MATCHERS[trimmed.toLowerCase()];
  if (alias) {
    if (alias.exactIds) {
      const byExactId = graph.people.find(p => alias.exactIds?.includes(p.id));
      if (byExactId) return byExactId;
    }
    for (const kw of alias.nameKeywords) {
      const found = findPersonInGraph(graph, kw);
      if (found) return found;
    }
  }

  const byExactName = graph.people.find(p => p.name.trim() === trimmed || (p.nameEn && p.nameEn.trim().toLowerCase() === trimmed.toLowerCase()));
  if (byExactName) return byExactName;

  const lowerTrimmed = trimmed.toLowerCase();
  const byEnglishContainment = graph.people.find(p => {
    const en = p.nameEn?.trim().toLowerCase();
    return en && (en.includes(lowerTrimmed) || lowerTrimmed.includes(en));
  });
  if (byEnglishContainment) return byEnglishContainment;

  const normQ = normalizeHebrewPersonName(trimmed);
  if (!normQ) return undefined;

  const byNormExact = graph.people.find(p => normalizeHebrewPersonName(p.name) === normQ);
  if (byNormExact) return byNormExact;

  const byContainment = graph.people.find(p => {
    const normP = normalizeHebrewPersonName(p.name);
    return normP && (normP.includes(normQ) || normQ.includes(normP));
  });
  if (byContainment) return byContainment;

  const queryWords = normQ.split(" ").filter(w => w.length > 1);
  if (queryWords.length > 0) {
    const byAllWords = graph.people.find(p => {
      const normP = normalizeHebrewPersonName(p.name);
      return queryWords.every(w => normP.includes(w));
    });
    if (byAllWords) return byAllWords;
  }

  return undefined;
}

export const demoGraph: FamilyGraph = {
  people: [
    { id: "1", familyId: "default", name: "אברהם כהן", nameEn: "Avraham Cohen", role: "אב", roleEn: "Father", birthYear: 1930, deathYear: 2010, isAlive: false, gender: "male", birthCountry: "מרוקו", birthCountryEn: "Morocco" },
    { id: "10", familyId: "default", name: "שרה כהן", nameEn: "Sarah Cohen", role: "אם", roleEn: "Mother", birthYear: 1932, deathYear: 2015, isAlive: false, gender: "female", birthCountry: "מרוקו", birthCountryEn: "Morocco", previousLastName: "לוי", previousLastNameEn: "Levy" },
    { id: "2", familyId: "default", name: "דוד כהן", nameEn: "David Cohen", role: "בן", roleEn: "Son", birthYear: 1955, isAlive: true, gender: "male", birthCountry: "ישראל", birthCountryEn: "Israel" },
    { id: "3", familyId: "default", name: "רחל ישראלי", nameEn: "Rachel Israeli", role: "בת", roleEn: "Daughter", birthYear: 1958, isAlive: true, gender: "female", birthCountry: "ישראל", birthCountryEn: "Israel", previousLastName: "כהן", previousLastNameEn: "Cohen" },
    { id: "4", familyId: "default", name: "יוסף כהן", nameEn: "Yosef Cohen", role: "נכד", roleEn: "Grandson", birthYear: 1982, isAlive: true, gender: "male", birthCountry: "ישראל", birthCountryEn: "Israel" },
    { id: "5", familyId: "default", name: "שירה לוי", nameEn: "Shira Levy", role: "נכדה", roleEn: "Granddaughter", birthYear: 1985, isAlive: true, gender: "female", birthCountry: "ישראל", birthCountryEn: "Israel", previousLastName: "כהן", previousLastNameEn: "Cohen" },
    { id: "6", familyId: "default", name: "רועי ישראלי", nameEn: "Roi Israeli", role: "בן זוג", roleEn: "Spouse", birthYear: 1956, isAlive: true, gender: "male", birthCountry: "ישראל", birthCountryEn: "Israel" },
  ],
  relationships: [
    { familyId: "default", sourceId: "1", targetId: "10", type: "spouse" }, { familyId: "default", sourceId: "1", targetId: "2", type: "parent" },
    { familyId: "default", sourceId: "10", targetId: "2", type: "parent" }, { familyId: "default", sourceId: "1", targetId: "3", type: "parent" },
    { familyId: "default", sourceId: "10", targetId: "3", type: "parent" }, { familyId: "default", sourceId: "2", targetId: "4", type: "parent" },
    { familyId: "default", sourceId: "2", targetId: "5", type: "parent" }, { familyId: "default", sourceId: "6", targetId: "3", type: "spouse" },
  ],
};
