import { readClient } from '@/lib/sanity/client'
import { STARTUP_SITEMAP_QUERY, FOUNDER_SITEMAP_QUERY } from '@/lib/sanity/queries'
import { fetchContentDates, urlset } from '@/lib/sitemap'

type Slug = { slug: string; lastmod: string }

/** Lists only profiles that are indexable (see lib/seo.ts); thin ones are noindex. */
export async function GET() {
  const [startups, founders, dates] = await Promise.all([
    readClient.fetch<Slug[]>(STARTUP_SITEMAP_QUERY, {}, { cache: 'no-store' }),
    readClient.fetch<Slug[]>(FOUNDER_SITEMAP_QUERY, {}, { cache: 'no-store' }),
    fetchContentDates(),
  ])

  return urlset([
    { path: '/startups', lastmod: dates.startups },
    ...startups.map((s) => ({ path: `/startups/${s.slug}`, lastmod: s.lastmod })),
    ...founders.map((f) => ({ path: `/founders/${f.slug}`, lastmod: f.lastmod })),
  ])
}
