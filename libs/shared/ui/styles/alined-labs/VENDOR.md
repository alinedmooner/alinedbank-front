# Vendored: Alined Labs design system

This folder is a verbatim copy of the design system's vanilla build (`dist/` in the Alined Labs Design System package). Do not edit these files: update them by copying a newer `dist/` over this folder.

| File | Purpose |
|---|---|
| `alined-labs.css` | Fonts, primitive / semantic / component tokens, base styles, utilities and `al-*` component classes. Loaded as a global stylesheet by each application. |
| `fonts/` | Onest and JetBrains Mono variable woff2 files with their SIL OFL licences. Referenced relatively from `alined-labs.css`. |
| `design-tokens.json` | The same tokens in W3C Design Tokens (DTCG) format. |
| `DESIGN.md`, `README.md` | The system's documentation. |
| `CHECKLIST.md` | Pre-delivery checklist every screen is reviewed against. |

Not vendored: `alined-labs.js` (Angular components replace its behaviour) and the Lucide CDN script (icons are bundled so a strict Content Security Policy can forbid third-party scripts).

Upstream copy: 2026-12-01. Excluded from Prettier and stylelint.
