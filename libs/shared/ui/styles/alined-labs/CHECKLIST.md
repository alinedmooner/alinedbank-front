# Pre-delivery checklist · Alined Labs

Run through this before shipping a page built with the system. Adapted from the UI UX Pro Max checklist to this brand's rules.

- [ ] Icons are Lucide at 1.5px stroke via `<i data-lucide>` / `<Icon>`; no emoji, no icon fonts.
- [ ] Every clickable element has `cursor:pointer` and a hover change of one neutral step; arrows nudge 3px up-right. No underline animations, no scale on hover, no shadows appearing.
- [ ] Interactive targets are ≥ 24×24 CSS px (`--target-min`); adjacent targets have ≥ 8px between them (`.al-cluster`).
- [ ] Focus is visible on everything (2px ink outline, 2px offset). Nothing sets `outline:none` without a replacement.
- [ ] Text contrast ≥ 4.5:1 in both themes: body ink/paper, secondary gray-600 (gray-300 dark), tertiary gray-500 (gray-400 dark). Status text uses the `-fg` tokens, never the 500 hue.
- [ ] Meaning never relies on colour alone: badges carry text, errors carry a message with `role="alert"` and `aria-describedby`.
- [ ] Every input has a visible `<label for>`; optional fields say "Optional" (required is the default and is not starred).
- [ ] Motion uses the tokens (140/220/360/640ms, no bounce) and `prefers-reduced-motion` is honoured — reveals, loader, live dot and the 3D hero all stop.
- [ ] Only the loader animates forever. Content revealed on scroll is visible without JS (`html.al-js` gate).
- [ ] Headings use `text-wrap:balance` as an enhancement only; copy reads correctly at any wrap. Long tokens get `.al-token`; prose is capped at 65ch (`.al-prose`).
- [ ] Badges and tags stay on one line; long values truncate inside `__label` and expose the full value (`title` or a details view). Tag rows wrap (`.al-cluster`).
- [ ] Sticky nav: `scroll-padding-top` keeps anchor targets and focused controls from hiding under it. A skip link is the first thing in `<body>`.
- [ ] Full-height layouts use `dvh` (with a `vh` fallback); images carry width/height or an aspect ratio so nothing jumps.
- [ ] Responsive at 375, 768, 1024 and 1440: no horizontal scroll, grid collapses, tag rows wrap, type drops two steps on mobile.
- [ ] Fonts self-hosted with `font-display:swap` and the metric-matched fallbacks (`Onest Fallback`, `JetBrains Mono Fallback`).
- [ ] Copy: sentence case, first person singular, full stops, `·` as separator, no exclamation marks, no superlatives.

## Composition and content (adopted from Taste Skill)

- [ ] Every headline (`h1`–`h6`, and the main line of the first screen) takes two lines or fewer at 1440, 768 and 390. About 32 characters is safe at display size; cut words first, widen the measure second, shrink the type last.
- [ ] The first screen carries the page's one `h1`, says plainly what this is, has one supporting sentence directly under the headline and one primary action as a real button.
- [ ] Every section the visitor came for opens with a heading that names it; the section device's title is not optional on a page.
- [ ] Equal outer margins at every width. An off-centre block is answered by something on the far side of the grid (index in 1–3, headline in 4–10, action in 11–12); no section leaves half the screen empty.
- [ ] No blank stretch taller than about half a screen; one deliberate rest per page at most.
- [ ] Statements set large (intro sentences, pull quotes) stay at 36px or less on desktop and 24px on a phone, about 25 words.
- [ ] Nothing overlaps a headline or a statement; no styled accent word in a headline (italic, serif, colour, underline).
- [ ] Neighbouring sections do not share a layout, and the page's idea reaches every section, footer included.
- [ ] Proof is never invented: no customer names, quotes, logos, reviews, press or business figures that are not real. Sample project names and prices are fine while drafting and are listed for replacement before launch.
- [ ] Copy avoids the genre's words (unlock, supercharge, seamless, elevate, effortless, cutting-edge, all-in-one), "not just X, it's Y", three-part slogan headlines, "Get started" and "Learn more" as labels, and lorem ipsum.
- [ ] Pictures: one dominant image beats six small ones; one crop ratio and one treatment per page; found pictures are credited in the footer and never presented as the studio's own work.
- [ ] Check what ships: the production build at 1440, 768 and 390, and every screenshot, not only the first screen.
