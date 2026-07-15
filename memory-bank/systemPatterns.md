# System Patterns — PdfTool

## Dependency Inversion (core architectural pattern)
```
UI / Components
      │  depends on
      ▼
TranslationProvider  (interface, src/core/translation/TranslationProvider.js)
      ▲
      │ implements
      ├── MyMemoryProvider   (default, free, no key)
      └── DeepLProvider      (stub, for future key-based swap)
      │
providerFactory.create(providerName, config)  → returns a TranslationProvider
```
- UI NEVER imports a concrete provider. It calls `providerFactory.create()` and uses the
  interface methods only.
- Provider selection via env: `VITE_TRANSLATE_PROVIDER=mymemory|deepl`.

## pdf.js rendering pattern
- Render each page to a `<canvas>` (keeps images/charts/vectors intact).
- `page.getTextContent()` returns items with transform coords → build text spans.
- Translation overlays are absolutely-positioned `<div>`s placed at the original text coords.
- Left pane = original text layer; Right pane = translated overlay over the same canvas.

## Glossary enforcement pattern
- `glossary.js` holds `{ term -> originalForm }` map.
- After translation, run word-boundary regex replace to restore original terms.
- Editable via UI; persisted in localStorage.

## Hover sync pattern
- Each original span and translated span share a `data-span-id`.
- `onMouseEnter` sets `hoveredSpanId` state → both panes add a `highlight` class to the
  matching `data-span-id`.