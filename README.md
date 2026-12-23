# Tiago Tescaro — Software Engineering Consulting

Static, zero-build landing page showcasing software engineering and enterprise e-commerce consulting services (Adobe Commerce / Magento 2, SAP ERP integrations, Node.js, React, Next.js, and AWS).

## Features

- **Bilingual (PT-BR / EN):** Portuguese by default with a persistent language toggle in the header and mobile drawer.
- **Executive Light Design:** Responsive layout built with pure HTML5, CSS3 custom properties, and ES modules.
- **Zero-Backend Lead Briefing:** Client-side validated briefing form that formats a summary and launches WhatsApp or the visitor's default email client.
- **Security Hardening:** Strict Content Security Policy (`<meta>`), `strict-origin-when-cross-origin` referrer policy, safe DOM updates (`textContent` only), and `rel="noopener noreferrer"` on all external links.
- **SEO & Accessibility:** Semantic landmarks, skip link, ARIA labels, Open Graph / Twitter metadata, and `ProfessionalService` / `Person` JSON-LD.

## Project Structure

```text
.
├── assets/
│   ├── profile.jpg     # Fallback portrait (640x640)
│   └── profile.webp    # Optimized WebP portrait (640x640)
├── js/
│   ├── main.js         # i18n, mobile drawer, copy email, and briefing launcher
│   └── translations.js # PT-BR and EN translation dictionary
├── favicon.svg         # Brand monogram icon
├── index.html          # Main landing page
├── styles.css          # Design tokens and responsive styles
└── README.md
```

## Local Preview

ES modules require serving over HTTP rather than opening `index.html` via `file://`. Bind strictly to localhost:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/`.

## Deployment (GitHub Pages)

Push this repository to GitHub and enable **GitHub Pages** pointing to the `main` branch root (`/`). The site is ready to be served at `https://ttescaro.github.io/consultant/`.

## Security Headers Note

GitHub Pages does not allow setting custom HTTP response headers directly. If deploying behind a custom domain and CDN/reverse proxy (such as Cloudflare), add:

- `X-Frame-Options: DENY`
- `Content-Security-Policy: frame-ancestors 'none';` (in addition to the page's CSP rules)
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
