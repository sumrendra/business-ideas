import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { client } from '@/lib/sanity/client'
import {
  IDEA_BY_SLUG_QUERY, IDEA_SLUGS_QUERY, CATEGORY_IDEAS_QUERY,
  ALL_IDEAS_FOR_LINKING_QUERY, IDEAS_BY_SLUGS_QUERY,
  ALL_POSTS_FOR_LINKING_QUERY, POSTS_BY_SLUGS_QUERY,
} from '@/lib/sanity/queries'
import { urlFor } from '@/lib/sanity/image'
import { ideaTitle } from '@/lib/seo'
import { inOrder, relatedGuideSlugs, relatedIdeaSlugs, type IdeaLinkItem } from '@/lib/related'
import { REPLACED_POST_SLUGS } from '@/lib/guides'
import { shortFigure } from '@/lib/figures'
import GuideLinks from '@/components/GuideLinks'
import { INDUSTRY_SLUG, SEO_CATEGORIES } from '@/lib/categories'
import type { Idea, Post } from '@/lib/sanity/types'
import { buildBlogAutoLinks, AUTO_LINKS } from '@/lib/auto-links'
import IdeaCard from '@/components/IdeaCard'
import IdeaDetail from '@/components/idea/IdeaDetail'
import { Ld, articleSchema, breadcrumbSchema, collectionPageSchema, faqSchema } from '@/lib/jsonld'

const BASE = 'https://businessideas.live'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(IDEA_SLUGS_QUERY)
  return [
    ...slugs.map(({ slug }) => ({ slug })),
    ...Object.keys(SEO_CATEGORIES).map(slug => ({ slug })),
  ]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const cat = SEO_CATEGORIES[slug]
  if (cat) {
    return {
      title: cat.title,
      description: cat.description,
      alternates: { canonical: `${BASE}/business-ideas/${slug}` },
      openGraph: {
        title: cat.h1,
        description: cat.description,
        url: `${BASE}/business-ideas/${slug}`,
        images: [{ url: `${BASE}/og-default.png`, width: 1200, height: 630 }],
      },
      twitter: { card: 'summary_large_image', title: cat.h1, description: cat.description },
    }
  }
  const idea = await client.fetch<Idea | null>(IDEA_BY_SLUG_QUERY, { slug })
  if (!idea) return {}
  const pageTitle = idea.seo_title || ideaTitle(idea.title)
  return {
    title: pageTitle,
    description: idea.seo_description || idea.description,
    alternates: { canonical: `${BASE}/business-ideas/${slug}` },
    openGraph: {
      title: pageTitle,
      description: idea.seo_description || idea.description,
      url: `${BASE}/business-ideas/${slug}`,
      images: idea.cover_image
        ? [{ url: urlFor(idea.cover_image).width(1200).height(630).url(), width: 1200, height: 630 }]
        : [{ url: `${BASE}/og-default.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: idea.seo_description || idea.description,
    },
  }
}

export default async function IdeaPage({ params }: PageProps) {
  const { slug } = await params

  // ── Category page ──────────────────────────────────────────────────────────
  const cat = SEO_CATEGORIES[slug]
  if (cat) {
    const ideas = await client.fetch<Idea[]>(
      CATEGORY_IDEAS_QUERY,
      { industry: cat.industry ?? '', budget: cat.budget ?? '', difficulty: cat.difficulty ?? '' },
      { next: { tags: ['business-ideas'] } }
    )

    const compared = ideas.filter((i) => i.setup_cost_range && i.gross_margin).slice(0, 8)
    const listParams = new URLSearchParams(
      Object.entries({ industry: cat.industry, budget: cat.budget, difficulty: cat.difficulty })
        .filter((e): e is [string, string] => !!e[1]),
    )

    const breadcrumb = breadcrumbSchema([
      { name: 'Home', url: BASE },
      { name: 'Business Ideas', url: `${BASE}/business-ideas` },
      { name: cat.h1, url: `${BASE}/business-ideas/${slug}` },
    ])
    const collection = collectionPageSchema({
      title: cat.h1, description: cat.description,
      url: `${BASE}/business-ideas/${slug}`,
      items: ideas.map(i => ({ name: i.title, url: `${BASE}/business-ideas/${i.slug}` })),
    })
    const faq = faqSchema(cat.faqs)

    return (
      <>
        <Ld data={breadcrumb} />
        <Ld data={collection} />
        <Ld data={faq} />

        <div className="mx-auto max-w-6xl px-4 py-12">
          {/* Breadcrumb */}
          <nav className="mb-6 text-sm text-ink-soft dark:text-paper-dark">
            <Link href="/" className="hover:text-brand-600">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/business-ideas" className="hover:text-brand-600">Business Ideas</Link>
            <span className="mx-2">/</span>
            <span className="text-ink dark:text-paper-dark">{cat.h1}</span>
          </nav>

          {/* Header */}
          <header className="mb-10 max-w-3xl">
            <h1 className="text-3xl font-bold text-ink dark:text-paper-dark sm:text-4xl">{cat.h1}</h1>
            <p className="mt-4 text-lg text-ink-soft dark:text-paper-dark leading-relaxed">{cat.intro}</p>
            <p className="mt-3 text-sm text-ink-soft dark:text-paper-dark">Researched ideas for the Indian market</p>
          </header>

          {/* Costs at a glance */}
          {compared.length >= 3 && (
            <section className="mb-12 max-w-3xl">
              <h2 className="mb-3 text-xl font-bold text-ink dark:text-paper-dark">Compare costs</h2>
              <table className="w-full text-left text-sm text-ink dark:text-paper-dark">
                <caption className="sr-only">Estimated setup cost, gross margin and break-even time for ideas on this page</caption>
                <thead>
                  <tr className="border-b border-line dark:border-line-dark text-ink-soft dark:text-slate-400">
                    <th scope="col" className="py-2 pr-3 font-medium">Idea</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Setup cost</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Gross margin</th>
                    <th scope="col" className="hidden py-2 font-medium sm:table-cell">Break-even</th>
                  </tr>
                </thead>
                <tbody>
                  {compared.map((i) => (
                    <tr key={i._id} className="border-b border-line dark:border-line-dark align-top">
                      <th scope="row" className="py-3 pr-3 font-semibold">
                        <Link href={`/business-ideas/${i.slug}`} className="hover:text-brand-700 dark:hover:text-brand-100">{i.title}</Link>
                      </th>
                      <td className="whitespace-nowrap py-3 pr-3 tabular-nums">{shortFigure(i.setup_cost_range!)}</td>
                      <td className="py-3 pr-3 tabular-nums">{shortFigure(i.gross_margin!)}</td>
                      <td className="hidden py-3 tabular-nums sm:table-cell">{i.breakeven_timeline ? shortFigure(i.breakeven_timeline) : 'Not estimated'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-ink-soft dark:text-slate-400">
                All figures are estimates.{' '}
                <Link href="/how-we-research" className="underline underline-offset-2 hover:text-brand-600">How we research</Link>
              </p>
            </section>
          )}

          {/* Ideas grid */}
          {ideas.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ideas.map(idea => <IdeaCard key={idea._id} idea={idea} />)}
            </div>
          ) : (
            <p className="text-ink-soft dark:text-paper-dark py-12 text-center">More ideas in this category coming soon.</p>
          )}

          {ideas.length === 24 && (
            <p className="mt-10 text-center">
              <Link href={`/business-ideas?${listParams}`} rel="nofollow" className="btn-outline">See the full list →</Link>
            </p>
          )}

          <GuideLinks heading="Find an idea that fits you" className="mt-16" />

          {/* Cross-links to other categories */}
          {cat.related.length > 0 && (
            <div className="mt-16 border-t border-line dark:border-line-dark pt-10">
              <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-ink-soft dark:text-paper-dark">Browse More Categories</p>
              <div className="flex flex-wrap gap-3">
                {cat.related.map(r => {
                  const rc = SEO_CATEGORIES[r]
                  return rc ? (
                    <Link
                      key={r}
                      href={`/business-ideas/${r}`}
                      className="rounded-full border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-2 text-sm text-ink-soft dark:text-paper-dark hover:border-brand-600 hover:text-brand-700 dark:hover:text-brand-600 transition-colors"
                    >
                      {rc.h1.replace(' (2026)', '')}
                    </Link>
                  ) : null
                })}
                <Link
                  href="/business-ideas"
                  className="rounded-full border border-brand-600/30 bg-brand-600/10 px-4 py-2 text-sm font-medium text-brand-700 dark:text-brand-600 hover:bg-brand-600/20 transition-colors"
                >
                  View All Ideas →
                </Link>
              </div>
            </div>
          )}

          {/* FAQ */}
          <section className="mt-16 max-w-3xl">
            <h2 className="mb-6 text-2xl font-bold text-ink dark:text-paper-dark">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {cat.faqs.map((faq, i) => (
                <details
                  key={i}
                  className="group rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark overflow-hidden transition-colors"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-sm sm:text-base font-medium text-ink dark:text-paper-dark marker:content-none hover:bg-surface-sunk dark:hover:bg-surface-dark-raised transition-colors">
                    <span>{faq.q}</span>
                    <svg
                      className="shrink-0 h-5 w-5 text-ink-soft dark:text-paper-dark transition-transform group-open:rotate-180"
                      fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <p className="px-5 pb-5 pt-4 text-sm text-ink-soft dark:text-paper-dark leading-relaxed border-t border-line dark:border-line-dark">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </>
    )
  }

  // ── Individual idea page ───────────────────────────────────────────────────
  const idea = await client.fetch<Idea | null>(
    IDEA_BY_SLUG_QUERY,
    { slug },
    { next: { tags: ['business-ideas'] } }
  )

  if (!idea) notFound()

  const [allIdeas, allPosts] = await Promise.all([
    client.fetch<IdeaLinkItem[]>(
      ALL_IDEAS_FOR_LINKING_QUERY,
      {},
      { next: { tags: ['business-ideas'] } }
    ),
    client.fetch<{ slug: string; title: string; tags?: string[] }[]>(
      ALL_POSTS_FOR_LINKING_QUERY,
      {},
      { next: { tags: ['posts'] } }
    ),
  ])
  const allPostsForLinking = allPosts.filter((p) => !REPLACED_POST_SLUGS.includes(p.slug))
  const ideaSlugs = relatedIdeaSlugs(allIdeas, idea)
  const guideSlugs = relatedGuideSlugs(allPostsForLinking, idea)

  const [similarIdeas, relatedPosts] = await Promise.all([
    client
      .fetch<Idea[]>(IDEAS_BY_SLUGS_QUERY, { slugs: ideaSlugs }, { next: { tags: ['business-ideas'] } })
      .then((r) => inOrder(r, ideaSlugs)),
    client
      .fetch<Post[]>(POSTS_BY_SLUGS_QUERY, { slugs: guideSlugs }, { next: { tags: ['posts'] } })
      .then((r) => inOrder(r, guideSlugs)),
  ])

  // Combine static auto-links with dynamic blog post links
  const pageAutoLinks = [...AUTO_LINKS, ...buildBlogAutoLinks(allPostsForLinking)]

  const coverUrl = idea.cover_image
    ? urlFor(idea.cover_image).width(1200).height(600).url()
    : null

  const breadcrumb = breadcrumbSchema([
    { name: 'Home', url: BASE },
    { name: 'Business Ideas', url: `${BASE}/business-ideas` },
    { name: idea.title, url: `${BASE}/business-ideas/${slug}` },
  ])

  const articleLd = articleSchema({
    title: idea.title,
    description: idea.description,
    url: `${BASE}/business-ideas/${slug}`,
    imageUrl: coverUrl || undefined,
    datePublished: idea.published_at,
    dateModified: idea._updatedAt,
    author: idea.checked_by,
  })

  return (
    <>
      <Ld data={breadcrumb} />
      <Ld data={articleLd} />
    <article className="mx-auto max-w-7xl px-4 py-10">
      <IdeaDetail idea={idea} autoLinks={pageAutoLinks} />

      {/* Similar ideas */}
      {similarIdeas.length > 0 && (
        <section className="mt-16 border-t border-line dark:border-line-dark pt-12">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-ink dark:text-paper-dark">Similar ideas</h2>
              <p className="mt-1 text-sm text-ink-soft dark:text-paper-dark">From the same or a related sector</p>
            </div>
            {idea.industry && INDUSTRY_SLUG[idea.industry] && (
              <Link
                href={`/business-ideas/${INDUSTRY_SLUG[idea.industry]}`}
                className="hidden sm:inline-flex shrink-0 text-sm font-medium text-brand-600 hover:underline"
              >
                All {idea.industry} ideas →
              </Link>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similarIdeas.map(i => <IdeaCard key={i._id} idea={i} />)}
          </div>
          {idea.industry && INDUSTRY_SLUG[idea.industry] && (
            <div className="mt-6 text-center sm:hidden">
              <Link href={`/business-ideas/${INDUSTRY_SLUG[idea.industry]}`} className="btn-outline text-sm">
                All {idea.industry} ideas →
              </Link>
            </div>
          )}
        </section>
      )}
    </article>

    {/* Related blog posts */}
    {relatedPosts.length > 0 && (
      <section className="border-t border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-8 text-xl font-bold text-ink dark:text-paper-dark">Guides to read next</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {relatedPosts.map(post => {
              const imgUrl = post.cover_image
                ? urlFor(post.cover_image).width(600).height(340).url()
                : null
              return (
                <Link key={post._id} href={`/blog/${post.slug}`}
                  className="group flex flex-col rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark-raised overflow-hidden transition-shadow hover:shadow-[0_6px_24px_-8px_rgba(22,24,29,0.12)]">
                  {imgUrl && (
                    <div className="relative h-40 w-full overflow-hidden">
                      <Image src={imgUrl} alt={post.cover_image?.alt || post.title} fill sizes="(min-width: 640px) 290px, 100vw" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 mb-1">{post.category}</p>
                    <p className="text-sm font-semibold text-ink dark:text-paper-dark line-clamp-2 group-hover:text-brand-700 dark:group-hover:text-brand-600 transition-colors">{post.title}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    )}
    </>
  )
}
