# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository. Read this first, then **`docs/PROJECT-STATUS.md`** (current state, open issues, decisions); deeper docs are linked at the bottom.

**What this is:** businessideas.live — an India-only entrepreneur knowledge platform (business ideas, startups database, funding/compliance tools, blog). Next.js 15 App Router + Sanity v3 CMS, deployed as a container on Google Cloud Run (`asia-south1`), fronted by Cloudflare.

**Audience rule (non-negotiable):** every copy, design, and data choice assumes an Indian reader — ₹ in lakhs/crores, MCA/DPIIT/MSME/MUDRA/Udyam/GST by name. See `PRODUCT.md` (strategy, anti-references) and `DESIGN.md` (warm editorial design system) before touching UI.

## Commands

```bash
npm run dev          # dev server at localhost:3000 (Studio at /studio)
npm run dev:clean    # rm -rf .next, then dev
npm run build        # production build (standalone output) — the real gate
npx tsc --noEmit     # typecheck (fast, ~1 min)
npm run start        # serve the production build
```

- **No test suite.** The gates are `npx tsc --noEmit` and `npm run build` (CI runs both on every PR — see `.github/workflows/ci.yml`).
- **`npm run lint` does not work**: there is no ESLint config, so `next lint` prompts interactively. Don't add `.eslintrc` casually — once a config exists, `next build` also lints and any existing violation would break the Docker build.
- Node 20 in Docker/CI. Local Node is newer (25); don't rely on features absent in 20.
- Build needs network access to Sanity (static generation fetches content) and `NEXT_PUBLIC_SANITY_PROJECT_ID` set.

## Environment variables

Local: copy `.env.local.example` → `.env.local` (gitignored). Production: server secrets live on the Cloud Run service (set once; `cloudbuild.yaml` deploys keep them), `NEXT_PUBLIC_*` come from Cloud Build trigger substitutions — see `docs/DEPLOYMENT.md`.

| Variable | Scope | Used by | Prod source |
|---|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | build-time, public | `lib/sanity/client.ts`, `sanity.config.ts` | Cloud Build trigger substitution → Docker build-arg |
| `NEXT_PUBLIC_SANITY_DATASET` | build-time, public | same | Cloud Build trigger substitution → build-arg |
| `NEXT_PUBLIC_SITE_URL` | build-arg only | **unused in code** (URLs are hardcoded `https://businessideas.live`) | Cloud Build trigger substitution |
| `SANITY_API_TOKEN` | runtime, server | `readClient`/`writeClient` (startups & founders are not publicly readable) | Cloud Run service config |
| `SANITY_WEBHOOK_SECRET` | runtime, server | `app/api/revalidate` | Cloud Run service config |
| `SANITY_WRITE_TOKEN` | runtime, server | `app/api/feedback` (Editor role) | Cloud Run service config |
| `DATABASE_URL` | runtime, server | Neon Postgres: `lib/neon.ts`, `lib/tender-search/db.ts` | Cloud Run service config |
| `DATA_GOV_IN_API_KEY` | runtime, server | `lib/local-radar/mca21.ts`, `udyam.ts` | Cloud Run service config |
| `GOOGLE_MAPS_API_KEY` | runtime, server | `app/api/local-radar`, `hyperlocal`, `hyperlocal/scan` | Cloud Run service config |
| `UNSPLASH_ACCESS_KEY` | CI/scripts only | blog seed scripts (cover images) | GitHub secret |

`NEXT_PUBLIC_*` must exist at **build** time. Server-only secrets are injected at **runtime** by Cloud Run and must never be baked into the image or committed. When you add a `process.env.X` read, update this table and `.env.local.example` in the same PR, **and add the secret to the Cloud Run service before merging** — `cloudbuild.yaml` does not set secrets, so merging first ships a service missing the variable.

## Architecture

Server-rendered Next.js; no client-side data fetching for content. Sanity is the source of truth for ideas, posts, startups, founders, feedback.

### Data flow
1. Content authored in embedded Sanity Studio at `/studio` (`app/studio/[[...tool]]/page.tsx`, `force-dynamic`).
2. Pages fetch via GROQ in `lib/sanity/queries.ts` using `lib/sanity/client.ts` (`client` = anonymous CDN; `readClient` = token, uncached, for `startup`/`startupFounder`; `writeClient` = mutations).
3. Pages are static/ISR (`generateStaticParams`, `revalidate = 3600` on several pages, fetch `next.tags`).
4. Sanity webhook → `POST /api/revalidate?secret=<SANITY_WEBHOOK_SECRET>` with `{_type, slug}` → `revalidateTag`/`revalidatePath` for the affected type (`businessIdea`, `post`, `startup`, `startupFounder`).

**Consequence:** content changes (new blog post, edited idea) go live with **no deploy**. Only code, schema-affecting changes, and `NEXT_PUBLIC_*` changes need a deploy.

### Key locations
- `app/` — routes. `/business-ideas` (listing + `[slug]`), `/blog/[slug]`, `/blogs/[slug]` (six hand-written guides in `lib/guides.ts`), `/startups`, `/founders`, `/policy-pulse`, `/sectors`, tool pages (screener, capex-tracker, tender-search, local-radar, hyperlocal-opportunity, dpiit-lookup, compliance-map, export-finder, funding-*, incentives, signal-radar, sector-pulse, supply-chain, competitor-intel, locality-roi, opportunity-finder), `sitemap*.xml` routes, `robots.ts`.
- `app/api/*` — ~20 route handlers (data tools, search index, feedback, revalidate). `robots.ts` disallows `/api/` and `/studio/`.
- `lib/sanity/{queries,types,client,image}.ts` — GROQ, TS types + enum label maps, clients, image URLs.
- `lib/<tool>/` — per-tool data & logic (gap-engine, local-radar, msme, dpiit, tender-search, signal-radar, sector-pulse, trends, tools/*-data.ts static datasets).
- `sanity/schemas/` — `businessIdea`, `post`, `startup`, `startupFounder`, `feedback`. Enum values here **must match** the string literals/label maps in `lib/sanity/types.ts`.
- `components/` — UI; `components/search/` is the ⌘K global search (word ranking in `lib/search/rank.ts` over `/api/search-index`).
- `scripts/` — one-off Node ESM scripts (seeding, scraping, ingestion). **Not part of the runtime or Docker build.** Need `SANITY_WRITE_TOKEN`.

### Conventions
- Images: always `urlFor(image).width(w).height(h).url()` from `lib/sanity/image.ts`; never hand-build `cdn.sanity.io` URLs. `next.config.mjs` allows only `cdn.sanity.io/images/**`.
- `/business-ideas` filtering is URL-search-param state only (`industry`, `budget`, `stage`, `difficulty`, `tags`); `FilterSidebar` is the single client component writing them; GROQ treats empty string as "no filter".
- SEO is the growth channel: preserve slugs, canonical URLs, JSON-LD (`lib/jsonld.tsx`), sitemaps. Changing a slug needs a permanent redirect in `next.config.mjs`.
- No filesystem persistence at runtime (Cloud Run is ephemeral). `app/api/feedback` falls back to writing `feedback.jsonl` when `SANITY_WRITE_TOKEN` is missing — on Cloud Run that data is silently lost.

## Blog automation
`/blog auto | "<theme>"` → `blog-writer` agent (`.claude/agents`, `.claude/skills/blog-writer`) writes `scripts/seed-post-<slug>.mjs` and pushes branch `blog/<slug>`. `.github/workflows/auto-merge-blogs.yml` then runs the seed (publishes to Sanity), merges to `main` and deletes the branch. The push to `main` triggers the Cloud Build deploy like any other. The agent must **never** run the seed script or push to `main` itself. `/blog-rollback <slug>` unpublishes. Known quirk: any extra push to a `blog/*` branch re-runs the seed, which exits 1 ("already exists") and shows a red run — harmless.

## Change workflow (how every change reaches production)

1. **Branch** off fresh `main` (`git pull --ff-only` first — check `git status -sb` for "behind"): `feature/<name>` or `fix/<name>`. Never commit straight to `main` except the blog bot.
2. **Develop** with `npm run dev`; for UI work read `DESIGN.md`/`PRODUCT.md` and check mobile widths (primary audience is mid-range Android on 4G).
3. **Pre-push gate (local):** `npx tsc --noEmit && npm run build`. A passing `tsc` alone is not enough — the build catches static-generation and Sanity query failures.
4. **Open a PR** to `main`. CI (`ci.yml`) re-runs typecheck + build. Fill the PR template checklist (env vars, schema, SEO/redirects, Cloud Run impact).
5. **Merge** only when CI is green. Every push to `main` triggers the Cloud Build trigger (`cloudbuild.yaml`: build image → Artifact Registry → Cloud Run). It deploys regardless of CI, so never push unchecked code to `main`. Confirm with the check-run command in `docs/DEPLOYMENT.md` §2.
6. **Verify live** (see `docs/DEPLOYMENT.md` § Post-deploy smoke test): `/`, `/business-ideas`, `/blog`, `/startups`, `/api/search-index` → 200; `POST /api/revalidate` with no secret → 401.
7. **Roll back** if broken: shift Cloud Run traffic to the previous revision (one command, no rebuild) — `docs/DEPLOYMENT.md` § Rollback.

Schema changes (`sanity/schemas/*`): the Studio is part of this app, so deploy the code, then verify `/studio` loads. Never delete/rename a field that GROQ in `queries.ts` still projects.

## Deployment (summary — details in `docs/DEPLOYMENT.md`)

- Target: Cloud Run service `business-ideas`, region `asia-south1`, port 3000, 512Mi / 1 CPU, 0–10 instances, unauthenticated. Image repo: `asia-south1-docker.pkg.dev/<project>/business-ideas/nextjs`.
- `Dockerfile`: 3-stage (deps `npm ci` → build with `NEXT_PUBLIC_*` args → standalone runner as non-root `nextjs`). Never add `--omit=optional`: it drops `sharp`, and every image is then served at full size. `canvas` (used only by `scripts/solve-captcha.mjs`) is deliberately not in `package.json`.
- **Production pipeline: Cloud Build trigger on every push to `main`, running `cloudbuild.yaml`** (GCP project `business-ideas-495110`). It builds the image with `NEXT_PUBLIC_*` substitutions, pushes `:<sha>` and `:latest`, and runs `gcloud run deploy` (no secret flags → existing service secrets are preserved). Check status via the `google-cloud-build` check-run on the commit.
- `.github/workflows/deploy.yml` is a **manual-only fallback**, not the pipeline (its GCP secrets were never configured). Don't mistake it for the deploy path.
- Known: ~25 s cold start after idle (min instances 0). Details and fix in `docs/DEPLOYMENT.md` §7.
- Cloudflare proxies `businessideas.live` (DNS + CDN); no cache purge is normally needed after deploy.

## Other docs
- `docs/PROJECT-STATUS.md` — **living handoff**: verified state, open issues (e.g. missing `DATABASE_URL` on Cloud Run), decisions made. Update it when any of that changes.
- `docs/DEPLOYMENT.md` — GCP architecture, verifying deploys, rollback, smoke tests, audit findings.
- `scripts/gcp-audit.sh` — read-only script that snapshots the real GCP state (run it once you have `gcloud`).
- `PRODUCT.md`, `DESIGN.md` — product strategy and design system.
- `docs/agents-plan.md`, `docs/agents-pricing.md` — agent/product planning notes. `plan.md` — original first-time setup walkthrough (historical).
- `AGENTS.md` / `.codex/` — Codex equivalents; keep consistent with this file (AGENTS.md is currently an outdated copy).
