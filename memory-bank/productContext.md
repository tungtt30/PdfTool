# Product Context — PdfTool

## Why this exists
Reading technical/scientific PDFs in a foreign language is hard. Machine translation of the
whole document loses layout (figures, tables, formulas) and mistranslates domain terms. Users
need a side-by-side reader that keeps the original visuals and lets them trust the terminology.

## Target User
- Researchers, engineers, students reading English/other-language PDFs.
- Non-experts in translation who still need accurate domain vocabulary.

## User Experience Goals
- Upload a PDF → instantly see original + translation in two synchronized panes.
- Figures/charts remain exactly as in the source.
- Hover any paragraph/word in original → the matching translation lights up (and reverse).
- Edit a glossary of terms so their field's jargon is never mistranslated.

## Non-goals
- Not a PDF editor or a tool to produce a new translated PDF file (MVP is read-only overlay).
- Not an offline-only app (MyMemory needs network); offline providers can be added later.