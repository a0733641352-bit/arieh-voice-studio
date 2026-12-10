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
