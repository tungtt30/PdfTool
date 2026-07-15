/**
 * Debug harness — reproduces the in-app translation path against the LIVE
 * MyMemory API from Node, capturing every debug event so we can see why
 * "translation không hoạt động".
 *
 * Run:  node scripts/debug-provider.mjs
 *
 * Bundles src/core/translation with esbuild; a plugin shims `import.meta.env`
 * (replacing it with a const) so debugBus stays enabled in Node.
 */
import { build } from 'esbuild';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ENV_SHIM = `const IMPORT_META_ENV = { DEV: true, VITE_TRANSLATE_PROVIDER: 'mymemory', VITE_TRANSLATE_FROM: 'en', VITE_TRANSLATE_TO: 'vi' };`;

const plugin = {
  name: 'shim-env',
  setup(b) {
    b.onLoad({ filter: /debugBus\.js$/ }, async (args) => {
      const fs = await import('node:fs');
      let src = fs.readFileSync(args.path, 'utf8');
      src = src.replace(/import\.meta\.env/g, 'IMPORT_META_ENV');
      src = ENV_SHIM + '\n' + src;
      return { contents: src, loader: 'js' };
    });
  },
};

const dir = mkdtempSync(join(tmpdir(), 'pdftool-debug-'));
const out = join(dir, 'harness.mjs');

const entrySource = `
import { createProvider } from '/Users/trinhtung/UserData/Code/PdfTool/src/core/translation/providerFactory.js';
import { getEvents } from '/Users/trinhtung/UserData/Code/PdfTool/src/debug/debugBus.js';

const segs = [
  'Hello world',
  'This is a test sentence for the translation feature.',
  'The quick brown fox jumps over the lazy dog.',
  'Machine translation works best with simple sentences.',
  'Please try again later if the service is unavailable.',
  'We are debugging the PDF translation tool right now.',
  'Each segment is sent as a separate request to the API.',
  'MyMemory has a daily anonymous quota that can be exceeded.',
  'When the quota is hit the response contains a warning.',
  'The fallback shows the original text instead of a translation.',
];

export async function run() {
  const p = createProvider({ provider: 'mymemory', from: 'en', to: 'vi' });
  const results = await p.translate(segs, { glossary: {} });
  return { segs, results, events: getEvents().map(e => ({ t: e.t, scope: e.scope, level: e.level, msg: e.msg, data: e.data })) };
}
`;
const entryPath = join(dir, 'entry.mjs');
writeFileSync(entryPath, entrySource);

await build({
  entryPoints: [entryPath],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  plugins: [plugin],
  logLevel: 'warning',
});

const mod = await import(pathToFileURL(out).href);
const { segs, results, events } = await mod.run();

console.log('\n===== SEGMENT RESULTS =====');
segs.forEach((s, i) => {
  const r = results[i];
  const ok = r !== s && !String(r).toUpperCase().includes('MYMEMORY WARNING');
  console.log(`[${ok ? 'OK ' : 'FAIL'}] "${s}"\n        -> "${r}"`);
});

console.log('\n===== DEBUG EVENTS (' + events.length + ') =====');
for (const e of events) {
  console.log(`\n[${e.level.toUpperCase()}] ${e.scope}: ${e.msg}`);
  if (e.data) console.log('   ' + JSON.stringify(e.data).slice(0, 400));
}

const fails = results.filter((r, i) => r === segs[i]).length;
console.log(`\nSUMMARY: ${results.length - fails}/${results.length} translated, ${fails} fell back to original.`);
