import type {
  FilterSearchDoc,
  IdeaSearchDoc,
  PostSearchDoc,
  SearchDoc,
  SearchIndex,
  ToolSearchDoc,
} from './types'

/**
 * Ranks search results by whole words. A word counts more when it is rare across the
 * site and when it appears in the title. Spelling is corrected only for words that
 * match nothing as typed, so a real word never brings up look-alikes.
 */

export interface SearchHit<T> {
  item: T
  /** The words in this item's text that matched, for highlighting. */
  matched: string[]
}

export interface RankedResults {
  ideas: SearchHit<IdeaSearchDoc>[]
  posts: SearchHit<PostSearchDoc>[]
  tools: SearchHit<ToolSearchDoc>[]
  filters: SearchHit<FilterSearchDoc>[]
  /** True when a blog post is clearly a better match than any idea. */
  postsFirst: boolean
}

export const NO_RESULTS: RankedResults = { ideas: [], posts: [], tools: [], filters: [], postsFirst: false }

const LIMIT = { idea: 5, post: 5, tool: 5, filter: 3 }

/** Matches weaker than this share of the best one are left out. */
const MIN_SHARE_OF_BEST = 0.35

/** Too common on this site to say what someone wants. Used only when nothing else was typed. */
const STOP_WORDS = new Set(
  'a an and are at best business businesses by can do for from get how i idea ideas in india indian is it me my of on or our start the to what which with your'.split(' '),
)

export function words(text: string): string[] {
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? []
}

/** The words worth searching for. Falls back to everything typed if all of it is common. */
export function searchTerms(query: string): string[] {
  const typed = [...new Set(words(query))]
  const useful = typed.filter((w) => !STOP_WORDS.has(w))
  return useful.length > 0 ? useful : typed
}

/** Treats "kitchens" and "kitchen", or "farming" and "farm", as the same word. */
function stem(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y'
  if (word.length > 6 && word.endsWith('ing')) return word.slice(0, -3)
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

/** True when the words differ by at most `max` added, missing, changed or swapped letters. */
function isNear(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], before[j - 2] + 1)
      }
    }
    before = prev
    prev = row
  }
  return prev[b.length] <= max
}

interface Entry {
  doc: SearchDoc
  /** Every word in the item, with the weight of the most important place it appears. */
  weights: Map<string, number>
  titleText: string
  titleLength: number
  boost: number
}

function toEntry(doc: SearchDoc): Entry {
  const weights = new Map<string, number>()
  const add = (text = '', weight: number) => {
    // "E-commerce" is found by "commerce" and by "ecommerce".
    const joined = text.includes('-') ? text.replace(/(\p{L})-(?=\p{L})/gu, '$1') : ''
    for (const w of [...words(text), ...words(joined)]) weights.set(w, Math.max(weights.get(w) ?? 0, weight))
  }
  add(doc.title, 1)
  let boost = 1
  if (doc.kind === 'idea') {
    add(doc.slug.replace(/-/g, ' '), 0.6)
    add(doc.tags?.join(' '), 0.5)
    add(doc.industry, 0.5)
    if (doc.featured) boost = 1.05
  } else if (doc.kind === 'post') {
    add(doc.slug.replace(/-/g, ' '), 0.8)
    // Policy Pulse items are press releases, so our own articles come first.
    if (doc.tags?.includes('policy-pulse')) boost = 0.6
    else add(doc.tags?.join(' '), 0.5)
    add(doc.category, 0.3)
  } else if (doc.kind === 'tool') {
    add(doc.keywords.join(' '), 0.8)
    add(doc.description, 0.3)
  }
  const title = words(doc.title)
  return { doc, weights, titleText: ` ${title.join(' ')} `, titleLength: title.length, boost }
}

export function buildSearcher(index: SearchIndex): (query: string) => RankedResults {
  const entries = [...index.ideas, ...index.posts, ...index.tools, ...index.filters].map(toEntry)
  const count = new Map<string, number>()
  for (const e of entries) for (const w of e.weights.keys()) count.set(w, (count.get(w) ?? 0) + 1)
  const vocabulary = [...count.keys()].map((word) => ({ word, stem: stem(word) }))

  /** Site words that match a typed word, each with how good the match is. */
  function expand(term: string): Map<string, number> {
    const found = new Map<string, number>()
    const termStem = stem(term)
    for (const v of vocabulary) {
      if (v.word === term) found.set(v.word, 1)
      else if (v.stem === termStem) found.set(v.word, v.word.endsWith('ing') || term.endsWith('ing') ? 0.75 : 0.95)
      else if (term.length > 2 && v.word.startsWith(term)) found.set(v.word, 0.7)
    }
    if (found.size === 0 && term.length === 2) {
      for (const v of vocabulary) if (v.word.startsWith(term)) found.set(v.word, 0.7)
    }
    if (found.size === 0 && term.length > 3) {
      const max = term.length > 7 ? 2 : 1
      for (const v of vocabulary) {
        if (v.word.length > 3 && v.word[0] === term[0] && isNear(term, v.word, max)) found.set(v.word, 0.6)
      }
    }
    return found
  }

  return function search(query) {
    const terms = searchTerms(query).map((term) => {
      const matches = expand(term)
      let uses = 0
      for (const w of matches.keys()) uses = Math.max(uses, count.get(w) ?? 0)
      return { matches, rarity: Math.log(1 + entries.length / (1 + uses)) }
    })
    if (terms.length === 0) return NO_RESULTS

    const total = terms.reduce((sum, t) => sum + t.rarity, 0)
    const phrase = ` ${words(query).join(' ')} `
    const scored: { entry: Entry; score: number; matched: string[] }[] = []

    for (const entry of entries) {
      let score = 0
      let covered = 0
      const matched: string[] = []
      for (const { matches, rarity } of terms) {
        let best = 0
        for (const [word, quality] of matches) {
          const weight = entry.weights.get(word)
          if (weight === undefined) continue
          matched.push(word)
          best = Math.max(best, weight * quality)
        }
        score += best * rarity
        if (best > 0) covered += rarity
      }
      // An item must cover at least half of what was typed, counting rare words for more.
      if (score === 0 || covered < total / 2) continue
      score *= (covered / total) * entry.boost
      if (entry.titleText.includes(phrase)) score *= 1.25
      score /= 1 + entry.titleLength / 100
      scored.push({ entry, score, matched })
    }

    scored.sort((a, b) => b.score - a.score)
    const bestOf = (kind: SearchDoc['kind']) => scored.find((s) => s.entry.doc.kind === kind)?.score ?? 0
    const results: RankedResults = {
      ideas: [], posts: [], tools: [], filters: [],
      postsFirst: bestOf('post') > bestOf('idea') * 1.1,
    }
    const cutoff = (scored[0]?.score ?? 0) * MIN_SHARE_OF_BEST
    for (const { entry: { doc }, score, matched } of scored) {
      if (score < cutoff) break
      if (doc.kind === 'idea' && results.ideas.length < LIMIT.idea) results.ideas.push({ item: doc, matched })
      else if (doc.kind === 'post' && results.posts.length < LIMIT.post) results.posts.push({ item: doc, matched })
      else if (doc.kind === 'tool' && results.tools.length < LIMIT.tool) results.tools.push({ item: doc, matched })
      else if (doc.kind === 'filter' && results.filters.length < LIMIT.filter) results.filters.push({ item: doc, matched })
    }
    return results
  }
}
