# Arieh Voice Studio

אולפן קריינות בעברית עם Gemini 3.8 TTS, קולות המחשב וכלי יצירת צלילים.

## יכולות
- Gemini 3.8 Flash TTS ו-Gemini 3.8 Flash-Lite TTS.
- בחירת קול מובנה או קול מתוך Extended Voice Library (טעינה לפי חיפוש ודפדוף).
- הנחיית סגנון קריינות בעברית.
- יצירת שמע והורדה כ-WAV.
- קולות מערכת מקומיים ויצירת ביפים ללא שירות חיצוני.

## הפעלה מקומית
1. התקן Node.js 20 ומעלה.
2. הרץ `npm install`.
3. העתק את `.env.example` לערכי משתני סביבה בסביבת ההרצה (אין להעלות מפתחות ל-Git).
4. הרץ `npm start` ופתח `http://localhost:3000`.

## חיבור Gemini 3.8
המודלים החדשים משתמשים ב-Gemini Enterprise API ב-Google Cloud ולא במפתח Gemini API רגיל.
נדרשים:
- פרויקט Google Cloud עם Gemini Enterprise API מופעל.
- חשבון שירות (Service Account) עם הרשאות מתאימות להפעלת המודל.
- משתני סביבה: `GOOGLE_CLOUD_PROJECT`, `GOOGLE_SERVICE_ACCOUNT_JSON`.
- מיקום `GEMINI_TTS_LOCATION=global` (קולות מותאמים אישית זמינים ב-global).

ב-Render הגדר את המשתנים ב-Dashboard > Environment. את תוכן קובץ חשבון השירות יש להדביק במשתנה הסודי `GOOGLE_SERVICE_ACCOUNT_JSON`, לא בקוד ולא בקובץ ציבורי.

## נקודות קצה
- `GET /api/health`
- `GET /api/voices?type=prebuilt&pageToken=...`
- `GET /api/voices?type=prebuilt&search=narrator`
- `POST /api/tts` עם JSON: `{"text":"שלום","voice":"Kore","model":"gemini-3.8-flash-tts","style":"warm, clear narration"}`

Gemini 3.8 מחזיר WAV (24kHz, mono). MP3 אינו נתמך ישירות במודל זה. ניתן להמיר WAV ל-MP3 בשלב נפרד אם נדרש.

## אבטחה
לעולם אל תכניס מפתח API או JSON של חשבון שירות לקובץ HTML, ל-GitHub או למשתנה JavaScript בדפדפן. ההרשאות נשמרות בצד השרת בלבד.


## דף דיווח תקלות ושיפורים

קובץ `דיווח_תקלות.html` הוא דף עצמאי בעברית, ללא שרת או התקנה. פותחים אותו ישירות בדפדפן מתוך תיקיית הפרויקט.

- בחר לשונית ופריט, ולחץ `＋ תקלה` או `＋ שיפור`.
- אפשר להדביק צילום מסך ב-`Ctrl+V` בתיבת הדיווח; התמונה מוקטנת ונשמרת כחלק מהדיווח.
- הדיווחים נשמרים ב-`localStorage` בדפדפן המקומי.
- `גיבוי JSON` ו-`ייבוא ומיזוג JSON` מאפשרים להעביר דיווחים בין מחשבים.
- `הורד דוח מלא` מפיק HTML יחיד הכולל את הדיווחים והתמונות.
- מחיקה ניתנת לביטול מיד לאחר הפעולה.

**תחזוקה:** בכל שינוי גרסה או מבנה בממשק יש לעדכן את `APP_VERSION` ואת `APP_STRUCTURE` בראש הסקריפט בקובץ הדיווח. הכלל הקבוע נמצא גם ב-`CLAUDE.md`.
