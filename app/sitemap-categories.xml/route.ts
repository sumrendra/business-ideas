import { SEO_CATEGORIES } from '@/lib/categories'
import { fetchIdeaDates, ideasUpdated, urlset } from '@/lib/sitemap'

export async function GET() {
  const ideas = await fetchIdeaDates()
  return urlset(
    Object.entries(SEO_CATEGORIES).map(([slug, category]) => ({
      path: `/business-ideas/${slug}`,
      lastmod: ideasUpdated(ideas, category),
    })),
  )
}
