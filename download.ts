# MVPBuilder

> Generate production-ready Next.js + Supabase MVPs from a single idea.

## What it does

- **Planner** — Claude analyzes your idea into a structured plan (pages, data model, API routes)
- **Critic** — Claude trims scope to true MVP size (removes over-engineering)
- **Builder** — Deterministic template engine generates all files from the plan
- **Export** — Download a ZIP with working Next.js code, ready to deploy

## Stack
- **App**: Next.js 14 + TypeScript + Tailwind CSS
- **Auth + DB**: Supabase
- **AI pipeline**: Google Gemini 1.5 Flash (free tier)
- **Export**: JSZip

## Setup

```bash
# 1. Clone & install
npm install

# 2. Environment variables
cp .env.local.example .env.local
# Fill in your keys

# 3. Supabase schema
# Open Supabase dashboard → SQL Editor → paste supabase/schema.sql → Run

# 4. Dev server
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

```bash
# Push to GitHub, then:
vercel deploy
# Add env vars in Vercel dashboard
```

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_KEY` | Supabase service role key (for API routes) |
| `GEMINI_API_KEY` | Google Gemini API key (free tier available) |
