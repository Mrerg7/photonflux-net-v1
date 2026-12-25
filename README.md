# PhotonFlux.net

Mysterious, image-driven static site built with **Astro 7** + **Tailwind CSS 4**, deployed on **Cloudflare Workers Static Assets** with a lightweight redirect worker for canonical URL enforcement.

## Stack

- Astro 7 (static output)
- Tailwind CSS 4 via `@tailwindcss/vite`
- `@astrojs/sitemap`
- Content Collections (ready)
- Cloudflare Images CDN for the primary visual
- Full Open Graph + Twitter cards + JSON-LD structured data
- `robots.txt` + auto-generated sitemap

## Local development

```bash
npm install
npm run dev
```

## Build & Deploy (Cloudflare Workers Static Assets)

```bash
npm run build
# outputs pure static files to ./dist

# Deploy (requires wrangler logged in)
npm run deploy
# or
npx wrangler deploy
```

`wrangler.toml` serves static assets with `run_worker_first = true` so a redirect Worker always runs before assets. It 301s `www`, non-HTTPS, and `/index.html` requests to the canonical `https://photonflux.net/` URL, and attaches both `photonflux.net` and `www.photonflux.net` as custom domains.

## Domain

Production target: **https://photonflux.net**

CTA routes to: `sales@desertrich.com`

## Notes

- Fully static, edge-cached via Cloudflare.
- Mobile-first, full-viewport image with atmospheric fades, vignette, grain, and subtle drift.
- No body copy — visual + single acquisition CTA + required disclaimer footer.
