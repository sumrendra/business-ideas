import { client } from '@/lib/sanity/client'
import { IDEA_SLUGS_QUERY } from '@/lib/sanity/queries'
import { urlset } from '@/lib/sitemap'

export async function GET() {
  const ideas = await client.fetch<{ slug: string; lastmod: string }[]>(
    IDEA_SLUGS_QUERY,
    {},
    { cache: 'no-store' },
  )
  return urlset(ideas.map(({ slug, lastmod }) => ({ path: `/business-ideas/${slug}`, lastmod })))
}
