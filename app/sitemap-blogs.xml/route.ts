import { client } from '@/lib/sanity/client'
import { POST_SLUGS_QUERY, POLICY_PULSE_SLUGS_QUERY } from '@/lib/sanity/queries'
import { GUIDES, REPLACED_POST_SLUGS, guideIdeaSlugs } from '@/lib/guides'
import { fetchIdeaDates, latest, urlset } from '@/lib/sitemap'

type Slug = { slug: string; lastmod: string }

export async function GET() {
  const [posts, policy, ideas] = await Promise.all([
    client.fetch<Slug[]>(POST_SLUGS_QUERY, {}, { cache: 'no-store' }),
    client.fetch<Slug[]>(POLICY_PULSE_SLUGS_QUERY, {}, { cache: 'no-store' }),
    fetchIdeaDates(),
  ])
  const ideaDates = new Map(ideas.map((i) => [i.slug, i.updated]))
  const policySlugs = new Set(policy.map((p) => p.slug))

  return urlset([
    // Guides show details of the ideas they list, so they change when those ideas do.
    ...Object.entries(GUIDES).map(([slug, guide]) => ({
      path: `/blogs/${slug}`,
      lastmod: latest(guideIdeaSlugs(guide).map((s) => ideaDates.get(s))),
    })),
    // /policy-pulse/ pages republish press releases and are noindex, so they are not listed.
    ...posts
      .filter((p) => !REPLACED_POST_SLUGS.includes(p.slug) && !policySlugs.has(p.slug))
      .map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.lastmod })),
  ])
}
