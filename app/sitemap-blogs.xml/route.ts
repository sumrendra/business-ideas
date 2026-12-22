import { client } from '@/lib/sanity/client'
import { POST_SLUGS_QUERY, POLICY_PULSE_SLUGS_QUERY } from '@/lib/sanity/queries'
import { LANDING_PAGES } from '@/app/blogs/[slug]/config'
import { fetchIdeaDates, ideasUpdated, urlset } from '@/lib/sitemap'

type Slug = { slug: string; lastmod: string }

export async function GET() {
  const [posts, policy, ideas] = await Promise.all([
    client.fetch<Slug[]>(POST_SLUGS_QUERY, {}, { cache: 'no-store' }),
    client.fetch<Slug[]>(POLICY_PULSE_SLUGS_QUERY, {}, { cache: 'no-store' }),
    fetchIdeaDates(),
  ])
  const policySlugs = new Set(policy.map((p) => p.slug))

  return urlset([
    // /blogs/ landing pages list ideas, so they change when those ideas do.
    ...Object.entries(LANDING_PAGES).map(([slug, page]) => ({
      path: `/blogs/${slug}`,
      lastmod: ideasUpdated(ideas, page.filters),
    })),
    // /policy-pulse/ pages republish press releases and are noindex, so they are not listed.
    ...posts
      .filter((p) => !LANDING_PAGES[p.slug] && !policySlugs.has(p.slug))
      .map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.lastmod })),
  ])
}
