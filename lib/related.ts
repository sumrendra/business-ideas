/**
 * Picks related ideas, guides and startups for a page.
 *
 * Two goals: the picks should be relevant, and every page should be picked by some
 * other page so none is left without links. Relevance comes from the industry and
 * specific tags; coverage comes from `ring`, which walks a fixed order so that each
 * item is always the "next" one for its neighbours.
 */

/** The next `n` items after `slug` in A to Z order, wrapping round. `slug` need not be in the list. */
export function ring<T extends { slug: string }>(items: T[], slug: string, n: number): T[] {
  const sorted = [...items].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
  const after = sorted.filter((i) => i.slug > slug)
  const before = sorted.filter((i) => i.slug < slug)
  return [...after, ...before].slice(0, n)
}

function uniqueBySlug<T extends { slug: string }>(items: T[]): T[] {
  const seen = new Set<string>()
  return items.filter((i) => !seen.has(i.slug) && seen.add(i.slug))
}

/** Put fetched documents back in the order of the chosen slugs. */
export function inOrder<T extends { slug: string }>(docs: T[], slugs: string[]): T[] {
  return slugs.map((s) => docs.find((d) => d.slug === s)).filter((d): d is T => !!d)
}

const norm = (s?: string) => (s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// ─── Ideas ───────────────────────────────────────────────────────────────────

export interface IdeaLinkItem {
  slug: string
  industry?: string
  tags?: string[]
}

/** Industries with only one or two ideas, grouped with their nearest neighbour. */
const PEER_GROUP: Record<string, string> = { food: 'agritech', Other: 'agritech' }
const group = (i: IdeaLinkItem) => PEER_GROUP[i.industry ?? ''] ?? i.industry

/** Two neighbours from the same industry (for coverage), then the closest by shared tags. */
export function relatedIdeaSlugs(all: IdeaLinkItem[], current: IdeaLinkItem, n = 4): string[] {
  const tags = new Set((current.tags ?? []).map(norm))
  const others = all.filter((i) => i.slug !== current.slug)
  const closest = others
    .map((i) => {
      const shared = (i.tags ?? []).filter((t) => tags.has(norm(t))).length
      return { i, score: shared ? shared + (i.industry === current.industry ? 1 : 0) : 0 }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.i.slug < b.i.slug ? -1 : 1))
    .map((x) => x.i)
  const peers = all.filter((i) => group(i) === group(current))
  return uniqueBySlug([
    ...ring(peers, current.slug, 2),
    ...closest,
    ...ring(peers, current.slug, n),
    ...ring(all, current.slug, n),
  ])
    .slice(0, n)
    .map((i) => i.slug)
}

// ─── Guides ──────────────────────────────────────────────────────────────────

/** Guide tags that suit each industry. Broad tags such as "entrepreneurship" are left out. */
const GUIDE_TOPICS: Record<string, string[]> = {
  'SaaS': ['saas', 'no code', 'automation', 'technology', 'fundraising'],
  'AI / ML': ['ai', 'automation', 'saas', 'technology', 'fundraising'],
  'FinTech': ['fintech', 'rbi', 'treds', 'invoice discounting', 'data'],
  'EdTech': ['no code', 'digital marketing', 'validation', 'social media', 'fundraising'],
  'E-commerce': ['ecommerce', 'd2c', 'inventory', 'ondc', 'repeat purchase'],
  'Health & Wellness': ['beauty', 'customer retention', 'local seo', 'women entrepreneurs', 'd2c'],
  'Local Services': ['local seo', 'whatsapp', 'tiffin service', 'hiring', 'franchise', 'side hustle', 'pricing'],
  'Climate / Sustainability': ['government procurement', 'local seo', 'validation', 'pricing', 'cash flow', 'tier 2 india'],
  'Creator Economy': ['short form video', 'instagram', 'social media', 'brand building', 'side hustle', 'women entrepreneurs'],
  'manufacturing': ['gem portal', 'treds', 'cash flow', 'b2b', 'scaling', 'government procurement'],
  'b2b-services': ['b2b', 'cash flow', 'treds', 'gem portal', 'pricing strategy'],
  'agritech': ['bharat', 'tier 2 india', 'ondc', 'food business'],
  'food': ['food business', 'food beverage', 'fssai', 'franchise'],
  'export': ['cash flow', 'invoice discounting', 'b2b', 'business registration'],
  'logistics': ['logistics', 'quick commerce', 'inventory', 'cash flow'],
  'petcare': ['d2c', 'repeat purchase', 'local seo', 'whatsapp'],
  'travel': ['instagram', 'local seo', 'whatsapp', 'short form video'],
  'proptech': ['validation', 'local seo', 'business registration'],
}

/** Guides useful before starting almost any business. */
const STARTER_TAGS = ['validation', 'idea validation', 'business registration', 'pricing', 'labour law', 'side hustle']

export interface GuideLinkItem {
  slug: string
  tags?: string[]
}

/**
 * Two guides that match the idea's industry or tags, then one general starter guide.
 * Guides with an equal score take turns across ideas, so all of them get linked.
 */
export function relatedGuideSlugs(
  guides: GuideLinkItem[],
  idea: IdeaLinkItem,
  n = 3,
): string[] {
  const topics = new Set(GUIDE_TOPICS[idea.industry ?? ''] ?? [])
  const ideaTags = new Set((idea.tags ?? []).map(norm))
  const turn = hash(idea.slug)
  const scored = guides
    .map((g) => {
      const tags = [...new Set((g.tags ?? []).map(norm))]
      const score =
        2 * tags.filter((t) => topics.has(t)).length +
        tags.filter((t) => ideaTags.has(t) && !BROAD.has(t)).length
      return { g, score, starter: tags.some((t) => STARTER_TAGS.includes(t)) }
    })
    .sort((a, b) => b.score - a.score || (hash(a.g.slug + turn) - hash(b.g.slug + turn)))

  const matched = scored.filter((x) => x.score > 0).map((x) => x.g)
  // Rotate within the good matches so the same two guides don't take every slot.
  const pool = matched.slice(0, 6)
  const start = pool.length ? turn % pool.length : 0
  const picks = [...pool.slice(start), ...pool.slice(0, start)].slice(0, n - 1)
  const starters = scored.filter((x) => x.starter).map((x) => x.g)
  const byTurn = [...starters].sort((a, b) => hash(a.slug + turn) - hash(b.slug + turn))
  return uniqueBySlug([...picks, ...byTurn, ...matched]).slice(0, n).map((g) => g.slug)
}

const BROAD = new Set([
  'entrepreneurship', 'operations', 'startup', 'startups', 'startup india', 'mindset', 'msme', 'india',
  'case studies', 'market research', 'funding finance', 'marketing', 'marketing growth', 'marketing and growth',
])

/** Small stable hash, so picks don't change between builds. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
