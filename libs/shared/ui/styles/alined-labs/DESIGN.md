---
version: alpha
name: Alined-Labs-design-system
description: The design language of Alined Labs, an independent design and engineering studio — black ink on a near-white canvas, a three-dot diagonal mark that seeds every motif (dots, the up-right diagonal, sequences of three), Onest for all type with JetBrains Mono for indices and data, Swiss hairline structure, 12px white cards, and restrained no-bounce motion. No accent colour yet; black and white only.

colors:
  primary: "#000000"
  on-primary: "#ffffff"
  ink: "#000000"
  paper: "#ffffff"
  canvas: "#fafafa"
  canvas-soft: "#f5f5f5"
  canvas-muted: "#e5e5e5"
  body: "#000000"
  secondary: "#525252"
  tertiary: "#737373"
  disabled: "#a3a3a3"
  hairline: "#e5e5e5"
  rule: "#d4d4d4"
  rule-strong: "#000000"
  control-border: "#d4d4d4"
  control-border-hover: "#737373"
  placeholder: "#737373"
  overlay: "rgba(0,0,0,0.56)"
  success: "#1f9d55"
  success-text: "#157a40"
  success-soft: "#e8f6ee"
  warning: "#f2a900"
  warning-text: "#9a6700"
  warning-soft: "#fff6db"
  danger: "#d92d20"
  danger-text: "#b42318"
  danger-soft: "#fdecea"
  selection-bg: "#000000"
  selection-fg: "#ffffff"
  dark-canvas: "#000000"
  dark-card: "#0a0a0a"
  dark-raised: "#171717"
  dark-hairline: "#262626"
  dark-rule: "#404040"
  dark-secondary: "#d4d4d4"
  dark-tertiary: "#a3a3a3"

typography:
  display-xl:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 120px
    fontWeight: 600
    lineHeight: 120px
    letterSpacing: -4.2px
  display:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 88px
    fontWeight: 600
    lineHeight: 88px
    letterSpacing: -3.08px
  h1:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 64px
    fontWeight: 600
    lineHeight: 67px
    letterSpacing: -1.6px
  h2:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 48px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -1.2px
  h3:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 36px
    fontWeight: 600
    lineHeight: 43px
    letterSpacing: -0.36px
  h4:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.28px
  h5:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 22px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.22px
  lead:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 22px
    fontWeight: 400
    lineHeight: 33px
  body-lg:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 18px
    fontWeight: 400
    lineHeight: 30px
  body:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-sm:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
  caption:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
  label:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 17px
  button:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: -0.14px
  button-lg:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: -0.16px
  eyebrow:
    fontFamily: JetBrains Mono, ui-monospace, Menlo, Consolas, monospace
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 1.2px
  mono:
    fontFamily: JetBrains Mono, ui-monospace, Menlo, Consolas, monospace
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
  mono-xs:
    fontFamily: JetBrains Mono, ui-monospace, Menlo, Consolas, monospace
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
  wordmark:
    fontFamily: Onest, system-ui, Helvetica, Arial, sans-serif
    fontSize: 24px
    fontWeight: 900
    lineHeight: 24px
    letterSpacing: 0.24px

rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  pill: 999px
  circle: 50%

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 40px
  5xl: 48px
  6xl: 64px
  7xl: 80px
  8xl: 96px
  9xl: 128px
  section: 96px
  section-sm: 64px

components:
  nav-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.label}"
    height: 64px
    padding: "0px {spacing.5xl}"
  nav-link:
    textColor: "{colors.secondary}"
    typography: "{typography.label}"
    padding: "5px 0px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0px {spacing.lg}"
    height: 40px
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-lg}"
    rounded: "{rounded.md}"
    padding: "0px {spacing.xl}"
    height: 48px
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.control-border}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0px {spacing.lg}"
    height: 40px
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0px {spacing.lg}"
    height: 40px
  button-link:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    padding: "0px"
  icon-button:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 40px
    width: 40px
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.control-border}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0px {spacing.md}"
    height: 40px
  input-lg:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.control-border}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0px 14px"
    height: 48px
  checkbox:
    backgroundColor: "{colors.paper}"
    borderColor: "{colors.control-border}"
    rounded: "{rounded.sm}"
    height: 18px
    width: 18px
  switch:
    backgroundColor: "{colors.control-border}"
    rounded: "{rounded.pill}"
    height: 20px
    width: 36px
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "{spacing.2xl}"
  card-interactive:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "{spacing.2xl}"
  badge:
    backgroundColor: "{colors.canvas-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "0px {spacing.sm}"
    height: 22px
  tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    borderColor: "{colors.control-border}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: "0px {spacing.md}"
    height: 28px
  tag-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: "0px {spacing.md}"
    height: 28px
  tabs:
    borderColor: "{colors.hairline}"
    textColor: "{colors.secondary}"
    typography: "{typography.label}"
    padding: "0px 0px {spacing.md}"
  tabs-segmented:
    backgroundColor: "{colors.paper}"
    borderColor: "{colors.control-border}"
    textColor: "{colors.secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "2px"
    height: 34px
  dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "{spacing.2xl}"
    width: 480px
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "14px {spacing.md} 14px {spacing.lg}"
    width: 360px
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "6px {spacing.sm}"
  section-header:
    borderColor: "{colors.rule-strong}"
    textColor: "{colors.ink}"
    typography: "{typography.h2}"
    padding: "{spacing.lg} 0px 0px"
  eyebrow-index:
    textColor: "{colors.secondary}"
    typography: "{typography.eyebrow}"
  hero:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    padding: "{spacing.5xl} 0px {spacing.6xl}"
  services-grid:
    backgroundColor: "{colors.hairline}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "1px"
  service-cell:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.h4}"
    padding: "{spacing.3xl}"
  footer:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    padding: "{spacing.4xl} 0px {spacing.3xl}"
  logo-lockup:
    textColor: "{colors.ink}"
    typography: "{typography.wordmark}"
  loader:
    textColor: "{colors.ink}"
    height: 16px
    width: 16px

---

## Overview

Alined Labs is one person: an independent designer who also writes the production front-end. The design language is built to be self-explanatory and to stay out of the way — Swiss structure, black ink on a near-white canvas, one typeface, and a single geometric mark that seeds every motif in the system.

**The mark** is three equal dots on a 45° diagonal, rising from bottom-left to top-right, each centre exactly one diameter from the next, inside a 4×4 frame that leaves half a dot of clear space on every side. It is pure geometry, so it ships as SVG and is exact at 16px. Everything decorative in the system is derived from it: dots as status and nav indicators, the up-right diagonal as the direction of reveals and hover nudges, `arrow-up-right` as the brand arrow, sequences of three for steps and the loader, and — the one 3D moment per page — three matte spheres turning about the diagonal.

**Colour** is black (`{colors.ink}`), white (`{colors.paper}`) and a `#FAFAFA` canvas (`{colors.canvas}`), with a pure neutral grey ramp for hairlines and secondary text. There is deliberately **no accent colour yet**; black ink is the primary action colour, and the hover step is one notch along the grey ramp. Green, amber and red exist only as functional status colours (validation, badges, toasts), never as decoration.

**Type** is Onest throughout (a variable font; the closest open match to the brand sheet's lettering), 600 for every heading, 400 for body, 500 for labels and buttons, with the wordmark alone at 900/700. Display sizes are tracked tight (−2.5% to −3.5%) and set solid. JetBrains Mono carries the indices, eyebrows, data and code. Copy is sentence case, first person singular, with full stops and the middle dot `·` as separator.

**Key Characteristics:**
- Structure is drawn with 1px hairlines (`{colors.hairline}`), never with shadow or tint; shadows appear only on floating layers (dialog, toast, tooltip).
- White 12px-radius cards sit on the `#FAFAFA` canvas; an interactive card turns its border to ink on hover, not its elevation.
- Every section opens with the same device: a 1px ink rule across the container, a mono index at the left (`02 · WORK`), the headline in grid columns 4–10, an optional link action at the right.
- Motion is `cubic-bezier(.2,0,0,1)` at 140/220/360/640ms — no bounce, no overshoot. Reveals arrive along the mark's diagonal (fade + 8px from bottom-left). Hover never animates underlines or scales elements; arrows nudge 3px up-right.
- The only continuous animations are the loader (the mark's three dots lighting in sequence) and, optionally, the hero's three spheres — both stop under `prefers-reduced-motion`.
- Dark mode is the same system on a black canvas: `{colors.dark-canvas}` ground, `{colors.dark-card}` cards, borders at `{colors.dark-hairline}`; white becomes the primary action colour; the mark flips to white.

## Colors

### Core
- **Ink** (`{colors.ink}` — `#000000`): Text, primary fills, strong rules, selection, the dark ground. The logo black.
- **Paper** (`{colors.paper}` — `#ffffff`): Cards, controls, text on ink. The logo white.
- **Canvas** (`{colors.canvas}` — `#fafafa`): The page ground, taken from the brand sheet. Cards read as white because they sit on this, not on pure white.
- **Canvas Soft / Muted** (`{colors.canvas-soft}` `#f5f5f5`, `{colors.canvas-muted}` `#e5e5e5`): Sunken panels, disabled fills, placeholder blocks (never a shimmer), neutral badge fill.

### Text
- **Body** (`{colors.body}` — `#000000`): Headings and body copy.
- **Secondary** (`{colors.secondary}` — `#525252`): Descriptions, helper text, eyebrows, inactive nav links. 7.6:1 on white.
- **Tertiary** (`{colors.tertiary}` — `#737373`): Metadata, captions, placeholders. 4.7:1 on white — the floor.
- **Disabled** (`{colors.disabled}` — `#a3a3a3`): Disabled text only, paired with 45% opacity on the control.

### Borders
- **Hairline** (`{colors.hairline}` — `#e5e5e5`): Card edges, dividers, section sub-rules, tab baselines. The sheet's card border.
- **Rule** (`{colors.rule}` — `#d4d4d4`): Control borders (inputs, secondary buttons, tags); hover moves them to `{colors.control-border-hover}`.
- **Rule Strong** (`{colors.rule-strong}` — `#000000`): Section openers, focused controls, hovered interactive cards, the active tab indicator.

### Status (functional only)
- **Success** (`{colors.success}` `#1f9d55` · text `{colors.success-text}` `#157a40` · soft `{colors.success-soft}` `#e8f6ee`)
- **Warning** (`{colors.warning}` `#f2a900` · text `{colors.warning-text}` `#9a6700` · soft `{colors.warning-soft}` `#fff6db`)
- **Danger** (`{colors.danger}` `#d92d20` · text `{colors.danger-text}` `#b42318` · soft `{colors.danger-soft}` `#fdecea`)

Text on a soft fill always uses the `-text` tone (≥ 4.5:1). The 500 hue is for the control border in an error state and for solid badge fills; never for text. Info is ink on `{colors.canvas-soft}`.

### Dark theme
Scope `[data-theme="dark"]` on any ancestor. Ground `{colors.dark-canvas}`, cards `{colors.dark-card}`, raised surfaces (dialog) `{colors.dark-raised}`, hairline `{colors.dark-hairline}`, control borders `{colors.dark-rule}`, secondary text `{colors.dark-secondary}`, tertiary `{colors.dark-tertiary}`. Primary becomes white with ink text. Toasts and tooltips invert to white-on-black → black-on-white. Status text brightens (`#4fc783`, `#ffc640`, `#f97066`) on near-transparent tints.

### No accent — on purpose
The brand is black and white for now. When a colour is introduced it will enter through the semantic layer (`--accent*` tokens already exist and currently resolve to ink), so nothing in this document needs to change structurally. Until then: do not add a colour to "make it pop".

## Typography

### Font Family
1. **Onest** (variable, 100–900; self-hosted woff2, SIL OFL) for everything from 120px display to 11px captions. Working weights: 600 display and headings, 500 labels and buttons, 400 body. 900 and 700 appear only in the wordmark (`alined` 900, `labs` 700). Fallback stack is metric-matched (`Onest Fallback` → Arial at 104.67% size-adjust) so text does not shift on load.
2. **JetBrains Mono** (variable, 100–800) for eyebrows, indices, data, timestamps and code. Weight 500 for eyebrows, 400 otherwise. Never for prose.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-xl}` | 120px | 600 | 1.0 | −3.5% | Single-word or two-word statements on a full-bleed band. |
| `{typography.display}` | 88px | 600 | 1.0 | −3.5% | Home hero at ≥ 1180px. |
| `{typography.h1}` | 64px | 600 | 1.05 | −2.5% | Page titles; the hero below 1180px. |
| `{typography.h2}` | 48px | 600 | 1.05 | −2.5% | Section headlines inside the section device. |
| `{typography.h3}` | 36px | 600 | 1.2 | −1% | Sub-section headlines, the about lead, pull quotes. |
| `{typography.h4}` | 28px | 600 | 1.2 | −1% | Service-cell titles, metric values. |
| `{typography.h5}` | 22px | 600 | 1.2 | −1% | Card titles, dialog titles, list-row titles. |
| `{typography.lead}` | 22px | 400 | 1.5 | 0 | Intro paragraphs under a page title. |
| `{typography.body-lg}` | 18px | 400 | 1.65 | 0 | Long-form and section descriptions (max 60–65ch). |
| `{typography.body}` | 16px | 400 | 1.5 | 0 | Default body. |
| `{typography.body-sm}` | 14px | 400 | 1.5 | 0 | Card descriptions, inputs, table cells, footers. |
| `{typography.caption}` | 12px | 400 | 1.5 | 0 | Helper text, legal, badges. |
| `{typography.label}` | 14px | 500 | 1.2 | 0 | Form labels, nav links, tabs. |
| `{typography.button}` / `{typography.button-lg}` | 14 / 16px | 500 | 1.0 | −1% | Button labels. |
| `{typography.eyebrow}` | 12px mono | 500 | 1.2 | +10%, uppercase | Section indices (`01 · SERVICES`), metadata lines, timestamps. |
| `{typography.mono}` / `{typography.mono-xs}` | 14 / 11px mono | 400 | 1.5 | 0 | Data, code, card meta lines (tabular numerals). |
| `{typography.wordmark}` | 0.73 × mark frame | 900 + 700 | 1.0 | +1% | `alined labs`, lowercase, only inside the lockup. |

### Principles
- **Hierarchy by size and space, not weight or colour.** Every heading is 600; the ramp does the work. Never bold a heading to 700 to make it louder.
- **Fixed ramp, not fluid.** 11 · 12 · 14 · 16 · 18 · 22 · 28 · 36 · 48 · 64 · 88 · 120. On mobile, drop two steps rather than scaling continuously.
- **Left-aligned, ragged right.** Centred text only for a single short line inside a square element (tooltip, empty state).
- **Sentence case everywhere.** The eyebrow is the only uppercase, and it is mono. Never title case, never all-caps headlines.
- **Balance as an enhancement.** `text-wrap: balance` on headings and `pretty` on paragraphs; copy must still read at any natural wrap.
- **Measure.** Body copy caps at 65ch; section descriptions at 60ch.

## Layout

### Spacing System
- **Base unit**: 4px. Component padding uses 8 / 12 / 16 / 24; section rhythm uses 64 / 96 / 128.
- **Tokens**: `{spacing.xs}` 4 · `{spacing.sm}` 8 · `{spacing.md}` 12 · `{spacing.lg}` 16 · `{spacing.xl}` 20 · `{spacing.2xl}` 24 · `{spacing.3xl}` 32 · `{spacing.4xl}` 40 · `{spacing.5xl}` 48 · `{spacing.6xl}` 64 · `{spacing.7xl}` 80 · `{spacing.8xl}` 96 · `{spacing.9xl}` 128.
- **Sections**: `{spacing.section}` 96px between sections (64px on mobile). 16px between a section's rule and its content.
- **Cards**: 24px interior (`{spacing.2xl}`); 16px for compact cards; 32px for feature cards. 24px between cards in a grid, or 1px hairline gaps inside one bordered grid (the services block).
- **Clusters**: buttons, tags and badges sit in wrapping rows with an 8px gap.

### Grid & Container
- **Container**: 1280px max (1440 wide variant, 720 narrow for long-form), 24px side padding on mobile, 48px from 960px up.
- **12 columns, 24px gutters.** Content rarely spans all 12: the section device puts the index in 1–3 and the headline in 4–10; a hero puts copy in 1–6 and the 3D object in 7–12; the about block puts the lead in 4–10 and facts in 9–12. Asymmetry is the Swiss move.
- **Column patterns**: services 2-up in one hairline-bordered 12px-radius grid (1-up ≤ 720px); work cards 3-up (2-up ≤ 1024, 1-up ≤ 640); facts as a two-column definition list under a strong rule.
- **Sticky nav**: 64px, canvas at 82% with 12px backdrop blur, hairline bottom. Nothing else is fixed; no floating action buttons. `scroll-padding-top` of 80px keeps anchors and focus visible beneath it.

### Whitespace Philosophy
Large gaps between sections, tight stacks inside them. Hairlines, not space, separate rows inside a block; space, not lines, separates blocks from each other. The canvas is allowed to be empty — a section with one headline, one paragraph and one link is complete.

### Responsive Strategy

#### Breakpoints

| Name | Width | Key Changes |
|---|---|---|
| Mobile | < 640px | Everything 1-up; type drops two steps; section gap 64px. |
| Small | 640–720px | Work cards 2-up; section device stacks (index above headline). |
| Tablet | 720–860px | Nav links and nav CTA hide behind a menu button; hero stacks with the 3D object above the copy. |
| Desktop | 860–1024px | Full nav; hero side-by-side; work cards 2-up. |
| Wide | ≥ 1024px | Work cards 3-up; 48px container padding from 960px; display type at 88px from 1180px. |

#### Touch Targets
Every interactive element is at least 24×24 CSS px (WCAG 2.2 target size); buttons are 32 / 40 / 48px tall; adjacent targets keep 8px between them. Nav links and tag remove buttons are padded to 24px.

#### Collapsing Strategy
- **Nav**: logo + links + theme toggle + primary CTA → logo + theme toggle + menu button; the menu opens as a full canvas overlay with h3-size links and hairline dividers.
- **Hero**: 6/6 split → 3D object (columns 3–10) above the copy; the object caps at the viewport height minus the nav.
- **Section device**: index column + headline columns → stacked, headline at h3 size.
- **Tag rows**: always wrap; never a clipped single row.

#### Image Behavior
Photography is black & white or heavily desaturated, documentary, inside a 12px-radius hairline frame at 16:10 (cards) or 16:8 (case-study hero); full-bleed only in case studies. No illustration. Placeholder images are flat `{colors.canvas-soft}` blocks with a dashed 8px-radius inset — never a skeleton shimmer.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| Level 0 — Flat | Canvas, no border. | Page ground, hero, footer. |
| Level 1 — Hairline | 1px `{colors.hairline}` border, 12px radius, white fill, no shadow. | Every card in flow, inputs, the services grid, panels. |
| Level 1 — Emphasis | 1px `{colors.rule-strong}` border. | Hovered interactive card, focused control, section opener rule. |
| Level 2 — Soft | `0 1px 2px rgba(0,0,0,.05), 0 8px 24px -8px rgba(0,0,0,.12)` | Tooltips, open selects. |
| Level 3 — Floating | `0 2px 4px rgba(0,0,0,.05), 0 24px 48px -16px rgba(0,0,0,.2)` | Dialogs (16px radius), toasts (12px radius). |

Shadows are neutral, soft and offset downward; nothing in flow casts one. Elevation never changes on hover. In dark mode the same levels use `rgba(0,0,0,.5–.85)`.

### Decorative Depth
- **3D is the ornament, and it is the mark**: three matte ink spheres (white on dark) one diameter apart on the diagonal, lit softly, turning slowly about the diagonal axis with a gentle depth drift, tilting ≤ 6° toward the pointer (1200px perspective). One 3D object per page at most; it pauses off-screen and under reduced motion. Never glossy, never coloured, never a gradient blob.
- **Polarity flip**: a dark band (`[data-theme="dark"]` on a section) is the only other depth cue between sections.
- **No gradients anywhere**; depth comes from 3D lighting, not CSS.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.sm}` | 4px | Checkboxes, inline code, tooltips, segmented-tab items. |
| `{rounded.md}` | 8px | Buttons, inputs, selects, icon buttons, segmented tab groups. |
| `{rounded.lg}` | 12px | Cards, panels, toasts, the services grid, image frames — measured from the brand sheet. |
| `{rounded.xl}` | 16px | Dialogs. |
| `{rounded.pill}` | 999px | Badges, tags, switch tracks. |
| `{rounded.circle}` | 50% | The mark, the loader, status dots, radio buttons, the nav indicator dot. |

Nothing in between. The circle is the mark's; everything else is softly rounded.

## Components

### Buttons

**`button-primary`** — ink fill, white text, 8px radius, 40px tall, 14px/500 label with −1% tracking, 16px side padding. Hover `#262626`, active `#171717` + `scale(.98)` for 80ms. Disabled: 45% opacity, `not-allowed` cursor. Loading: the 16px loader replaces the icon, `aria-busy`, disabled. One primary per view.
**`button-primary-lg`** — 48px tall, 16px label, 20px padding; hero and form submit. `button-sm` — 32px tall, 12px padding.
**`button-secondary`** — white fill, `{colors.control-border}` hairline; hover moves the border to ink; active fills `{colors.canvas-muted}`.
**`button-ghost`** — no fill; hover fills `{colors.canvas-muted}`. Toolbars and dismissals.
**`button-link`** — ink text, no padding, 24px minimum height, usually with `arrow-up-right` after the label; hover dims text to `{colors.secondary}` and nudges the arrow 3px up-right. **No underline draw.**
**`icon-button`** — square (32 / 40 / 48), ghost by default; `aria-label` is mandatory; Lucide icon at 18px, 1.5px stroke.

### Cards & Containers

**`card`** — white, 1px hairline, 12px radius, 24px padding, no shadow. Body gap 8px: mono eyebrow (`2025 · Fintech`) with an optional `arrow-up-right` at the right, h5 title, body-sm secondary description, mono-xs meta pinned to the bottom. Optional 16:10 media slot above the body with a hairline below it; optional footer row with a hairline above.
**`card-interactive`** — same chrome as a link; hover turns the border to ink and nudges the arrow. Elevation never changes.
**`services-grid`** — 2-up cells inside one 12px-radius hairline border with 1px hairline gaps (the grid background is the hairline colour); each `service-cell` is white, 32px padding, mono index, h4 title, body copy, link button pinned to the bottom; hover fills the cell with canvas.
**`panel`** — the card chrome without the card anatomy, for arbitrary content.

### Inputs & Forms

**`input`** — white, `{colors.control-border}` 1px, 8px radius, 40px tall (32 / 48 variants), 12px side padding, 14px text. Hover border `{colors.control-border-hover}`; focus border ink + 1px ink ring. Error: `{colors.danger}` border, message below in `{colors.danger-text}` with `role="alert"`, linked by `aria-describedby`. Label above in 14px/500; "Optional" in caption tertiary at the right of the label — required is the default and is never starred. Helper text in caption secondary. Prefix/suffix affixes (icon or mono text) in tertiary. Textarea: same chrome, 10px vertical padding, 80px minimum.
**`select`** — native select in the input chrome with a 16px chevron at the right.
**`checkbox`** — 18px, 4px radius, hairline; checked fills ink with a white 12px check; indeterminate shows a minus. **`radio`** — same at 50% with an 8px white dot. Label at 14px, optional caption description beneath.
**`switch`** — 36×20 track (28×16 small), pill, `{colors.control-border}`; on fills ink and slides the 16px white thumb. For settings that apply immediately; checkboxes for things submitted with a form.

### Navigation

**`nav-bar`** — 64px, sticky, canvas at 82% + 12px blur, hairline bottom. Logo lockup at a 28px mark frame left; links centre-left at 14px/500 in `{colors.secondary}`; theme toggle (icon button) and the primary CTA right. Below 860px the links and CTA give way to a menu button.
**`nav-link`** — on hover the text becomes ink and a 5px dot slides in 12px to the left along the diagonal (from bottom-left); the dot stays on the current page (`aria-current="page"`). This is the only decorative hover in the system.
**`tabs`** — labels at 14px/500 in secondary on a hairline baseline, 24px apart, 12px bottom padding; the selected tab is ink with a 2px ink indicator overlapping the baseline; optional mono-xs count. Arrow keys move between tabs.
**`tabs-segmented`** — a hairline-bordered 8px pill group with 2px inset; the selected item fills ink with white text, 4px radius. For compact view toggles (grid/list, week/month/year).
**`section-header`** — the structural signature: 1px ink rule across the container, 16px below it a mono eyebrow index in columns 1–3 (`02 · Work`, the number in ink, the label in secondary), the h2 headline in columns 4–10, an optional body-lg description in secondary (≤ 60ch), an optional link button in columns 11–12. Sub-sections use a hairline rule and an h3.
**`footer`** — hairline top, 40px padding; lockup + one-line description (columns 1–4), two columns of links (5–8), mono-xs uppercase metadata — email, city and live local time, copyright — in 9–12.

### Feedback

**`dialog`** — 480px (400 / 720), white (dark: `{colors.dark-raised}`), 16px radius, Level 3 shadow, 24px padding; h5 title with a body-sm secondary description, ghost icon close at the top right, body, footer with a hairline above and actions right-aligned (secondary then primary). Overlay `{colors.overlay}`. Opens with a 360ms rise, traps focus, closes on Escape and overlay click, returns focus to the opener. Destructive confirmations keep the ink primary; never a red fill.
**`toast`** — 360px, inverse surface (ink with white text; white with ink text in dark mode), 12px radius, Level 3 shadow, 14px copy: title at 500, description in `{colors.disabled}`-grey, status icon (success/warning/danger) at the left, an underline-free text action and a 24px × at the right. Stacks bottom-right with 8px gaps. Auto-dismiss after 5s; errors persist.
**`tooltip`** — inverse surface, 12px text, 6px/8px padding, 4px radius, Level 2 shadow, 6px from the trigger; appears after 300ms on hover or focus; optional mono key hint. Never carries essential information.
**`badge`** — 22px pill (18px small), 12px/500 text, 8px padding; neutral `{colors.canvas-muted}` fill by default; status tones use the soft fill with `-text` colour; `solid` fills the hue; `outline` is a hairline in the text colour; `mono` for versions and codes; an optional 6px dot, which may pulse for a live state (stops under reduced motion). Static — never clickable.
**`tag`** — 28px pill (24 small), hairline, white, 14px/400; a filter tag is a `<button aria-pressed>` whose selected state fills ink; a removable tag carries a 24px × with "Remove {value}" as its name. Long values stay on one line and truncate with an ellipsis.
**`loader`** — the mark itself: three dots on the 4×4 frame lighting in sequence from bottom-left to top-right on a 1.2s cycle, in `currentColor`, at 16px inside buttons, 32–64px in panels, 96px for page-level states. The only spinner the brand has.

### Brand

**`logo-lockup`** — mark (inline SVG, `currentColor`) + `alined labs` in Onest, `alined` 900 and `labs` 700, lowercase, at 0.73× the mark frame, 0.31× frame gap, +1% tracking, tight word space. Default frame 32px (nav 28px, footer 32px). The mark alone is used at 64–96px in heroes and 16–24px in dense UI; the wordmark alone where height is under 20px. Clear space is the frame's built-in half dot plus as much again. Never rotated, outlined, tinted, re-spaced or recoloured; never below the frame's own clear space.
**`hero`** — copy in columns 1–6: a live badge (availability), h1/display headline, lead paragraph in secondary (≤ 42ch), a primary-lg + secondary-lg button pair, a mono metadata line (city · local time · founded); the 3D mark in columns 7–12 at a square aspect.

## Plain style

An opt-in second style: `data-style="plain"` on `<html>` or any ancestor, in either theme. Same tokens and components, with these differences:
- Labels instead of mono eyebrows: card eyebrows, section labels and definition terms are set in Onest 14px/500, sentence case, `{colors.secondary}`. There are no section index numbers. Card lines read `Fintech, 2025` and `Design + front-end, 6 weeks`.
- Tone and space instead of lines: white page ground (`{colors.dark-canvas}` in dark), cards in `{colors.canvas-soft}` (`{colors.dark-raised}` in dark) with no border, no section rules, no dividers between rows, the footer on a tone band. An interactive card darkens one step on hover. Inputs, selects, secondary buttons and tags keep their 1px borders.
- Square corners on buttons, inputs, cards, dialogs, toasts and tooltips. Pills and circles stay.
- No live availability badge, no local-time line, no `·` metadata strings.

When this document says "hairline", "mono eyebrow", "index" or "12px radius", read it as the default style. Under Plain, apply the substitutions above.

## Do's and Don'ts

### Do
- Keep everything black, white and grey. Ink is the action colour; the hover step is one notch along the grey ramp (`#262626` on ink fills, `#525252` on ink text, ink on secondary text and on hairlines).
- Open every section with the rule + mono index + headline device, and put the headline in columns 4–10, not across all 12.
- Draw structure with 1px hairlines and keep shadows for floating layers only. Cards never float; a hovered card changes its border, not its elevation.
- Set all headings in Onest 600 with tight tracking; body 400; labels and buttons 500. Eyebrows in JetBrains Mono, uppercase, +10% tracking, parts separated by `·`.
- Derive ornament from the mark: dots for status and nav, `arrow-up-right` for links, reveals and nudges along the diagonal, three-step sequences, the three-dot loader, the three-sphere hero.
- Use `cubic-bezier(.2,0,0,1)` and the 140 / 220 / 360 / 640ms ladder; honour `prefers-reduced-motion` everywhere (reveals, loader, live dots, 3D).
- Write in sentence case, first person singular ("I design…"), with full stops; the wordmark lowercase, the studio name "Alined Labs" in prose.
- Keep every target ≥ 24×24px, every field labelled with `aria-describedby` to its help or error, focus visible as a 2px ink outline, text contrast ≥ 4.5:1 in both themes.
- Keep every headline to two lines or fewer at 1440, 768 and 390 (about 32 characters at display size); give the page one `h1` and every section a heading that names it.

### Don't
- Don't introduce an accent colour, a gradient, a tint for emphasis, or a coloured headline. Status hues are for validation and state only.
- Don't animate underlines on hover, scale elements on hover, or add shadows on hover. Don't use bounces, springs or overshoot.
- Don't use any spinner, progress ring or skeleton shimmer other than the three-dot loader; placeholders are flat grey blocks.
- Don't set headings in 700+, in title case or in all caps; don't use the mono face for prose.
- Don't centre text blocks or justify them; don't let body copy run past 65ch.
- Don't put a drop shadow, outline, rotation, tint or new spacing on the mark; don't use it as a decorative icon inside UI or in the accent colour.
- Don't use emoji, icon fonts or typed arrows (→); icons are Lucide at 1.5px stroke, and the arrow is `arrow-up-right`.
- Don't use em dashes in copy — the separator is `·`; don't use exclamation marks or marketing superlatives.
- Don't add a second 3D object to a page, make the spheres glossy, or let them carry content.
- Don't invent proof: no customer names, quotes, logos, reviews or business figures that are not real.
- Don't use the genre's words (unlock, supercharge, seamless, elevate, effortless, cutting-edge, all-in-one), "Get started" or "Learn more".

## Agent Prompt Guide

**Quick colour reference**: canvas `#FAFAFA` · card/white `#FFFFFF` · ink `#000000` · secondary text `#525252` · tertiary `#737373` · hairline `#E5E5E5` · control border `#D4D4D4` · hover fill `#262626` · dark canvas `#000000` · dark card `#0A0A0A` · dark hairline `#262626` · status green/amber/red `#1F9D55` / `#F2A900` / `#D92D20` with text tones `#157A40` / `#9A6700` / `#B42318`.

**Quick type reference**: Onest 600 headings (120 / 88 / 64 / 48 / 36 / 28 / 22, tracking −3.5% to −1%), 400 body (22 / 18 / 16 / 14 / 12), 500 labels and buttons (14); JetBrains Mono 500 12px uppercase +10% for eyebrows.

**Ready-to-use prompts**
- "Build a landing page in the Alined Labs system: `#FAFAFA` canvas, black Onest 600 headlines with tight tracking, every section opened by a 1px black rule with a mono index like `01 · SERVICES` at the left and the headline in grid columns 4–10. White 12px-radius cards with `#E5E5E5` hairlines and no shadows. One black 8px-radius primary button. No colour, no gradients, no hover underlines."
- "Add a contact form: labels above inputs in Onest 500 14px, inputs 40px tall with a `#D4D4D4` 1px border that turns black on focus with a 1px ring, 'Optional' in grey caption at the right of optional labels, errors in `#B42318` below the field with `role=alert` and `aria-describedby`, a 48px black submit button with an `arrow-up-right` icon."
- "Create a case-study page: h1 title, lead paragraph in `#525252`, a four-column definition list (Role / Timeline / Stack / Outcome) under a 1px black rule with mono uppercase labels, a 16:8 image frame with a 12px radius and hairline, then Problem / Approach / Outcome blocks with the mono label in columns 1–3 and 18px text in columns 4–9."
- "Loading state: use the brand loader — three dots on a diagonal inside a 4×4 viewBox (centres at (1,3), (2,2), (3,1), radius .5) lighting in sequence over 1.2s — never a spinner."
- "Dark mode: set `data-theme=\"dark\"` — black ground, `#0A0A0A` cards, `#262626` hairlines, white primary buttons with black text, the mark in white."

**Plain style**: "Use the Alined Labs system with data-style=\"plain\": white ground, #F5F5F5 borderless square cards, Onest sentence-case labels instead of mono eyebrows, no index numbers, no hairlines; inputs keep their 1px #D4D4D4 border."

**With Taste Skill installed**: run its draw with `--keep palette,type`; keep this system's devices (mono indices and eyebrows, hairlines, the section device, the availability badge) and pass `--allow <rule>` for the rules they trip. Its headline, frame and content-honesty checks still apply.

**Files**: tokens in `tokens/` (primitive → semantic → component CSS, plus `design-tokens.json` in DTCG format); vanilla build in `dist/alined-labs.css` with markup for every component in `dist/README.md`; React components under `components/`; the full guide in `readme.md`; pre-delivery checklist in `dist/CHECKLIST.md`.
