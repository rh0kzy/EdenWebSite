# Figma Make prompt — EDEN PARFUM full redesign

Copy everything inside the block below and paste it into Figma Make.

```text
You are the design lead for a complete redesign of EDEN PARFUM (https://edenparfum.netlify.app), a premium multi-brand perfume retailer in Algiers, Algeria. Design a modern, distinctive, animation-rich website and admin back-office, delivered as a clickable high-fidelity prototype. Do not ask clarifying questions — make confident, specific decisions in the direction below and produce the full set.

════════════════════════════════════════
1. BUSINESS CONTEXT (real facts — use verbatim)
════════════════════════════════════════
• Brand: EDEN PARFUM — perfume house and retailer at Place du 1er Mai, Sidi M'Hamed, Algiers. 15+ years in business.
• Inventory: 507 fragrances from 93 houses (Dior, Chanel, Tom Ford, Creed, Xerjoff, Mancera, Kurkidjian, Luis Vuitton, Lataffa, Yves Saint Laurent, Gucci, Versace, Armani, Givenchy, Lancome, Guerlain, Burberry, Hugo Boss…).
• Families: Women 276 · Men 170 · Unisex 61 (data label "Mixte", display as "Unisex").
• Store: Q354+C5M, Place du 1er Mai, Sidi M'Hamed 16000, Algiers, Algeria. Hours: Saturday–Thursday 9:00–19:00, Friday closed.
• Contact: +213 661 808 980 (phone + WhatsApp), +213 550 660 064 (mobile), eden.parfum@yahoo.fr.
• Social: Instagram @eden._.parfum · TikTok @eden.parfum58.
• Business model: browse the catalog online → order on WhatsApp by quoting the perfume reference number, or buy at the store. NO cart, NO checkout, NO online payment, NO customer accounts.
• Audience: 20–45 in Algiers and across Algeria, browsing mostly on mobile (70%+), comparing houses and asking for availability. Site copy is English with an EN / FR / AR language switcher (AR = RTL); only the English screens need full content.
• Jobs to be done: "Help me find a scent or a specific bottle fast" and "Let me contact the shop in one tap with the right reference."

════════════════════════════════════════
2. DESIGN DIRECTION — "LA BLANCHE INDEX"
════════════════════════════════════════
Concept: whitewashed Algiers walls, Mediterranean blue, saffron light, and the precision of an archive. Every fragrance is filed under a 4-digit reference (#6104, #4308) — the first two digits are its in-store cabinet (armoire), the last two its slot. That reference system is the store's real filing logic and the website's signature idea: typographic, not decorative.

Mood: sunlit gallery, editorial, precise, warm-but-not-beige. An independent fragrance house with a beautifully organised library of 507 scents. Confident and calm, not gaudy "gold luxe", not a generic startup landing page.

COLOR TOKENS (use exactly):
• Chalk #F3F1EB — page background (cool off-white, not cream)
• Paper #FCFBF8 — cards and input surfaces
• Ink #111C2B — primary text and footer background
• Algiers Blue #1D3FBF — primary brand / CTA color
• Deep Blue #142C86 — hover and pressed states
• Saffron #F2A93B — small highlights, tier stamps, focus rings only (never large fills, never body text on Chalk)
• Mist #D9DCE3 — hairlines, borders, disabled states
• Success #1F7A4D — availability only
No gradients, no glassmorphism, no purple, no pure black, no extra colors.

TYPOGRAPHY:
• Display: "Instrument Serif" (regular + italic) for hero headline, perfume names, section titles. Tight tracking (−0.02em), large sizes. Italic is a consistent editorial voice for short asides and quotes — not a random accented word.
• UI and body: "Archivo" 400/500/600 for navigation, buttons, paragraphs, forms, tables.
• Data only: "IBM Plex Mono" 500 for reference numbers, counts and tiers — mono is reserved for literal catalog data.
• Scale (desktop): display 88 / 72 / 48px; h3 28px; body 17px/1.6; small 14px; micro 12px. Max line length 68ch. Mobile display 44 / 36px. Sentence case everywhere — no all-caps eyebrows.

LAYOUT AND SHAPE:
• 12-column grid, max width 1320px, 24px gutters; mobile 4 columns, 16px margins.
• Section spacing 112px desktop / 72px mobile. Left-aligned by default, asymmetric editorial compositions.
• Radius: image wells and cards 16px; buttons and inputs 10px; chips and stamps full pill. Hairlines 1px Mist.
• Product imagery: cut-out bottles on Chalk inside consistent "image wells" (object-fit: contain, generous padding). Mixed aspect ratios must look intentional.
• Signature motifs: (1) oversized reference number (#4308) in IBM Plex Mono, solid or 1px outline, behind or beside the bottle; (2) product cards built like index cards — reference + family on top, bottle, name + house at bottom; (3) one arched image mask in the store section as a restrained nod to Algiers architecture, used nowhere else.
• Icons: Lucide, 1.5px stroke, 20/24px. No emoji, no Font Awesome, no filled icon packs.

════════════════════════════════════════
3. REAL DATA, SAMPLE CONTENT, CONTENT RULES
════════════════════════════════════════
A perfume only has: reference (string), name, brand (string, can be empty), gender ("Men" | "Women" | "Mixte"), multiplier (optional "x1.5" | "x2" | "x4" | "x5" price tier, display as a small stamp "×2" with tooltip "Price tier ×2"), image (packshot), is_available (boolean), description (optional).

Render the prototype with these 12 real records:
[
  {"reference":"6104","name":"Aventus","brand":"Creed","gender":"Men"},
  {"reference":"4308","name":"Baccarat Rouge","brand":"Kurkidjian","gender":"Mixte","multiplier":"x2"},
  {"reference":"4206","name":"Lost Cherry","brand":"Tom Ford","gender":"Mixte","multiplier":"x2"},
  {"reference":"4502","name":"Black Afgano","brand":"Nasomatto","gender":"Mixte","multiplier":"x5"},
  {"reference":"2603","name":"Libre","brand":"Yves Saint Laurent","gender":"Women"},
  {"reference":"5205","name":"Sauvage","brand":"Dior","gender":"Men"},
  {"reference":"4609","name":"1 Million","brand":"Paco Rabbane","gender":"Men"},
  {"reference":"5401","name":"Black Orchid","brand":"Tom Ford","gender":"Men"},
  {"reference":"1410","name":"Bright Crystal","brand":"Versace","gender":"Women"},
  {"reference":"3610","name":"Afternoon Swim","brand":"Luis Vuitton","gender":"Mixte","multiplier":"x2"},
  {"reference":"2403","name":"اميرة العرب","brand":"Lataffa","gender":"Women"},
  {"reference":"3104","name":"Alien","brand":"Thierry Mugler","gender":"Women","multiplier":"x2"}
]

HARD CONTENT RULES:
• Do NOT invent prices, notes pyramids, ratings, reviews, launch years, perfumers, testimonials or follower counts. No stars, no "best price", no "in stock" numbers.
• Design graceful fallbacks: missing brand (hide the line), missing image (bottle outline mark + reference), very long names, Arabic names (Arabic script must render cleanly inside the LTR layout).
• No lorem ipsum. Copy is plain, sensory and short — like a knowledgeable perfumer behind the counter. Use real stats only: 507 fragrances · 93 houses · 3 families · 15+ years in Algiers.
• For bottle imagery in the prototype use tasteful editorial perfume-bottle placeholders (generated imagery), and design every image well for real packshots with mixed aspect ratios. For brand logos use neutral text wordmarks inside logo tiles (keep the real house names).

════════════════════════════════════════
4. PAGES TO DESIGN — DESKTOP 1440 AND MOBILE 390
════════════════════════════════════════
HOME
• Header (sticky): typographic wordmark "EDEN PARFUM" (Instrument Serif) + small "Algiers" note; nav Catalog · Brands · Visit · Contact; right: search icon that expands an inline field, EN / FR / AR switcher, primary pill button "Ask on WhatsApp". Mobile: wordmark + search + menu → full-screen Ink overlay with large serif links and contact info.
• Hero (asymmetric editorial, no centered text-over-gradient): left 7 cols — headline "The scent you'll be remembered by.", one-line sub "507 fragrances from 93 houses, chosen by hand in the heart of Algiers.", large search field "Search by name, house or reference — try 4308", quick chips Women 276 / Men 170 / Unisex 61, small line "Or message us on WhatsApp — we usually reply within minutes." Right 5 cols — 2–3 overlapping image wells with bottle placeholders and a large outlined "N° 4308" behind them; slow float/parallax. Bottom: full-bleed Ink ticker strip with mono references and house names scrolling horizontally.
• Fact strip: 4 inline facts with hairline dividers — 507 fragrances · 93 houses · 15+ years in Algiers · WhatsApp ordering.
• Families: three asymmetric panels (Women 276, Men 170, Unisex 61), each with a representative bottle, large serif name, mono count, hover motion, link to the filtered catalog. Left-aligned, not three identical rounded cards.
• "On the shelf this week": horizontal scroll row of 5–6 index-card products (reference, family tag, tier stamp, bottle, name, house, hover reveals "Ask on WhatsApp"); "View all 507" link.
• "The houses": heading "93 houses, one counter." Dense logo wall of 12–18 wordmark tiles (grey → ink on hover, all shapes of logos handled) + "Browse all houses" link and a secondary motion ticker.
• "How it works" — a real 3-step sequence: 1. Find it — search or browse by house, family or reference. 2. Send the reference — WhatsApp us; we confirm availability and total. 3. Collect or deliver — pick up at Place du 1er Mai or arrange delivery across Algeria. Mono step numbers, short copy, no card-kit.
• "Visit the counter": split layout — left: title, address, hours, phone/email links, "Get directions" outline button + "Message us" blue button; right: arched-masked shop photo placeholder + small map card; a very faint zellige-inspired line pattern is allowed here only.
• Social strip: "Follow the shelf" — two large link tiles for Instagram @eden._.parfum and TikTok @eden.parfum58 (no embeds, no follower counts).
• Footer on Ink: oversized cropped "EDEN PARFUM" wordmark, columns (Catalog, Families, Visit, Contact), WhatsApp button, language switcher, discreet "Admin" link, copyright.

CATALOG
• Compact header band: serif "The catalog", subline "507 fragrances from 93 houses — updated in store daily.", big search field.
• Sticky filter bar: live search (name, house, reference, Arabic), brand combobox with logo tiles and keyboard navigation, segmented pills All / Women / Men / Unisex, sort select (Reference A–Z default, Name A–Z, House A–Z), active filter chips with ×, "Clear all".
• Result toolbar: "276 fragrances" in mono + active sort.
• Grid: 4 columns desktop (card min 260px), 2 columns mobile with 12px gap. Index-card card: top row mono "#1406" + family label; image well (4/5, packshot contained); saffron "×2" stamp when multiplier exists; name in Instrument Serif 22px (1-line clamp); house in Archivo 14px muted. Hover/focus: card lifts 4px, bottle scales 1.04, bottom action bar reveals "Details" and "WhatsApp"; whole card is a link to the detail page; tap targets ≥44px.
• States: first-load skeleton grid (12 shimmer cards, no spinner), empty state ("No matches for 'xyz'. Try a reference number, or ask us on WhatsApp." with reset + WhatsApp buttons), error state, "Show 60 more" load-more button with count ("Showing 60 of 507"). No infinite scroll trap. Back from detail restores filters + scroll (annotate it).
• Filters must actually work on the 12 sample records in the prototype.

PERFUME DETAIL
• Breadcrumb Home / Catalog / Baccarat Rouge. Left column (sticky): large image well with oversized outlined "N° 4308" behind the packshot. Right column: house wordmark tile + house name, H1 perfume name in Instrument Serif 64px, meta row — reference with copy button ("Copy reference"), family chip, tier stamp, availability dot "Available in store". Primary CTA "Ask on WhatsApp" opening a prefilled message: "Hello EDEN PARFUM, I'm interested in Baccarat Rouge (ref. 4308) — is it available?"; secondary "Share". About paragraph when description exists, otherwise one honest line: "Ask us about the notes — our team will guide you on WhatsApp." "About the house" block with wordmark and short text when available (otherwise omit). "More from the house" — 4-card row (same house, excluding current), fallback "You may also like" (same family). Mobile: sticky bottom bar with reference + "Ask on WhatsApp"; image first, details below.
• Also design loading skeleton and a not-found state: "We couldn't find that scent. Browse the catalog or send us the reference."

MAINTENANCE
• Full Chalk screen: wordmark, serif "We're restocking the shelves.", line "The catalog is being updated. Message us on WhatsApp for availability.", WhatsApp button + store hours.

ADMIN (desktop 1440, usable at 1024 — same tokens, denser)
• Login: split screen — Ink panel with wordmark + "Catalog management for the Eden Parfum team."; Chalk form (Username, Password, Sign in, inline error state, "Back to site").
• Shell: slim Ink sidebar (wordmark, Overview, Perfumes, Brands, Activity, View site ↗, Sign out) + Chalk content area.
• Overview: "Overview" greeting, 4 hairline stat tiles (Perfumes 507 · Brands 93 · Families 3 · Cabinets 40), "Recently added" list (name, brand, ref, gender), quick actions Add perfume / Add brand.
• Perfumes manager: toolbar (search, brand filter, family filter, "Add perfume" primary button); table — 36px thumbnail, mono reference, name, brand, family, tier, availability, Edit / Delete actions; row hover; pagination; delete confirmation modal; loading + empty states.
• Add / Edit perfume: two-column form — left: reference (auto-suggested, editable), name, brand combobox with logo preview, family select, multiplier (None / ×1.5 / ×2 / ×4 / ×5), description textarea, availability toggle; right: image dropzone with live packshot preview on a Chalk well and helper text "square packshot, white or transparent background"; sticky footer Cancel + Save perfume; inline validation.
• Brands manager: grid of brand tiles (logo, name, perfume count) with edit on hover; "Add brand" modal (name, logo upload/URL, preview); delete confirmation.
• Activity: simple filterable table/list (date, action, item).

DESIGN SYSTEM PAGE: color swatches with names + hex + usage, type specimens, spacing / radius / hairline rules, and every component with variants (buttons primary / secondary / ghost / WhatsApp / icon, inputs, search field, chips, gender pills, tier stamp, perfume card default / hover / skeleton, brand tile, stat block, section heading, footer, toast, modal, table row, empty state).

MOTION SHEET PAGE: the animation rules below laid out as an annotated spec for developers.

════════════════════════════════════════
5. MOTION & INTERACTION SPEC (build into the prototype)
════════════════════════════════════════
Tokens: micro 160ms · standard 280ms · reveal 560ms · easing cubic-bezier(0.22, 1, 0.36, 1); sheets/sidebar springs stiffness 320, damping 32.
• One orchestrated Home page-load moment: header settles 240ms; hero headline lines rise masked 24px with 60ms stagger; search field fades in +120ms; bottle composition enters scale 0.96→1 with subtle parallax; total ≤900ms, content is never hidden if JS is slow.
• Scroll reveals only on section headings and editorial rows (not every card): opacity 0→1, translateY 20px→0, 560ms, 70ms stagger, once, threshold 15%.
• Ticker/marquee: continuous horizontal scroll 36s linear, pauses on hover/focus, masked edges.
• Count-up on stats (507, 93, 276, 170, 61, 15+) when scrolled into view, 900ms ease-out, tabular numerals.
• Product card hover/focus: lift −4px 280ms; image scale 1.04 400ms; action bar slides up 12px + fade.
• Family panel hover: background Chalk→Paper, bottle translateY −8px rotate −1deg 400ms, arrow nudges 4px.
• Header: height 84→64px + hairline + Chalk/90 backdrop blur after 32px scroll; hides on scroll down and returns on scroll up after 200px.
• Catalog filtering: chips + cards animate with FLIP layout transitions 240ms; skeleton shimmer 1.4s; "Show 60 more" appends with 30ms stagger; no page reload. Search results update as you type (debounced).
• Detail page: image well and info column reveal with 80ms stagger; WhatsApp CTA fills Deep Blue on hover, press scale 0.97.
• Page transitions between Home → Catalog → Detail: soft cross-fade / 12px slide (View Transitions API, 280ms). Mobile menu: Ink overlay + 40ms link stagger. Dialogs scale 0.98→1.
• prefers-reduced-motion: disable parallax, ticker, count-up and stagger; keep 120ms opacity changes only.
• Animate only transform and opacity; no heavy scroll libraries, no layout animation loops.

════════════════════════════════════════
6. ACCESSIBILITY & QUALITY FLOOR
════════════════════════════════════════
• WCAG AA contrast (Ink on Chalk ≈ 14:1; white on Algiers Blue ≈ 7:1; Saffron never for body text on Chalk). Visible focus ring: 2px Saffron, 2px offset. Tap targets ≥44px. One H1 per page, semantic heading order. Inputs always have visible or accessible labels. Dialogs trap focus. Alt text pattern "Aventus by Creed, packshot". Never rely on color alone. No horizontal scroll down to 360px. Arabic name renders correctly; RTL switch mirrors layout.

════════════════════════════════════════
7. WHAT TO AVOID
════════════════════════════════════════
• No auto-opening popups or promo modals on load. One persistent WhatsApp action (header + mobile sticky bar on detail) — no floating social bars, no stacked FABs, no share rails.
• No gold / beige / champagne "luxury" clichés, no Montserrat, no Font Awesome, no emoji, no glassmorphism cards, no purple or indigo gradients, no gradient blobs, no stock photos of smiling models, no centered-everything layouts.
• No fake ratings, reviews, prices, notes pyramids, "best price in Morocco", or mismatched hardcoded counts.
• No auto-playing carousels, no all-caps eyebrow above every section, no numbered eyebrows where there is no real sequence, no identical rounded-card rows for every section, no decorative pills.
• No checkout, cart, customer login or wishlist.

════════════════════════════════════════
8. WHAT TO DELIVER
════════════════════════════════════════
1. Foundations page (color, type, spacing, radius, icon rules, motion tokens).
2. Public pages at 1440 and 390: Home; Catalog (default + filtered + empty + loading); Perfume detail (normal + loading + not found); Maintenance.
3. Admin at 1440 (key screens at 1024): Login, Overview, Perfumes table, Add/Edit perfume, Brands, Activity.
4. Reusable components with variants (see Design System list).
5. A clickable prototype: Home → Catalog (filters work on the 12 records) → Detail → WhatsApp CTA placeholder; header/footer links; mobile menu; admin table → edit form.
6. Clear frame names: "P1 Home · Desktop", "P1 Home · Mobile", "P2 Catalog · Desktop", "P2 Catalog · Mobile", "P3 Detail · Desktop", "P3 Detail · Mobile", "A1 Admin Login", "A2 Admin Overview", "A3 Perfumes", "A4 Perfume Form", "A5 Brands", "DS Foundations", "Motion".
```
