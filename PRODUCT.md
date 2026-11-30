# Product

## Register

product

## Users

Three overlapping user groups relying on live Thailand water and flood telemetry:

1. **General public (mobile-first, often under stress or outdoors)**: Checking flood risk near home, road passability before commuting, local river/canal levels, and posting or verifying community incident reports with photos and GPS coordinates.
2. **Field volunteers and responders (tablet and desktop)**: Monitoring multiple stations across provinces simultaneously, comparing 60-minute water-level trends, pinpointing critical stations on the map, and inspecting live CCTV feeds.
3. **Journalists and civic data analysts (desktop)**: Auditing live source health across 18 public feeds, verifying exact sensor measurement timestamps versus API fetch times, and filtering province-level summaries without guesswork.

## Product Purpose

**เฝ้าระวังน้ำไทย (Thailand Water Watch)** aggregates live, verifiable hydrological telemetry from Thailand's public agencies (ThaiWater, BMA Drainage & Sewerage via POPNIX Flood, FEWS Coastal Tide, MAHOLAN CCTV, PRD News, TMD CAP, Windy radar) alongside unverified community incident reports. It exists to give citizens and responders a calm, honest, single-pane picture of water conditions nationwide — separating fresh measurements from stale data, official telemetry from unverified public posts, and real sensor readings from forecast models. Success means a user can assess local risk in under 10 seconds on any screen without misreading stale or unconfirmed information.

## Brand Personality

**Calm, Authoritative, Transparent** (นิ่ง ชัด ซื่อตรง)

- **Reference feel**: Top-tier civic and hydrological utilities such as GOV.UK (structured restraint, clear hierarchy, plain language), USGS Water Data (scientific trustworthiness, clear measurement provenance), and Windy (spatial clarity without visual panic).
- **Voice & tone**: Direct, factual Thai copy. States exactly what a number means, when it was measured, and when an upstream source is unavailable — never sensationalist, never hiding missing feeds behind mock or cached stale values.

## Anti-references

- **Legacy Thai government portals**: Cluttered multi-column walls of tiny text, illegible dense tables, redundant warning banners stacked on every view, and visually indistinguishable links.
- **Alarmist disaster dashboards**: Screaming saturated reds, blinking siren badges, or dramatic dark-mode theatrics that manufacture panic rather than clarity.
- **Generic AI/SaaS dashboards**: Identical decorative stat cards, gratuitous glassmorphism, oversized hero numbers divorced from context, and decorative animations that obscure timestamps and source integrity.

## Design Principles

1. **Honesty over completeness**: Never fake freshness or fill gaps. Clearly distinguish fresh measurements (<6h / <15m for CCTV), stale readings, offline feeds, forecasts, and unverified community reports.
2. **Calm hierarchy under urgency**: Surface critical and warning stations first through disciplined typography, semantic status chips, and spatial order — never visual noise or panic styling.
3. **Dual-speed scannability**: Support both 3-second mobile triage (summary, search, map, emergency 1784) and deep desktop verification (sortable/scannable tables with tabular numerals, trends, and provenance links).
4. **Accessible in real-world conditions**: Meet WCAG AA contrast (including bright outdoor mobile viewing), never communicate severity by color alone (pair color with icons, labels, and explicit Thai status words), and maintain comfortable touch targets (≥44px).
5. **Restrained, predictable craft**: Use one consistent component vocabulary across all 9 views so the interface disappears into the task.

## Accessibility & Inclusion

- **Standard**: WCAG 2.2 Level AA across all light surfaces, badges, placeholders, tables, modals, and map controls.
- **Color-vision safety**: Never rely solely on red/orange/green dots or text color to distinguish critical, warning, normal, stale, or offline states. Always pair status colors with distinct shapes/icons and explicit Thai labels.
- **Thai script legibility**: Size body copy, metadata, and table cells generously enough for Thai diacritics and tone marks (`≥12px–14px` minimum, proper line-height) — eliminate cramped `10px` metadata.
- **Keyboard, screen readers & reduced motion**: Full keyboard navigation (tablists, focus rings, Escape/focus-trap modals), semantic landmarks and live regions, and full `prefers-reduced-motion` support.
