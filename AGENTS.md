# AGENTS.md

Important guidelines and constraints for coding agents working in this repository.

## Architecture & Deployment

- **Zero-build static site:** Everything served on `https://dev-state.com` lives inside `site/` using pure semantic HTML5, CSS3, and minimal vanilla JS. Do not introduce static site generators, bundlers, CSS frameworks, external font CDNs, or third-party tracking scripts.
- **Cloudflare Workers Static Assets:** Configured in `wrangler.jsonc` (`directory: "./site"`, `not_found_handling: "404-page"`). Pushing to `main` triggers automatic deployment.
- **Asset size limits:** Cloudflare Workers Static Assets has a 25 MiB per-file limit. Keep images optimized (under a few MB) and never commit large videos (such as store promo MP4s) into `site/`.

## Critical Rules

- **Never use the em dash (`—`, `&mdash;`, or `&#8212;`) anywhere in the site:** Not in titles, headings, body copy, image alt text, gallery captions, or code comments. Use commas, colons, periods, parentheses, or pipes (`|`) instead.
- **Preserve Google Play privacy policy URLs:** Both legacy GitHub Pages paths must stay intact and return HTTP `200 OK`:
  - `/the-elements-public/privacy-policy/` (`site/the-elements-public/privacy-policy/index.html`)
  - `/the-elements-public/gatefarer/privacy-policy/` (`site/the-elements-public/gatefarer/privacy-policy/index.html`)
  - Do not alter the legal body text of these policies unless explicitly asked. Use `/games/<slug>/privacy-policy/` for future games.
- **Keep personal and Dal Design emails separated:**
  - `theelements-support@gmail.com` is the support address for Dal Design games (used on `/games/`, game pages, privacy policies, footer, and the Dal Design card on `/about/`).
  - `dan.rusei@gmail.com` belongs only in Dan Rusei's engineering/personal card on `site/about/index.html`. Never place it on Dal Design, game, or privacy policy pages, or in the global footer.

## Consistency Conventions

- Reuse the shared header, footer, inline theme-init `<script>`, `/assets/css/style.css`, `/assets/js/main.js`, and `/assets/img/favicon.svg` across all pages.
- Keep all internal links and asset references root-relative (`/games/`, `/assets/...`) so they work at any nesting depth.
- Update `site/sitemap.xml` when adding or removing public pages.

