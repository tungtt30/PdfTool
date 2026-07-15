import { TranslationProvider } from './TranslationProvider.js';
import { applyGlossary } from './glossary.js';
import { debugEvent, timeEvent } from '../../debug/debugBus.js';

/**
 * DeepLProvider — stub for a future key-based provider.
 * Implements the TranslationProvider interface. To activate, set VITE_TRANSLATE_PROVIDER=deepl
 * and provide a backend proxy (e.g. /api/translate) that holds the DeepL API key, because
 * DeepL requires a secret key and does not allow browser-only calls.
 *
 * For now it throws if used without a `endpoint`, so the app fails loud rather than
 * silently calling an undefined URL.
 */
export class DeepLProvider extends TranslationProvider {
  constructor({ from = 'en', to = 'vi', endpoint = '/api/translate' } = {}) {
    super();
    this.from = from;
    this.to = to;
    this.endpoint = endpoint;
  }

  async translate(segments, opts = {}) {
    const from = opts.from || this.from;
    const to = opts.to || this.to;
    const glossary = opts.glossary || {};

    debugEvent({
      scope: 'deepl',
      level: 'info',
      msg: `translate(${segments.length} segments) -> ${this.endpoint}`,
      data: { from, to, endpoint: this.endpoint },
    });

    const stop = timeEvent('deepl', 'POST /api/translate');
    try {
      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments, from, to }),
      });
      debugEvent({
        scope: 'deepl',
        level: res.ok ? 'net' : 'error',
        msg: `proxy HTTP ${res.status}`,
        data: { endpoint: this.endpoint, httpStatus: res.status },
      });
      if (!res.ok) throw new Error(`DeepL proxy HTTP ${res.status}`);
      const data = await res.json();
      const translated = Array.isArray(data.translated) ? data.translated : segments;
      return translated.map((t) => applyGlossary(t, glossary));
    } catch (err) {
      debugEvent({
        scope: 'deepl',
        level: 'error',
        msg: `translate failed`,
        data: { error: String(err?.message || err) },
      });
      throw err;
    } finally {
      stop();
    }
  }
}