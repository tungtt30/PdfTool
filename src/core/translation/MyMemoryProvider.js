import { TranslationProvider } from './TranslationProvider.js';
import { applyGlossary } from './glossary.js';
import { getCached, setCached } from './translationCache.js';

/**
 * MyMemoryProvider — default translation provider (free, CORS-friendly, no API key).
 * Implements the TranslationProvider interface. Translates segments one-by-one with
 * caching; enforces glossary terms after translation.
 */
export class MyMemoryProvider extends TranslationProvider {
  constructor({ from = 'en', to = 'vi' } = {}) {
    super();
    this.from = from;
    this.to = to;
  }

  get langpair() {
    return `${this.from}|${this.to}`;
  }

  async translate(segments, opts = {}) {
    const from = opts.from || this.from;
    const to = opts.to || this.to;
    const langpair = `${from}|${to}`;
    const glossary = opts.glossary || {};

    const out = [];
    for (const seg of segments) {
      if (!seg || !seg.trim()) {
        out.push(seg);
        continue;
      }
      let translated = getCached(seg, langpair);
      if (translated === null) {
        const url =
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(seg)}` +
          `&langpair=${encodeURIComponent(langpair)}`;
        try {
          const res = await fetch(url);
          const data = await res.json();
          translated =
            data?.responseData?.translatedText || data?.responseData || seg;
        } catch {
          translated = seg;
        }
        setCached(seg, langpair, translated);
      }
      out.push(applyGlossary(translated, glossary));
    }
    return out;
  }
}