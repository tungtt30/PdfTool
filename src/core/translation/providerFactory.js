import { TranslationProvider } from './TranslationProvider.js';
import { MyMemoryProvider } from './MyMemoryProvider.js';
import { DeepLProvider } from './DeepLProvider.js';
import { debugEvent } from '../../debug/debugBus.js';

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

  let provider;
  switch (name) {
    case 'deepl':
      provider = new DeepLProvider({ from, to });
      break;
    case 'mymemory':
    default:
      provider = new MyMemoryProvider({ from, to });
  }

  debugEvent({
    scope: 'factory',
    level: 'info',
    msg: `created provider "${name}" (${from} -> ${to})`,
    data: { name, from, to },
  });

  return provider;
}

export { TranslationProvider };