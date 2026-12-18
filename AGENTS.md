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

## Danube articles

Write for engineers evaluating Danube for a real workload. Help readers see a capability in action, understand why it behaves that way and reproduce the result. Use [the branching article](site/articles/branching-event-streams/index.html) as a reference. Adapt the order, length and format to the problem.

- Start with a concrete engineering question. Follow one recognizable order, job or sensor reading through the scenario so readers can trace cause and effect.
- Store separate article images, SVGs, diagrams, thumbnails and recordings in `site/assets/img/articles/<article-slug>/`, matching the page directory under `site/articles/`. Reference them with root-relative URLs such as `/assets/img/articles/streaming-to-iceberg/order-flow.svg`. Keep shared site assets in their existing locations. Interactive SVG markup may stay inline in its article.
- Prefer editable SVG diagrams. Use animation or a small vanilla JS interaction when changing a condition makes the behavior easier to understand. Label simulations clearly and keep the main takeaway readable with JavaScript disabled or reduced motion enabled.
- Explain what the client requests, what the broker does and what the application must still handle. Include a relevant trade-off, limit or failure case that could change an adoption decision.
- Give readers a short path to verify the claim. Show the key command or code fragment and the observable result. Link directly to the matching runnable directory in [danube-examples](https://github.com/danube-messaging/danube-examples). Keep complete programs, setup scripts and assertions there. Choose Go, Rust or Python for SDK examples. Avoid Java.
- Keep installation, configuration reference and SDK tutorials in Danube Docs. Link to the [local setup guide](https://danube-messaging.com/getting-started/local/), [broker modes](https://danube-messaging.com/getting-started/broker-modes/) and relevant feature pages as needed.
- Keep prose short and centered. The branching article uses a 736px desktop text column with wider diagrams. Check small screens, both themes, keyboard controls and code overflow.
- Before publishing, run the companion example against Danube and compare its event IDs, outputs and behavior with the article and visuals. Report anything unverified. Check the articles index, sitemap and links. When publishing both repositories, push the example first so the link works when Dev State deploys.
