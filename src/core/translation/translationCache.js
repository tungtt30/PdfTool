/**
 * Translation cache — stores segment translations by hash in localStorage.
 * Respects MyMemory's rate limits by avoiding repeat calls for identical text.
 */
const PREFIX = 'pdftool.cache.';

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33) ^ str.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

export function getCached(key, langpair) {
  try {
    const raw = localStorage.getItem(PREFIX + hash(key + langpair));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCached(key, langpair, value) {
  try {
    localStorage.setItem(PREFIX + hash(key + langpair), JSON.stringify(value));
  } catch {
    /* storage full / disabled — ignore */
  }
}