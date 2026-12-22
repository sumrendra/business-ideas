# Deployment runbook — businessideas.live on GCP

Last audited: **2026-12-12**. Confirmed by the owner and by GitHub check-runs: **production deploys via a Cloud Build trigger on every push to `main`.** `gcloud` was not available during the audit, so items marked ⚠ are unverified until `scripts/gcp-audit.sh` is run.

## 1. Architecture

```
Sanity (content)  ──webhook──▶  POST /api/revalidate  (purges ISR cache, no deploy)
      ▲
      │ GROQ (server-side)
Browser ─▶ Cloudflare (DNS + proxy) ─▶ Cloud Run `business-ideas` (asia-south1, Next.js standalone, :3000)
                                            ├─ Neon Postgres (DATABASE_URL)        tender-search, neon-incentives
                                            ├─ data.gov.in (DATA_GOV_IN_API_KEY)   MCA21 / Udyam
                                            └─ Google Maps/Places (GOOGLE_MAPS_API_KEY)  local-radar, hyperlocal

Code: GitHub (sumrendra/business-ideas, public) ─push to main─▶ Cloud Build trigger ─▶ Artifact Registry ─▶ Cloud Run
```

| Item | Value |
|---|---|
| GCP project | `business-ideas-495110` (visible in the Cloud Build check name on every commit) |
| Service / region | `business-ideas` / `asia-south1` |
| Pipeline | Cloud Build trigger (2nd-gen GitHub connection, `asia-south1`) running `cloudbuild.yaml` |
| Image | `asia-south1-docker.pkg.dev/<project>/<repo>/business-ideas:<COMMIT_SHA>` and `:latest` (names come from trigger substitutions `_AR_*`, `_SERVICE_NAME`) |
| Runtime | node:20-alpine, non-root, `node server.js`, port 3000 |
| Sizing | 512Mi, 1 CPU, min 0 / max 10 instances |
| Runtime secrets | Configured **on the Cloud Run service** (set once). `cloudbuild.yaml`'s `gcloud run deploy` has no secret/env flags, so each deploy **keeps** the service's existing bindings. |
| Content updates | Sanity publish → webhook → ISR purge. No deploy needed. |
| Code updates | merge to `main` → Cloud Build (every push to `main`, including blog-bot merges) |

## 2. How to see whether a deploy worked (no gcloud needed)

Cloud Build posts a check-run on each commit:

```bash
gh api repos/sumrendra/business-ideas/commits/main/check-runs \
  --jq '.check_runs[] | select(.app.slug=="google-cloud-build") | {name, status, conclusion, details_url}'
```
`conclusion: success` = image built, pushed, and Cloud Run revision deployed. `details_url` links to the build log in the GCP console.

Note: JS chunk filenames are content-hashed, so a docs-only deploy leaves the site's chunk fingerprint unchanged; use the check-run, not the HTML, to confirm those.

## 3. Audit findings (2026-12-12)

| # | Finding | Status |
|---|---|---|
| 1 | `deploy.yml` (GitHub Actions + Workload Identity) never worked: GitHub secrets `GCP_PROJECT_ID`, `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT` don't exist. It ran on every push to `main` and showed a red ❌ next to a healthy Cloud Build ✅. | **Fixed in repo:** `deploy.yml` is now manual-only fallback; it no longer runs on push. |
| 2 | `auto-merge-blogs.yml` dispatched `deploy.yml` after each blog merge (a second, failing deploy). Cloud Build already deploys the merge push. | **Fixed in repo:** dispatch step removed. |
| 3 | Cold start after idle ≈ **25 s** on first request (min instances = 0, 512Mi). Hurts first-visit UX and SEO crawlers. | ⚠ Recommend `--min-instances=1` (≈ small monthly cost) — decision below. |
| 4 | `cloudbuild.yaml` uses `--no-cache`: every build re-downloads all deps (slower builds). | Optional tune. |
| 5 | `app/api/feedback` falls back to `feedback.jsonl` on local disk if `SANITY_WRITE_TOKEN` isn't bound → data lost on Cloud Run. | ⚠ **`DATABASE_URL` confirmed missing** on 2026-12-12 (tender-search and neon-incentives return 500 `ECONNREFUSED 127.0.0.1:5432`; see `docs/PROJECT-STATUS.md`). Also verify the service has `SANITY_WRITE_TOKEN`, `DATABASE_URL`, `DATA_GOV_IN_API_KEY`, `GOOGLE_MAPS_API_KEY`, `SANITY_API_TOKEN`, `SANITY_WEBHOOK_SECRET` (run the audit script; it lists missing ones). |
| 6 | No PR check, no `.dockerignore`, no branch protection. | **Added:** `ci.yml`, `.dockerignore`. Branch protection: your call (below). |
| 7 | `npm run lint` is unusable (no ESLint config). `@sanity/client` is used by seed scripts but undeclared. `NEXT_PUBLIC_SITE_URL` is passed everywhere but unused. | Documented; left as is. |
| 8 | 6 stale unmerged remote branches (`blog/*`, `chore/package-lock-update`, `feature/haril`). | Cleanup optional. |

Local verification on `main` @ `78c5bfe`: `tsc --noEmit` ✅ · `npm run build` ✅ · live chunk hashes match a fresh local build, i.e. production is running current `main`.

## 4. Everyday flow

`CLAUDE.md` § Change workflow. In short: branch → `npx tsc --noEmit && npm run build` → PR (CI "Typecheck & build" green) → merge → Cloud Build deploys → confirm check-run (§2) → smoke test (§5).

**Important:** the Cloud Build trigger deploys *every* push to `main` regardless of CI. The PR check is the only gate, so don't push broken code straight to `main`.

**Never merge two PRs back to back.** Each push to `main` starts its own Cloud Build and builds run concurrently; whichever `gcloud run deploy` finishes *last* wins, even if it carries older code. On 2026-12-16 two PRs merged 6 s apart, the docs-only build finished 23 s after the SEO build and silently overwrote it (both check-runs showed success). Merge one PR, wait for its build to finish (§2), then merge the next. After any deploy, confirm the change is actually live (§5) rather than trusting the green check. Recovery: push any commit to `main` (or click Rebuild on the right build in Cloud Build history).

## 5. Post-deploy smoke test

```bash
S=https://businessideas.live
for p in / /business-ideas /blog /startups /tools /api/search-index /sitemap.xml; do
  printf "%-22s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 $S$p)"
done                                   # all 200 (first request may take ~25s on a cold instance)
curl -s -o /dev/null -w 'revalidate (no secret) → %{http_code}\n' -X POST $S/api/revalidate   # 401
curl -s -o /dev/null -w 'tender-search (needs DATABASE_URL) → %{http_code}\n' "$S/api/tender-search/search?q=test"   # not 500
```
Open `/studio` and confirm login. Logs: `gcloud run services logs read business-ideas --region asia-south1 --limit 50`.

## 6. Rollback (≈30 s, no rebuild)

```bash
gcloud run revisions list --service business-ideas --region asia-south1 --limit 5
gcloud run services update-traffic business-ideas --region asia-south1 --to-revisions=<GOOD_REVISION>=100
```
Pinning traffic to a revision **stays pinned**: later deploys create new revisions but won't receive traffic until you run `gcloud run services update-traffic business-ideas --region asia-south1 --to-latest`. So: roll back, fix forward on `main`, confirm the fix deployed, then `--to-latest`.

## 7. Optional hardening (decide when ready)

- **Min instances:** `gcloud run services update business-ideas --region asia-south1 --min-instances=1` removes the ~25 s cold start. Note `cloudbuild.yaml` passes `--min-instances=0` on every deploy, so a manual change is **reverted by the next deploy** — change it to `1` in `cloudbuild.yaml` to make it stick.
- **Branch protection on `main`:** require PR + status check "Typecheck & build". `auto-merge-blogs.yml` pushes straight to `main` as `blog-bot`, so allow it as a bypass actor or it will break blog publishing.
- **GitHub Actions deploy (`deploy.yml`)** is kept only as a manual fallback. To revive it you'd need the three missing secrets plus a Workload Identity pool; not needed while Cloud Build works. Delete the file if you'd rather have one pipeline.

## 8. Sanity webhook (verify once)

sanity.io/manage → project → API → Webhooks: URL `https://businessideas.live/api/revalidate?secret=<SANITY_WEBHOOK_SECRET>`, POST, dataset `production`, create/update/delete, filter `_type in ["businessIdea","post","startup","startupFounder"]`, projection `{_type, slug}`, drafts off. ⚠ not verified from here.

## 9. Secrets hygiene
- `.env.local` is gitignored; never commit tokens. `SANITY_WRITE_TOKEN` (Editor) lives locally, in GitHub (blog seeding) and should be on the Cloud Run service (feedback form). Rotate in sanity.io/manage if leaked.
- The repo is **public**: anything committed is world-readable.
