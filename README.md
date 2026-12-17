# Dev State & Dal Design

Static website for [dev-state.com](https://dev-state.com), hosted on Cloudflare Workers with Static Assets.

## What's Here

- **Dal Design:** Independent father-and-son game studio building offline, ad-free Android games with Godot:
  - *The Elements: Spirit Quest* (`/games/the-elements/`)
  - *Gatefarer: Cosmic Trade* (`/games/gatefarer/`)
  - Preserved Google Play privacy policies under `/the-elements-public/`
- **Danube Messaging & Engineering Articles:** Spotlight and links to [danube-messaging.com](https://danube-messaging.com), plus `/articles/` for upcoming interactive technical guides.

## Tech Stack

- Pure semantic HTML5, modern CSS3, and minimal vanilla JavaScript
- No static site generator, no Node build pipeline, no third-party fonts or tracking scripts
- Web root served from `site/` via `wrangler.jsonc` (`not_found_handling: "404-page"`)

## Local Preview & Deployment

Preview locally with Python:

```bash
python3 -m http.server 8080 --directory site
```

Or using Wrangler:

```bash
npx wrangler dev
```

Pushes to `main` deploy automatically via Cloudflare Workers Git integration (`npx wrangler deploy`).

