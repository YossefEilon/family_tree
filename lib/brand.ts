export const BRAND = {
  he: {
    siteName: "שורשים · עץ המשפחה",
    shortName: "שורשים",
    tagline: "שורשים · עץ המשפחה המשותף",
    treeTitle: "עץ המשפחה",
    chroniclesTitle: "כרוניקות המשפחה",
    personalStoriesTitle: "סיפורי חיים אישיים",
    description: "עץ משפחה דיגיטלי, נגיש ומאובטח לדורות ולענפי המשפחה",
  },
  en: {
    siteName: "Roots · Family Tree",
    shortName: "Roots",
    tagline: "Roots · Shared Family Tree",
    treeTitle: "Family Tree",
    chroniclesTitle: "Family Chronicles",
    personalStoriesTitle: "Personal Life Stories",
    description: "A digital, accessible family tree connecting generations and branches",
  },
} as const satisfies Record<
  "he" | "en",
  {
    siteName: string;
    shortName: string;
    tagline: string;
    treeTitle: string;
    chroniclesTitle: string;
    personalStoriesTitle: string;
    description: string;
  }
>;
