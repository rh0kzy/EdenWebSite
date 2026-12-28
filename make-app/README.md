# Eden Parfum — Figma Make app

This React/Vite app runs separately from the static storefront in `frontend/`
and the Express API in `backend/`. It uses sample data and does not require
backend credentials. The repository's Netlify and GitHub Pages deployments
still serve `frontend/`.

From the repository root, use Node.js 22 and pnpm 10.34.3:

```sh
cd make-app
pnpm install --frozen-lockfile
pnpm run dev
```

Run `pnpm run build` in this directory to generate `make-app/dist/`.
The scripts in `../.figma/make/` run and build only this app for Figma Make.
