# The Sheahan–Boschert Family Archive

A static museum-style archive of the Sheahan, Boschert, and related families, created by Kayla Dammerich for Alyssa, Raven, Audicy, and Pearl.

The site is built with React, TypeScript, and Vite, and is intended for GitHub Pages at:

https://kayxsky.github.io/sheahan-boschert-archive/

## Contents

- Family Encyclopedia: 36 chapters and 846 sections
- The Yesterday Book: 4 volumes and 30 stories
- Family Codex: interactive pan-and-zoom tree, migration map, and era timeline for 1,309 people, 1,709 tagged documents, 916 timeline events, 152 migration arcs, and 18 open mysteries
- Ancestor Link Directory with permanent person URLs for Ancestry profiles

Living family members appear by name. Birth dates and private details for living people are not published.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm ci
npm run build
```

The production files are written to `dist/`. Vite is configured with `base: '/sheahan-boschert-archive/'`, and routing uses `HashRouter` so deep links work on GitHub Pages.

## Deployment

Pushes to `main` run `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub Pages.
