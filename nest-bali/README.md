# The Nest Bali

Next.js (App Router) version of the one-page site for The Nest, Buwit, Tabanan.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. In Vercel choose **Add New → Project** and import this repository.
2. Set **Root Directory** to `nest-bali` (this folder).
3. Keep the detected defaults (Framework: Next.js) and click **Deploy**.
4. Optional: add an environment variable `LEADS_WEBHOOK_URL` (Project → Settings →
   Environment Variables) pointing at your form handler – Google Apps Script,
   Formspree, Make, Zapier… Every waitlist / brochure request is POSTed there.
   Without it, leads only appear in the Vercel function logs.

## Structure

- `components/NestSite.tsx` – the whole page: markup, villa filter, villa gallery modal,
  waitlist modal, fireflies, scroll reveals, count-ups, parallax
- `lib/villas.ts` – villa data (names, prices, sizes, galleries, descriptions)
- `app/globals.css` – all styles; colours and fonts are at the top in `:root`
- `app/api/leads/route.ts` – receives form submissions and forwards them
- `public/img`, `public/fonts` – images, video and fonts
