// Paints an imagined portrait with Gemini. Needs GEMINI_API_KEY in the Vercel project settings.
// The prompt is built only from fixed choices, so visitors cannot send their own text.
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-lite-image";
const hits = new Map(); // best-effort limit per visitor, per server instance
const FACE = ["a heart-shaped face with defined cheekbones", "a square, steady face with a firm jaw", "a long, slender oval face", "a soft, round face"];
const EYES = ["bright, sharp almond eyes", "calm, steady dark eyes", "lively, smiling eyes", "large, deep, expressive eyes"];
const HAIRW = ["long dark hair falling past the shoulders", "shoulder-length dark hair", "dark hair tied in a neat bun"];
const BEARD = ["clean-shaven", "light stubble", "a short, well-kept beard"];
const MOOD = ["a calm, thoughtful expression", "a gentle, warm expression", "a soft, kind smile"];
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "nokey" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x", day = new Date().toISOString().slice(0, 10), k = ip + day, n = hits.get(k) || 0;
  const LIMIT = +process.env.PORTRAITS_PER_DAY || 3;
  if (n >= LIMIT) return res.status(429).json({ error: "limit" });
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b) } catch { b = {} } } b = b || {};
  const i = (v, m) => Math.max(0, Math.min(m - 1, (v | 0)));
  const woman = !!b.woman, wavy = !!b.wavy;
  const prompt = `A realistic oil portrait painting, head and shoulders, of an imagined, fictional South Asian ${woman ? "woman" : "man"} in their late twenties. ` +
    `${FACE[i(b.face, 4)]}, ${EYES[i(b.eye, 4)]}, ${woman ? HAIRW[i(b.hair, 3)] + (wavy ? ", softly wavy" : "") : "short dark hair, " + BEARD[i(b.beard, 3)]}, ${MOOD[i(b.smile, 3)]}. ` +
    `Modest, elegant everyday clothing. Classical portrait style with soft window light, visible brushstrokes, canvas texture, warm muted colours and a plain dark background. ` +
    `This is not a real or famous person. No text, no watermark, no jewellery logos.`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"] } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: "gemini", status: r.status, detail: (j.error && j.error.message || "").slice(0, 200) });
    const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData || p.inline_data);
    const d = part && (part.inlineData || part.inline_data);
    if (!d) return res.status(502).json({ error: "noimage" });
    hits.set(k, n + 1);
    return res.status(200).json({ mime: d.mimeType || d.mime_type || "image/png", data: d.data, left: LIMIT - n - 1 });
  } catch (e) { return res.status(502).json({ error: "network" }) }
};
