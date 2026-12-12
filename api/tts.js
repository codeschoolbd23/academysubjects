export default async function handler(req, res) {
  try {
    const text = String(req.query.text || req.body?.text || "")
      .trim()
      .slice(0, 200);
    const lang = String(req.query.lang || req.body?.lang || "bn").trim();
    if (!text) return res.status(400).send("Missing text");

    const host = ["translate", "google", "com"].join(".");
    const url =
      "https://" +
      host +
      "/translate_tts?ie=UTF-8&tl=" +
      encodeURIComponent(lang) +
      "&client=tw-ob&q=" +
      encodeURIComponent(text);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://" + host + "/",
      },
    });

    if (!response.ok) return res.status(502).send("TTS upstream error");
    const arrayBuffer = await response.arrayBuffer();
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    return res.status(500).send("TTS error");
  }
}
