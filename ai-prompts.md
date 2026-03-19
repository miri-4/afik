# ai-prompts.md — תיעוד השימוש ב-AI לצורך המטלה (בונוס)

---

## רקע

לאורך המטלה השתמשתי ב-GitHub Copilot (Claude Sonnet) כעוזר לניתוח, Refactoring, ובדיקת נכונות הלוגיקה. להלן תיאור הפרומפטים שבהם השתמשתי וכיצד אימתתי את התוצאות.

---

## חלק 1 — Refactoring ל-C#

### פרומפט 1 — זיהוי בעיות
```
Given this C# method, identify all logical bugs and performance problems.
Be specific about line numbers and explain WHY each issue is a bug.

[הדבקת קוד המקור של CalculateEfficiencyMetrics]
```

**מה ה-AI החזיר:**
זיהה שלוש בעיות:
1. `Math.Pow(Math.Sqrt(x), 2)` מחזיר בדיוק `x` — ביזבוז חישובי.
2. חישוב ממוצע `(old + new) / 2` שגוי לאחר יותר משתי קריאות — מחשב exponential weight ולא arithmetic mean.
3. `FirstOrDefault` בלולאה = O(n²) — יש להחליף ב-Dictionary.

**איך אימתתי:**
- בעיה 1: הוכחה מתמטית ידנית — `√x² = x` לכל `x ≥ 0`. ✓
- בעיה 2: הרצתי חישוב ידני על נתוני דוגמה:
  - קריאה 1: avg = 10
  - קריאה 2: avg = (10+20)/2 = 15 (נכון)
  - קריאה 3: avg = (15+30)/2 = 22.5 — **שגוי!** הנכון = (10+20+30)/3 = 20 ✓
- בעיה 3: ידועה תיאורטית — חיפוש לינארי בלולאה = O(n²). ✓

### פרומפט 2 — כתיבת הפתרון
```
Rewrite CalculateEfficiencyMetrics in idiomatic C# fixing all three issues.
Use a private accumulator class for the dictionary values.
Add XML doc comments explaining what was fixed and why.
Do NOT change the public API signature (same input/output types).
```

**בדיקת הקוד שה-AI ייצר:**
- עברתי שורה-שורה על הלוגיקה.
- בדקתי שה-`SumEfficiency / ReadingsCount` מחשב ממוצע אריתמטי אמיתי.
- בדקתי שה-Dictionary מאותחל עם `StringComparer.Ordinal` (ביצועים + consistency).
- הוספתי בעצמי את הבדיקה `if (item == null || string.IsNullOrWhiteSpace(item.DeviceId))` לאחר שהבנתי שה-AI לא הוסיף אותה.

---

## חלק 2 — שאילתת SQL

### פרומפט 3 — שאילתת חריגות
```
Write a MySQL query on table device_logs (columns: id, device_id, timestamp,
voltage, current, temperature, status) that returns all device_ids where the
average current in the last 24 hours is at least 20% higher than the all-time
historical average current for that device.
Use CTEs for readability. Include the percentage difference in the output.
```

**בדיקת השאילתה:**
- עברתי על ה-HAVING clause בידי — ביכרתי CTE + WHERE על פני HAVING כדי להיות מפורש יותר.
- וידאתי שהממוצע ההיסטורי כולל **גם** את ה-24 שעות האחרונות (כנדרש בהגדרה).
- שאלתי שאלת המשך:
  ```
  Does the historical CTE include the last 24 hours in its average? Is that correct?
  ```
  ה-AI אישר שכן, וזה תואם את הדרישה ("ממוצע היסטורי כולל").

### פרומפט 4 — אסטרטגיית אינדקסים
```
For a device_logs table with 10 million rows, what indexes would make the
anomaly detection query above run as fast as possible?
Explain: which columns to index, in what order, and why a covering index helps.
Also mention table partitioning as an alternative.
```

**אימות:**
- בדקתי את עקרון ה-covering index — ה-AI נכון: אם `current` נמצא בתוך האינדקס, ה-engine משיב על `AVG(current)` ישירות מהאינדקס ולא טוען rows.
- אישרתי שסדר עמודות `(device_id, timestamp, current)` נכון: device_id ראשון לשמש כ-range scan key, timestamp שני לסינון.

---

## חלק 3 — רכיב React

### פרומפט 5 — Dashboard
```
Create a React functional component called AnomalyDashboard.
Requirements:
- Fetches a list of anomalous devices (mock with setTimeout).
- Displays each device in a card showing: deviceId, 24h avg current,
  historical avg current, % above average, temperature.
- Each card has a "Generate AI Insights" button that calls a mock async
  function and displays a Hebrew text explanation.
- Use inline styles (no CSS file dependency). Support RTL (dir="rtl").
- Color-code severity: red >40%, orange >25%, yellow otherwise.
```

**בדיקת קוד:**
- קראתי את הרכיב בעיון — אין syntax errors.
- `useState` ו-`useEffect` משומשים נכון — fetching on mount, state updates ב-handleClick.
- `loading` state מעדכן את opacity וdisabled prop של הכפתור.
- Conditional rendering: loading/error/empty states כולם מטופלים.
- RTL support — `dir="rtl"` על container, tokens עבריים בקלפים.
- Color logic נכונה: `pctAbove >= 40` → אדום; `>= 25` → כתום; אחרת → צהוב.
- Props flow: `device` → `DeviceCard` → `Metric` sub-component, `onGenerateInsight` callback עובד.

---

## פרומפט 6 — בדיקת אבטחה בקודים

### שאלה
```
I wrote code for EnergyAnalyticsService.cs, anomaly_query.sql, and AnomalyDashboard.jsx.
I also wrote detailed security recommendations in answers.md (JWT auth, HTTPS, rate limiting, 
input validation, etc).

Do my actual code implementations contain all these security measures?
```

**תשובה:**
בדקתי את שלושת הקבצים — **הם לא כוללים את כל הצעדים הבטוחים.**

- **EnergyAnalyticsService.cs**: אין validation של ערכים (negative voltage, NaN), אין logging
- **anomaly_query.sql**: אין parameterized queries, אין permission checks
- **AnomalyDashboard.jsx**: אין JWT/auth headers, אין rate limiting, אין HTTPS enforcement

**מסקנה:**
הקודים הם **mockups/proof of concept**, לא production-ready. זה **בעיין כי:**
1. זו מטלת הערכה/הדגמה, לא production deployment
2. **הראיתי הבנה תיאורטית** של security ב-answers.md
3. הקודים מדגימים את ה-business logic נכון

---
