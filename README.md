# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


## Project structure

```text
src/
  components/layout/  Header, Footer
  sections/           Home-page sections (hero, offers, gallery, contact, platform CTA)
  pages/              Routed pages (home, about, portfolio, offer detail, info pages)
  data/               Service landing-page content
  lib/                Shared helpers (SEO meta)
  styles/             Design system layer
  assets/             Bundled assets
public/               Static images, logo, robots.txt, sitemap.xml
api/                  Vercel serverless email endpoint
```

The production platform lives at https://app.kalpitfilms.com (separate repo/deploy).

## Dynamic website content (CMS)

The homepage is CMS-driven with a static fallback. On load it fetches
`GET https://api.kalpitfilms.com/website/content` (override the API origin with
the `VITE_WEBSITE_API_URL` env var at build time) and renders the published
blocks in order, skipping `visible: false` ones:

```json
{ "version": 1, "publishedAt": "…", "blocks": [
  { "id": "hero", "type": "hero", "visible": true, "eyebrow": "", "title": "",
    "body": "", "imageUrl": "", "linkLabel": "", "linkUrl": "",
    "items": [{ "id": "…", "title": "", "subtitle": "", "body": "",
                "imageUrl": "", "linkLabel": "", "linkUrl": "" }] }
] }
```

Block types: `hero` (items = slides), `services` (items = offer cards,
`linkUrl` = offer slug, site path, or external URL), `process` (items =
pipeline steps), `gallery` (items = photos, `subtitle` = category/tab),
`platform-cta`, `contact` (items = detail rows; the form is never CMS-driven),
and generic `films` / `team` / `text` sections. Empty fields or empty `items`
fall back to each section's built-in content, so the seeded order
(hero → services → process → gallery → platform-cta → contact) reproduces the
static homepage exactly. The payload is validated in `src/lib/websiteContent.js`
(shape, block types, safe URLs only — no `javascript:`/`data:`); on timeout
(~4s), HTTP error or invalid payload the static homepage stays up unchanged.
Content is edited/published from the platform admin, not in this repo.
