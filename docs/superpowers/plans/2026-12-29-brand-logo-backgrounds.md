# Brand Logo Backgrounds Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove baked-in white canvases from locally mapped brand logos, including Ariana Grande, without changing logo artwork.

**Architecture:** Keep source assets and add transparent PNG copies for the affected local logo assets. Update the frontend's static logo maps to use the PNGs; leave styling and database-provided logo URLs unchanged.

**Tech Stack:** Static HTML/JavaScript frontend, JPEG/PNG/WebP assets, Python with Pillow for image conversion and validation.

**Spec:** `docs/superpowers/specs/2026-12-29-brand-logo-backgrounds-design.md`

## Global Constraints

- Keep logo artwork and sizing intact.
- Convert only locally mapped logos with white backgrounds; do not alter product photos.
- Keep original files available if other uses require them.
- Do not apply a global CSS effect.
- Database-provided logo URLs remain unchanged.

## Review Focus

- Edge-connected white JPEG background pixels must become transparent while enclosed white logo details remain opaque; verify representative converted assets with alpha inspection and a visual review.
- Every affected logo path in all static maps must resolve to the new PNG; search the frontend for old filenames after updating.
- Each converted PNG must retain visible opaque logo content as well as transparent pixels; assert both in the image validation.
- Existing source files must remain unchanged and available; compare them against Git and verify the new PNGs are additional files.
- Frontend fallback rendering and data-driven logos must continue using their existing source priority; no CSS or database URL logic changes.

---

### Task 1: Create transparent brand logo assets and update static maps

**Files:**
- Create `-transparent.png` copies in `frontend/photos/` for these 28 mapped source logos: `Antonio Banderas.jpg`, `Ariana Grande.jpg`, `Arte Profumi.jpg`, `Banafaa.jpg`, `Cacharel.jpg`, `Caron.jpg`, `Denhil.jpg`, `Dolce&Gabanna.jpg`, `Etro.png`, `Evaflor.webp`, `Frédéric Malle.png`, `Guy Laroche.png`, `Issey Miyake.jpg`, `Kayali.jpg`, `Lolita Land.jpg`, `Mateu.jpg`, `Nasomatto.jpg`, `Nautica.jpg`, `Nicos.webp`, `Nishane.webp`, `Polo.png`, `Repetto.jpg`, `Rochas.jpg`, `Roger Gallet.jpg`, `Shalis.png`, `Ted Lapidus.jpg`, `Yves De Sistelle.png`, and `Yves Rocher.png`.
- Modify: `frontend/js/fragranceData.js` static logo map.
- Modify: `frontend/script.js` static logo map.
- Modify: `frontend/admin-brands.html` fallback logo map.

**Interfaces:**
- Consumes: Existing JPEG brand artwork in `frontend/photos/`.
- Produces: Same-stem `-transparent.png` logo assets with white background pixels removed, referenced by the static logo maps.

- [ ] Inspect each source logo; remove only near-white pixels connected to the image edge so enclosed white logo details are retained. Keep original files unchanged.
- [ ] Change each static-map entry that references an affected source to its same-stem `-transparent.png` path in all three files.
- [ ] Verify all 28 new PNGs exist, have both transparent and opaque pixels, and all matching static-map paths resolve. Search the frontend to ensure affected static mappings no longer point at the original files.
- [ ] Visually review the converted logos at their displayed scale and confirm the source files are unchanged.

Run: `python - <<'PY' ... PY` using Pillow to assert alpha and file existence for the 28 PNGs; use `git diff -- frontend/photos` to confirm source images are untouched.
Expected: All PNGs contain transparent background and opaque logo pixels; all static map paths resolve; no affected static map points to an original source.
