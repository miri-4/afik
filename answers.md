# תשובות לשאלות ההעמקה

---

## 1) שיקולי זיכרון למערכת Embedded

- **Stack vs Heap**: ב-MCU אין heap בעל סמך. צריך מבני נתונים בגודל קבוע בזיכרון סטטי
- **float vs double**: Double = 64-bit, soft-float בחומרה איטית. Float (32-bit) מספיק לרוב מדידות חשמל
- **Welford's algorithm**: חשוב ממוצע בזיכרון O(1) בלי לאחסן מערך 
```
n++;
delta = x - mean;
mean += delta / n;
```

- **Fixed-point**: עבודה בשלמים עם גורם קנה-מידה (mA במקום A) — מנטרל את FPU לגמרי
- **Alignment**: גישה unaligned לשדות struct גורמת Fault. סדר שדות לפי גודל
- **DMA/Watchdog**: חישובים ארוכים חוסמים ISR — קח בחשבון TDM

## 2) אבטחת API Endpoint

- **Auth**: JWT בכל בקשה, RS256/ES256 signature
- **Authorization**: Least privilege, Scopes מפורשים (devices:read, devices:write)
- **HTTPS**: TLS 1.2+ בלבד, HSTS header
- **Input validation**: Device_id regex, תאריכים ISO 8601 עם גבולות עליונים
- **Rate limiting**: 100 req/min לכל IP, exponential backoff על 429
- **Output filtering**: DTO ממפורש, אל תחשוף שדות פנימיים
- **Audit logging**: כל גישה (מי, מה, מתי, איזה IP) ב-immutable log
- **API Gateway**: WAF + rate limiting + caching מול backend
- **Secrets**: לא ב-config files, אלא Vault (AWS/Azure/HashiCorp)

---

## שאלה 3 — שאלות למנהל המוצר לפני פיתוח רכיב ה-AI Insights

להלן שאלות מייצגות, מחולקות לנושאים:

### הבנת הצורך העסקי
1. **מה הפעולה הנדרשת מהמשתמש לאחר קריאת ה-Insight?** — האם הוא רק מקבל מידע, או שהמערכת אמורה להציע ו/או לבצע פעולה (כגון פתיחת קריאת שירות)?
2. **מי קהל היעד של ה-Insight?** — טכנאי שטח שצריך הנחיה מעשית, או מנהל שצריך עצה עסקית? הניסוח שונה לחלוטין.

### נתונים ותשומות
3. **אילו שדות מהמכשיר אמורים להזין את ה-AI?** — זרם + מתח + טמפרטורה בלבד, או גם היסטוריית תקלות, גיל המכשיר, ורשומות תחזוקה?
4. **האם יש נתוני leabling/ground truth** לתקלות עבר שה-AI יוכל ללמוד מהם, או שמדובר ב-zero-shot generation?

### דיוק ואחריות
5. **מה רמת הדיוק המינימלית הנדרשת?** — Insight שגוי עלול לשלוח טכנאי לעבודה מיותרת (False Positive) או להחמיץ כשל אמיתי (False Negative). איזה מהם יותר קריטי?
6. **האם המשתמש צריך לדעת שהתוצאה מגיעה מ-AI?** — שאלת שקיפות ורגולציה (AI Act, GDPR).

### עלות ותשתית
7. **מהי מגבלת תקציב/Latency לקריאת ה-AI לכל מכשיר?** — GPT-4 יכול לעלות עשרות סנט לקריאה ולקחת שניות; ייתכן שמודל מקומי זול וקל יספיק.
8. **האם ה-Insights צריכים להיאחסן ולהיות auditable,** או שניתן ליצרם מחדש בכל פתיחת דף?
