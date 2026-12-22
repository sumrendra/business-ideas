/**
 * Shared SEO helpers.
 *
 * Indexing rule of thumb: only pages with real, unique depth should be indexable
 * and listed in the sitemap. Thin pages stay reachable for visitors but are
 * `noindex` and left out of the sitemap, so Google judges the site on its best
 * pages. The TypeScript predicates and the GROQ fragments below MUST stay in sync:
 * the predicate drives the page's robots meta, the GROQ fragment drives the sitemap.
 */

/** Trim to `max` chars on a word boundary, adding "…" only when text was cut. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const base = space > max * 0.6 ? cut.slice(0, space) : cut
  return base.replace(/[\s,;:–—-]+$/, '') + '…'
}

/**
 * <title> for a business idea page that has no custom SEO title in Sanity:
 * "{Idea} – Business Idea in India" when it fits in 60 chars, else the bare name.
 */
export function ideaTitle(name: string): string {
  const suffix = /\bindia\b/i.test(name) ? ' – Business Idea' : ' – Business Idea in India'
  const full = name + suffix
  return full.length <= 60 ? full : name
}

// ─── Startup profiles ────────────────────────────────────────────────────────
// Indexable when there is an original written story, OR financials plus a real
// description, OR funding rounds plus milestones.

type StoryBlock = { markDefs?: { href?: string }[] }

/** Stories imported from Wikipedia keep its links. They need credit, and are not original text. */
export function isWikipediaStory(story?: unknown[]): boolean {
  return ((story ?? []) as StoryBlock[]).some((b) =>
    b.markDefs?.some((m) => m.href?.includes('wikipedia.org')),
  )
}

export function isStartupIndexable(s: {
  short_description?: string
  long_story?: unknown[]
  financials?: unknown[]
  funding_rounds?: unknown[]
  milestones?: unknown[]
}): boolean {
  const hasStory = (s.long_story?.length ?? 0) > 0 && !isWikipediaStory(s.long_story)
  const hasFinancials = (s.financials?.length ?? 0) > 0
  const descLen = (s.short_description ?? '').length
  const hasRounds = (s.funding_rounds?.length ?? 0) > 0
  const hasMilestones = (s.milestones?.length ?? 0) > 0
  return hasStory || (hasFinancials && descLen >= 60) || (hasRounds && hasMilestones)
}

export const STARTUP_INDEXABLE_GROQ = `(
  (count(long_story) > 0 && count(long_story[count(markDefs[href match "*wikipedia.org*"]) > 0]) == 0)
  || (count(financials) > 0 && length(coalesce(short_description, "")) >= 60)
  || (count(funding_rounds) > 0 && count(milestones) > 0)
)`

// ─── Founder profiles ────────────────────────────────────────────────────────
// Indexable only with a real bio (>= 200 chars). (Dec 2026: 43 of 217 qualify.)

export const FOUNDER_MIN_BIO = 200

export function isFounderIndexable(f: { short_bio?: string }): boolean {
  return (f.short_bio ?? '').length >= FOUNDER_MIN_BIO
}

export const FOUNDER_INDEXABLE_GROQ = `length(coalesce(short_bio, "")) >= ${FOUNDER_MIN_BIO}`
