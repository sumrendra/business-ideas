import { type NextRequest, NextResponse } from 'next/server'
import { client } from '@/lib/sanity/client'
import { SEARCH_DEEP_QUERY } from '@/lib/sanity/queries'
import { searchTerms } from '@/lib/search/rank'
import { REPLACED_POST_SLUGS } from '@/lib/guides'

export const revalidate = 60

interface DeepIdea {
  slug: string
  title: string
  industry?: string
  tags?: string[]
  cover?: string | null
}

interface DeepPost {
  slug: string
  title: string
  category?: string
  tags?: string[]
  cover?: string | null
}

interface DeepResult {
  ideas: DeepIdea[]
  posts: DeepPost[]
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (q.length < 3) {
    return NextResponse.json({ ideas: [], posts: [] }, {
      headers: { 'Cache-Control': 'public, s-maxage=60' },
    })
  }

  // Every word must match, at the start of a word.
  const terms = searchTerms(q).slice(0, 8).map((w) => `${w}*`)
  if (terms.length === 0) return NextResponse.json({ ideas: [], posts: [] })

  const result = await client.fetch<DeepResult>(
    SEARCH_DEEP_QUERY,
    { q: terms },
    { next: { tags: ['search-deep'], revalidate: 60 } }
  )

  const body: DeepResult = {
    ideas: result?.ideas ?? [],
    posts: (result?.posts ?? []).filter((p) => !REPLACED_POST_SLUGS.includes(p.slug)),
  }

  return NextResponse.json(body, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
