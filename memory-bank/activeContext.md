# Active Context — PdfTool

## Current Status (2026-07-15)
- Project scaffolding phase. Foundation files created:
  - `.gitignore`, `.clinerules` (with no-global-install rule).
  - `memory-bank/*` (projectBrief, productContext, systemPatterns, techContext, activeContext, progress).
- Not yet scaffolded: Vite project, package.json, React app, pdf.js integration, translation
  layer, 2-pane viewer, hover sync.

## Next Steps
1. Init Vite + React (local install), add Tailwind + pdfjs-dist.
2. Build `src/core/translation`: TranslationProvider interface, MyMemoryProvider, DeepLProvider
   stub, providerFactory, glossary.js.
3. Build `src/core/pdf`: pdfExtractor (text+coords), pdfRenderer (canvas).
4. Build components: PdfViewer, TranslatedViewer, Toolbar, HoverSync (span-level).
5. Add `vercel.json`, test `npm run build`.

## Known Risks
- MyMemory rate limit (500/day anon) → batch + localStorage cache by hash.
- Vietnamese text longer than source → auto-scale overlay font.
- Word-level alignment deferred to post-MVP (span-level hover for now).