# Progress — PdfTool

## Done
- [x] Project decisions locked (Vite+React, MyMemory, DI, Vercel, local-only installs)
- [x] `.gitignore` created
- [x] `.clinerules` created (includes no-global-install rule)
- [x] Memory Bank created (projectBrief, productContext, systemPatterns, techContext, activeContext, progress)
- [x] `README.md` created
- [x] Scaffold Vite + React project + install deps (local only) ✓ `npm install` succeeded
- [x] Translation layer: TranslationProvider interface, MyMemoryProvider, DeepLProvider stub, providerFactory (DI), glossary.js, translationCache.js
- [x] PDF layer: pdfExtractor (text+coords), pdfRenderer (canvas, layout preserved)
- [x] Components: PdfViewer (original), TranslatedViewer (overlay), Toolbar, hover sync via data-span-id
- [x] `vercel.json` + optional `/api/translate.js` serverless for DeepL
- [x] `npm run build` passes; worker chunk emitted correctly; dev server config valid

## Verified
- `npm run build` → success (index 157KB gz, worker 1.3MB as separate .mjs chunk)
- All packages installed locally (no global install used)

## Backlog
- [ ] Word-level hover alignment (currently span-level)
- [ ] Editable glossary UI (localStorage persistence exists in glossary.js; UI not built)
- [ ] DeepLProvider activation (needs DEEPL_API_KEY + Vercel env)
- [ ] Export translated overlay as image/PDF
- [ ] Auto-scale overlay font when Vietnamese text longer than source