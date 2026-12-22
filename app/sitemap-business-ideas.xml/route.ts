import { fetchContentDates, fetchIdeaDates, ideasUpdated, latest, urlset } from '@/lib/sitemap'

/** Main pages and tools. Pages without content dates are listed without a lastmod. */
export async function GET() {
  const [dates, ideas] = await Promise.all([fetchContentDates(), fetchIdeaDates()])
  const ideaDate = ideasUpdated(ideas)

  return urlset([
    { path: '/', lastmod: latest([ideaDate, dates.posts]) },
    { path: '/business-ideas', lastmod: ideaDate },
    { path: '/sectors', lastmod: ideaDate },
    { path: '/blog', lastmod: dates.posts },
    { path: '/policy-pulse', lastmod: dates.policy },
    { path: '/get-funded' },
    { path: '/incentives' },
    { path: '/funding-radar' },
    { path: '/funding-calculators' },
    { path: '/compliance-map' },
    { path: '/export-finder' },
    { path: '/supply-chain' },
    { path: '/dpiit-lookup' },
    { path: '/about' },
    { path: '/how-we-research' },
    { path: '/contact' },
    { path: '/privacy' },
    { path: '/terms' },
  ])
}
