import http from "node:http";
import { readFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleAuth } from "google-auth-library";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT;
const LOCATION = process.env.GEMINI_TTS_LOCATION || "global";
const ALLOWED_MODELS = new Set(["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]);
const auth = new GoogleAuth({
  credentials: process.env.GOOGLE_SERVICE_ACCOUNT_JSON
    ? JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    : undefined,
  scopes: ["https://www.googleapis.com/auth/cloud-platform"],
});
const json = (res, code, data) => {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
};
async function token() {
  if (!PROJECT_ID) throw new Error("חסר GOOGLE_CLOUD_PROJECT בהגדרות השרת.");
  const client = await auth.getClient();
  const t = await client.getAccessToken();
  if (!t.token) throw new Error("לא הצלחנו לקבל הרשאת Google Cloud. בדוק את פרטי חשבון השירות.");
  return t.token;
}
async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_500_000) throw new Error("הבקשה גדולה מדי.");
  }
  return JSON.parse(raw || "{}");
}
async function api(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/health") {
    return json(res, 200, { ok: true, configured: Boolean(PROJECT_ID), model: "gemini-3.8-flash-tts" });
  }
  if (req.method === "GET" && url.pathname === "/api/voices") {
    try {
      const accessToken = await token();
      const params = new URLSearchParams({ pageSize: "50" });
      if (url.searchParams.get("search")) params.set("search", url.searchParams.get("search"));
      if (url.searchParams.get("type")) params.set("type", url.searchParams.get("type"));
      if (url.searchParams.get("pageToken")) params.set("pageToken", url.searchParams.get("pageToken"));
      const endpoint = `https://aiplatform.googleapis.com/v1beta1/projects/${encodeURIComponent(PROJECT_ID)}/locations/global/voices?${params}`;
      const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${accessToken}` } });
      const data = await response.json();
      if (!response.ok) return json(res, response.status, { error: data.error?.message || "טעינת הקולות נכשלה." });
      return json(res, 200, { voices: data.voices || [], nextPageToken: data.nextPageToken || null });
    } catch (e) { return json(res, 500, { error: e.message }); }
  }
  if (req.method === "POST" && url.pathname === "/api/tts") {
    try {
      const body = await readBody(req);
      const text = String(body.text || "").trim();
      const voice = String(body.voice || "Kore");
      const model = String(body.model || "gemini-3.8-flash-tts");
      const style = String(body.style || "").slice(0, 500);
      if (!text) return json(res, 400, { error: "יש להזין טקסט לקריינות." });
      if (text.length > 30000) return json(res, 400, { error: "הטקסט ארוך מדי. יש להגביל ל-30,000 תווים בכל הפקה." });
      if (!ALLOWED_MODELS.has(model)) return json(res, 400, { error: "מודל לא נתמך." });
      const accessToken = await token();
      const endpoint = `https://aiplatform.googleapis.com/v1/projects/${encodeURIComponent(PROJECT_ID)}/locations/global/publishers/google/models/${model}:generateContent`;
      const part = { text };
      if (style) part.speechMetadata = { style };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [part] }],
          generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice } } }
        })
      });
      const data = await response.json();
      if (!response.ok) return json(res, response.status, { error: data.error?.message || "Gemini לא הצליח ליצור קריינות." });
      const audio = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data)?.inlineData?.data;
      if (!audio) return json(res, 502, { error: "Gemini החזיר תשובה ללא קובץ שמע." });
      const bytes = Buffer.from(audio, "base64");
      res.writeHead(200, { "Content-Type": "audio/wav", "Content-Length": bytes.length, "Content-Disposition": 'attachment; filename="arieh-gemini-voice.wav"', "Cache-Control": "no-store" });
      return res.end(bytes);
    } catch (e) { return json(res, 500, { error: e.message }); }
  }
  return json(res, 404, { error: "הנתיב לא נמצא." });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) return api(req, res, url);
  const requested = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const file = path.resolve(__dirname, requested);
  if (!file.startsWith(__dirname + path.sep) && file !== path.join(__dirname, "index.html")) return json(res, 403, { error: "Forbidden" });
  try {
    const ext = path.extname(file);
    const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8" };
    await readFile(file);
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    createReadStream(file).pipe(res);
  } catch { json(res, 404, { error: "הקובץ לא נמצא." }); }
});
server.listen(PORT, "0.0.0.0", () => console.log(`Arieh Voice Studio listening on ${PORT}`));
