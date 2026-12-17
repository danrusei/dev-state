# Dev State & Dal Design — Site Rebuild Plan

This document captures the full context, architecture, requirements, and execution plan for rebuilding `https://dev-state.com` from scratch and migrating hosting/DNS to Cloudflare.

---

## 1. Context & Goals

- **Primary Domain:** `https://dev-state.com` (registered at GoDaddy; moving DNS and hosting to Cloudflare Workers with Static Assets).
- **Repository:** `https://github.com/danrusei/dev-state`
- **Clean Start:** Do **not** migrate any old blog posts or Hugo theme files from `danrusei/danrusei.github.io`. The old Hugo site stays untouched on GitHub Pages until DNS cutover is complete and verified.
- **Related Official Site:** `https://danube-messaging.com` (already hosted on Cloudflare; hosts the official Danube Messaging documentation).
- **Owner / Contact Info** *(confirm before publishing)*:
  - Author: Dan Rusei
  - GitHub: `https://github.com/danrusei`
  - LinkedIn: `https://linkedin.com/in/danrusei`
  - Email: `dan.rusei@gmail.com`

---

## 2. Site Pillars

The new `dev-state.com` serves two distinct audiences with clear separation and navigation from the homepage:

### Pillar 1 — Dal Design (Father & Son Indie Game Studio)
- **Studio Overview:** Presentation of **Dal Design** and the apps/games built together.
- **Published Game — *The Elements*:**
  - Google Play Store: `https://play.google.com/store/apps/details?id=com.theelements.game&hl=en`
  - Dedicated presentation page with game overview, key features, screenshot gallery, Google Play Store badge/CTA, and privacy policy link.
- **Upcoming Games — *Gatefarer* & Future Titles:**
  - Teaser/presentation page for *Gatefarer* (and a scalable card/page pattern for future Dal Design releases) with privacy policy links.

### Pillar 2 — Danube Messaging & Engineering Articles
- **Danube Messaging Spotlight:** Accurate, up-to-date introduction linking directly to `https://danube-messaging.com` for official documentation.
- **Interactive Technical Articles:** New blog posts built with vanilla HTML/CSS/JS featuring interactive diagrams, walkthroughs, and visual demos covering Danube Messaging and other engineering topics.

---

## 3. Critical Requirement — Preserved Privacy Policy URLs (Google Play Compliance)

Currently, `dev-state.com` relies on GitHub Pages' automatic subpath mounting of project repository `https://github.com/danrusei/the-elements-public`. **Moving `dev-state.com` off GitHub Pages to Cloudflare Workers stops that automatic routing**, which would break live Google Play Store privacy links if not preserved.

Both existing URLs **must** be hosted inside this repository at the exact same paths and return HTTP `200 OK`:

- `site/the-elements-public/privacy-policy/index.html` → `https://dev-state.com/the-elements-public/privacy-policy/`
- `site/the-elements-public/gatefarer/privacy-policy/index.html` → `https://dev-state.com/the-elements-public/gatefarer/privacy-policy/`

For future games (beyond the existing links above), use clean paths under `/games/<slug>/privacy-policy/`.

---

## 4. Tech Stack & Directory Structure

- **Stack:** Pure semantic HTML5 + modern CSS3 + minimal vanilla JavaScript.
- **No static site generator, no Hugo, no theme dependencies, no build pipeline.**
- **Publish Directory (`site/`):** All web-facing files live under `site/` so repository documentation (`PLAN.md`, `README.md`, etc.) is never served at the web root.
  - Cloudflare Workers Static Assets configuration (`wrangler.jsonc` + Git integration):
    - **Production branch:** `main`
    - **Build command:** *(empty)*
    - **Deploy command:** `npx wrangler deploy`
    - **`wrangler.jsonc` assets directory:** `./site` (`not_found_handling: "404-page"`)

### Target Directory Tree

```text
dev-state/
├── PLAN.md
├── README.md
├── wrangler.jsonc
└── site/
    ├── index.html                                          # Homepage: Dal Design showcase + Danube / Articles spotlight
    ├── 404.html                                            # Custom 404 page
    ├── robots.txt
    ├── sitemap.xml
    ├── about/
    │   └── index.html                                      # About Dan Rusei & Dal Design, contact & social links
    ├── games/
    │   ├── index.html                                      # Dal Design studio overview & all games catalog
    │   ├── the-elements/
    │   │   └── index.html                                  # The Elements presentation page + Google Play CTA
    │   └── gatefarer/
    │       └── index.html                                  # Gatefarer teaser / presentation page
    ├── articles/
    │   ├── index.html                                      # Technical articles index (Danube Messaging & Others)
    │   └── <post-slug>/
    │       └── index.html                                  # Interactive HTML/CSS/JS technical article pages
    ├── the-elements-public/
    │   ├── privacy-policy/
    │   │   └── index.html                                  # Preserved exact URL for Google Play (The Elements)
    │   └── gatefarer/
    │       └── privacy-policy/
    │           └── index.html                              # Preserved exact URL for Google Play (Gatefarer)
    └── assets/
        ├── css/
        │   └── style.css                                   # Shared design system, layout, cards, typography
        ├── js/                                             # Optional shared UI & interactive article scripts
        └── img/                                            # Dal Design logo, game icons, screenshots, article visuals
```

---

## 5. Implementation Phases

### Phase 1 — Content & Assets Prep
- Retrieve the exact HTML/markdown/text of both privacy policies from `https://github.com/danrusei/the-elements-public`.
- Gather Dal Design assets: studio bio/logo, *The Elements* icon, screenshots, feature copy, and *Gatefarer* teaser text/visuals.
- Confirm public contact details and links (`about/index.html`).

### Phase 2 — Build Core Static Site (`site/`)
- Create `site/assets/css/style.css` (responsive layout, CSS custom properties, shared navigation header/footer, game presentation cards, clean article typography).
- Build `site/index.html` showcasing both **Dal Design** and **Danube Messaging / Interactive Articles**.
- Build `site/games/index.html`, `site/games/the-elements/index.html`, and `site/games/gatefarer/index.html`.
- Populate `site/the-elements-public/privacy-policy/index.html` and `site/the-elements-public/gatefarer/privacy-policy/index.html`.
- Build `site/articles/index.html` and an interactive article starter template for upcoming Danube Messaging deep dives.
- Build `site/about/index.html`, `site/404.html`, `site/robots.txt`, and `site/sitemap.xml` (plus Open Graph metadata and favicon).

### Phase 3 — Cloudflare Workers Preview & QA
- Connect `danrusei/dev-state` to Cloudflare Workers (`Build command:` blank, `Deploy command: npx wrangler deploy`, `wrangler.jsonc` serving `./site`).
- Verify layout across desktop and mobile on the generated `*.workers.dev` preview URL.
- Confirm `/the-elements-public/privacy-policy/` and `/the-elements-public/gatefarer/privacy-policy/` return `200 OK` and render properly.

### Phase 4 — Zero-Downtime DNS & Custom Domain Cutover
- Ensure `dev-state.com` DNS is active on Cloudflare.
- Bind `dev-state.com` (and `www.dev-state.com` redirect to apex) via Worker **Settings → Domains & Routes → Custom domain**.
- Remove old GitHub Pages `A` records if not replaced automatically.
- Verify HTTPS and `200 OK` on `https://dev-state.com/`, `https://dev-state.com/the-elements-public/privacy-policy/`, and `https://dev-state.com/the-elements-public/gatefarer/privacy-policy/`.
- Remove the `dev-state.com` custom domain from `danrusei/danrusei.github.io` GitHub Pages settings (and archive the old repo if desired).

### Phase 5 — Post-Launch
- Double-check links from Google Play Store and Google Play Console.
- Enable cookie-less **Cloudflare Web Analytics** (no retired UA tracking codes needed).
- Add `site/app-ads.txt` later if Dal Design integrates mobile ads.

