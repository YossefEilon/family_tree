# כספת המחקר הגנאלוגי (`research/`)

תיקייה זו היא מקור האמת (Single Source of Truth) לניהול קובצי מחקר, השערות פתוחות, מקורות ארכיוניים, סריקות פרטיות ויומן שינויים והחלטות מחקריות.

## מבנה התיקייה

```text
research/
├── README.md                  # מדריך זה
├── assumptions.json           # השערות פתוחות, בבדיקה, מאומתות או מופרכות
├── sources.json               # קטלוג מקורות ארכיוניים, קישורים וקבצים מקומיים
├── changelog.json             # יומן החלטות ושינויים מחקריים (מה שונה ולמה)
├── dossiers/                  # תיקי מחקר מעמיקים ב־Markdown לפי אדם או ענף
│   ├── _template.md           # תבנית פתיחת תיק מחקר חדש
│   └── *.md                   # תיקי מחקר פעילים
└── files/                     # סריקות פרטיות (PDF, תמונות, תעודות) — לעולם לא ב־public/
```

## סולם ודאות (`confidence`)

זהה לסולם הוודאות בסיפורי האנשים (`lib/person-stories/types.ts`):

- `ok` — מאומת ממקור ראשוני או הצלבת מקורות חזקה
- `prob` — סביר מאוד (ראיות חזקות אך חסר אימות סופי)
- `lead` — כיוון מחקר / השערה ראשונית הדורשת בדיקה
- `nf` — לא נמצא תיעוד עד כה

## נוהל עבודה (לבני אדם ולסוכני AI)

1. **הוספת השערה חדשה**: הוסיפו רשומה ל־`research/assumptions.json` עם `id` ייחודי (למשל `asm-<branch>-<num>`), קישור ל־`personIds` / `storySlugs` / `sourceIds` וצעדים הבאים (`nextSteps`).
2. **הוספת קובץ סרוק או מקור**:
   - שמרו את הקובץ בתוך `research/files/` (למשל `research/files/elbaz/ketubah-1920.pdf`).
   - רשמו אותו ב־`research/sources.json` עם `filePath` יחסי ל־`research/files/` (למשל `"elbaz/ketubah-1920.pdf"`).
   - הקבצים מוגשים באפליקציה אך ורק דרך `/api/research/files/...` לאחר אימות מנהל (`MANAGE_PASSWORD`).
3. **פתיחת תיק מחקר (Dossier)**: שכפלו את `research/dossiers/_template.md` לשם קובץ קצר באנגלית (kebab-case), מלאו את ה־frontmatter וכתבו את ההערות.
4. **עדכון לאחר תגלית או שינוי בעץ / בסיפורים**:
   - עדכנו את הסטטוס וה־`resolutionNote` של ההשערה הרלוונטית ב־`research/assumptions.json`.
   - הוסיפו רשומה ל־`research/changelog.json` המתעדת מה השתנה, באילו קבצים/אנשים ומאיזה מקור.
5. **בדיקת תקינות חובה**: הריצו לפני כל commit:
   ```bash
   npm run validate:research
   ```
