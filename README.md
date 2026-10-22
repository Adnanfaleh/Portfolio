# Adnan Faleh Portfolio

A static React portfolio with no server, database, or runtime secrets.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm 10+

## Local development

```bash
npm install
npm run dev
```

The development server listens on `http://localhost:5173`. Set `PORT` to use
another port. `BASE_PATH` can be set when the site is served from a subpath.

## Validate and build

```bash
npm run typecheck
npm run build
npm run serve
```

The production output is written to `dist/public`. The site is a client-side
single-page app, so configure the hosting provider to serve `index.html` for
unknown routes.

## Static hosting

Cloudflare Pages can host this project on its free plan:

- **Build command:** `npm run build`
- **Build output directory:** `dist/public`

The generated files can also be hosted by another static-site provider. No
environment variables are required for a root deployment.

## Updating content

Portfolio content currently lives in `src/App.tsx`. Before publishing, verify
project links and claims against the CV, add public demos or case studies where
available, and replace the canonical/OG URLs in `index.html` with the final
domain.
