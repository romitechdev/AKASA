# KARBIT UI DESIGN SPEC
## Karbit Design System — Structured Minimal Brutalism

> Reference file for applying Karbit UI aesthetic to the Cloud Portal Dashboard.
> Source: https://karbit.syntesa.net/docs/design-system/overview
> Source: https://karbit.syntesa.net/docs/design-system/theming

---

## 1. BASE COLORS

### Light Mode
| Token               | Hex      | Usage                                    |
|---------------------|----------|------------------------------------------|
| Surface             | `#ffffff`| Main background, cards, modals           |
| Surface Muted       | `#f8f9fa`| Alternate sections, stat card backgrounds|
| Text Primary        | `#0f172a`| Headings, body text                      |
| Text Secondary      | `#64748b`| Supporting text, labels                  |
| Text Muted          | `#94a3b8`| Placeholders, disabled, breadcrumbs      |
| Text Ghost          | `#e2e8f0`| Watermarks                               |
| Border              | `#e5e7eb`| All borders (gray-200 equivalent)        |
| Accent              | `#3b82f6`| Interactive elements, primary actions    |

### Dark Mode (optional future)
| Token                    | Hex      | Usage                           |
|--------------------------|----------|---------------------------------|
| Surface (dark)           | `#18181b`| Main background (zinc-900)      |
| Surface Muted (dark)     | `#27272a`| Alternate sections (zinc-800)   |
| Text Primary (dark)      | `#fafafa`| Headings, body text (zinc-50)   |
| Text Secondary (dark)    | `#a1a1aa`| Supporting text (zinc-400)      |
| Text Muted (dark)        | `#71717a`| Placeholders, disabled (zinc-500)|
| Border (dark)            | `#3f3f46`| All borders (zinc-700)          |
| Accent (dark)            | `#60a5fa`| Interactive elements (blue-400) |

### Status Colors
| Status   | Color  | Hex      |
|----------|--------|----------|
| Info     | Blue   | `#3b82f6`|
| Success  | Green  | `#22c55e`|
| Warning  | Amber  | `#f59e0b`|
| Error    | Red    | `#ef4444`|

---

## 2. BORDER GUIDELINES

- **ALL visual separation is via 1px solid borders.** No exceptions.
- Light mode: `border: 1px solid #e5e7eb`
- Dark mode: `border: 1px solid #3f3f46`
- **NEVER use box-shadow for depth.** Use border color shifts or background color changes.
- **NEVER use thick decorative borders.** Only thin 1px lines.
- Cell separators in tables: `border-bottom: 1px solid #e5e7eb`
- Card/panel separation: `border: 1px solid #e5e7eb`
- Input fields: `border: 1px solid #e5e7eb`, focus state adds `outline: 2px solid #3b82f6` with `outline-offset: 2px`

---

## 3. TYPOGRAPHY HIERARCHY

### Fonts
| Role       | Font                                    |
|------------|-----------------------------------------|
| Sans       | Plus Jakarta Sans, Inter, system-ui     |
| Mono       | IBM Plex Mono, JetBrains Mono           |

### Type Scale
- **Labels, captions, badges, table headers:** `font-family: monospace; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em;`
- **Body text:** `font-family: Inter, sans-serif; font-size: 0.9rem; color: #0f172a;`
- **Headings:** `font-family: Inter, sans-serif; font-weight: 600; color: #0f172a;`
- **Muted/secondary text:** `color: #64748b;`
- **Disabled/placeholder text:** `color: #94a3b8;`

### Uppercase Rules
- ALL badge labels, metadata labels, and table headers use `text-transform: uppercase; letter-spacing: 0.1em;`
- Sidebar section titles: uppercase, mono font, letter-spacing
- Button labels: uppercase, bold, letter-spacing

---

## 4. COMPONENT STATES

### Hover
- Subtle opacity or background color shift only
- **NO** translate, **NO** scale, **NO** box-shadow effects
- Card hover: change border-color to accent or darken slightly
- Button hover: darken fill color slightly
- Table row hover: `background: #f8f9fa`

### Focus
- `outline: 2px solid #3b82f6`
- `outline-offset: 2px`
- `focus-visible` only (not on click)

### Disabled
- `opacity: 0.4`
- `cursor: not-allowed`
- `pointer-events: none`

### Active (selected/highlighted)
- Background fill with accent color (`#3b82f6`)
- Or: accent border with light accent background
- Sidebar active link: solid accent or dark fill with white text

---

## 5. CRITICAL DESIGN RULES

1. **ZERO BORDER RADIUS** — `border-radius: 0px` on EVERY element. No exceptions. Not buttons, not cards, not inputs, not badges, not tables, not avatars, not icons. Sharp corners throughout.

2. **ZERO SHADOWS** — No `box-shadow` anywhere in the design system. Depth communicated through borders and background shifts.

3. **1px BORDERS ONLY** — All visual separation via thin structural 1px borders. No thick borders.

4. **GENEROUS WHITESPACE** — Cards use `padding: 24px` to `32px`. Sections separated by visible space, not color blocks.

5. **HIGH-CONTRAST MONOCHROMATIC** — Base palette is white (#ffffff), light technical gray (#f8f9fa), solid dark text (#0f172a). Accent color (#3b82f6) used sparingly for interactive elements.

6. **MONO SPACE METADATA** — All labels, captions, badges, table headers use monospace font, uppercase, wide letter-spacing.

---

## 6. COMPONENT PATTERNS

### Buttons
- **Solid:** Accent fill (#3b82f6), white text, uppercase, bold
- **Outline:** 1px border (#e5e7eb), transparent background, uppercase
- **Ghost:** No border, transparent background
- Font: Inter sans-serif, bold, uppercase, tracking-wider

### Cards / Panels
- Thin 1px border (#e5e7eb), no shadow, generous padding (24-32px)
- Optional muted background for alternate sections

### Stat Cards
- 1px border, no shadow, clean layout with icon + label + value
- Label: monospace, uppercase, tracking-wider, muted color
- Value: large, bold, primary color

### Tables
- Thin borders between cells
- Header row: bold uppercase monospace labels, muted color
- Rows separated by thin bottom borders
- Row hover: subtle background shift (#f8f9fa)

### Inputs / Textareas
- Thin 1px border (#e5e7eb), sans-serif font
- Focus: blue outline (2px solid, offset 2px)
- Disabled: muted background, reduced opacity

### Badges
- Uppercase, mono font, tight letter-spacing
- 1px border or subtle fill
- Status badges: accent-colored border with light tint background

### Sidebar
- Muted surface background (#f8f9fa)
- 1px right border separating from content
- Active state: solid fill or accent border
- Section titles: uppercase, mono, muted

### Modal / Dialog
- Thin 1px border, surface background
- Backdrop: semi-transparent dark overlay
- No shadow, no blur

---

## 7. DESIGN PHILOSOPHY SUMMARY

**"Structured Minimal Brutalism"** — Inspired by editorial print layouts, characterized by:
- Precise typography (mono for metadata, sans for content)
- Generous whitespace (padding-heavy, not shadow-heavy)
- Thin structural borders (1px lines, never shadows)
- Zero decorative elements (no rounded corners, no gradients, no blurs)
- High contrast monochromatic base (white/gray/black) with restrained accent color
- Terminal-like technical precision (uppercase metadata, mono fonts, letter-spacing)
