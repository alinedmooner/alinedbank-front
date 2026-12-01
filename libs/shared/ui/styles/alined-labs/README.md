# Alined Labs · vanilla CSS build

Everything the design system needs in a project without React: one stylesheet, the fonts, the logo set, and an optional 2 KB script for the few behaviours CSS cannot do (tabs, dialogs, toasts, scroll reveals). `index.html` renders every component with the exact markup below — open it locally and view source.

## Install

1. Copy this folder into your project, e.g. `/static/alined-labs/`. Keep `fonts/` next to the CSS; font paths are relative.
2. `<link rel="stylesheet" href="/static/alined-labs/alined-labs.css">`
3. Optional: `<script src="/static/alined-labs/alined-labs.js" defer></script>`. If you use `.al-reveal`, also put `<script>document.documentElement.classList.add('al-js')</script>` in `<head>` so revealed content never flashes; without JS, `.al-reveal` content is simply visible.
4. Icons (optional): `<script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js" defer></script>` and write `<i data-lucide="arrow-up-right"></i>`; the script above turns them into 16px, 1.5px-stroke SVGs with class `al-icon`. Add `width="20" height="20"` on the `<i>` for other sizes. Without Lucide, paste the SVG inline with `class="al-icon"`.

Files
- `alined-labs.css` — fonts, the three token layers, base styles, utilities, component classes (in that order).
- `alined-labs.tokens.css` — fonts + the three token layers only, for projects that style their own components.
- `DESIGN.md` — the whole system as a Stitch-format DESIGN.md: drop it in a project root and tell your AI agent to build to it (works without the CSS, for prototypes).
- `design-tokens.json` — the same tokens in W3C Design Tokens (DTCG) format, with references intact, for Style Dictionary, Tokens Studio or Figma variables.
- `alined-labs.js` — optional behaviour (see Behaviour).
- `fonts/` — Onest (variable 100–900) and JetBrains Mono (variable 100–800), woff2, Latin + Latin Extended, SIL OFL.
- `logo/` — the logo set. Suffix = the ground a file is made for: `-light` (black ink) on light grounds, `-dark` (white) on dark grounds.
- `index.html` — the live reference.

## Token layers

Three layers, each referencing the one below. Reach for **semantic** tokens in page CSS; override **component** tokens to restyle one component; leave **primitives** alone unless the brand changes.

```css
--gray-200: #E5E5E5;                 /* 1 · primitive  — raw value */
--border-hairline: var(--gray-200);   /* 2 · semantic   — purpose; the dark theme overrides this layer */
--card-border: var(--border-hairline);/* 3 · component  — .al-card reads this */

.pricing .al-card { --card-border: var(--border-strong); }   /* restyle one component, nothing else moves */
```

Component tokens: `--btn-*`, `--input-*`/`--field-*`, `--check-*`, `--switch-*`, `--card-*`, `--badge-*`, `--tag-*`, `--tab-*`/`--tabs-*`, `--dialog-*`, `--toast-*`, `--tooltip-*`, `--loader-*`, `--section-*`, `--navlink-*`, `--logo-*`. Full list in `alined-labs.tokens.css`; machine-readable in `design-tokens.json`.

## Plain style

```html
<html data-style="plain">      <!-- or on any ancestor; combines with data-theme="dark" -->
```

Two styles share every token, component and rule. **Alined** is the default. **Plain** is opt-in: set `data-style="plain"` on `<html>` or on any ancestor. It works with both themes and applies Taste Skill's bans to this system:

- Mono eyebrows and indices become sentence-case Onest labels (14px/500). Section index numbers are hidden; the label stays.
- Hairline rules and 1px card borders give way to tone and space. The page ground is pure white (black in dark mode), cards are `--surface-tone` (#F5F5F5 / #171717), and interactive cards darken one step on hover instead of turning their border black. Form controls keep their 1px borders, because an input needs a visible boundary.
- Every 4–16px radius becomes square. Pills (badges, tags, switches) and circles (the mark, dots, radios) stay.
- Pages drop the live availability badge and the local-time and `·` metadata lines. Those are page content, so leave them out of the markup on Plain pages, and write card lines as `Fintech, 2025` instead of `2025 · Fintech`.

Files: `tokens/plain.css` (token overrides) and `components/plain.css` (class overrides). Both load after the default layers. The "plain" group in `design-tokens.json` lists the overrides.

## Theme

Light is the default. `<html data-theme="dark">` switches everything; the attribute also works on any subtree (`<section data-theme="dark">`). All colours, borders and shadows are custom properties, so nothing else changes.

## Tokens you will reach for

- Colour: `--bg` (canvas #FAFAFA) · `--surface-card` (white) · `--text-body` · `--text-secondary` · `--text-tertiary` · `--border-hairline` · `--border-strong` · `--primary` / `--primary-fg` · `--success-fg/-bg`, `--warning-…`, `--danger-…`. There is no accent colour yet; `--accent*` resolve to ink.
- Type: `font: var(--type-h1)` … `--type-h5`, `--type-lead`, `--type-body`, `--type-body-sm`, `--type-caption`, `--type-label`, `--type-eyebrow`, `--type-mono`. Families `--font-sans`, `--font-mono`. Tracking `--tracking-tight` on display sizes.
- Space: `--space-1` (4px) … `--space-32` (128px); `--section-gap` 96px; `--container-max` 1280px; `--grid-gutter` 24px.
- Shape: `--radius-control` 8px · `--radius-card` 12px · `--radius-dialog` 16px · `--radius-full`; `--hairline`, `--rule-strong` (whole border shorthands); `--shadow-md`, `--shadow-lg` (floating layers only).
- Motion: `--duration-fast` 140ms · `--duration-base` 220ms · `--duration-reveal` 640ms; `--ease-standard`, `--ease-enter`, `--ease-exit`; `--nudge` 3px.

## Layout & utilities

```html
<div class="al-container">…</div>                 <!-- 1280px, 24/48px side padding -->
<div class="al-grid">…</div>                      <!-- 12 columns, 24px gutters; place children with grid-column -->
<span class="al-eyebrow">01 · SERVICES</span>     <!-- mono, uppercase, 0.1em -->
<div class="al-panel">…</div>                     <!-- white, hairline, 12px radius -->
<h2 class="al-reveal">…</h2>                      <!-- fades in from bottom-left on scroll; only active when html.al-js is set, so content is visible without JS -->
<a class="al-skip" href="#main">Skip to content</a>   <!-- first thing in <body>; give <main id="main" tabindex="-1"> -->
<div class="al-cluster">…</div>                   <!-- wrapping row of tags/badges/buttons, 8px gap -->
<p class="al-prose">…</p>                         <!-- caps the measure at 65ch -->
<a class="al-navlink" href="/work" aria-current="page">Work</a>   <!-- the dot slides in on hover; stays when aria-current is set -->
```

Section opener (the system's structural device):

```html
<section class="al-section">                      <!-- al-section--sm / --lg / --hairline -->
  <div class="al-section__index"><b>02</b><span class="al-section__label">Work</span></div>
  <div class="al-section__main">
    <h2 class="al-section__title">Six projects, four of them still running.</h2>
    <p class="al-section__desc">Selected engagements since 2024.</p>
  </div>
  <div class="al-section__action"><a class="al-btn al-btn--link" href="/work"><span class="al-btn__label">All work</span><i data-lucide="arrow-up-right" class="al-icon--trail"></i></a></div>
</section>
```

## Components

Buttons — `al-btn--primary | --secondary | --ghost | --link`; sizes `--sm` (32) default (40) `--lg` (48); `--full`.

```html
<button class="al-btn al-btn--primary"><span class="al-btn__label">Start a project</span></button>
<button class="al-btn al-btn--primary"><span class="al-btn__label">Send</span><i data-lucide="arrow-up-right" class="al-icon--trail"></i></button>
<button class="al-btn al-btn--secondary al-btn--sm"><i data-lucide="plus" class="al-icon--lead"></i><span class="al-btn__label">Add</span></button>
<button class="al-btn al-btn--icon al-btn--ghost" aria-label="Close"><i data-lucide="x" width="18" height="18"></i></button>
<button class="al-btn al-btn--primary" disabled aria-busy="true">LOADER<span class="al-btn__label">Sending</span></button>   <!-- LOADER = the loader SVG below, 16px -->
```

Input / textarea / select — `al-control--sm | --lg | --error | --disabled | --multiline | --select`.

```html
<div class="al-field">
  <label class="al-field__label" for="email">Email<small>Optional</small></label>
  <div class="al-control"><span class="al-control__affix"><i data-lucide="mail"></i></span><input id="email" type="email" placeholder="you@company.com"></div>
  <div class="al-field__help" id="email-help">One short sentence.</div>   <!-- link it: aria-describedby="email-help" on the input. Errors: class="al-field__help al-field__help--error" role="alert" + al-control--error on the control + aria-invalid="true" -->
</div>
<div class="al-field"><label class="al-field__label" for="msg">What are you building?</label><div class="al-control al-control--multiline"><textarea id="msg" rows="4"></textarea></div></div>
<div class="al-field"><label class="al-field__label" for="type">Project type</label><div class="al-control al-control--select"><select id="type"><option value="" disabled selected>Choose one</option><option>Product design</option></select><i data-lucide="chevron-down" class="al-control__chevron"></i></div></div>
```

Checkbox / radio / switch — state is the native input; the box, dot and track are styled from `:checked`.

```html
<label class="al-check"><input type="checkbox"><span class="al-check__box" aria-hidden="true"><i data-lucide="check" width="12" height="12" stroke-width="2.5"></i></span><span class="al-check__label">Send me the write-up</span><span class="al-check__desc">One email.</span></label>
<label class="al-check al-check--radio"><input type="radio" name="budget" value="m"><span class="al-check__box" aria-hidden="true"><span class="al-check__dot"></span></span><span class="al-check__label">10–30k</span></label>
<label class="al-switch"><input type="checkbox" role="switch"><span class="al-switch__track" aria-hidden="true"><span class="al-switch__thumb"></span></span><span class="al-switch__label">Dark mode</span></label>   <!-- al-switch--sm -->
```

Card — `al-card`, plus `--interactive` (border turns ink on hover; use an `<a>`), `--pad-sm | --pad-lg | --pad-none`, `--flush`.

```html
<a class="al-card al-card--interactive" href="/work/onboarding">
  <div class="al-card__media"><img src="…" alt=""></div>
  <div class="al-card__body">
    <div class="al-card__head"><span class="al-card__eyebrow">2025 · Fintech</span><i data-lucide="arrow-up-right" class="al-card__arrow" width="18" height="18"></i></div>
    <div class="al-card__title">Onboarding redesign</div>
    <div class="al-card__desc">Cut sign-up drop-off by a third.</div>
    <div class="al-card__meta">Design + front-end · 6 weeks</div>
  </div>
  <div class="al-card__footer">…</div>
</a>
```

Badge — tone `al-badge--neutral | --success | --warning | --danger | --info` × fill `--soft | --solid | --outline`; `--sm`, `--mono`, `--live` (pulsing dot).

```html
<span class="al-badge al-badge--success al-badge--soft"><span class="al-badge__dot"></span><span class="al-badge__label">Live</span></span>
<span class="al-badge al-badge--neutral al-badge--outline al-badge--mono">v2.1</span>
```

Tag — `al-tag`; `--clickable` + `--selected` on a `<button aria-pressed>`; `--removable` with the × button; `--sm`.

```html
<button class="al-tag al-tag--clickable al-tag--selected" aria-pressed="true">Design systems</button>
<span class="al-tag al-tag--sm al-tag--removable"><span class="al-tag__label">react</span><button class="al-tag__remove" aria-label="Remove react"><i data-lucide="x" width="12" height="12" stroke-width="2"></i></button></span>   <!-- __label keeps long values on one line with an ellipsis; the × is a 24px target -->
```

Tabs — `al-tabs` (underline) or `al-tabs al-tabs--segmented`; `--sm`. Selection is `aria-selected`; the JS switches it and toggles `hidden` on the panel named in `aria-controls`.

```html
<div class="al-tabs" role="tablist"><button class="al-tab" role="tab" aria-selected="true" aria-controls="p1">All<span class="al-tab__count">12</span></button><button class="al-tab" role="tab" aria-selected="false" aria-controls="p2" tabindex="-1">Product</button></div>
<div id="p1" role="tabpanel">…</div><div id="p2" role="tabpanel" hidden>…</div>
```

Dialog — native `<dialog>`; `al-dialog--sm` (400) default (480) `--lg` (720). Open with `data-al-dialog="id"` (JS) or `dialog.showModal()`.

```html
<button class="al-btn al-btn--secondary" data-al-dialog="dlg"><span class="al-btn__label">Delete project</span></button>
<dialog class="al-dialog" id="dlg" aria-labelledby="dlg-t">
  <div class="al-dialog__head"><div><div class="al-dialog__title" id="dlg-t">Delete this project?</div><div class="al-dialog__desc">This can't be undone.</div></div><button class="al-btn al-btn--icon al-btn--ghost al-btn--sm" aria-label="Close" data-al-close><i data-lucide="x"></i></button></div>
  <div class="al-dialog__body">…</div>
  <div class="al-dialog__foot"><button class="al-btn al-btn--secondary" data-al-close><span class="al-btn__label">Cancel</span></button><button class="al-btn al-btn--primary"><span class="al-btn__label">Delete</span></button></div>
</dialog>
```

Toast — `al-toast--neutral | --success | --warning | --danger`; add `--no-icon` when there is no icon. Stack inside `<div class="al-toast-region al-toast-region--bottom-right">` (fixed). `data-al-dismiss` on the × and `data-al-duration="5000"` on the toast are handled by the JS.

```html
<div class="al-toast al-toast--success" role="status" data-al-duration="5000">
  <span class="al-toast__icon"><i data-lucide="circle-check" width="18" height="18"></i></span>
  <div class="al-toast__text"><div class="al-toast__title">Message sent.</div><div class="al-toast__desc">I'll reply within two working days.</div></div>
  <div class="al-toast__actions"><button class="al-toast__action">Undo</button><button class="al-toast__close" aria-label="Dismiss" data-al-dismiss><i data-lucide="x"></i></button></div>
</div>
```

Tooltip — CSS only (hover or focus, 300ms). `al-tooltip--top | --bottom | --left | --right`.

```html
<span class="al-tooltip-wrap"><button class="al-btn al-btn--icon al-btn--secondary" aria-label="Copy link"><i data-lucide="copy" width="18" height="18"></i></button><span role="tooltip" class="al-tooltip al-tooltip--top">Copy link<kbd>⌘C</kbd></span></span>
```

## Logo and loader

Mark (inline, `currentColor`, exact at any size — the 4×4 viewBox is the frame with built-in clear space):

```html
<svg width="32" height="32" viewBox="0 0 4 4" aria-hidden="true"><circle cx="1" cy="3" r=".5" fill="currentColor"/><circle cx="2" cy="2" r=".5" fill="currentColor"/><circle cx="3" cy="1" r=".5" fill="currentColor"/></svg>
```

Lockup (mark frame F; wordmark 0.73F; gap 0.31F — set the two custom properties):

```html
<a class="al-logo" href="/" aria-label="Alined Labs" style="--logo-fs:23px;--logo-gap:10px">MARK-SVG(32)<span class="al-logo__word"><b>alined</b> labs</span></a>
<span class="al-logo" style="--logo-fs:16px;--logo-gap:0"><span class="al-logo__word"><b>alined</b> labs</span></span>   <!-- wordmark only -->
```

Loader (the mark, dots lit in sequence):

```html
<svg class="al-loader" role="status" aria-label="Loading" width="16" height="16" viewBox="0 0 4 4"><circle class="al-loader__dot" cx="1" cy="3" r=".5" fill="currentColor" style="animation-delay:0s"/><circle class="al-loader__dot" cx="2" cy="2" r=".5" fill="currentColor" style="animation-delay:.15s"/><circle class="al-loader__dot" cx="3" cy="1" r=".5" fill="currentColor" style="animation-delay:.3s"/></svg>
```

Static files (`logo/`): favicons `favicon-light-32.png` + `favicon-adaptive.svg` + `apple-touch-icon.png`; avatars `mark-{light,dark}-tile-1024.png`; link previews and covers `lockup-{light,dark}-1600x900.png`; documents that follow the reader's theme:

```html
<picture><source srcset="logo/lockup-dark-2x.png" media="(prefers-color-scheme: dark)"><img src="logo/lockup-light-2x.png" width="305" height="68" alt="Alined Labs"></picture>
```

## Behaviour (alined-labs.js)

Adds `al-js` to `<html>` (enables `.al-reveal`). Event delegation on `document`, so markup added later just works; call `AlinedLabs.init(root)` after inserting content that needs reveals, timed toasts or icons. Tabs: click and arrow keys. Dialog: `[data-al-dialog]` opens, `[data-al-close]` and backdrop click close, Esc is native. Toasts: `[data-al-dismiss]`, `data-al-duration`. Reveals: `.al-reveal` → `.is-in` when scrolled into view, 60ms stagger.

## Rules in one breath

Black, white and the grey ramp; no accent colour yet. Every interactive target is at least 24×24 CSS px; every field has a visible label and `aria-describedby` to its help or error. Onest 600 for headings, 400 for body, 500 for labels; sentence case; first person singular. Hairlines for structure, shadows only on floating layers. Hover moves one neutral step and nudges arrows 3px up-right; press scales to .98; focus is a 2px ink outline — never remove it. No underline animations, no bounces, no spinners other than the loader above.
