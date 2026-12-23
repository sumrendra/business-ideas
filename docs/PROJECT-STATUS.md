# Project status & handoff — businessideas.live

**Read this first in any new session or Claude Project thread**, then `CLAUDE.md`. It records what was verified, what is broken, and what was decided. Update it (and the "Last updated" line) whenever something here changes.

Last updated: **2026-12-12** · Verified against `main` @ `0dc5bf5`.

## 1. Current state (verified 2026-12-12)

| Area | State | How it was verified |
|---|---|---|
| Live site | ✅ Up. `/`, `/business-ideas`, `/blog`, `/startups`, `/tools`, `/api/search-index`, `/sitemap.xml`, `/studio` all 200 | curl smoke test after the 12 Dec deploy |
| Code on main | ✅ `npx tsc --noEmit` and `npm run build` pass | local run on `78c5bfe`; CI "Typecheck & build" on PR #18 |
| Deploy pipeline | ✅ Cloud Build trigger on every push to `main` (GCP project `business-ideas-495110`, Cloud Run `business-ideas`, `asia-south1`) | `google-cloud-build` check-run success on `0dc5bf5`; owner confirmed |
| Live code = repo code | ✅ Live JS chunk hashes matched a fresh local build | compared before the 12 Dec deploy |
| Content | ✅ Blog posts through 6 Dec 2026 are live (144 URLs in blog sitemap) | `sitemap-blogs.xml` |
| Revalidation webhook endpoint | ✅ rejects missing secret with 401 | curl. Whether Sanity is actually configured to call it is **not verified** |

## 2. Open issues

### ✅ Fixed 22 Dec 2026: redirects hidden by the Cloudflare Worker
All traffic passes through a Cloudflare Worker that forwards to Cloud Run. It used `redirect: 'follow'`, so it followed the app's redirects itself and visitors got a 200 at the old address. It now uses `redirect: 'manual'` and also sends `http://` and `www.` to `https://businessideas.live`. The Worker is edited in the Cloudflare dashboard, not in this repo. After changing it, check that `/screener` returns 307 and `http://` returns 301.

### Scheme limits
Shared limits and their sources are in `lib/schemes.ts`; wording is in `components/SchemesFinder.tsx`. Entries with `checked: true` were confirmed on the date in `SCHEMES_CHECKED`. The other central schemes and all state schemes still need checking.

### Search signals (Dec 2026)
- **Sitemap dates** come from content dates only (`lib/sitemap.ts`). Pages with no content date are listed without one. Don't use `new Date()`.
- **Related links** are chosen in `lib/related.ts`: relevant picks first, then a fixed rotation so every idea and startup is linked from another page. Policy Pulse items are not recommended as guides.
- **Categories** live in `lib/categories.ts`; the pages and the sitemap both read them.
- **Guides at `/blogs/`**: six, written in `lib/guides.ts` with hand-picked ideas; menu names are in `lib/guide-links.json`. Costs and margins come from the idea records. Fourteen overlapping pages redirect permanently, listed in `lib/retired-pages.json`. The old Sanity posts with those slugs still exist but are never listed or shown.
- **Imported startup text** can contain leftover Wikipedia code. `lib/clean-text.ts` removes it when the page is shown; the CMS records are unchanged.

### 🔴 P1 — `DATABASE_URL` is not set on the Cloud Run service
**Update 22 Dec 2026:** the pages that need it (`/tender-search`, `/screener`, `/capex-tracker`) now redirect temporarily to `/tools` and are out of the menus. The state lookup on idea pages was replaced with a link to `/incentives`. To bring a tool back, set the variable, then remove its redirect in `next.config.mjs` and restore its menu entries.

Evidence: `GET /api/tender-search/search?q=test` → 500 `connect ECONNREFUSED 127.0.0.1:5432`; `GET /api/neon-incentives?state=Gujarat` → 500 `{"incentives":[],"error":"DB error"}`.
Probably pre-existing (no app code changed; `cloudbuild.yaml` doesn't touch env vars), but the start date is unknown.

User-visible impact:
- **/tender-search** loads but every search fails.
- **State incentives box on `/business-ideas/<slug>`**: the state dropdown shows (hard-coded list) but picking a state returns nothing.
- **/incentives** looks fine because it silently falls back to the curated list in `lib/incentives.ts` (`catch { return [] }`); only the DB-sourced extra rows are missing.

What the database is: **Neon Postgres, outside GCP.** Tables: `tenders`, `bid_results`, `scrape_log` (created by `scripts/setup-tender-db.mjs`, filled by `scripts/scrape-gem.mjs`, `scrape-cppp.mjs`, `scrape-mahatenders.mjs` run by hand on the owner's machine; no scheduler) and `state_incentives` (created outside this repo). Tender data is only as fresh as the last manual scrape. The Neon project/connection string is **not in the repo or `.env.local`**; the owner must find it at console.neon.tech (→ project → Connect) — it may no longer exist.

Fix (owner action, needs the Neon string): Secret Manager → new secret `DATABASE_URL` → Cloud Run `business-ideas` → Edit & deploy new revision → Variables & Secrets → reference it as env `DATABASE_URL` (latest). Grant the runtime service account Secret Accessor if prompted. Later deploys keep it. Re-test with the curl commands in `docs/DEPLOYMENT.md` §5. Then re-run the tender scrapers if data is stale.

### 🟠 P2 — Other Cloud Run runtime variables unverified
Expected on the service: `SANITY_API_TOKEN`, `SANITY_WEBHOOK_SECRET`, `SANITY_WRITE_TOKEN`, `DATABASE_URL`, `DATA_GOV_IN_API_KEY`, `GOOGLE_MAPS_API_KEY`. Without `SANITY_WRITE_TOKEN` the feedback form silently loses submissions (writes `feedback.jsonl` to an ephemeral disk). `gcloud` is not installed on the owner's machine, so `scripts/gcp-audit.sh <project-id>` has not been run. Alternative: read the Variables & Secrets tab in the Cloud Run console.

### 🟡 P3 — Performance and cost
- First request after idle took **~25 s** (min instances 0, 512Mi). Fix: set `--min-instances=1` **in `cloudbuild.yaml`** (it passes `--min-instances=0` on every deploy and would revert a console change). Costs a small monthly amount; owner's call.
- Every push to `main` triggers a 10–14 min build, including blog merges whose content is already live via Sanity. Optional: add an "ignored files" filter on the Cloud Build trigger (`scripts/seed-post-*`, `docs/**`, `*.md`).

### ⚪ P4 — Housekeeping
- No branch protection on `main`; CI (`ci.yml`) is advisory. Cloud Build deploys regardless of CI, so never push unchecked code to `main`. If enabling protection, allow the `blog-bot` pushes from `auto-merge-blogs.yml`.
- `npm run lint` unusable (no ESLint config; adding one makes `next build` lint too — risky).
- `@sanity/client` used by seed scripts but undeclared in `package.json`; `NEXT_PUBLIC_SITE_URL` passed everywhere but unused.
- 6 stale unmerged remote branches (`blog/*`, `chore/package-lock-update`, `feature/haril`).
- Untracked, outdated `AGENTS.md` (copy of the old CLAUDE.md) and `.codex/` in the owner's checkout; align or delete.
- Sanity webhook → `/api/revalidate` configuration not verified (checklist in `docs/DEPLOYMENT.md` §8).

## 3. Decisions made (don't re-litigate)

| Decision | Detail |
|---|---|
| Production deploy path | **Cloud Build trigger on push to `main`** running `cloudbuild.yaml`. Confirmed by owner and by GitHub check-runs. |
| `deploy.yml` | Manual-only fallback. It never had its GCP secrets and used to show a false red ❌ on every push. Not the pipeline. |
| `auto-merge-blogs.yml` | No longer dispatches `deploy.yml`; the push to `main` already deploys. |
| Blog automation | Runs on **someone else's account**, outside this owner's setup. Out of scope: don't try to find, recreate or manage it. Its commits appear on `main` as "Claude blog: …" (weekly, Sundays ~03:00 UTC, last seen 6 Dec 2026). |
| Change flow | branch → `npx tsc --noEmit && npm run build` → PR (CI green) → merge → Cloud Build → confirm check-run → smoke test. See `CLAUDE.md`. |
| Merge authority | Owner said (2026-12-12) merging to `main` to test the pipeline is fine. Still prefer PR + green CI. |

**Idea pages (23 Dec 2026).** The layout is `components/idea/IdeaDetail.tsx`: key figures, costs, profit calculator, licences, loans, first steps, demand, competitors, risks, sources. An idea without the new fields shows its older estimates, labelled as estimates. To publish a researched idea, fill in `cost_breakup`, `calculator`, `sources`, `checked_by` and `checked_on` in the Studio. A cost line without a source link shows as "Our estimate".

## 4. Where things live

| Thing | Location |
|---|---|
| Content (ideas, posts, startups, founders, feedback) | Sanity (project id in `.env.local` / GitHub secrets) |
| Static datasets (curated incentives, funding, compliance, trends snapshot) | `lib/` files |
| State incentives check | `lib/incentives.ts`: every entry checked 23 December 2026 (61 confirmed, 19 marked not confirmed, 19 states). Sources, open questions and removals are in the comment at the top. Recheck Bihar after 31 December 2026, when its package closes. Rows from Neon are not checked and show "Not confirmed" |
| Tender + DB-sourced incentive data | Neon Postgres (outside GCP) |
| Code, docs, CI | GitHub `sumrendra/business-ideas` (public) |
| Build + deploy | Cloud Build trigger → Artifact Registry → Cloud Run (`asia-south1`) |
| DNS / CDN | Cloudflare |
| Secrets | Cloud Run service config (runtime), Cloud Build trigger substitutions (`NEXT_PUBLIC_*`), GitHub secrets (blog seeding only), `.env.local` (local only, gitignored) |

## 5. Working across local sessions and Claude Projects

- A **local Code session** (desktop app, this folder) can use the owner's machine: `.env.local`, `npm run dev`, scrapers, `gh`, and `gcloud` once installed. It sees uncommitted and untracked files.
- A **Claude Project thread** runs in the cloud from the **GitHub repo**: it sees only what is pushed to GitHub, not `.env.local`, untracked files, or the owner's logged-in tools. Fine for planning, code changes via PRs, and reading these docs.
- Therefore: anything a future thread must know goes in git (this file, `CLAUDE.md`, `docs/`). Secrets never do.
- Checks any thread can run without special access: the curl smoke test and the Cloud Build check-run command in `docs/DEPLOYMENT.md`.

## 6. Suggested next steps (in order)
1. Owner adds `DATABASE_URL` to Cloud Run (P1), then re-run the smoke test.
2. Owner confirms the other runtime variables on the service (P2), or installs `gcloud` and runs `scripts/gcp-audit.sh`.
3. Decide min-instances (P3) and the Cloud Build ignore filter.
4. Then normal feature work through the change flow in `CLAUDE.md`.
