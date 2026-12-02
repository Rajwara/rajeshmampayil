# Rajesh Mampayil — Portfolio

Next.js (App Router) version of the single-page portfolio.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected defaults (Framework: Next.js, Build: `next build`) and click **Deploy**.

## Structure

- `app/page.tsx` – page markup and content (experience entries and FAQs are arrays at the top)
- `app/globals.css` – all styles
- `components/PortfolioEffects.tsx` – animations and interactions (GSAP)
- `public/images/` – images
