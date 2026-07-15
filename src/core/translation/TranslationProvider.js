/**
 * TranslationProvider — interface (Dependency Inversion boundary).
 *
 * UI and hooks MUST depend on this interface, never on a concrete provider.
 * A provider translates an array of text segments and returns translated segments
 * in the same order. It may also receive a glossary (map of term -> originalForm)
 * so domain keywords are preserved.
 */
export class TranslationProvider {
  /**
   * @param {string[]} segments - array of text segments to translate
   * @param {{ from?: string, to?: string, glossary?: Record<string,string> }} opts
   * @returns {Promise<string[]>} translated segments (same length/order)
   */
  // eslint-disable-next-line no-unused-vars
  async translate(segments, opts = {}) {
    throw new Error('TranslationProvider.translate() not implemented');
  }
}