import { TranslationProvider } from './TranslationProvider.js';
import { applyGlossary } from './glossary.js';
import { getCached, setCached } from './translationCache.js';
import { debugEvent, timeEvent } from '../../debug/debugBus.js';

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

    debugEvent({
      scope: 'mymemory',
      level: 'info',
      msg: `translate(${segments.length} segments) langpair=${langpair}`,
      data: { from, to, glossaryTerms: Object.keys(glossary).length },
    });

    const out = [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (!seg || !seg.trim()) {
        out.push(seg);
        continue;
      }
      let translated = getCached(seg, langpair);

      if (translated === null) {
        const url =
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(seg)}` +
          `&langpair=${encodeURIComponent(langpair)}`;
        const stop = timeEvent('mymemory', `GET segment ${i}`);
        try {
          const res = await fetch(url);
          const data = await res.json();
          const status = res.status;
          const mmStatus = data?.responseStatus;
          const raw = data?.responseData?.translatedText;

          debugEvent({
            scope: 'mymemory',
            level: 'net',
            msg: `segment ${i} HTTP ${status} / MM ${mmStatus}`,
            data: { url, httpStatus: status, mmStatus, rawPreview: typeof raw === 'string' ? raw.slice(0, 120) : raw },
          });

          // MyMemory returns HTTP 200 even on quota errors; the real signal is
          // responseStatus !== 200 OR a "MYMEMORY WARNING" translatedText payload,
          // OR — most commonly — it simply echoes the source back unchanged when
          // it has no match. Treat any of those as "not translated".
          const isQuotaWarning =
            typeof raw === 'string' && raw.toUpperCase().includes('MYMEMORY WARNING');
          const isEcho =
            typeof raw === 'string' &&
            raw.trim().toLowerCase() === seg.trim().toLowerCase();

          if (status === 200 && mmStatus === 200 && !isQuotaWarning && !isEcho && typeof raw === 'string') {
            translated = raw;
          } else {
            debugEvent({
              scope: 'mymemory',
              level: 'warn',
              msg: `segment ${i} NOT translated (${isQuotaWarning ? 'quota warning' : isEcho ? 'source echoed back' : 'bad status'}) -> fallback`,
              data: { httpStatus: status, mmStatus, isQuotaWarning, isEcho, rawPreview: typeof raw === 'string' ? raw.slice(0, 120) : raw },
            });
            translated = seg; // fallback to original text (do NOT cache a warning/echo)
          }
        } catch (err) {
          debugEvent({
            scope: 'mymemory',
            level: 'error',
            msg: `segment ${i} fetch failed`,
            data: { url, error: String(err?.message || err) },
          });
          translated = seg;
        } finally {
          stop({ httpStatus: 'see net event' });
        }
        if (translated !== seg) setCached(seg, langpair, translated);
      }
      out.push(applyGlossary(translated, glossary));
    }
    return out;
  }
}