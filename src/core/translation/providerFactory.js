import { TranslationProvider } from './TranslationProvider.js';
import { MyMemoryProvider } from './MyMemoryProvider.js';
import { DeepLProvider } from './DeepLProvider.js';

/**
 * providerFactory — Dependency Inversion container.
 * The UI calls createProvider() and only ever holds a TranslationProvider reference,
 * so swapping the underlying API (env-driven) requires no UI changes.
 */
export function createProvider(config = {}) {
  const name =
    config.provider ||
    import.meta.env.VITE_TRANSLATE_PROVIDER ||
    'mymemory';
  const from = config.from || import.meta.env.VITE_TRANSLATE_FROM || 'en';
  const to = config.to || import.meta.env.VITE_TRANSLATE_TO || 'vi';

  switch (name) {
    case 'deepl':
      return new DeepLProvider({ from, to });
    case 'mymemory':
    default:
      return new MyMemoryProvider({ from, to });
  }
}

export { TranslationProvider };