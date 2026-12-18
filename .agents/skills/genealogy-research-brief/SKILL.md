---
name: genealogy-research-brief
description: Use this skill whenever the user asks to create a research plan, research brief, or external agent prompt (Gemini Deep Research or browser agent) for a person in the family tree — for example "צור תוכנית מחקר עבור...", "צור מחקר עבור...", "הכן פרומפט מחקר עבור...", "מה יש לנו בכספת על... כדי לשלוח למחקר", or "prepare a Deep Research / browser agent prompt for...". Gathers all live tree records, two-circle FAN club relationships (with privacy filtering for living relatives), Research Vault entries, and published stories, estimates chance and complexity, and produces two ready-to-copy English prompts (requesting a Hebrew report) in chat without editing Git or Google Sheets.
---

# Genealogy Research Brief & External Agent Prompts

Prepare a complete, high-precision research dossier and **two ready-to-copy prompts** (one for **Gemini Deep Research**, one for a **Browser Agent**) for any person in this family tree.

> **Read-Only Default**: This skill outputs strictly **in chat**. Do **not** modify `research/`, `lib/`, or Google Sheets (`Nodes`, `Links`, or `ChangeRequests`) unless the user explicitly asks to save a file or log a change.

---

## Step-by-Step Procedure

### 1. Extract All Existing Data
Run the bundled read-only helper script from the repository root:

```bash
node .agents/skills/genealogy-research-brief/scripts/extract-person-dossier.mjs "<person name>"
```

- Pass `--id "<personId>"` if the exact ID is already known.
- Pass `--offline` only if the user explicitly asks to skip the live Google Sheet (otherwise the script performs a read-only `GET` via `GOOGLE_SHEETS_API_URL` without ever printing the URL).
- **If the script exits with code `2` (multiple matches)**: Do **not** guess. Present the disambiguation list cleanly in Hebrew (name, lifespan, origin, parents/spouses, `id`) and ask the user which person to research.
- **If the person is not found in the sheet**: Still inspect any vault/story hits printed by the script, ask for alternate spelling/parent/spouse context if needed, and clearly state the gap.

### 2. Read Relevant Primary Context in the Repo
The helper script identifies matching dossiers and stories. Before writing the brief:
1. Open and read the relevant sections of matched `research/dossiers/*.md` files (especially `five-brick-walls-2026.md` or branch dossiers) to capture **nuances, prior negative searches / dead ends, and known contemporary namesakes**.
2. If a direct person story exists (`lib/person-stories/<slug>.ts`), read its `findings`, `openQuestions`, and `deepDives` sections (skip duplicating what is already confirmed `ok`).
3. Read `references/archives-by-region.md` (inside this skill directory) and pick **only** the archives, spelling variants, and search tips relevant to this person's region and era.

### 3. Apply Privacy & Verification Rules (Mandatory)

1. **Privacy for Living Relatives (External Prompts)**:
   - **Deceased (`isAlive: false`)**: Include full dates, places, names, roles, and burial details.
   - **First-degree living relatives (parents, spouses, siblings, children with `isAlive: true`)**: Include **name + role + `[LIVING]` only** for cross-referencing. **Never** include exact birth dates, birth years, addresses, phone numbers, or private contact details.
   - **Second-degree living relatives (grandparents, grandchildren, aunts/uncles, in-laws with `isAlive: true`)**: Summarize as **anonymized counts only** (e.g., `4 living grandchildren — omitted for privacy`). Do not include names or dates.
   - **If the target person themselves is living (`isAlive: true`)**: Show a clear Hebrew warning to the user, and strip exact birth date/year, address, and sensitive details from both external prompts.
2. **Family Testimony = Verified Anchor (`ok`)**:
   - Per `AGENTS.md`, direct first-hand family testimony carries **equal verification weight to official/archival sources**.
   - Explicitly instruct the external agent **not** to downgrade verified family testimony to "unverified rumor" just because no online scan is found yet. Ask it to seek **complementary archival records**, and flag a conflict only when a primary document directly contradicts the testimony.
3. **Never Leak Secrets or Private File Paths as URLs**:
   - Never print `GOOGLE_SHEETS_API_URL` or any credentials.
   - If the vault has private local scans under `research/files/`, tell the **user** in Hebrew which local files exist and whether uploading/attaching them to Gemini/the browser agent would help; note in the external prompt that these scans are held locally by the user.

### 4. Score Chance & Complexity
For each proposed research direction (and briefly overall), rate using this rubric:

| Dimension | Scale | Guidance |
| :--- | :--- | :--- |
| **סיכוי למציאה** (Chance) | **גבוה** / **בינוני** / **נמוך** | **גבוה**: digitized archive covers exact town & era (e.g. Israeli burial, ANOM Algeria, JPress, JRI-Poland). **בינוני**: partial digitization, common name, or indirect FAN-club path needed (e.g. Morocco via JDC/Israel/Dafina). **נמוך**: pre-1850 rural Morocco, no town anchor, or already-exhausted archive. |
| **מורכבות** (Complexity) | **נמוכה** / **בינונית** / **גבוהה** | **נמוכה**: 1–2 direct searches, unique name, clear dates. **בינונית**: multi-script spelling variants, 3–5 archives, namesake filtering, or calendar conversion. **גבוהה**: requires paywalled/offline archives, multi-generation FAN-club triangulation, or conflicting records. |

---

## Required Chat Output Structure

Always respond to the user in **Hebrew** with the following **4 sections** (keep the two copy-pasteable prompts in **English**, each inside its own fenced code block for one-click copying, explicitly instructing the external agent to return its **final report in Hebrew**).

### חלק א׳ — תמונת מצב מהעץ ומהכספת (בנקודות)
- **זיהוי בסיסי:** שם (עברית + אנגלית/לטינית + שם נעורים/קודם), שנות חיים, מקומות, תפקיד/כינוי, `id` בעץ.
- **עובדות מאומתות מרכזיות:** 3–6 נקודות קצרות (כולל עדויות משפחתיות מאומתות ומצבות אם קיימות).
- **מעגל משפחתי (2 מעגלים — FAN Club):** תקציר ברור של מעגל ראשון (הורים, בני זוג + תאריך נישואין, אחים, ילדים) ומעגל שני (סבים, דודים, מחותנים, נפטרים בולטים; חיים כספירה).
- **חומרים קיימים בכספת ובאתר:** קישורים קליקים (`file://`) לסיפור אישי, תיקי מחקר (`research/dossiers/*.md`), מקורות מרכזיים, סריקות מקומיות ב-`research/files/` (עם המלצה אם לצרף אותן לסוכן), והשערות פתוחות (`assumptions.json`).
- **בקשות שינוי ממתינות (`ChangeRequests`):** ציין אם יש כאלה כדי לא לחפש מידע שכבר ממתין לאישור.
- **מבוי סתום / שמות דומים שכבר נבדקו:** מה *לא* לחזור ולחפש או ממי להיזהר לא לבלבל.

### חלק ב׳ — כיווני מחקר מוצעים, סיכוי ומורכבות
- **הערכה כוללת** (שורה אחת: סיכוי כולל + מורכבות כוללת + צוואר הבקבוק המרכזי).
- **טבלה מתועדפת** (מה־ROI הגבוה ביותר לנמוך ביותר):
  - `עדיפות` | `כיוון מחקר / שאלה` | `סיכוי` | `מורכבות` | `ארכיונים עיקריים` | `הערה / למה זה חשוב`

### חלק ג׳ — פרומפט 1: Gemini Deep Research (מוכן להעתקה)
Wrap the **entire** prompt in a single ` ```text ` fenced code block. Write instructions in **English** with multi-script search terms, structured strictly as:

```text
You are an expert genealogist and archival historian specializing in [relevant region/community, e.g., North African / Sephardic / Israeli / Eastern European Jewish genealogy].

## Objective
Conduct deep, source-backed genealogical research on [Full Name / Variants] to answer the prioritized questions below.

## Verification & Evidence Policy (Important)
- First-hand family testimonies provided below are verified family anchors — do NOT dismiss them as "unverified rumors" solely because an online scan is missing. Seek complementary archival records to enrich and date them, and flag a contradiction only if a primary document directly conflicts with them.
- Never fabricate dates, citations, URLs, or tombstone inscriptions. If a database yields zero results, explicitly record it as a negative search.
- Treat user-submitted online trees (Geni, MyHeritage, Ancestry) as leads only (`lead`), never as standalone proof.
- Verify any Hebrew-to-Gregorian date conversions carefully (do not guess).

## Subject Profile & Anchored Facts
- Name (Hebrew / Latin / Maiden): ...
- Lifespan & Dates: ...
- Places (Birth / Residence / Migration / Burial): ...
- Role / Occupation / Notes: ...
- Anchored facts from family testimony / existing records:
  - ...

## Known Family Network (FAN Club — 2 Circles)
*Note: Living first-degree relatives include names/roles only for cross-referencing (no exact dates or addresses). Living second-degree relatives are omitted for privacy.*
- Parents: ...
- Spouse(s): ...
- Siblings: ...
- Children: ...
- Extended / Circle 2 (deceased only) & Notable Associates/Witnesses: ...

## Disambiguation — Do NOT Confuse With
- [List contemporary namesakes or unrelated lines, or note "None documented yet — watch for common name collisions."]

## Already-Checked Sources & Known Dead Ends
- [List sources already in the vault + private scans held locally by the user + exhausted searches so the agent does not repeat them blindly.]

## Spelling & Transliteration Variants to Search
- Surname: ...
- Given name: ...
- Places: ...
- Combined search phrases (Hebrew / French / English / other): ...

## Prioritized Research Questions
1. [Highest priority] ...
2. ...
3. ...

## Recommended Archives & Databases
- [Targeted list from references/archives-by-region.md]

## Required Final Report Format (Write the ENTIRE final report in HEBREW)
Organize the final report in Hebrew with these exact sections so it can be integrated directly into our family research vault:
1. **תקציר מנהלים (Executive Summary)** — concise overview of breakthroughs vs. unanswered questions.
2. **טבלת ממצאים ורמת ודאות (Findings Table)** — columns: נושא | ממצא | דרגת ודאות (`ok` / `prob` / `lead` / `nf`) | מקור וקישור מלא (URL) | הערות.
3. **אימות תאריכים (עברי ↔ לועזי)** — list every newly found date with both calendars.
4. **קשרי משפחה חדשים / מוצלבים** — any newly discovered parents, siblings, spouses, maiden names, or witnesses.
5. **הפרדה משמות דומים (Disambiguation)** — any same-name records examined and excluded (with reason and URL).
6. **יומן חיפושים שליליים (Negative Search Log)** — exact archives and search terms checked that returned nothing.
7. **שאלות פתוחות וצעדי המשך** — concrete next steps (including offline/paid archive requests if needed).
8. **רשימת מקורות וציטוטים מלאה** — exact archive name, collection, act/card/plot number, and clickable URL for every claim.
```

### חלק ד׳ — פרומפט 2: סוכן דפדפן / Browser Agent (מוכן להעתקה)
Wrap the **entire** prompt in a single ` ```text ` fenced code block. Make it **actionable, compact, and checklist-driven** in **English**, requesting a concise **Hebrew** report:

```text
You are a genealogical research browser agent. Execute the exact archival searches below for [Full Name / Variants], extract verbatim details from matching records, and stop immediately on any paywall/login wall/CAPTCHA (do NOT bypass or guess — report it clearly).

## Subject Quick Card
- Name / Variants: ...
- Approx. Dates: ...
- Places: ...
- Parents / Spouse (for matching): ...
- Exclude (namesakes): ...
- Privacy rule: Do NOT search for or expose private data of living relatives (only use living first-degree names to confirm deceased parents/spouses in historical records).

## Step-by-Step Archive Checklist (Execute in Order)
1. **[Archive Name]** — Open `[URL]`
   - Search queries to try: `...`, `...`
   - What to extract if found: exact transcription, Hebrew & Gregorian dates, parents' names, card/act/plot/row/grave number, direct record URL.
   - Stop after checking the top relevant results; if zero matches, log the exact query.
2. **[Archive Name]** — Open `[URL]`
   - ...
3. **[Archive Name]** — Open `[URL]`
   - ...
(Include 3–6 prioritized, concrete targets from references/archives-by-region.md, tailored to this person.)

## Rules
- Record the exact direct URL of every matching page/record you open.
- Transcribe tombstone inscriptions or civil-record headers verbatim in their original script (Hebrew/French/Polish).
- If a site requires login/payment or hits a CAPTCHA, note `LOGIN_REQUIRED` / `PAYWALL` / `CAPTCHA` plus any visible hit count/snippet, then move to the next item.
- Distinguish clearly between confirmed matches and possible matches (`needs verification`).

## Required Output (Write in HEBREW)
Return a structured checklist report in Hebrew:
- **ממצאים שנמצאו:** for each match — ארכיון | קישור ישיר | רמת התאמה (גבוהה/אפשרית) | פרטים שחולצו ותעתיק מדויק.
- **חיפושים ללא תוצאה (Negative Log):** ארכיון | מחרוזת חיפוש | הערה.
- **אתרים חסומים / דורשי התחברות:** ארכיון | סיבה | תצוגה מקדימה אם נראתה.
- **המלצה להמשך:** 1–3 בדיקות המשך מיידיות.
```

### סיום קצר
Add one brief Hebrew sentence reminding the user that once they get the report back (text or Google Doc), they can paste/share it here to integrate it into the Research Vault, stories, and `ChangeRequests` via `integrate-genealogy-research`.
