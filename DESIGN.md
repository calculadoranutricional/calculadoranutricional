---
version: alpha
name: Calculadora Nutricional
description: >-
  Clinical-grade yet approachable dual-scheme nutrition tracking and 51-nutrient
  biochemical analysis design system, anchored by a four-spectrum meal accent
  palette, flat tonal hierarchy, tabular telemetry typography, and GPU-composited
  mobile drawers.
colors:
  primary: "#4285f4"
  secondary: "#34a853"
  tertiary: "#ea4335"
  light-background: "#ffffff"
  light-surface: "#f5f6f8"
  light-surface-alt: "#eceff3"
  light-card: "#ffffff"
  light-menu-background: "#ffffff"
  light-hover: "#f1f3f4"
  light-title: "#545961"
  light-app-title: "#000000"
  light-text: "#5f6368"
  light-text-secondary: "#70757d"
  light-table-header: "#e5e9ef"
  light-table-category: "#eef1f5"
  light-table-subcategory: "#f6f8fa"
  light-ow-architecture: "#1a73e8"
  light-ow-testing: "#9334e6"
  dark-primary: "#8ab4f8"
  dark-secondary: "#81c995"
  dark-accent-blue: "#8ab4f8"
  dark-accent-red: "#f28b82"
  dark-accent-yellow: "#fdd663"
  dark-accent-green: "#81c995"
  dark-background: "#1f1f1f"
  dark-surface: "#2c2c2c"
  dark-surface-alt: "#363636"
  dark-card: "#2c2c2c"
  dark-menu-background: "#1f1f1f"
  dark-hover: "#383838"
  dark-title: "#ffffff"
  dark-app-title: "#ffffff"
  dark-text: "#e0e0e0"
  dark-text-secondary: "#a8a8a8"
  dark-table-header: "#3a3a3a"
  dark-table-category: "#303030"
  dark-table-subcategory: "#262626"
  dark-ow-architecture: "#669df6"
  dark-ow-operations: "#f6a35e"
  dark-ow-testing: "#c58af9"
  dark-nw-sistema: "#4db6ac"
typography:
  app-title:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.25
  card-title:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.25
  primary-kpi:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.5px
    fontFeature: '"tnum" 1'
  modal-bar-title:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.25
  detail-heading:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.3
  wiki-h1:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 1.32rem
    fontWeight: 700
    lineHeight: 1.25
  wiki-h2:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 1.06rem
    fontWeight: 700
    lineHeight: 1.3
  wiki-h3:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 0.94rem
    fontWeight: 600
    lineHeight: 1.35
  alert-title:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 14.5px
    fontWeight: 700
    lineHeight: 1.3
  body-nav:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  kpi-target:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
  table-body:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 0.8rem
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: '"tnum" 1'
  badge-label:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.4px
    fontFeature: '"tnum" 1'
  micro-label:
    fontFamily: '"Google Sans Flex", sans-serif'
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.4px
  mono-code:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace'
    fontSize: 0.82rem
    fontWeight: 400
    lineHeight: 1.5
  icon-ui:
    fontFamily: '"Material Symbols Outlined"'
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1
    fontVariation: '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24'
spacing:
  unit: 4px
  header-height: 52px
  container-max-width: 1200px
  detail-max-width: 760px
  main-gap: 14px
  compact-gap: 10px
  card-padding-y: 12px
  card-padding-x: 14px
  page-bottom-buffer: 88px
rounded:
  sm: 6px
  md: 8px
  control: 10px
  dark-icon-button: 10px
  card: 12px
  section: 14px
  sidebar-avatar-preview: 16px
  avatar-preview: 18px
  pill: 999px
components:
  app-header-light:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-app-title}"
    typography: "{typography.app-title}"
    height: 52px
  app-header-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-app-title}"
    typography: "{typography.app-title}"
    height: 52px
  meal-card-light:
    backgroundColor: "{colors.light-card}"
    textColor: "{colors.light-title}"
    typography: "{typography.card-title}"
    rounded: "{rounded.card}"
    padding: 14px
  meal-card-dark:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-title}"
    typography: "{typography.card-title}"
    rounded: "{rounded.card}"
    padding: 14px
  input-surface-light:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-text}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.card}"
    padding: 10px
  input-surface-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-text}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.card}"
    padding: 10px
  table-header-light:
    backgroundColor: "{colors.light-table-header}"
    textColor: "{colors.light-title}"
    typography: "{typography.table-body}"
    padding: 8px
  table-header-dark:
    backgroundColor: "{colors.dark-table-header}"
    textColor: "{colors.dark-title}"
    typography: "{typography.table-body}"
    padding: 8px
  table-category-light:
    backgroundColor: "{colors.light-table-category}"
    textColor: "{colors.light-title}"
    typography: "{typography.table-body}"
    padding: 8px
  table-category-dark:
    backgroundColor: "{colors.dark-table-category}"
    textColor: "{colors.dark-title}"
    typography: "{typography.table-body}"
    padding: 8px
  table-subcategory-light:
    backgroundColor: "{colors.light-table-subcategory}"
    textColor: "{colors.light-title}"
    typography: "{typography.badge-label}"
    padding: 6px
  table-subcategory-dark:
    backgroundColor: "{colors.dark-table-subcategory}"
    textColor: "{colors.dark-text-secondary}"
    typography: "{typography.badge-label}"
    padding: 6px
  sidebar-nav-item-light:
    backgroundColor: "{colors.light-menu-background}"
    textColor: "{colors.light-text}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.md}"
    padding: 8px
  sidebar-nav-item-light-hover:
    backgroundColor: "{colors.light-hover}"
    textColor: "{colors.light-title}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.md}"
    padding: 8px
  sidebar-nav-item-dark:
    backgroundColor: "{colors.dark-menu-background}"
    textColor: "{colors.dark-text}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.md}"
    padding: 8px
  sidebar-nav-item-dark-hover:
    backgroundColor: "{colors.dark-hover}"
    textColor: "{colors.dark-title}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.md}"
    padding: 8px
  chip-alt-light:
    backgroundColor: "{colors.light-surface-alt}"
    textColor: "{colors.light-title}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.md}"
    padding: 6px
  chip-alt-dark:
    backgroundColor: "{colors.dark-surface-alt}"
    textColor: "{colors.dark-title}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.md}"
    padding: 6px
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-background}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.control}"
    padding: 10px
  button-secondary-dark:
    backgroundColor: "{colors.dark-secondary}"
    textColor: "{colors.dark-background}"
    typography: "{typography.body-nav}"
    rounded: "{rounded.control}"
    padding: 10px
  badge-accent-dark-red:
    backgroundColor: "{colors.dark-accent-red}"
    textColor: "{colors.dark-background}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.control}"
    padding: 6px
  badge-accent-dark-yellow:
    backgroundColor: "{colors.dark-accent-yellow}"
    textColor: "{colors.dark-background}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.control}"
    padding: 6px
  badge-accent-dark-green:
    backgroundColor: "{colors.dark-accent-green}"
    textColor: "{colors.dark-background}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.control}"
    padding: 6px
  badge-accent-dark-blue:
    backgroundColor: "{colors.dark-accent-blue}"
    textColor: "{colors.dark-background}"
    typography: "{typography.badge-label}"
    rounded: "{rounded.control}"
    padding: 6px
  micro-label-light:
    backgroundColor: "{colors.light-card}"
    textColor: "{colors.light-text-secondary}"
    typography: "{typography.micro-label}"
    padding: 4px
  wiki-domain-arch-light:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-ow-architecture}"
    typography: "{typography.badge-label}"
    padding: 4px
  wiki-domain-testing-light:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-ow-testing}"
    typography: "{typography.badge-label}"
    padding: 4px
  wiki-domain-arch-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-ow-architecture}"
    typography: "{typography.badge-label}"
    padding: 4px
  wiki-domain-ops-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-ow-operations}"
    typography: "{typography.badge-label}"
    padding: 4px
  wiki-domain-testing-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-ow-testing}"
    typography: "{typography.badge-label}"
    padding: 4px
  wiki-domain-sistema-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-nw-sistema}"
    typography: "{typography.badge-label}"
    padding: 4px
---

# Design System — Calculadora Nutricional

## Overview

**Calculadora Nutricional** is a responsive, dual-scheme web application designed for everyday meal logging and clinical-precision analysis across **51 biochemical nutrients** (50 editable composition values backed by DRI/WHO/EFSA references plus auto-computed `Sólidos totales`). Its aesthetic blends crisp, flat tonal cards with high-contrast data tables, chromatic meal coding, and low-friction mobile ergonomics.

### Design Philosophy
- **Flat Tonal Hierarchy over Heavy Shadows:** Cards, inputs, and nutrition tables rely on subtle `1px–2px` borders and surface stepping (`--bg` → `--surface` → `--surface-alt`) rather than drop-shadow clutter. Shadows appear exclusively on transient floating layers (floating action docks, Material datepicker overlays, alert dialogs, popovers, tone pickers, and mobile drawer edges).
- **Four-Spectrum Semantic Color System:** Four core chromatic tokens drive every meal card, macronutrient indicator, donut chart segment, VDR% status evaluation, and multi-gradient summary accent without decorative noise.
- **Data Precision First:** All nutritional readouts, progress indicators, percentage badges, birth dates, and spreadsheet-style cells enforce `font-variant-numeric: tabular-nums` so numbers align cleanly across columns and rapid real-time recalculations.
- **Mobile-First Ergonomics, Desktop Rail Clarity:** On viewports `< 768px`, the workspace collapses into edge-swipeable GPU-composited drawers (`290px` partial / `100dvw` expanded) and coarse-pointer `44px` minimum tap targets; at `>= 768px`, both sidebars lock into symmetrical side rails flanking a centered 2-column dashboard (`max-width: 1200px`).

---

## Colors

The system adapts automatically to OS preference via `<meta name="color-scheme" content="light dark">`, CSS `light-dark(...)`, and a `@media (prefers-color-scheme: dark)` fallback.

### 1. Core Brand & Meal Spectrum

| Token | Descriptive Name | Light Mode | Dark Mode | Semantic Role |
| :--- | :--- | :--- | :--- | :--- |
| `--blue` | **Clinical Cobalt** | `#4285f4` | `#8ab4f8` | **Desayuno** card (`bakery_dining`), Energía kcal key & donut slice, active profile ring, save button fill, Wiki focus highlights |
| `--red` | **Coral Crimson** | `#ea4335` | `#f28b82` | **Almuerzo** card (`restaurant`), Proteínas key & donut slice, destructive actions, >10% VDR deviation or >100% limit exceeded |
| `--yellow` | **Solar Amber** | `#fbbc04` | `#fdd663` | **Merienda** card (`coffee`), Carbohidratos key & donut slice, moderate 5–10% VDR deviation or 90–100% limit warning |
| `--green` | **Vitality Emerald** | `#34a853` | `#81c995` | **Cena** card (`dark_mode`), Grasas totales key & donut slice, optimal ±5% VDR target / ≤90% limit / 100% macro distribution, success toast icon |

### 2. Neutral Surfaces & Typography Ink

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#ffffff` | `#1f1f1f` | Root viewport canvas, sticky headers, full-page overlays |
| `--menu-bg` | `#ffffff` | `#1f1f1f` | Left & right sidebars / mobile drawers |
| `--menu-border` | `#d9dde2` | `#383838` | Sidebar divider borders (`border-right` / `border-left`) |
| `--card-bg` | `#ffffff` | `#2c2c2c` | Meal cards, `.seccion-card` containers, Material datepicker card surface, dialogs, toasts, docks |
| `--surface` | `#f5f6f8` | `#2c2c2c` | Inputs, nested presets boxes, Wiki sidebar & toolbars, code blocks |
| `--surface-alt` | `#eceff3` | `#363636` | Elevated subtle chips, Wiki code language bars |
| `--hover-bg` | `#f1f3f4` | `#383838` | Hover states across buttons, table rows, sidebar items, suggestions |
| `--app-title-color` | `#000000` | `#ffffff` | Primary `<h1>` title in top sticky bar |
| `--title-color` | `#545961` | `#ffffff` | Card `<h2>`, section titles, active control text, table `<th>` & values |
| `--text` | `#5f6368` | `#e0e0e0` | Body copy, Markdown prose, nutrient cell values |
| `--text-secondary` | `#70757d` | `#a8a8a8` | Placeholders, uppercase micro-labels, `/ target` units, icons, sub-captions |
| `--border` | `#dadfe6` | `#474747` | Hairline `1px` and `1.5px` dividers, table cells, inputs, buttons |

### 3. Table Tonal Banding

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--th-bg` | `#e5e9ef` | `#3a3a3a` | Table column header cells (`<thead> th`) |
| `--cat-bg` | `#eef1f5` | `#303030` | Collapsible nutrient sub-table category rows (`.tabla-categoria`) |
| `--subcat-bg` | `#f6f8fa` | `#262626` | Nested biochemical subgroup headers (`.tabla-subcategoria`) |
| `--cell-bg` | `var(--bg)` | `var(--bg)` | Standard table body cell background |

### 4. Angular Material 3 Datepicker Mapping (`html --mat-sys-*`)

`src/styles.css` imports `@angular/cdk/overlay-prebuilt.css` and `@angular/material/prebuilt-themes/azure-blue.css`, then binds 18 `--mat-sys-*` Material tokens onto `html` so the Spanish multi-year birth-date picker seamlessly mirrors app light/dark polarity (`--mat-sys-surface: var(--card-bg)`, `--mat-sys-surface-container: var(--surface)`, `--mat-sys-on-surface: var(--title-color)`, `--mat-sys-on-surface-variant: var(--text-secondary)`, `--mat-sys-primary: var(--blue)`, `--mat-sys-on-primary: var(--bg)`, `--mat-sys-primary-container: color-mix(in srgb, var(--blue) 16%, var(--card-bg))`, `--mat-sys-outline: var(--border)`, `--mat-sys-error: var(--red)`, `"Google Sans Flex", sans-serif`).

### 5. Gradients & Tinted Accents

- **Spectrum Horizontal Gradient (`--app-gradient`):** `linear-gradient(90deg, var(--blue), var(--red), var(--yellow), var(--green))` — used on the `Resumen Total` card border (`6px` top accent / `2px` frame) and `.seccion-card.meal-accent-multi` detail/profile cards (`4px` top accent transitioning to `--border`).
- **Diagonal Icon Gradient (`--app-icon-gradient`):** `linear-gradient(135deg, var(--blue) 15%, var(--red) 40%, var(--yellow) 65%, var(--green) 88%)` — applied via `background-clip: text` on `.google-gradient` (`Resumen Total` dashboard card `#card-total` `fact_check` icon, `SettingsModal`, and `EmojiPicker` headers; `.seccion-card.meal-accent-multi .seccion-meal-icon:not(.google-gradient)` and `#total-page` icons use neutral `--text-secondary`).
- **Card Icon Tints (10% Alpha):** Blue `rgba(66, 133, 244, 0.1)`, Red `rgba(234, 67, 53, 0.1)`, Yellow `rgba(251, 188, 4, 0.1)`, Green `rgba(52, 168, 83, 0.1)`, Neutral `rgba(128, 128, 128, 0.1)` (progress track `0.2`).

### 6. Wiki de código Knowledge Graph Domain Colors

| Domain | CSS Variable | Light | Dark |
| :--- | :--- | :--- | :--- |
| Overview (`overview`) | `--ow-overview` | `var(--blue)` (`#4285f4`) | `var(--blue)` (`#8ab4f8`) |
| Quickstart (`quickstart`) | `--ow-quickstart` | `var(--green)` (`#34a853`) | `var(--green)` (`#81c995`) |
| Architecture (`architecture`) | `--ow-architecture` | `#1a73e8` | `#669df6` |
| Concept (`concept`) | `--ow-concept` | `var(--green)` (`#34a853`) | `var(--green)` (`#81c995`) |
| Workflow (`workflow`) | `--ow-workflow` | `var(--yellow)` (`#fbbc04`) | `var(--yellow)` (`#fdd663`) |
| Operations (`operations`) | `--ow-operations` | `#e37400` | `#f6a35e` |
| Integration (`integration`) | `--ow-integration` | `var(--red)` (`#ea4335`) | `var(--red)` (`#f28b82`) |
| Testing (`testing`) | `--ow-testing` | `#9334e6` | `#c58af9` |

### 7. NutriWiki Curriculum Domain Colors

| Domain | CSS Variable | Light | Dark |
| :--- | :--- | :--- | :--- |
| Curriculum (`Curriculum`) | `--nw-curriculum` | `var(--blue)` (`#4285f4`) | `var(--blue)` (`#8ab4f8`) |
| Tabla y Unidades (`Tabla`) | `--nw-tabla` | `#1a73e8` | `#669df6` |
| Nutriente (`Nutriente`) | `--nw-nutriente` | `var(--green)` (`#34a853`) | `var(--green)` (`#81c995`) |
| Compuesto Bioactivo (`Bioactivo`) | `--nw-bioactivo` | `#e37400` | `#f6a35e` |
| Fisiología / Sistema (`Sistema`) | `--nw-sistema` | `#00897b` | `#4db6ac` |
| Ciclo Vital (`CicloVital`) | `--nw-ciclo` | `#9334e6` | `#c58af9` |
| Patología / Riesgo (`Patologia`) | `--nw-patologia` | `var(--red)` (`#ea4335`) | `var(--red)` (`#f28b82`) |

---

## Typography

### Font Stacks
- **Primary UI & Data:** `"Google Sans Flex", sans-serif` (weights `100`–`900` variable font loaded locally and offline via `/assets/fonts/google-sans-flex-*.woff2`; `600` used for interactive labels, table inputs, profile names, and navigation states).
- **Emoji Avatar & Rain Stack:** `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif` (used for `.sidebar-perfil-item`, `.perfil-avatar .emoji`, `#lista-emojis`, `#sidebar-lista-emojis`, `.tone-picker`, `#lluvia-emojis`, `#trash-bin`, `#sidebar-trash-bin`).
- **Technical Monospace (Wiki de código):** `ui-monospace, SFMono-Regular, Menlo, monospace`.
- **Icons:** `"Material Symbols Outlined"` (`opsz 24, wght 400, FILL 0, GRAD 0`) loaded locally and offline via `/assets/fonts/material-symbols-outlined.woff2`, rendered exclusively as `<span class="material-symbols-outlined" aria-hidden="true">icon_name</span>`.

### Type Scale & Hierarchy

| Role | Element / Selector | Size | Weight | Line Height | Letter Spacing | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **App Bar Title** | `.header-content h1` | `17px` | `700` | `normal` | `normal` | Centered, single-line ellipsis, `--app-title-color` |
| **Card Title** | `.card h2` | `17px` | `700` | `normal` | `normal` | Left-aligned, `--title-color` |
| **Primary KPI** | `.kcal-number` | `18px` | `700` | `1` | `-0.5px` | `tabular-nums`, `--title-color` |
| **Modal Bar Title** | `.barra h2.barra-titulo`, `.barra h3` | `16px` | `700` | `normal` | `normal` | Centered (`max-width: calc(100% - 104px)`) |
| **Detail Section Heading** | `.full-page-body h3` / `h4, h5` | `15px` / `14px` | `700` | `normal` | `normal` | Centered over sub-sections |
| **Wiki Doc H1 / H2 / H3** | `.ow-md-h1` / `.ow-md-h2` / `.ow-md-h3` | `1.32rem` / `1.06rem` / `0.94rem` | `700` / `700` / `600` | `1.25` (H1) | `normal` | Markdown reader hierarchy |
| **Alert Dialog Title** | `.alerta-titulo` | `14.5px` | `700` | `1.3` | `normal` | `--title-color` |
| **Navigation & Input Body** | `.menu-item`, `.custom-food-input` | `14px` / `0.84rem` | `400–600` | `1.45` | `normal` | Active `.menu-item` uses `600` |
| **KPI Target & Macro Value** | `.kcal-target`, `.summary-item strong` | `13px` | `500` / `700` | `normal` | `normal` | `tabular-nums` (`11.5px` at `768–999px`) |
| **Table Body & Form Controls** | `table:not(.mat-calendar-table)`, `.select-categorias`, `.input-buscador` | `0.78rem–0.8rem` | `400–700` | `1.35–1.5` | `normal` | Headers `700`, numeric inputs `600`, `tabular-nums` |
| **VDR Badge & Section Header** | `.percentage`, `.menu-section-title`, `.seccion-card-title` | `11px` | `500–700` | `normal` | `0.4–0.5px` | Section titles use `uppercase` |
| **Macro Legend Label** | `.summary-label` | `10px` | `400` | `normal` | `0.4px` | `uppercase` (`9px` at `768–999px`) |

### Numeric & Text Rules
- **Tabular Figures:** Apply `font-variant-numeric: tabular-nums` to all KPI readouts, targets, table cells, numeric inputs, distribution totals, VDR% badges, `.sidebar-profile-input-date` / `.sidebar-profile-metric-input`, and Wiki zoom/page counts.
- **No Unintended Text Selection:** `body` sets `user-select: none` to support touch drag/swipe gestures without accidental highlights; `input`, `textarea`, `.editor-search-input`, `.custom-food-input`, and Wiki reader prose explicitly restore `user-select: text`.

---

## Layout

### Viewport & Shell Topology
- **Sticky Top Header (`.main-content > header` & `.barra`):** Fixed `52px` height, `padding: 0 12px`, `background: var(--bg)`. Centers the plain app `<h1>` title (`store.tituloCalculadora()`: active profile name or `"Calculadora Nutricional"` in ghost mode) flanked on mobile (`< 768px`) by `34×34px` left/right panel toggles. Modal/page `.barra` overlays use the identical `52px` bar with left `cerrar` (`close`) button, centered title, and optional right action (`btn-guardar-icono` or `pie_chart`).
- **Desktop Dual-Rail Frame (`>= 768px`):**
  - Left `#sidebar` and right `#rightSidebar` lock persistently at `width: clamp(190px, 16vw, 220px)` (`180px` specifically in `768px–999px` to prevent main-column compression).
  - `.main-content` shifts via `margin-left` and `margin-right` matching the rail width; drawer toggle icons (`#openSidebar`, `#openRightSidebar`) and mobile overlays hide.
- **Dashboard Grid (`main`):**
  - `max-width: 1200px`, `margin: 14px auto 0 auto`, `padding: 0 14px 88px 14px`, `gap: 14px` (tightened to `10px` gap & padding at `768px–999px`).
  - Mobile (`< 640px`): single-column stack of the 4 meal cards (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`), plus the 5th `Resumen Total` card when `>= 2` meals contain logged foods.
  - Tablet/Desktop (`>= 640px`): `grid-template-columns: repeat(2, 1fr)`; `app-total-section.full` spans `grid-column: 1 / -1` across the full width beneath the 2×2 meal grid.
- **Detail & Modal Reading Column (`.full-page-body`):**
  - Centered column `max-width: 760px`, `padding: 14px 16px 48px 16px` (`padding-bottom: 84px` when floating save docks are active).

### Responsive Breakpoints Summary

| Breakpoint | Rule / Context | Layout Behavior |
| :--- | :--- | :--- |
| `<= 520px` | `.vdr-ref-pal-grid` (`VdrPanel`) | NASEM 2023 PAL selector buttons stack from 4 columns into 2 columns (2×2 grid) |
| `>= 560px` | `.custom-food-form-grid`, `.custom-food-form-subgrid`, `.vdr-ref-grid`, `.vdr-ref-anthro-grid` | Name + portion and VDR reference selector grids expand into aligned 2-column layouts |
| `>= 640px` | `main` (`<= 640px` Wiki modal bar) | Meal cards switch from 1 column to 2 columns; `#card-total` spans full row |
| `<= 767px` | `BirthDatePicker` & `.sidebar-lista-usuarios` | Enables Material `[touchUi]` dialog mode; sidebar profile strip uses 4-up dynamic `--sidebar-profile-width` (`<= 290px` partial drawer) |
| `>= 768px` | App shell | Left & right drawers convert into fixed side rails (`190–220px`) |
| `768px–999px` | Compact desktop | Sidebars tighten to `180px`; card padding (`10px`) & macro text scale down |
| `<= 900px` | `.ow-header-summary` | Hides Wiki page/edge count badge in modal header |
| `<= 1099px` | `.ow-workspace` | Wiki modal switches from 3-pane desktop (`256px / 1.15fr / 0.95fr`) to single-pane mobile tabs (`Grafo | Documento | Páginas`) |
| `@container (width < 500px)` | `.ow-table-wrap` | Wiki Markdown tables transform into stacked vertical key-value cards with `data-label` prefixes |
| `(pointer: coarse)` | Touch devices | Minimum `44×44px` hit areas on buttons/options; `34px` icon buttons gain `-7px` `::after` hit expansion; datepicker trigger/clear buttons scale to `30×30px` |

---

## Elevation & Depth

Calculadora Nutricional uses a **flat, border-defined surface model** rather than stacked drop shadows. Depth is communicated strictly through surface value, border contrast, and explicit `z-index` layering.

### Surface & Shadow Rules
- **Static Surfaces (`box-shadow: none`):** Meal cards (`.card`), section cards (`.seccion-card`), tables, form inputs, and sidebars have **no ambient shadow**. Separation comes from `1px solid var(--border)` (`1.5px` on selects/profile cards; `2px` color border with `6px` top bar on meal cards).
- **Floating Interactive Layers:**
  - Floating Manual Editor / Custom Food Docks: `--dock-shadow` (`0 4px 16px rgba(0, 0, 0, 0.1)` light / `0 6px 20px rgba(0, 0, 0, 0.36)` dark).
  - Angular Material Datepicker Popup/Dialog (`.nutri-mat-datepicker-panel .mat-datepicker-content`, `.mat-datepicker-dialog .mat-mdc-dialog-surface`): `1px solid var(--border)`, `14px` radius, `var(--dock-shadow)`.
  - Native `<dialog id="alerta-modal">`: `0 12px 28px rgba(0, 0, 0, 0.18)` over `rgba(0, 0, 0, 0.45)` `::backdrop`.
  - `#toast` Popover: `light-dark(0 6px 20px rgba(0, 0, 0, 0.12), 0 8px 24px rgba(0, 0, 0, 0.42))` + `1px` frosted border and `blur(12px)` backdrop.
  - Skin Tone Picker (`.tone-picker`): `0 8px 24px rgba(0, 0, 0, 0.2)`.
  - Mobile Drawer Edge Shadow: `18px`-wide linear gradient (`rgba(0, 0, 0, 0.24)` → `transparent`) rendered on a dedicated GPU layer (`#sidebarShadow`, `#rightSidebarShadow`).
  - Active Profile Card Ring (`#lista-usuarios .perfil-card.active`, `#sidebar-lista-usuarios .sidebar-perfil-item.active`): `inset 0 0 0 1px var(--blue)` + `border-color: var(--blue)`.

### Z-Index Stacking Hierarchy

| Layer | Selector | `z-index` |
| :--- | :--- | :--- |
| Overlay Sticky Sub-bar | `.full-page-overlay .barra` | `10` |
| Local Search Suggestions | `.sugerencias-lista` | `30` (within page stack) |
| Top Sticky Header | `.main-content > header` | `100` |
| Main Workspace Canvas (mobile) | `.main-content` | `1200` (`auto` at `>= 768px`) |
| Celebration Emoji Rain | `#lluvia-emojis` | `1300` |
| Drawer Backdrop Dimmer | `#overlay.drawer-overlay` | `1350` (`rgba(0,0,0,0.5)`) |
| Drawer Edge Gradient | `#sidebarShadow`, `#rightSidebarShadow` | `1390` |
| Left & Right Drawers | `#sidebar`, `#rightSidebar` | `1400` |
| Meal & Total Full-Page Overlays | `.full-page-overlay` (`app-meal-page`, `app-total-page`) | `1550` |
| Manual Editor Floating Dock | `.editor-floating-dock` | `1580` |
| Fullscreen Panels & Modals | `#panel`, `#panel2`, `#settings`, `#custom-food`, `#custom-meal`, `#openwiki` | `1600` |
| Custom Food Floating Dock | `.editor-floating-dock.custom-food-floating-dock` | `1620` |
| Legal, Privacy & Sources Modal | `#legal-modal` (`.legal-overlay`) | `1630` |
| Profile Drag Trash Bin | `#sidebar-trash-bin` | `1650` |
| Emoji Skin-Tone Popover | `.tone-picker` | `1700` |
| Angular Material Datepicker Overlay | `.cdk-overlay-container` | `1750` |
| Gemini Live Voice FAB & Live Dock | `.voice-fab-root` | `1760` |
| Native Alert Modal | `dialog#alerta-modal` | `2000` |
| Global Notification Toast | `.toast-region` / `#toast` (`popover="manual"`) | `2050` |

---

## Shapes

| Element / Component | Border Radius | Border / Stroke Pattern |
| :--- | :--- | :--- |
| **Section Cards, Profile Cards & Material Pickers** | `14px` | `.seccion-card` (`1px solid var(--border)` + optional `4px` colored top border), `.nutri-mat-datepicker-panel`, `#alerta-modal .alerta-contenido`, `.perfil-card` (`1.5px`), `.editor-search-empty` |
| **Meal Summary Cards** | `12px` | `.card`: `2px solid var(--blue/red/yellow/green)` with `border-top-width: 6px`; `.card.multi` uses dual-layer `padding-box` / `border-box` spectrum border |
| **Inputs, Selects, Tables, Docks, Toasts** | `12px` | `1px solid var(--border)` (inputs/tables/docks/toasts); `1.5px solid var(--border)` (`.select-categorias`, `.custom-food-input`, `.vista-toggle-bar button`, `.btn-compartir`, `.btn-secundario`) |
| **Icon Containers, Badges, Sidebar Inputs** | `10px` | `.card-icon` (`34×34px`), `.percentage`, `.vdr-ref-seg-btn`, `.custom-food-icon-btn`, `.sidebar-profile-input`, `.sidebar-profile-btn`, `.editor-dock-btn-apply/clear` |
| **Header & Toolbar Icon Buttons (`34×34px`)** | `12px` (light) / `10px` (`30%` CSS) (dark) | `.icon-button`, `.cerrar`, `.btn-guardar-icono`: `1px solid var(--border)` + `12px` in light mode; borderless `--card-bg` squircle (`30%` ≈ `10px` at `34px`) in dark mode |
| **Compact Nav & Filter Controls** | `8px` | `.menu-item`, `.ow-filter-btn`, `.ow-carousel-nav`, `.ow-icon-ctrl`, `.ow-zoom-readout`, `.toast-cerrar` |
| **Progress Tracks, Code Tags & Date Icon Buttons** | `6px` | `.main-progress` (`height: 8px`), `.ow-tag-code`, `.sidebar-date-icon-btn`, `.sidebar-date-clear-btn` |
| **Checkboxes & Legend Swatches** | `5px` / `2px` | `.compartir-opcion input[type='checkbox']` (`5px`), `.color-key` (`8×8px`, `2px`) |
| **Wiki Domain Dots & Graph Nodes** | `999px` / SVG `<circle>` | `.ow-type-dot` (`9×9px` circle); SVG nodes (`r` scaled by degree with `2.2px` `--bg` stroke & halo) |
| **Avatar Preview Tiles** | `16px` / `18px` | `.sidebar-avatar-preview` (`60×60px`, `16px`), `.editor-avatar-preview` (`88×88px`, `18px`) in `--surface` |

---

## Motion & Micro-interaction

### Motion Principles
Motion communicates spatial continuity (sliding drawers, keyboard-aware docks, collapsible tables, physical force graphs) and strictly respects `@media (prefers-reduced-motion: reduce)`, which sets `transition: none`, stops SVG edge particle animations, and disables smooth reveals.

### Key Animation & Interaction Specs
- **GPU-Composited 3-State Mobile Drawers (`DrawerController`):**
  - Animates `#sidebar`, `#rightSidebar`, `#envoltorio` (`main-content`), `#sidebarShadow`, `#rightSidebarShadow`, `#overlay`, and `.right-summary-row strong` strictly via `transform: translateX(...)` and `opacity` (never animating `width`, preventing layout thrashing).
  - Three resting states: `0` (closed), `1` (partial `290px` rail), `2` (full `100dvw` drawer).
  - Release spring: `0.25s cubic-bezier(0.22, 1, 0.36, 1)`; real-time pointer tracking adjusts `--sidebar-profile-width` continuously on `< 768px` with `touch-action: pan-y`.
- **Keyboard-Aware Floating Docks:**
  - `.editor-floating-dock` translates upward using `window.visualViewport` delta when soft keyboards raise (`offset > 60px`), transitioning over `transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.15s ease`.
- **Progress Bars & Donut Chart:**
  - Horizontal `.prog-bar` segments animate width changes via `width 0.25s ease`.
  - `Chart.js` doughnut chart (`DonutChart`) renders at `-90°` top start, `68%` cutout, `duration: 0` on initial mount and `400ms` smooth transitions on subsequent updates or legend slice toggles.
- **Native Top-Layer Transitions (`@starting-style` + `allow-discrete`):**
  - `dialog#alerta-modal` and `#toast` (`popover="manual"`) enter/exit with `0.16s ease` opacity and `6px`/`-10px` vertical translateY motion.
- **Sortable Profile Reordering & Trash Drop (`LeftSidebar`):**
  - Powered by `SortableJS` (`animation: 300`, touch `delay: 100`, `delayOnTouchOnly: true`). Dragging activates the centered trash target (`#sidebar-trash-bin`, `z-index: 1650`) and smooth edge auto-scrolling (`profile-drag.utils.ts`).
- **Celebratory Emoji Rain (`EmojiRain`):**
  - Triggered when all 4 meals contain logged foods (`desbloqueado`): spawns falling emojis on `#lluvia-emojis` (`z-index: 1300`) every `1200ms` capped strictly at **`MAX_EMOJIS_LLUVIA = 20`** items; clicking a falling emoji triggers a pop/burst exit (`140ms`).
- **Wiki Force-Directed Graph & Horizontal Carousel:**
  - SVG physics loop combines center gravity, node Coulomb repulsion, spring edges, velocity damping (`0.84`), and animated particle pulses traveling along cubic/quadratic Bézier paths (`<path class="ow-edge">`).
  - Domain filter carousel uses `scroll-snap-type: x proximity` with CSS `@property --ow-fade-start/--ow-fade-end` `animation-timeline: scroll(self inline)` edge masks when supported.
- **Find-in-Page Ready Collapsibles:**
  - Collapsible `.seccion-card` and Markdown accordion bodies use HTML `hidden="until-found"` with `(beforematch)` handlers so browser Ctrl+F searches automatically expand matching nutrient, profile, or documentation sections. *(Note: `<tr>` elements keep `.hidden` (`display: none`) rather than `hidden="until-found"` to preserve table layout integrity.)*
- **Voice Choreography Highlights (`VoiceChoreographer`):**
  - `.voice-choreo-highlight` marks controls currently driven by voice (`#sidebar-profile-creator`, inputs, `#sidebar-btn-guardar-perfil`, `#alerta-aceptar`, `#alerta-cancelar`, meal inputs) with `outline: 2px solid var(--blue)`, `outline-offset: 2px`, and subtle `8%` `--blue` tint, timed to `850 ms` and disabled under `@media (prefers-reduced-motion: reduce)`.

---

## Voice & Content Strategy

- **Language & Tone:** Friendly, direct **Spanish (`lang="es"`)** with Rioplatense/Argentine *voseo* in conversational prompts and clear clinical neutrality in tables and metrics.
  - Conversational prompts: *"Ingresá tu comida"*, *"¿Querés cargar este alimento?"*, *"¿Seguro que querés eliminar a..."*.
  - Clinical labels: *"Valores Diarios de Referencia (VDR%)"*, *"Distribución VDR%"*, *"Nutrientes no esenciales"*, *"Macronutrientes"*, *"Micronutrientes"*.
- **Concise Formatting Rules:**
  - **Units & Symbols:** Always explicit (`kcal`, `kJ`, `g`, `mg`, `µg`, `L`, `ml`, `%`). Macro card targets format cleanly as `120 / 2,000 kcal` and `24.5 / 50g`.
  - **Nutrient Descriptions:** Every nutrient name in `NutrientTable` is a clickable button that toggles an inline `.descripcion-nutriente` row explaining its physiological role in plain Spanish.
  - **Error & Validation Copy:**
    - Distribution mismatch warning (`Total incompleto`): highlights live percentage in `--red` whenever the 4 meals do not sum to `100%` and turns `--green` at `100%`.
    - Custom food biochemical guard: prevents saving when sum of macronutrients + water/alcohol/ash exceeds `100 g` per `100 g` reference weight.
    - Non-negative numeric clamp: inputs restrict values to finite non-negative numbers (up to 7 integer digits / `MAX_NUTRIENTE_TOTAL = 9_999_999`) without jarring modal error spam.
- **No Unsolicited AI/System Telemetry Copy:** Zero system logs, mock disclaimers, or extraneous status chatter inside user-facing screens.

---

## Components

### 1. Sticky App Header (`App`)
- Height `52px`, centered plain `<h1>` showing `store.tituloCalculadora()` (active profile name or `"Calculadora Nutricional"` when no human profile is active) without buttons, emojis, or decorative icons (all profile management lives in `LeftSidebar`).
- Mobile (`< 768px`) renders `#openSidebar` (`left_panel_open` / `left_panel_close`) and `#openRightSidebar` (`right_panel_open` / `right_panel_close`).

### 2. Meal Summary Card (`MealSection`) & Total Summary Card (`TotalSection`)
- **Anatomy:** `role="button"` card with `2px` colored frame + `6px` top bar, top `.icon-row` (tinted `34×34px` `.card-icon` + `.percentage` VDR% badge colored via `colorPorcentajeVDR()`), `<h2>` meal title, `.kcal-row` (`key-blue` swatch + `.kcal-number` + `/ target kcal`), `.main-progress` stacked 4-color bar (`--blue` Energía, `--red` Proteínas, `--yellow` Carbos, `--green` Grasas), and 3-column `.summary-grid` with square `8×8px` `.color-key` legends.
- **Meal Variants:** `Desayuno` (`.blue`, `bakery_dining`), `Almuerzo` (`.red`, `restaurant`), `Merienda` (`.yellow`, `coffee`), `Cena` (`.green`, `dark_mode`), `Resumen Total` (`#card-total`, `.card.multi.full`, `fact_check` with `.google-gradient` and 4-color gradient border; rendered conditionally **only** when `>= 2` meals contain logged foods).

### 3. Left & Right Navigation Sidebars (`LeftSidebar`, `RightSidebar`)
- **Left Sidebar (`#sidebar`):**
  - **`Perfiles` section:** Header row (`.menu-section-header-row`) with unstyled `.menu-section-title-action` button `#btn-toggle-vista-perfiles` (`Perfiles`, toggling solo-profile view when a human profile is active without visual button chrome), horizontal scrollable `.sidebar-lista-usuarios` profile strip (`#sidebar-lista-usuarios`) with distinct emoji (`.sidebar-perfil-emoji-btn`, opens main profile view) and name (`.sidebar-perfil-nombre-btn`, toggles inline editor) actions without hover/focus backgrounds or rings, dashed `Crear perfil` tile (`#btn-crear-perfil-sidebar`, plain `+` without hover/active tint), SortableJS drag-to-reorder + `#sidebar-trash-bin` (`z-index: 1650`), and collapsible inline `#sidebar-profile-creator` card (`.sidebar-profile-card.meal-accent-multi`) containing:
    - `60×60px` `#sidebar-avatar-preview` (`16px` radius), `Nombre` input, **`BirthDatePicker` (`<app-birth-date-picker>`)** with Angular Material `startView="multi-year"` calendar (touch dialog `< 768px`, Spanish Monday-first `SpanishBirthDateAdapter`, left `calendar_month` trigger `#sidebar-date-open-material`, right conditional `close` clear `#sidebar-date-clear-material`, min year `1900`, auto-computes `Edad`), 3-col metrics (`Edad`, `Altura (cm)`, `Peso (kg)`), actions (`delete`, `Cancelar`, `save` Guardar with neutral surface styling), and compact `<app-emoji-picker listId="sidebar-lista-emojis" [compact]="true" [sinTarjeta]="true">`.
  - **Navigation sections:** `Comidas` (`bakery_dining`, `restaurant`, `coffee`, `dark_mode`), conditional `Análisis` (`fact_check` `Resumen total`), `Configuración` (`flag` `Objetivos`, `settings` `Ajustes`), and `Documentación` (`hub` `Wiki de código` `#btn-abrir-openwiki` followed directly by `menu_book` `Wiki de Nutrición` `#btn-abrir-nutriwiki`).
- **Right Sidebar (`#rightSidebar`):** `Historial de Comidas` header row (`.menu-section-header-row` where the unstyled `.menu-section-title-action` heading invokes `irAHoy()` without an adjacent button) above `<app-meal-calendar>`, `Valores Diarios (VDR%)` shortcuts (`Distribución VDR%` `pie_chart`, `Personalizar VDR%` `tune`), `Alimentos y comidas` shortcuts (`Crear alimento` `add_circle`, `Crear comida` `restaurant_menu`), followed by `.right-summary-box` (`Metas activas`) showing `Fecha`, `Perfil`, `Energía diaria`, per-meal `%` breakdown, and `Total` (`100%`).

### 4. Full-Page Meal Workspace (`MealPage`) & Total Summary Page (`TotalPage`)
- Fullscreen overlay (`z-index: 1550`) topped by `.barra` (`close` button + `.barra-titulo-con-icono` displaying the corresponding meal accent icon in `MealPage` or neutral `--text-secondary` `fact_check` icon in `TotalPage` alongside active profile name `store.tituloCalculadora()`).
- **MealPage Entry Card (`.seccion-card-carga`, meal accent top border):**
  - Header titled `Nutrientes y Alimentos`, category `<select class="select-categorias">` (21 categories + conditional `Alimentos y comidas` when custom foods or saved meals exist; left `category` icon), and conditional Subcategory `<select>` (`Alimentos` + active meal moments for `Alimentos y comidas` or food subcategory; left `label` icon) wrapped in `<search class="meal-search-group">`.
  - `.fila-comida` combining `.contenedor-buscador` (68% flex, `search` icon, live `.sugerencias-lista` dropdown surfacing both `.sugerencia-comida-btn` composite meals and individual foods) and `.contenedor-peso` (30% flex, `g` unit label; empty weight expands composite meals `1×` and positive weight scales proportionally).
  - Compact scrollable `.lista-comida-scroll` (`max-height: calc(32px * 6)`) whose table first column is titled `Nutriente / Alimento`, showing logged foods/manual nutrients, editable weights, and `.btn-eliminar-item` (`×`) actions.
  - When `items().length > 0`: `.divisor-box` (`undo` `Revertir` | `Dividir entre...` input | `call_split` `Aplicar`), 2-column `.meal-secondary-actions` (`.btn-compartir-perfiles` `group_add` `Compartir comida entre perfiles` + `#btn-guardar-como-comida-<Comida>` `bookmark_add` `Guardar como comida o alimento`), and 3-column `.vista-toggle-bar` (**`Gráfico` | `Todo` | `Tablas`**).
- **TotalPage Header & Switcher:**
  - Empty hint when no meals are logged, 3-column `.vista-toggle-bar` (**`Gráfico` | `Todo` | `Tablas`**), `DonutChart`, `NutrientTable`, and bottom `.btn-compartir` (`share` `Compartir`), without `.divisor-box` or `ManualEditor`.
- **View Modes (`DonutChart`, `NutrientTable`, `ManualEditor`):**
  - **Gráfico (`DonutChart`):** Card with `240px` max-width doughnut canvas, centered macro percentage readout, and 4 interactive corner legend buttons (`Energía`, `Proteínas`, `Carbohidratos`, `Grasas totales`) with strikethrough dim state when toggled off.
  - **Tablas (`NutrientTable`):** Collapsible `.seccion-card` buckets (`Peso Total` `scale`, `Macronutrientes` `pie_chart`, `Micronutrientes` `science`, `Nutrientes no esenciales` `shield`), `.tabla-actions-bar` in `MealPage` (**`Todos`** `checklist` + **`Agregar`** `edit_note`), 4-column fixed table (`40% / 21% / 20% / 19%`), collapsible `.tabla-categoria` subtables, expandable `.descripcion-nutriente` rows (with contextual `.btn-abrir-ficha-wiki` `menu_book` `Abrir ficha en Wiki` button when a NutriWiki entry maps to that nutrient), and semantic VDR%/Límite% coloring (`green` within ±5% or ≤90%, `yellow` 5–10% / 90–100%, `red` >10% / >100%; Sodium evaluates safely within AI–CDRR without low-intake red flags).
  - **Editor Manual (`ManualEditor`, `MealPage` & embedded directly inside `CustomMealModal`):** Nutrient search input with clear button, editable 50-nutrient tables with Atwater energy/water/solids live calculations, `arrow_back Tablas` return link in `MealPage`, and `.editor-floating-dock` (`Limpiar` + `Aplicar`/`Guardar`, `z-index: 1580` in `MealPage` / `1620` inside `#custom-meal`) tracking keyboard height.

### 5. Configuration, Legal & Creation Panels (`VdrPanel`, `DistributionPanel`, `CustomFoodModal`, `CustomMealModal`, `SettingsModal`, `LegalModal`)
- **`VdrPanel` (`#panel`, `z-index: 1600`):** Sticky `.barra` with save icon (`save`), top collapsible `.vdr-ref-card` (`Referencias poblacionales (DRI · OMS · EFSA)`) housing temporary life-stage/sex/PAL/weight/height controls, a `.vdr-ref-disclaimer` (`role="note"`) healthy-population disclaimer with `#btn-vdr-ver-legal` shortcut to `#legal-modal`, live NASEM 2023 EER & Sodium AI–CDRR preview, `#btn-cargar-vdr-oficial` (`Cargar referencia poblacional`), EFSA/NASEM UL excess warnings, and clickable `<a target="_blank" rel="noopener noreferrer">` links under `Fuentes científicas de referencia` (`menu_book`), followed by 4 clean collapsible nutrient cards with neutral `--text-secondary` icons (zero preset boxes inside `Nutrientes no esenciales`) and editable 50-nutrient VDR/Limit tables (`kcal`/`kJ`, `g`/`mg`/`µg`, `L`/`ml` for Agua) where each mapped nutrient row surfaces an inline `.vdr-wiki-jump-btn` (`menu_book`) jumping to NutriWiki directly on mobile `Documento` view.
- **`DistributionPanel` (`#panel2`, `z-index: 1600`):** `.barra` with save icon, neutral `--text-secondary` card icon, 4-row meal `%` distribution table using inline `.dist-input-sizer` + `%`, live total row turning `--green` at `100%` and `--red` otherwise, plus `Restablecer 25% en cada comida` (`balance`) button.
- **`CustomFoodModal` (`#custom-food`, `z-index: 1600`):** Aligned 2×2 form grid (`Nombre del alimento` + `Porción de la etiqueta (g)` on row 1 at `1.45fr 1fr`, `Categoría` + `Subcategoría (opcional)` in equal 50/50 `.custom-food-form-subgrid` on row 2, unified `38px` input/select min-height), neutral `--text-secondary` card icons, `Nutrientes por 100 g` 4-box summary card matching `CustomMealModal` (`Energía total`, `Proteínas`, `Carbohidratos`, `Grasas`, plus `X / 50 nutrientes` count and `Usar energía calculada`), followed by a `.seccion-tablas-grupo.custom-food-manual-section` divider and `Editor Manual` (`edit_note`) heading above the searchable 50-nutrient entry tables, collapsible `Alimentos creados` management list (`edit`/`delete`), and `.custom-food-floating-dock` (`z-index: 1620`).
- **`CustomMealModal` (`#custom-meal`, `z-index: 1600`):** Collapsible `Comidas creadas` management list (`edit`/`delete`), `Datos de la comida` form grid (`Nombre de la comida`, `Momento / tipo`), `Agregar alimentos` catalog search + weight, `Nutrientes y Alimentos` card (4 separate summary boxes for `Energía total`, `Proteínas`, `Carbohidratos`, `Grasas`, plus inline `.custom-meal-draft-list` quantity editor), always-visible `#editor-custom-meal` (`ManualEditor` with all 4 nutrient cards directly exposed below), neutral `--text-secondary` icons across every section and table header, and non-overlapping `.custom-food-floating-dock` (`z-index: 1620`, yielding to `ManualEditor`'s dock while `manualEditorTieneDock()` is active).
- **`SettingsModal` (`#settings`, `z-index: 1600`):** Three `.seccion-card.meal-accent-multi` cards: `Valores Diarios (VDR%)` (`Personalizar VDR%`, `Distribución VDR% por comida`), `Acciones de datos` (`Restaurar metas VDR% por defecto` `restart_alt`, `Vaciar todas las comidas` `delete_sweep` in `--red`), and `Legal, privacidad y fuentes` (`#btn-legal-terminos`, `#btn-legal-privacidad`, `#btn-legal-fuentes`, plus concise titular/local-mode summary `.settings-legal-meta`).
- **`LegalModal` (`#legal-modal`, `z-index: 1630`):** Stacked fullscreen dialog over `#settings` or `#panel` (setting `[attr.inert]` on the underlying panel), presenting a 4-field titular/jurisdiction metadata card, horizontal `role="tablist"` (`Términos y Condiciones`, `Política de Privacidad`, `Fuentes y licencias`) with `::after` `border-block-end` indicator and `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation, `hidden="until-found"` `(beforematch)` tab panels, left-aligned article headings (`.legal-article-heading`), exact 5-key `localStorage` inventory, and verified `https://` source cards.

### 6. Profiles & Emoji Avatar System (`LeftSidebar`, `EmojiPicker`)
- **Inline Profile Creator & Strip (`#sidebar-lista-usuarios`, `#sidebar-profile-creator`):** Profile switching, dashed `+` creation trigger (`#btn-crear-perfil-sidebar`), SortableJS drag-to-reorder with dynamic `#sidebar-trash-bin` (`z-index: 1650`), and the collapsible `#sidebar-profile-creator` card (`.sidebar-profile-card.meal-accent-multi`) live exclusively in `LeftSidebar`. There are no legacy `#panel1` or `#editor-usuario` fullscreen overlays.
- **Avatar & Skin-Tone Picker (`EmojiPicker`):** Renders a compact cardless emoji strip (`listId="sidebar-lista-emojis"`) inside `#sidebar-profile-creator` paired with the `60×60px` `#sidebar-avatar-preview` tile and skin-tone triangle indicators opening `.tone-picker` (`z-index: 1700`), plus the shared `BirthDatePicker` (`#sidebar-input-fecha`).

### 7. Gemini Live Voice Assistant (`VoiceFab`)
- **Single-Tap Floating FAB (`#voice-fab-btn`, `.voice-fab-root`, `z-index: 1760`):** Positioned bottom-right (`.voice-fab-lifted` lifts automatically above floating editor docks on `#custom-food`, `#custom-meal`, and `ManualEditor`), opening a direct browser session to Gemini Live (`firebase/ai`) on a single tap with a subtle `:active` scale (`0.96`).
- **Active Live Dock & Transcript Popover (`#voice-live-dock`, `#voice-transcript-popover`):** Compact floating control capsule while connected (`status`: `connecting`, `listening`, `speaking`, `error`), showing live mute (`#btn-voice-mute`), collapsible transcript toggle (`#btn-voice-transcript`), last executed action summary, dismissible `.voice-error-chip` errors, and stop control, yielding `[inert]` whenever `<dialog id="alerta-modal">` requests confirmation.

### 8. Wiki de código & Wiki de Nutrición Knowledge Visualizer (`OpenwikiModal`)
- Fullscreen `.openwiki-shell` (`100dvh`) generalizing two isolated modes via `UiOverlay.wikiMode()`: **`'code'` (`Wiki de código` → `/assets/data/openwiki-graph.json`)** and **`'nutrition'` (`Wiki de Nutrición` → `/assets/data/nutriwiki-graph.json`)**. Keeps `.ow-header-bar` (page/edge/source summary hidden at `<= 900px`) and 3-column `.ow-workspace` (`256px` sidebar | `1.15fr` interactive graph | `0.95fr` Markdown reader), collapsing into `.ow-mobile-tabs-wrap` (**`Grafo` | `Documento` | `Páginas`**) at `<= 1099px`.
- **Sidebar Pane:** Search input, curriculum-level filter bar (`.nw-level-filters` / `.nw-level-btn` in `'nutrition'` mode: `Todos`, `Estudiante / Básico`, `Intermedio`, `Profesional`, `Clínico`), horizontal snap-scrolling `.ow-domain-carousel` with left/right arrows and CSS scroll-driven edge masks, and `.ow-page-list` cards with `9px` `.ow-type-dot` indicators (`ow-type-*` or `nw-type-*`).
- **Graph Pane:** Dotted `22×22px` grid canvas, domain legend, zoom/focus/fullscreen controls (`-`, `%` readout, `+`, `my_location`, `center_focus_strong`, `fullscreen`), interactive SVG nodes & Bézier edges with animated particles, and `.ow-graph-status-bar`.
- **Reader Pane:** Metadata header (with zero-pill `.nw-curriculum-meta` and `.nw-doc-tags` separated by `·` in `'nutrition'` mode), `.nw-objectives-box` (`Objetivos de aprendizaje`), `.nutri-clinical-summary` card (uniform `1px solid var(--border)` frame without left stripe, `.nw-clinical-grid` for `VDR / Rango`, `Mecanismo`, `Fuentes alimentarias`, and `.nw-clinical-row-alert` with `warning` `.nw-alert-icon` + `Señales de alerta`), syntax blocks, blockquotes (`3px solid var(--blue)`), container-query responsive `.ow-table-wrap` tables (`@container (width < 500px)` vertical cards), sequential curriculum footer (`.nw-seq-nav` `Anterior` / `Siguiente`), and `.nw-sources-grid` official HTTPS citations restricted to the 26-domain allowlist.

### 9. Native Top-Layer Feedback (`AlertModal`, `Toast`)
- **`AlertModal` (`dialog#alerta-modal`):** Native modal `<dialog>` (`max-width: 340px`, `14px` radius) with semantic icon (`delete_sweep`/`restart_alt`/`save`/`error` in `--red` for delete/alert, `info` in `--blue`), title, descriptive body, optional `.compartir-opciones` checkbox list colored by source meal (`Desayuno` `--blue`, `Almuerzo` `--red`, `Merienda` `--yellow` with `#1f1f1f` checkmark, `Cena` `--green`, profile names without emojis), and right-aligned `Cancelar` + primary confirm buttons.
- **`Toast` (`#toast`, `popover="manual"`):** Top-centered frosted floating card (`max-width: 400px`, `12px` radius, `16px` top offset on desktop `>= 768px`, `60px` top offset on `< 768px` below the `52px` header so it never overlaps `#openSidebar`/`#openRightSidebar` or `.barra` buttons) with `400`-weight body text, semantic icons (`info` in `--blue`, `exito` in `--green`, `error` in `--red`, `copiado` in `--text`), optional subtitle/bullet list (`.toast-lista`), and `16px` subtle close button.

---

## Do's and Don'ts

### Do
- **DO** resolve all `light-dark(...)` CSS custom properties through a connected DOM element (cached per color scheme) before passing colors into Canvas2D / `Chart.js` (`DonutChart`), because Canvas2D APIs cannot parse raw `light-dark()` strings.
- **DO** apply `font-variant-numeric: tabular-nums` to all nutritional numbers, table columns, birth dates, progress badges, and target summaries.
- **DO** preserve `table:not(.mat-calendar-table)` / `table:not(.ow-md-table):not(.mat-calendar-table)` scoping and `.cdk-overlay-container { z-index: 1750 }` so Material datepicker calendars inherit theme tokens cleanly without table distortion or z-index clipping.
- **DO** preserve `hidden="until-found"` strictly on block `<div>` containers inside `.seccion-card` and Markdown sections, paired with `(beforematch)` handlers.
- **DO** animate mobile drawers and summary shifts purely with GPU `transform: translateX(...)` and `opacity`, never resizing `width` during drag or spring transitions.
- **DO** synchronize `[inert]` on `.app-container` whenever fullscreen overlays or modals open, and keep `dialog#alerta-modal` and `#toast` (`popover="manual"`) in the browser Top Layer.
- **DO** enforce `>= 44×44px` touch targets under `@media (pointer: coarse)` (directly or via `::after { inset: -7px }`, with `30×30px` minimum for inline datepicker icon triggers).

### Don't
- **DON'T** add ambient `box-shadow` to static cards, table cells, or sidebars—preserve the crisp flat border-and-tonal-surface aesthetic.
- **DON'T** render `#card-total` (`Resumen Total`) or the `Análisis -> Resumen total` nav shortcut when fewer than 2 meals have logged foods.
- **DON'T** apply `hidden="until-found"` (`content-visibility: hidden`) directly onto `<tr>` table rows; use `.hidden` (`display: none !important`) on `<tr>` so collapsed nutrient subcategories do not break table layout.
- **DON'T** wrap the main app `<h1>` in a button or add decorative icons/emojis/profile badges beside it; keep the header title plain and centered.
- **DON'T** add hover/active blue highlights to the `+` icon inside `#btn-crear-perfil-sidebar`.
- **DON'T** add hover, focus, or selection highlights/outlines to `.sidebar-perfil-item`, `.sidebar-perfil-emoji-btn`, or `.sidebar-perfil-nombre-btn`.
- **DON'T** wrap `.ow-domain-filters` domain filter chips into multiple lines; maintain a single-row horizontal scroll carousel.
- **DON'T** add pill chips to `.nw-curriculum-meta` / `.nw-doc-tags`, left-border accent stripes to `.nutri-clinical-summary`, or clinical disease presets inside `VdrPanel`.
- **DON'T** persist `solidos_totales` in static food catalogs or bypass `tabular-nums` / non-negative bounds on numeric nutrient inputs.
