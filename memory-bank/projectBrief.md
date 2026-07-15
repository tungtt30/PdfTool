# Project Brief — PdfTool

## Goal
Build a PDF translation assistant web app that helps users read foreign-language PDFs with a
Vietnamese translation alongside, while preserving the original visual layout.

## Core Requirements
1. **2-pane view**: original PDF on the left, Vietnamese translation on the right.
2. **Preserve layout**: images, charts, and special glyphs from the original must stay intact.
3. **Keep domain keywords**: specialized/technical terms stay untranslated (glossary-driven).
4. **Hover sync**: hovering a word/span in the original highlights the corresponding part in
   the translation (and vice-versa).

## Decisions (Locked)
- Framework: **Vite + React (JavaScript)**.
- Translation API: **MyMemory** (free, CORS-friendly, no key) as default.
- Architecture: **Dependency Inversion** — UI depends on `TranslationProvider` interface, not
  a concrete API. Swap via `providerFactory` + env var.
- Hosting: **Vercel**, buildable as a static site.
- Package installs: **local only**, never global.

## Out of Scope (for now)
- Word-level alignment (MVP uses span/paragraph-level hover sync).
- Re-building a new PDF file (only on-screen overlay).
- Offline LLM translation.