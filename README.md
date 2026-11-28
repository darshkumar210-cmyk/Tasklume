# Tasklume

**Every task. One simple solution.**

Tasklume is a browser-first productivity utility suite featuring 30 local client-side tools (PDF, Image, Text, Calculators, and Developer utilities) plus 5 optional AI writing & discovery helpers powered by Groq Cloud (primary) and Google Gemini (failover).

## Architecture

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Vite 8 (`src/`)
- **Backend & Edge Routing**: Cloudflare Workers with Static Assets (`src/worker.ts`, `src/workerCore.ts`, `wrangler.jsonc`)
- **API Endpoints**:
  - `GET /api/health`
  - `GET /api/ai/status`
  - `POST /api/ai/process`
  - `POST /api/ai/discover`
  - `POST /api/ai/chat`
  - `POST /api/feedback` (via Resend HTTP API)
  - `POST /api/events`
  - `GET /api/admin/stats` (Bearer `TASKLUME_ADMIN_TOKEN`)
- **Dynamic SEO Endpoints**: `GET /robots.txt` and `GET /sitemap.xml` served dynamically from `src/data/siteRoutes.ts` using `APP_URL` or the live request origin.

## Local Development

```bash
npm install
npm run dev
```

Vite serves the frontend and bridges `/api/*`, `/robots.txt`, and `/sitemap.xml` directly to `src/workerCore.ts` on `http://localhost:3000`.

## Cloudflare Deployment

1. Build the production frontend bundle:
   ```bash
   npm run build
   ```
2. Configure Worker secrets in Cloudflare:
   ```bash
   npx wrangler secret put GROQ_API_KEY
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TASKLUME_ADMIN_TOKEN
   ```
3. Preview locally with Wrangler or deploy to Cloudflare:
   ```bash
   npm run cf:dev
   npm run deploy
   ```
4. Once your final Cloudflare domain is assigned, set `APP_URL` in `wrangler.jsonc` (or Cloudflare Dashboard -> Workers & Pages -> Settings -> Variables and Secrets) and redeploy.
