# Brand Logo Backgrounds Design

## Intent and goal

Remove the visible white rectangles from brand logos that have white backgrounds baked into their image files, including Ariana Grande. Keep logo artwork and sizing intact.

## Approaches

- **Clean affected logo assets (chosen):** create transparent versions of affected local logos and update their mappings. This removes the background without changing how other logos render.
- **Apply a CSS blend mode:** quick and broad, but can alter logo colors and still depends on the surface behind each logo.

## Scope and constraints

Inspect the locally mapped brand-logo assets, convert only those with white backgrounds, and update every hardcoded mapping that refers to a converted file. Keep original files available if other uses require them. Do not alter product photos or apply a global CSS effect. Database-provided logo URLs remain unchanged.

## Validation

Check converted logos for transparency and preserved artwork, verify updated paths resolve in the frontend, and run the available frontend build or checks.
