/**
 * Shared sitemap helpers.
 *
 * Google only trusts <lastmod> when it is accurate, so a date here must come from
 * the content itself. Leave it out when we don't know it; never use today's date.
 * Google ignores <priority> and <changefreq>, so they are not written.
 */
import { groq } from 'next-sanity'
import { client, readClient } from '@/lib/sanity/client'
import { STARTUP_INDEXABLE_GROQ, FOUNDER_INDEXABLE_GROQ } from '@/lib/seo'

export const BASE = 'https://businessideas.live'

export interface SitemapEntry {
  path: string
  lastmod?: string | null
}

const day = (d?: string | null) => (d ? d.split('T')[0] : undefined)

/** Most recent of the given dates, or undefined when there are none. */
export function latest(dates: (string | null | undefined)[]): string | undefined {
  return dates.filter((d): d is string => !!d).sort().at(-1)
}

function node(tag: 'url' | 'sitemap', { path, lastmod }: SitemapEntry): string {
  const date = day(lastmod)
  return `  <${tag}>\n    <loc>${BASE}${path}</loc>${date ? `\n    <lastmod>${date}</lastmod>` : ''}\n  </${tag}>`
}

function xml(root: 'urlset' | 'sitemapindex', entries: SitemapEntry[]): Response {
  const tag = root === 'urlset' ? 'url' : 'sitemap'
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => node(tag, e)).join('\n')}
</${root}>`
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
    },
  })
}

export const urlset = (entries: SitemapEntry[]) => xml('urlset', entries)
export const sitemapIndex = (entries: SitemapEntry[]) => xml('sitemapindex', entries)

// ─── Dates ───────────────────────────────────────────────────────────────────

export interface IdeaDate {
  slug: string
  industry?: string
  budget_range?: string
  difficulty_level?: string
  market_saturation?: string
  updated: string
}

/** Every published idea with the fields that decide which list pages show it. */
export function fetchIdeaDates(): Promise<IdeaDate[]> {
  return client.fetch<IdeaDate[]>(
    groq`*[_type == "businessIdea" && defined(slug.current) && defined(published_at)] {
      "slug": slug.current, industry, budget_range, difficulty_level, market_saturation, "updated": _updatedAt
    }`,
    {},
    { cache: 'no-store' },
  )
}

/** When a filtered list page last changed: the newest edit among the ideas it shows. */
export function ideasUpdated(
  ideas: IdeaDate[],
  f: { industry?: string; budget?: string; difficulty?: string; saturation?: string } = {},
): string | undefined {
  return latest(
    ideas
      .filter(
        (i) =>
          (!f.industry || i.industry === f.industry) &&
          (!f.budget || i.budget_range === f.budget) &&
          (!f.difficulty || i.difficulty_level === f.difficulty) &&
          (!f.saturation || i.market_saturation === f.saturation),
      )
      .map((i) => i.updated),
  )
}

/** Newest edit per content type. Policy Pulse items are press releases, counted separately. */
export async function fetchContentDates() {
  const [open, startups] = await Promise.all([
    client.fetch<{ posts: string | null; policy: string | null }>(
      groq`{
        "posts": *[_type == "post" && defined(slug.current) && !("policy-pulse" in coalesce(tags, []))] | order(_updatedAt desc)[0]._updatedAt,
        "policy": *[_type == "post" && defined(slug.current) && "policy-pulse" in tags] | order(_updatedAt desc)[0]._updatedAt
      }`,
      {},
      { cache: 'no-store' },
    ),
    readClient.fetch<{ all: string | null; indexed: string | null }>(
      groq`{
        "all": *[_type == "startup" && defined(slug.current)] | order(_updatedAt desc)[0]._updatedAt,
        "indexed": *[
          (_type == "startup" && defined(slug.current) && ${STARTUP_INDEXABLE_GROQ})
          || (_type == "startupFounder" && defined(slug.current) && ${FOUNDER_INDEXABLE_GROQ})
        ] | order(_updatedAt desc)[0]._updatedAt
      }`,
      {},
      { cache: 'no-store' },
    ),
  ])
  return { ...open, startups: startups.all, startupPages: startups.indexed }
}
