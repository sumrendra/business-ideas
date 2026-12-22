import { fetchContentDates, fetchIdeaDates, ideasUpdated, latest, sitemapIndex } from '@/lib/sitemap'

export async function GET() {
  const [dates, ideas] = await Promise.all([fetchContentDates(), fetchIdeaDates()])
  const ideaDate = ideasUpdated(ideas)

  return sitemapIndex([
    { path: '/sitemap-business-ideas.xml', lastmod: latest([ideaDate, dates.posts, dates.policy]) },
    { path: '/sitemap-blogs.xml', lastmod: latest([ideaDate, dates.posts]) },
    { path: '/sitemap-ideas.xml', lastmod: ideaDate },
    { path: '/sitemap-categories.xml', lastmod: ideaDate },
    { path: '/sitemap-startups.xml', lastmod: latest([dates.startups, dates.startupPages]) },
  ])
}
