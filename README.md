# PdfTool

PDF translation assistant: 2-pane view (original left, Vietnamese translation right) that
preserves the original layout (images/charts stay intact), keeps domain keywords untranslated,
and syncs hover highlight between original and translated spans.

## Features
- 📄 **2-pane view** — original PDF and Vietnamese translation side-by-side.
- 🖼️ **Layout preserved** — pdf.js renders the original page as a canvas; only text is
  overlaid with translation, so images/charts/special glyphs stay intact.
- 🔑 **Glossary** — domain keywords are force-kept untranslated (word-boundary regex).
- 🖱️ **Hover sync** — hover a span in one pane → the matching span highlights in the other.

## Architecture
Dependency-inverted translation: the UI depends only on the `TranslationProvider` interface.
Swap providers (MyMemory default → DeepL/LLM later) via `providerFactory` + env var. No concrete
provider is imported by UI code.

```
src/
  core/
    translation/   TranslationProvider (interface), MyMemoryProvider, DeepLProvider, providerFactory, glossary
    pdf/           pdfExtractor (text+coords), pdfRenderer (canvas)
  components/      PdfViewer, TranslatedViewer, Toolbar, HoverSync
```

## Getting Started (local only — no global installs)

```bash
# install deps locally (never use -g)
npm install

# dev server
npm run dev

# production build
npm run build

# preview build
npm run preview
```

## Environment
Create `.env` (see `.env.example`):
```
VITE_TRANSLATE_PROVIDER=mymemory
VITE_TRANSLATE_FROM=en
VITE_TRANSLATE_TO=vi
```

## Deploy on Vercel
This is a static Vite site. Connect the repo to Vercel (Framework: Vite). No global CLI needed;
you may use `npx vercel` or the dashboard. `vercel.json` is included.

## Rules
- ❌ No global package installs (`npm install -g` forbidden). Local only.
- ✅ UI must not import concrete providers.
- ✅ Original layout is never rebuilt; only text is overlaid.