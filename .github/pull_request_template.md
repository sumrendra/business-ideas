## What & why
<!-- One or two sentences. Link the page(s) affected. -->

## Checks
- [ ] `npx tsc --noEmit && npm run build` passes locally
- [ ] Checked on a mobile width (Android 4G is the primary reader)
- [ ] India-only copy/data: ₹ lakhs/crores, named schemes, no US-SaaS tone (`PRODUCT.md`)

## Deploy impact
- [ ] New/changed env var or secret? Updated `CLAUDE.md` table, `.env.local.example`, and Secret Manager + deploy bindings
- [ ] Sanity schema change? Enums in `sanity/schemas` still match `lib/sanity/types.ts`; GROQ still valid
- [ ] URL/slug change? Added permanent redirect in `next.config.mjs`; sitemap/canonical still correct
- [ ] Needs more than 512Mi / 1 CPU, or a new external service? Noted in `docs/DEPLOYMENT.md`

## After merge
- [ ] Smoke test passed (`docs/DEPLOYMENT.md` §6); rollback revision noted: `________`
