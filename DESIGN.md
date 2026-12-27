---
name: ResuMate
description: Calm paper-toned resume builder with a deep teal accent and editorial serif headings.
colors:
  accent: "#1f6f5c"
  accent-strong: "#185a4a"
  accent-deep: "#134637"
  accent-soft: "#d9ece6"
  paper: "#f5f4f0"
  paper-deep: "#ebe9e2"
  surface: "#ffffff"
  ink: "#1c1b18"
  ink-muted: "#47443d"
  ink-soft: "#6b665c"
  line: "#e4e1d8"
  line-strong: "#c9c5ba"
  success: "#047857"
  warning: "#b45309"
  danger: "#b91c1c"
  scrollbar-hover: "#a8a399"
  document-ink: "#111827"
  document-heading: "#1f2937"
  document-body: "#374151"
  document-muted: "#4b5563"
  document-soft: "#6b7280"
  document-rule: "#eef2f7"
  document-tint: "#f8fafc"
typography:
  display:
    fontFamily: "\"DM Serif Display\", Georgia, Cambria, serif"
    fontSize: "3.6rem"
    fontWeight: 400
    lineHeight: 1.08
  document:
    fontFamily: "Calibri, Arial, sans-serif"
    fontSize: "11pt"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "\"Public Sans\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "\"Public Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "\"Public Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-secondary:
    backgroundColor: "{colors.line}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-ghost:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
---

# Design System: ResuMate

## Overview

**Creative North Star: "The Writing Desk"**

The interface looks like a clean sheet of warm paper on a quiet desk. Resumes are white pages that sit on a warm off-white ground (`#f5f4f0`), framed by thin warm-gray rules instead of heavy shadows. The deep teal accent (`#1f6f5c`) marks actions and progress; it never becomes decoration.

Headings on the landing page use DM Serif Display, which gives the product an editorial, human voice. All working UI uses Public Sans for clear labels and dates. Color is restrained: warm neutrals for structure, teal for primary action and focus, and darker success, warning and danger tones that stay readable on light surfaces.

**Key Characteristics:**
- Warm paper background with white surfaces and thin warm-gray borders.
- One deep teal accent for primary actions, focus and active states.
- Flat surfaces with small, soft shadows; no decorative gradients, glows or glass blur.
- Serif display headings on the landing page; sans-serif for all controls and data.
- Real A4 document previews instead of decorative mockups.

## Colors

The palette is warm neutral with a single deep teal accent.

### Primary
- **Deep Teal** (`#1f6f5c`): Primary buttons, active tabs, links, focus rings, score ring and selected states.
- **Teal Deep** (`#185a4a`): Hover and pressed state for primary actions.
- **Teal Ink** (`#134637`): Deep accents on strong teal surfaces.
- **Teal Mist** (`#d9ece6`): Soft tint for selected or highlighted areas.
- **Teal Soft Text** (`#26735f`): Secondary accent text on light surfaces (maps to Tailwind `brand-400`).

### Neutral
- **Paper** (`#f5f4f0`): Main page background (Tailwind `gray-900`).
- **Paper Deep** (`#ebe9e2`): Section bands and inset areas (Tailwind `gray-950`).
- **Surface** (`#ffffff`): Cards, inputs, menus and the resume page (Tailwind `gray-800`).
- **Ink** (`#1c1b18`): Primary text and headings (Tailwind `gray-100`).
- **Ink Muted** (`#47443d`): Secondary text (Tailwind `gray-300`).
- **Ink Soft** (`#5f5b53`): Supporting copy (Tailwind `gray-400`).
- **Ink Faint** (`#6b665c`): Timestamps and helper text; still meets 4.5:1 on paper (Tailwind `gray-500`).
- **Rule** (`#e4e1d8`): Borders and dividers (Tailwind `gray-700`).
- **Rule Strong** (`#c9c5ba`): Scrollbar thumb and stronger borders (Tailwind `gray-600`).

### Status
- **Success** (`#047857`): Strong resume score and positive checks.
- **Warning** (`#b45309`): Medium score and missing-item icons; text uses `#854d0e`.
- **Danger** (`#b91c1c`): Destructive actions and errors.

### Named Rules
**The One Accent Rule.** Deep teal is the only brand accent. Do not add a second decorative hue to the interface chrome.

**The Readable Ink Rule.** Secondary text never uses a tone lighter than `#6b665c`, so every label passes 4.5:1 on white and paper.

## Typography

**Display / Body / Label Fonts:** DM Serif Display for landing headings; Public Sans for all UI text, resume previews and labels.

### Hierarchy
- **Display** (DM Serif Display, 400, 3rem–3.6rem, line-height 1.08): Landing hero and section headings.
- **Headline** (Public Sans, 600, 1.5rem–1.875rem): Page titles such as Dashboard and Writing Assistant.
- **Title** (Public Sans, 600, 1rem–1.125rem): Card titles and section headers in the editor.
- **Body** (Public Sans, 400, 0.875rem–1rem, line-height 1.5): Paragraphs, descriptions, form values.
- **Label** (Public Sans, 500–600, 0.75rem–0.875rem): Buttons, metadata, timestamps and status text. Do not go below 12px for UI text.

## Layout

- Content is centered with a maximum width of 1152px (`max-w-6xl`) on the landing and 1400px on the preview page.
- The editor uses two panes on large screens: editing controls on the left and a scaled A4 preview on the right. On small screens they stack.
- The preview page uses a two-column grid on large screens (preview and a 320px sidebar). The preview column scrolls inside the viewport height on desktop.
- Sections use generous vertical rhythm: 80px (`py-20`) on the landing page, 16–24px inside panels.
- Breakpoints follow Tailwind defaults: `sm` 640px, `md` 768px, `lg` 1024px.

## Elevation & Depth

Surfaces are flat and separated by 1px warm-gray borders. Shadows are small and soft, used only on cards and menus to lift them slightly above the page.

**Shadow Vocabulary**
- `shadow-sm` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`): Cards at rest.
- `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): Card hover and floating badges.
- `shadow-lg` / `shadow-xl` (`0 10px 15px -3px rgb(0 0 0 / 0.1)` / `0 20px 25px -5px rgb(0 0 0 / 0.1)`): Menus, modals and the template preview on the landing page.

## Shapes

- Cards and panels use 12px corners (`rounded-xl`).
- Buttons, inputs and menus use 8px corners (`rounded-lg`).
- Modals and large callouts use 16px corners (`rounded-2xl`).
- Pills (`rounded-full`) are reserved for badges, tags, avatars and the score badge.
- Borders are 1px and use `Rule` (`#e4e1d8`).

## Components

### Buttons
Compact, flat, and clearly weighted. Primary buttons use Deep Teal with white text; secondary buttons use the light Rule surface with ink text; ghost buttons have no fill until hover; danger buttons use Danger red. All buttons use `rounded-lg`, `text-sm` (or `text-base` for large), medium weight, and a visible 2px focus ring offset from the surface.

### Cards
White surface, 1px Rule border, 12px corners, 24px padding and a small shadow. A hover state lifts the shadow slightly and strengthens the border. Previews inside dashboard cards run flush to the card's top edge so a card does not sit inside another card.

### Inputs
White surface, 1px Rule border, 8px corners, 10px by 12px padding, Ink text and `Ink Soft` placeholder. Focus uses a 2px Deep Teal ring with no border color change.

### Navigation
A sticky solid Paper header with a 1px bottom Rule. The logo is a solid Deep Teal square with a white document icon. Nav links use Ink Muted text and switch to Ink with a subtle background on hover.

### A4 Resume Preview
A fixed 794px-wide white page with a minimum height of 1123px, scaled to fit its container with CSS transform. Four templates (Minimal, Modern, Creative, Executive) share theme metrics for font size, spacing and accent color. Each template uses its own accent for headings and highlights and keeps body text at `#374151` or darker.

### Resume Strength Score
A compact ring (80px, 8px stroke) on a `#e4e1d8` track, with the score in the center, a status label in the score color, and a checklist of passed and missing items. Colors come from the Status palette only.

## Do's and Don'ts

### Do:
- **Do** use `Deep Teal` (`#1f6f5c`) for primary actions, focus rings and active states.
- **Do** keep page backgrounds on `Paper` (`#f5f4f0`) or `Paper Deep` (`#ebe9e2`) and surfaces white (`#ffffff`).
- **Do** use `Ink Faint` (`#6b665c`) or darker for any text, including helper text and timestamps.
- **Do** wrap body copy in a readable width (`max-w-lg` to `max-w-3xl`) and let paragraphs use `text-wrap: pretty`.
- **Do** use `rounded-lg` for controls and `rounded-xl` for cards.
- **Do** show real resume previews and real export output.

### Don't:
- **Don't** use purple, violet or cyan as an interface accent color; the palette key is `brand`, not `purple`.
- **Don't** use icon tiles stacked above headings in feature grids; place icons inline beside the heading.
- **Don't** nest a card inside another card; make thumbnails flush with their card or use plain rows.
- **Don't** use decorative gradients, glow shadows, glass blur or bounce animations.
- **Don't** use one-sided accent borders on rounded controls.
- **Don't** use text below 12px for UI copy or below 11px for labels.
