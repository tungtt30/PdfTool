/**
 * Vercel serverless function — optional proxy for key-protected providers (e.g. DeepL).
 * Used only when VITE_TRANSLATE_PROVIDER=deepl. Keeps the API key server-side.
 * Expects POST { segments: string[], from, to }.
 * Set DEEPL_API_KEY in Vercel project env.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { segments, from = 'en', to = 'vi' } = req.body || {};
  if (!Array.isArray(segments)) {
    return res.status(400).json({ error: 'segments must be an array' });
  }
  const key = process.env.DEEPL_API_KEY;
  if (!key) {
    return res.status(500).json({ error: 'DEEPL_API_KEY not configured' });
  }

  try {
    const r = await fetch('https://api-free.deepl.com/v2/translate', {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: segments,
        source_lang: from.toUpperCase(),
        target_lang: to.toUpperCase(),
      }),
    });
    const data = await r.json();
    const translated = (data.translations || []).map((t) => t.text);
    return res.status(200).json({ translated });
  } catch (e) {
    return res.status(502).json({ error: e.message });
  }
}