# EDEN PARFUM — Deep scan & full redesign plan

Date: 2026-12-28 · Repo: `rh0kzy/EdenWebSite` (branch `main`) · Live: https://edenparfum.netlify.app

---

## 1. Project snapshot

| Item | Finding |
|---|---|
| What it is | EDEN PARFUM — premium multi-brand perfume retailer in Algiers (Place du 1er Mai, Sidi M'Hamed). Online catalog + WhatsApp ordering + physical store. |
| Frontend | Static HTML5 + vanilla CSS + ES modules / vanilla JS (`frontend/`). No build step, no framework, no tests. |
| Backend | Express 4 API for local/dev (`backend/`), Netlify Functions for production (`netlify/functions/`: perfumes, brands, photos, auth-login/verify/logout, errors, social-analytics). |
| Database | Supabase PostgreSQL: `perfumes`, `brands`, `activity_log` (RLS enabled). Old Firebase references remain in README/comments only. |
| Deployment | Netlify (`publish = frontend`, functions bundled with esbuild). A GitHub Pages workflow also deploys `frontend/` (without functions → API-less). |
| Inventory | **507 perfumes · 93 brands · 40 cabinets (armoires)**: Women 276, Men 170, Mixte 61. 16 items carry a price-tier `multiplier` (x1.5 … x5). |
| Media | 502 fragrance packshots (AVIF) in `frontend/photos/Fragrances/`, 99 brand logos in `frontend/photos/` (mixed png/jpg/svg/webp/avif, many with spaces/accents). `photos/` ≈ 23 MB. |
| Language | English only (`lang="en"`), Algiers audience, a few Arabic perfume names. No FR/AR switch. |
| Live data check | Production site returns HTTP 200. Counts above from `frontend/perfumes-data.js`. |

A perfume record only has: `reference` (4 digits), `name`, `brand` (sometimes empty), `gender` (`Men` / `Women` / `Mixte`), optional `multiplier`, `image_url`/`photo_url`, optional `description`, `is_available`. There are **no** notes, categories, ratings, prices or reviews in the database.

Reference logic (used by admin for "storage locations"): first two digits = cabinet/armoire number (40 cabinets), last two = slot.

---

## 2. Pages & feature inventory

| Page | Content / features | State |
|---|---|---|
| `index.html` (577 lines) | Header/nav + hamburger, auto social popup, hero, share section, About + 3 stats, 3 family cards, 44-brand wall, location + Google Maps, contact form (opens WhatsApp), footer, WhatsApp FAB | Design dated, cluttered by widgets |
| `catalog.html` (225 lines) | Hero with hardcoded counts (275/170/62 — actual 276/170/61), search, brand + gender selects, clear, result count, batch-rendered grid (60 per batch), empty state | Functional; card click opens WhatsApp instead of the detail page |
| `perfume-detail.html` + `perfume-detail.js` (738 + 893 lines) | Dynamic detail by `?ref=`/`?id=`, brand header, basic info, price, WhatsApp order, favorites, about, **hardcoded** fragrance pyramid/metrics/release info/wearability/similar perfumes (template markup) | Partly fake data; wrong footer (Casablanca, Morocco / +212); barely linked from catalog |
| `maintenance.html` | Static under-maintenance screen | OK, off-brand |
| `admin-login.html` | Login form → `/api/v2/auth/login` | Separate old styling |
| `admin-dashboard.html` | Stats: perfumes, brands, categories, storage locations (cabinets) + recently added list | Works |
| `admin-manage.html` + `js/admin-manage.js` | Perfume table, edit, delete | Works |
| `admin-add.html` + `js/admin-add.js` | Add perfume form (auto next reference, brand combobox, image path checks) | Works |
| `admin-brands.html` | Brand grid, add/edit modal, logo handling | Works |
| `auth-debug.html` | Debug page | Internal, to drop |
| Feature scripts | `script.js` (2,136 lines legacy fallback), `js/main.js`, `catalog.js`, `fragranceData.js` (image-map + brand maps), `searchUtils.js` (accent/Arabic-aware), `fastImageLoader.js`, `animations.js`, `navigation.js`, `notifications.js`, `uiUtils.js`, `offlineData.js`, `socialIntegration.js` (911 lines), `errorMonitor.js`, `cache-killer.js`, `brandAutocomplete.js`, `brandLogoDetection.js`, `brandLogoAutocomplete.js` | Heavy duplication, legacy + modern layers coexist |

---

## 3. Current design audit — why it reads "old"

- **Two giant stylesheets**: `styles.css` (2,432 lines, ~60 variables) + `css/social-integration.css` (1,072 lines) + inline `<style>` blocks per admin page and 360 lines inside `perfume-detail.html`.
- **Generic "gold luxe" template**: Montserrat everywhere, gold `#a58b4c` on white/beige `#f8f6f3`, rounded cards with soft gold shadows, Font Awesome icons, gradient buttons.
- **Clutter**: auto social popup on load, floating social bar, share rail, WhatsApp FAB, sticky header — 4 competing floating layers.
- **Fake/dead content**: 4.3/5 (1,247 reviews), "Best price in Morocco", placeholder note pyramids, "Add to Favorites" (no real feature), duplicated hardcoded "similar perfumes".
- **Hardcoded, drifting numbers**: "507+", "275 Women / 170 Men / 62 Unisex" vs real 276 / 170 / 61; stats "10K+ customers" unverifiable.
- **Inconsistent chrome**: every page re-declares header/footer; footer differs per page; perfume-detail footer has Moroccan contact info; `&copy; 2024` vs `2025`.
- **No real animation system**: 10 `@keyframes`, mostly pulses/spinners/shimmer; no scroll-reveal, no transitions, no motion tokens, no reduced-motion handling.
- **SEO/meta**: OG tags present on main pages, but no `robots.txt`, no `sitemap.xml`, no canonical URLs, no 404 page, no manifest.
- **Mobile**: 9 media queries on a desktop-first 2,400-line stylesheet; multiple fixed/floating widgets crowd small screens.

## 4. Technical debt & defects found

1. **Triple data path**: Supabase API (prod functions / local Express) + static `perfumes-data.js` (507 records) + hardcoded offline fallback in `apiClient.js`; comments and an earlier commit mention disabling offline fallback to force live mode.
2. **Duplicate implementations**: `script.js` (legacy nomodule) duplicates modules in `js/`; `perfumes-data-old.js` dead file; multiple brand autocomplete scripts.
3. **Cache hacks**: `cache-killer.js`, query-string cache busting, cache-busting middleware, `no-cache` meta tags — a build pipeline would remove all of this.
4. **Social integration hardcodes wrong handles** (`instagram.com/edenparfum`, `+213 123456789`) while `index.html` uses the real ones (`@eden._.parfum`, `@eden.parfum58`, `+213 661 808 980`).
5. **Catalog UX**: clicking a card opens WhatsApp directly; the detail page is only reachable via shared URL. No sort, no URL state for filters, no honest loading skeletons.
6. **Wrong content blocks**: `perfume-detail.html` footer says Casablanca/Morocco, +212 phone; hero copy "prestige magazine and retailer" mixes positioning.
7. **GitHub Pages workflow** publishes the frontend without Netlify Functions → API dead on that host.
8. **Outdated docs**: README describes Firebase, `/docs`, `/scripts`, `/tests` that no longer exist; backend README lists old `/api/perfumes` routes while code serves `/api/v2/*`.
9. **No dependency/tooling hygiene at root**: no lint, no format, no frontend build, no e2e tests; backend has Jest tests.

---

## 5. Redesign direction — "La Blanche Index"

- **Concept**: whitewashed Algiers gallery + archive/index-card discipline. Every fragrance is filed under its 4-digit reference (cabinet + slot) — the same number staff use in-store and on WhatsApp. The reference number becomes the visual signature (oversized `N° 4308` in mono, index-card product cards, ticker strips), not decoration.
- **Palette**: Chalk `#F3F1EB`, Paper `#FCFBF8`, Ink `#111C2B`, Algiers Blue `#1D3FBF`, Deep Blue `#142C86`, Saffron `#F2A93B`, Mist `#D9DCE3`, Success `#1F7A4D`. No gold-beige, no gradients, no glassmorphism.
- **Type**: Instrument Serif (display) · Archivo (UI/body) · IBM Plex Mono (reference numbers/data only).
- **Pages**: Home (hero + search, families, picks, houses, how it works, visit, social, footer), Catalog (sticky filters, index-card grid, states), Perfume detail (order via WhatsApp with prefilled reference, more from house), Maintenance, and a restyled Admin (login, overview, perfumes, add/edit, brands, activity).
- **Motion**: one orchestrated hero entrance, restrained scroll reveals, ticker marquee, count-up stats, card hover lift, FLIP filter transitions, header condense, view transitions; `prefers-reduced-motion` fallback; transform/opacity only.
- **No fake data**: only real fields; no prices, ratings, reviews, notes pyramids or invented stats; graceful fallbacks for missing brand/image and Arabic names.
- **Full prompt for Figma Make**: `docs/redesign/figma-make-prompt.md`.

---

## 6. Implementation plan (after Figma Make)

### Phase 0 — Done (this session)
Deep scan, redesign direction, Figma Make prompt saved in `docs/redesign/figma-make-prompt.md`.

### Phase 1 — Design (user, Figma Make)
Paste the prompt into Figma Make → iterate on Home, Catalog, Detail, Admin → share the Figma file link (view access).

### Phase 2 — Pull the design (me, via Figma MCP)
The `figma` MCP server exists in `~/.config/opencode/opencode.jsonc` but is **disabled**; enable + authorize it, then give me the Figma link.
I resolve frames, variables/tokens, components and screenshots with the Figma MCP (`get_design_context`, `get_variable_defs`, `get_screenshot`, `download_figma_images`), reconcile them with this spec, and produce a component-by-component build map.

### Phase 3 — Build the new frontend
**Options considered**

| Option | What | Trade-off |
|---|---|---|
| A. In-place vanilla refresh | Rewrite CSS/HTML/JS in `frontend/`, keep Netlify Functions + Supabase | Lowest risk & no build, but header/footer duplicated across HTML files and animation/state code stays manual |
| B. Vite + React + TypeScript + Tailwind v4 + Motion (SPA) | New app in `web/` calling the same functions | 1:1 with Figma Make output, best DX/animation; SPA SEO needs care |
| C. Astro + React islands + Tailwind v4 + Motion | Static pages, interactive islands, stays on Netlify, static build | Best SEO + speed + component reuse; slightly more setup than B |

**Recommendation: C** (Astro static pages + React islands for catalog/filter/search/motion, admin as React routes or same islands). Keeps the existing Netlify Functions, Supabase schema and admin auth untouched; replaces all hand-written HTML/CSS/JS. If you prefer zero migration risk, fall back to A with the same design tokens.

**Scope / order**
1. Tokens & shared components (Header, Footer, SearchField, PerfumeCard, BrandTile, Chip, TierStamp, Modal, EmptyState, Skeletons).
2. Public pages: Home → Catalog (search incl. Arabic/accent, brand combobox, family pills, sort, batch "Show 60 more", URL state, empty/error/loading) → Detail (`/perfume/:ref` or `?ref=`, copy ref, WhatsApp prefilled message, more-from-house) → Maintenance → 404.
3. Admin: login, overview (real stats incl. 40 cabinets), perfumes table, add/edit (reference auto-suggest), brands, activity — same auth cookie/localStorage contract as today.
4. Motion layer: hero entrance, reveals, count-up, ticker, FLIP filtering, header condense, view transitions, reduced-motion.
5. Content fixes: real counts computed from data, correct store details, remove fake rating/pyramid/Morocco text.
6. SEO/PWA: per-page meta + OG, canonical, `robots.txt`, `sitemap.xml`, image `alt`s, lazy loading.
7. Retire legacy: `styles.css`, `css/social-integration.css`, `script.js`, `socialIntegration.js`, `cache-killer.js`, duplicate data maps, popup, dead `perfumes-data-old.js`; keep image files & API.

### Phase 4 — QA & deploy
- Parity checklist against every current feature (search, filters, catalog batching, detail by ref, WhatsApp with reference, admin CRUD, brand logos, Arabic names).
- Responsive 360 / 390 / 768 / 1024 / 1440; keyboard + screen-reader pass; contrast AA; reduced motion.
- Lighthouse ≥ 90 on Home, Catalog, Detail. Netlify deploy preview + live function smoke tests (perfumes, brands, auth).
- Validate against a production backup of Supabase data before cutover; keep old site deployable until sign-off.

### Phase 5 — Cleanup & docs
Update README, remove GitHub Pages workflow (or fix it), map old URLs (`/catalog.html`, `/perfume-detail.html?ref=`) via redirects, archive legacy assets.

### Risks
- Netlify Functions quotas/pagination delays (historical commits mention quota issues) → cache brand list, keep batch size 60.
- Brand logos are inconsistent (aspect ratios, formats) → logo tiles with `object-fit: contain` + monogram fallback.
- Figma Make may invent data → the prompt forbids prices/ratings/notes and supplies real sample records; reconcile during Phase 2.

---

## 7. Open decisions

1. Implementation stack: recommended C (Astro + React islands) vs A (in-place vanilla) vs B (Vite React SPA).
2. Language: keep EN-only v1 with EN/FR/AR switcher in the design, or ship FR/AR translations with the redesign?
3. Admin: include in the redesign scope now (in prompt) — confirm priority after the public site.
4. Lead capture: current contact form only opens WhatsApp; keep that behaviour or add a real message inbox (Supabase table / email)?
