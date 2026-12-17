# ChiniCheck (`sugar.veervikram.in`)

**Indian Packaged Snacks Sugar & Label Visual Decoder** — built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, `html-to-image`, and `tesseract.js`.

## Features
- **46+ Curated Indian Packaged Snacks (`src/data/snacks.ts`):** Biscuits, "health" drinks & cereals, juices, sodas, spreads, and sweets with `isHealthTrap` flags, Gen-Z roasts, and practical Indian swaps.
- **Interactive Teaspoon Stack Visualizer:** Toggle between *What the Brand Claims (1 Serving)* and *What You Actually Eat (Full Pack)* with staggered spring-animated teaspoons/sugar cubes (`1 tsp = 4g`) and a WHO 25g/day meter (`CHILL`, `LOWKEY SUS`, `WILDIN'`, `SUGAR SPEEDRUN`).
- **Hidden Sugar Alias X-Ray (`src/lib/aliases.ts`):** Highlights sneaky aliases (`Maltodextrin`, `Liquid Glucose`, `Invert Sugar Syrup`, `Dextrose`, `Concentrated Fruit Juice`, etc.) with tap-to-explain popovers.
- **VS Snack Battle Mode (`/` tab & `/compare`):** Viral head-to-head matchups with animated teaspoon bars and a Plot Twist verdict.
- **Label Scanner + Custom Decoder (`/api/scan-label`):** Uses Gemini Vision when `GEMINI_API_KEY` is configured, and seamlessly falls back to client-side `tesseract.js` OCR + manual quick-decode sliders with zero API keys required.
- **1-Click Viral Share Card ("Receipt of Shame"):** Downloads a crisp PNG story card via `html-to-image` + copies share text.

## Local Setup

```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY for AI Vision label scan
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel (`sugar.veervikram.in`)

1. Push to GitHub and import into Vercel (`npx vercel --prod`).
2. *(Optional)* Add `GEMINI_API_KEY` and `GEMINI_API_KEY_BACKUP` in Vercel Project Environment Variables.
3. Add custom domain `sugar.veervikram.in` in Vercel -> **Settings -> Domains**, and add the corresponding `CNAME` record in GoDaddy DNS.
