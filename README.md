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
