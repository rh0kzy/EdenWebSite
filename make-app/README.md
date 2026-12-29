# Eden Parfum — Figma Make app

This React/Vite app is the public site deployed by Netlify from the repository's
`main` branch. Netlify serves the built app and its Functions, which connect to
Supabase.

From the repository root, use Node.js 22 and pnpm 10.34.3:

```sh
cd make-app
pnpm install --frozen-lockfile
pnpm run dev
```

Run `pnpm run build` in this directory to generate `make-app/dist/`.
