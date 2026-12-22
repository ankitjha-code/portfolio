# Ankit Kumar Jha: portfolio + résumé

Vite + React 19, plain CSS (no UI or animation libraries), pre-rendered at build time.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm run build` | Client build + SSR pre-render into `dist/` (writes `robots.txt`; with `SITE_URL` also `sitemap.xml`, canonical and absolute OG URLs) |
| `npm run preview` | Serve `dist/` locally |
| `npm test` | Builds, then runs the Playwright suite on desktop and mobile Chrome |
| `npm run lint` | ESLint |
| `npm run shots` | Re-captures project screenshots from the live demos into `public/shots/` |
| `npm run og` | Regenerates the social preview `public/og.png` |

## Editing

- **Content:** `src/data.js` holds every word and number on the site.
- **Design tokens:** top of `src/index.css`. Rationale is in `docs/DESIGN_SYSTEM.md`.
- **Résumé:** edit `resume/resume.html`, then regenerate the PDF that the site and recruiters download:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --print-to-pdf=public/Ankit_Kumar_Jha_Resume.pdf "file://$PWD/resume/resume.html"
```

Keep it to one page: check the PDF after every change.

## Deploying

Live at **https://ankitjha-code.github.io/portfolio/**.

Every push to `main` runs `.github/workflows/deploy.yml`: lint, then `npm run build` with `BASE_PATH=/portfolio/` and `SITE_URL=https://ankitjha-code.github.io/portfolio`, then publishes `dist/` to GitHub Pages.

`BASE_PATH` sets the sub-path the site is served from. Leave it unset for a root domain (for example, a custom domain or Vercel). Local builds and the tests use `/`.

After a content change:
- run `npm test`
- regenerate the résumé PDF if `resume/resume.html` changed
- regenerate `public/og.png` with `npm run og` if the headline numbers changed
