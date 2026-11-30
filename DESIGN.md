---
name: เฝ้าระวังน้ำไทย (Thailand Water Watch)
description: Calm, exact public hydrological monitoring dashboard for Thailand
colors:
  hydro-cobalt: "#0369a1"
  hydro-cobalt-hover: "#075985"
  hydro-mist: "#e0f2fe"
  hydro-ink: "#0c4a6e"
  slate-ground: "#f5f7fa"
  pure-surface: "#ffffff"
  slate-subtle: "#eceff4"
  slate-hover: "#f5f8fc"
  ink-primary: "#0f172a"
  ink-secondary: "#334155"
  ink-muted: "#475569"
  border-subtle: "#dce3ec"
  border-default: "#c6d1de"
  border-strong: "#8ea2b8"
  status-critical: "#b91c1c"
  status-critical-bg: "#fef2f2"
  status-warning: "#9a4d08"
  status-warning-bg: "#fef7e8"
  status-ok: "#0f764b"
  status-ok-bg: "#ecfdf5"
  status-info: "#0d6b80"
  status-info-bg: "#ebf7fa"
  status-stale: "#475569"
  status-stale-bg: "#f1f5f9"
typography:
  headline:
    fontFamily: "IBM Plex Sans Thai, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  title:
    fontFamily: "IBM Plex Sans Thai, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "normal"
  body:
    fontFamily: "IBM Plex Sans Thai, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "IBM Plex Sans Thai, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "normal"
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.hydro-cobalt}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.hydro-cobalt-hover}"
    textColor: "{colors.pure-surface}"
  button-secondary:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  chip-critical:
    backgroundColor: "{colors.status-critical-bg}"
    textColor: "{colors.status-critical}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  chip-warning:
    backgroundColor: "{colors.status-warning-bg}"
    textColor: "{colors.status-warning}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  input-field:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
---

# Design System: เฝ้าระวังน้ำไทย (Thailand Water Watch)

## 1. Overview

**Creative North Star: "The Civic Hydrograph"**

This interface behaves like a calibrated public hydrological instrument: calm, exact, and civic. Built on Minimalism & Swiss Style discipline with strict 4px spacing rhythm and nested corner radii, it pairs a cool Ink-Light neutral ramp (`#F5F7FA` / `#FFFFFF` / `#ECEFF4`) with one authoritative Cobalt accent (`#0369A1`), daylight-verified WCAG 2.2 AA contrast, and tabular telemetry figures so citizens under bright daylight and analysts auditing 18 live agency feeds share one immediate mental model.

The system explicitly rejects legacy Thai government portals (cramped sub-12px text, cluttered redundant banners, indistinguishable links), alarmist disaster dashboards (blinking sirens, screaming saturated reds, theatrical dark mode), and generic AI/SaaS dashboards (hue-gradient heroes, glassmorphism, decorative icon-filled stat cards, and side-stripe borders).

**Key Characteristics:**
- Daylight-verified contrast across every surface, table cell, placeholder, and badge (≥7.0:1 muted ink on white).
- Color-vision-safe telemetry: every severity state pairs a Lucide icon with an explicit Thai status word.
- Restrained Thai typography (`IBM Plex Sans Thai` 400/500/600 + `IBM Plex Mono` tabular figures, hard 12px floor).
- Live Provenance Rail signature detail separating real sensor measurement time from API fetch time.

## 2. Colors

A cool-slate neutral ramp with three ink roles, one Cobalt primary accent (≤10% viewport budget), and five color-vision-safe telemetry states.

### Primary
- **Hydrological Cobalt** (`#0369a1` / `oklch(0.49 0.125 240)`): Primary actions, active tab indicator, links, and keyboard focus rings.
- **Hydrological Cobalt Hover** (`#075985` / `oklch(0.43 0.115 240)`): Hover state for primary buttons and links.
- **Hydro Mist** (`#e0f2fe` / `oklch(0.95 0.026 232)`): Soft tint for active filter tags and ghost hover states.
- **Hydro Ink** (`#0c4a6e` / `oklch(0.36 0.095 240)`): High-contrast label color paired with Hydro Mist surfaces.

### Secondary
- **Critical Crimson** (`#b91c1c` on `#fef2f2`): Overflowing/critical stations (`วิกฤต/ล้นตลิ่ง`), high flood depth, and emergency 1784 hotline.
- **Warning Ochre** (`#9a4d08` on `#fef7e8`): High-water caution (`น้ำมาก/เฝ้าระวัง`) and calm disclosure notes.
- **Live Emerald** (`#0f764b` on `#ecfdf5`): Confirmed online feeds, normal readings, and falling water trends.
- **Coastal Teal** (`#0d6b80` on `#ebf7fa`): Rainfall intensity and coastal tide highlights.
- **Stale Slate** (`#475569` on `#f1f5f9`): Outdated readings (>6h or >15m CCTV) and unverified community labels.

### Neutral
- **Slate Ground** (`#f5f7fa` / `oklch(0.972 0.006 240)`): Main application canvas.
- **Pure Surface** (`#ffffff`): Panels, tables, navigation chrome, inputs, and modals.
- **Slate Subtle** (`#eceff4`): Sticky table headers, map toolbars, and skeleton blocks.
- **Ink Primary / Secondary / Muted** (`#0f172a` / `#334155` / `#475569`): Strictly three text roles across the entire UI.
- **Hairline Borders** (`#dce3ec` / `#c6d1de` / `#8ea2b8`): Crisp 1px perimeter borders.

### Named Rules
**The Ten-Percent Cobalt Rule.** Hydrological Cobalt marks primary actions, active navigation, and links only (≤10% of the viewport).

**The Never-Color-Alone Rule.** Severity is never communicated by a colored dot or hue alone; every status pairs an icon with an explicit Thai label (`วิกฤต`, `เฝ้าระวัง`, `ปกติ`, `ข้อมูลเก่า`, `ออนไลน์`, `ขัดข้อง`).

## 3. Typography

**Interface Font:** `IBM Plex Sans Thai` (`400`, `500`, `600`, self-hosted via `next/font/google`)
**Numeric / Mono Font:** `IBM Plex Mono` (`400`, `500`, self-hosted via `next/font/google`)

**Character:** Restrained weights (400–600, never 700–900 shouting headings) with hierarchy carried by size and neutral ink contrast. All numeric readings, trends, coordinates, and timestamps use `tabular-nums`.

### Hierarchy
- **Headline** (`600`, `1.5rem` / 24px, `1.3` line-height, `-0.015em`): Primary view title (`สถานการณ์น้ำประเทศไทย`).
- **Title** (`600`, `1.0625rem` / 17px, `1.35` line-height): Panel and table section titles.
- **Body** (`400`, `0.875rem` / 14px, `1.55` line-height): Table cells, descriptions, and form inputs.
- **Label** (`500`, `0.8125rem` / 13px, `1.35` line-height): Buttons, controls, filter labels, and secondary metadata.
- **Micro-Badge / Table Header** (`500–600`, `0.75rem` / 12px, `1.5` line-height): Status chips, table headers, and timestamps. Hard floor at 12px for Thai diacritics.

### Named Rules
**The 12px Thai Floor Rule.** Never render Thai text below 12px (`0.75rem`), and never apply negative letter-spacing to text under 20px.

## 4. Elevation

Surfaces are **flat by default** with depth expressed via `#F5F7FA` ground against `#FFFFFF` panels and 1px hairline borders. Neutral shadows appear only on sticky navigation, interactive card hover, and modal sheets.

### Shadow Vocabulary
- **Sticky (`--shadow-sticky`)** (`0 1px 2px rgba(15, 23, 42, 0.05)`): Sticky tab navigation over scrolled content.
- **Hover (`--shadow-hover`)** (`0 6px 16px rgba(15, 23, 42, 0.07)`): Clickable summary tiles and camera cards on hover.
- **Modal (`--shadow-modal`)** (`0 16px 40px rgba(15, 23, 42, 0.18)`): Camera and detail modal dialogs.

### Named Rules
**The Flat-By-Default Rule.** Data panels and tables sit flush with 1px hairline borders and zero resting drop shadow.

## 5. Components

All controls follow strict 4px spacing, nested radii (`12px` panels, `8px` controls, `6px` inner chips, `16px` modals), and consistent `16px` Lucide icons (`strokeWidth={1.75}`).

### Buttons
- **Shape:** `8px` radius, `36px` desktop / `44px` mobile height, `8px 16px` padding, subtle `scale(0.985)` press response.
- **Primary:** Hydrological Cobalt (`#0369a1`) with white text; `#075985` on hover (`150ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Secondary:** Pure Surface with `1px solid #c6d1de` border and `#0f172a` ink.
- **Focus:** `2px solid #0369a1` outline with `2px` offset.

### Chips & Status Badges
- **Style:** Pill radius (`999px`), `2px 10px` padding, `12px` `500` weight, `1px solid` semantic border, `13px` Lucide icon + Thai label.

### Panels & Cards
- **Corner Style:** `12px` outer panel radius; `8px` nested cards and controls.
- **Border:** Full `1px solid #dce3ec` perimeter; never side-stripes.
- **Loading State:** Neutral `#eceff4` skeleton blocks matching final geometry (CLS < 0.1).

### Inputs & Filters
- **Style:** `40px` desktop / `44px` mobile height (`16px` mobile font-size to prevent iOS auto-zoom), `8px` radius, `1px solid #c6d1de`.
- **Placeholder:** `#475569` (~7:1 contrast).
- **Focus:** `#0369a1` border + `0 0 0 3px oklch(0.49 0.125 240 / 0.22)` ring.

### Navigation
- **Masthead + Provenance Rail:** `60px` top bar with flat Civic brand mark, clickable `แหล่งข้อมูล X/18` provenance pill with mono timestamp, and refresh button.
- **Sticky Tablist:** `44px` horizontal `role="tablist"` with distinct icons and `2px` Cobalt bottom active rule; scrolls smoothly on mobile without native `<select>` dropdowns.

## 6. Do's and Don'ts

### Do:
- **Do** enforce strict 4px spacing rhythm and nested radius math (`12px` panel -> `8px` control -> `6px` inner tag).
- **Do** maintain WCAG 2.2 AA daylight contrast across all three ink roles (`#0F172A`, `#334155`, `#475569`) and pair every status color with an icon and explicit Thai label.
- **Do** format all water levels, rainfall, tides, counts, and timestamps with `tabular-nums` and right-align numeric table columns.
- **Do** provide skeleton loaders during initial fetches and filtered empty states with a 1-click "ล้างตัวกรอง" button.
- **Do** transition only `color`, `background-color`, `border-color`, `opacity`, and `transform` using `cubic-bezier(0.22, 1, 0.36, 1)` and respect `prefers-reduced-motion`.

### Don't:
- **Don't** recreate legacy Thai government portals: forbid sub-12px Thai text, cramped walls of links, or redundant warning banners repeated on every tab.
- **Don't** build alarmist disaster dashboards: forbid blinking/pulsing sirens, screaming full-bleed red surfaces, or theatrical dark mode.
- **Don't** slip into generic AI/SaaS dashboards: forbid multi-hue gradient heroes, gradient text, glassmorphism, emoji icons, uppercase wide-tracked eyebrows, or `transition-all`.
- **Don't** use thick colored side-stripe borders (`border-left` or `border-right` > 1px) on cards, alerts, callouts, or reply threads.
- **Don't** animate `<img>` elements on hover (zero `scale`, `rotate`, or `translate` on camera thumbnails or community photos).
