/**
 * Glossary — keeps domain keywords untranslated.
 *
 * The glossary maps a lowercased term -> original form (as it should appear in output).
 * After translation we force-replace any occurrence of the term back to its original form
 * using word-boundary regex, so specialized vocabulary is never mistranslated.
 */

const DEFAULT_GLOSSARY = {
  'deep learning': 'deep learning',
  'machine learning': 'machine learning',
  'neural network': 'neural network',
  'gradient descent': 'gradient descent',
  'transformer': 'Transformer',
  'api': 'API',
  'gpu': 'GPU',
  'cpu': 'CPU',
  'json': 'JSON',
  'sql': 'SQL',
  'http': 'HTTP',
  'kubernetes': 'Kubernetes',
  'docker': 'Docker',
};

const STORAGE_KEY = 'pdftool.glossary';

export function loadGlossary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_GLOSSARY, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_GLOSSARY };
}

export function saveGlossary(glossary) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(glossary));
  } catch {
    /* ignore */
  }
}

/**
 * Force-replace glossary terms in translated text back to original form.
 * @param {string} text
 * @param {Record<string,string>} glossary
 * @returns {string}
 */
export function applyGlossary(text, glossary = DEFAULT_GLOSSARY) {
  let result = text;
  for (const [term, original] of Object.entries(glossary)) {
    if (!term) continue;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    result = result.replace(re, original);
  }
  return result;
}