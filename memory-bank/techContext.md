# Tech Context — PdfTool

## Stack
- **Build tool**: Vite (local install only).
- **UI**: React 18 (JavaScript, JSX). No TypeScript unless requested.
- **PDF**: `pdfjs-dist` — render pages to canvas + extract text content with coordinates.
- **Translation**: MyMemory (default), via its public REST endpoint (CORS-enabled, no key).
- **Styling**: Tailwind CSS (local).
- **Hosting**: Vercel (static build). Optional `/api` serverless fn for key-protected providers.

## Constraints
- **No global installs.** All deps via `npm install` in project root. Use `npx` for one-off CLIs.
- **Static-first**: must build with `vite build` to plain static assets.
- **Browser-only translation**: MyMemory is called directly from the browser (no backend needed
  for MVP). Keeps the app serverless and Vercel-free-tier friendly.

## Environment Variables
- `VITE_TRANSLATE_PROVIDER` — `mymemory` (default) | `deepl`.
- `VITE_TRANSLATE_TO` — target language code, default `vi`.
- `VITE_TRANSLATE_FROM` — source language code, default `en` (or `auto`).

## External endpoints
- MyMemory: `https://api.mymemory.translated.net/get?q=<text>&langpair=<from>|<to>`

## Local dev
- `npm run dev` — Vite dev server.
- `npm run build` — production build to `dist/`.
- `npm run preview` — preview built output.