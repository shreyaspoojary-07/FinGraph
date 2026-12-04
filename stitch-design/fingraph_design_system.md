---
name: "FinGraph Design System"
description: "Dark-mode enterprise fintech design system for FinGraph's interactive financial modeling and dependency spreadsheet engine."
---

## Overview

FinGraph is an enterprise financial modeling and dependency-aware spreadsheet engine built for corporate finance teams, FP&A analysts, and business planners. The visual language is calm, precise, and data-first: deep navy surfaces establish clear hierarchy without glare, crisp 1px borders delineate dense spreadsheet grids and analytical cards, and semantic color is reserved strictly for interactive focus, recalculated dependency states, and circular reference errors. Excessive gradients, decorative neon glows, and unnecessary animations are avoided in favor of immediate legibility and spreadsheet usability.

## Colors

The palette anchors on a deep navy background (`#0B1120`) and elevated slate-navy cards (`#172033`), paired with Indigo (`#6366F1` accent / `#4F46E5` accessible button fill) for primary actions and active cell focus, Emerald (`#10B981`) for recalculated cells and positive financial outcomes, and Red (`#EF4444`) for circular reference errors and negative variances.

```yaml
colors:
  surface: "#0B1120"
  on-surface: "#F1F5F9"
  on-surface-variant: "#94A3B8"
  surface-container-low: "#11192B"
  surface-container: "#172033"
  surface-container-high: "#1E293B"
  surface-container-highest: "#273549"
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-container: "#1E1B4B"
  on-primary-container: "#C7D2FE"
  indigo-accent: "#6366F1"
  on-indigo-accent: "#05070E"
  accent-text: "#818CF8"
  secondary: "#334155"
  on-secondary: "#F1F5F9"
  success: "#10B981"
  on-success: "#0B1120"
  success-container: "#064E3B"
  on-success-container: "#A7F3D0"
  error: "#EF4444"
  on-error: "#0B1120"
  error-container: "#450A0A"
  on-error-container: "#FECACA"
  warning: "#F59E0B"
  on-warning: "#0B1120"
  warning-container: "#451A03"
  on-warning-container: "#FDE68A"
  outline: "#334155"
  outline-variant: "#1E293B"
```

## Typography

**Inter** handles all interface copy, headings, navigation, and KPI readouts, using `tabular-nums` on every financial figure, percentage, and timing metric so columns align cleanly. **JetBrains Mono** is paired for cell addresses (`B4`, `E12`), spreadsheet formulas (`=SUM(B2:B5)`), and execution timings (`1.4 ms`). Use crisp inline `<svg>` Lucide-style icons (`stroke="currentColor"`, `stroke-width="1.75"`, `fill="none"`) rather than icon fonts.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop workspace views use a collapsible left navigation rail (`240px` expanded, `64px` collapsed) alongside a fluid main canvas. Tablet and mobile viewports collapse the sidebar behind a top-bar drawer toggle and stack multi-column KPI and chart grids into single-column flows. A 4px base grid governs all padding and gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through tonal surface steps (`#0B1120` base canvas → `#11192B` navigation shell → `#172033` cards and panels → `#1E293B` active cells and hover states) reinforced by crisp 1px borders (`#334155` / `#1E293B`) and subtle dark-tinted shadows (`0 4px 16px rgba(2, 6, 23, 0.35)`). Avoid heavy drop shadows, blur/glassmorphism, and decorative gradients.

## Shapes

Controlled, enterprise-grade corner radii keep data tables and spreadsheet cells sharp while giving cards and buttons a modern, approachable finish.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, fast, and strictly functional—highlighting recalculated cells, toggling the sidebar, or switching scenario tabs without distracting the analyst. Respect `prefers-reduced-motion` and animate only `opacity`, `transform`, and color properties.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is direct, technical, and concise. Use sentence case for headings, buttons, and table headers. Action labels name the exact operation (`Run Benchmark`, `Export Model`, `Recalculate`). Format all monetary values consistently (`$4,820,000` or `$4.82M`), percentages to one decimal place (`28.4%`), and execution timings in milliseconds (`1.4 ms`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Slider** → `@components/slider.html` — `slider-continuous`, `slider-discrete`, `slider-range`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
