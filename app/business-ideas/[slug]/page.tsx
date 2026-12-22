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
import {
  BUDGET_LABELS, MARKET_SATURATION_LABELS, DIFFICULTY_LABELS,
} from '@/lib/sanity/types'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import { injectAutoLinks, buildBlogAutoLinks, AUTO_LINKS } from '@/lib/auto-links'
import DownloadReportButton from '@/components/DownloadReportButton'
import IdeaCard from '@/components/IdeaCard'
import TrendsChart from '@/components/TrendsChart'
import TableOfContents, { type TocHeading } from '@/components/TableOfContents'
import Disclaimer from '@/components/Disclaimer'
import ShareButtons from '@/components/ShareButtons'
import FeedbackForm from '@/components/FeedbackForm'
import DPIITLookup from '@/components/DPIITLookup'
import MSMELookup from '@/components/MSMELookup'
import StateIncentivesWidget from '@/components/StateIncentivesWidget'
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

const PT_COMPONENTS: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#'
      if (href.startsWith('/') || href.startsWith('#')) {
        return <Link href={href} className="text-brand-600 hover:underline">{children}</Link>
      }
      return <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">{children}</a>
    },
  },
}

// Difficulty is a risk signal → semantic scale (green easy → red expert)
const DIFFICULTY_COLOR: Record<string, string> = {
  beginner:     'bg-positive/10 text-positive',
  intermediate: 'bg-caution/10 text-caution',
  advanced:     'bg-caution/10 text-caution',
  expert:       'bg-alert/10 text-alert',
}

const SATURATION_COLOR: Record<string, string> = {
  concept:     'border-line dark:border-line-dark text-ink-soft dark:text-paper-dark',
  validated:   'border-line dark:border-line-dark text-ink-soft dark:text-paper-dark',
  competitive: 'border-line dark:border-line-dark text-ink-soft dark:text-paper-dark',
  proven:      'border-line dark:border-line-dark text-ink-soft dark:text-paper-dark',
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

  // ── Reading time + ToC headings ────────────────────────────────────────────
  const wordCount = countIdeaWords(idea)
  const readingMinutes = Math.max(1, Math.round(wordCount / 230))

  const tocHeadings: TocHeading[] = [
    idea.target_audience && { id: 'who-is-it-for', text: 'Who Is It For?', level: 2 },
    idea.why_it_works && { id: 'what-works', text: 'What Works & Why', level: 2 },
    idea.scope_in_india && { id: 'scope-in-india', text: 'Scope in India', level: 2 },
    idea.things_to_note?.length && { id: 'things-to-note', text: 'Things to Be Mindful Of', level: 2 },
    idea.current_landscape && { id: 'current-landscape', text: 'Current Landscape', level: 2 },
    idea.unit_economics && Object.values(idea.unit_economics).some(Boolean) && { id: 'unit-economics', text: 'Unit Economics', level: 2 },
    { id: 'search-demand', text: 'Search Demand Trend', level: 2 },
    idea.competitors?.length && { id: 'competitors', text: 'Indian Competitors', level: 2 },
    idea.regulatory_table?.length && { id: 'regulatory', text: 'Licenses & Regulations', level: 2 },
    ((idea.pros?.length ?? 0) > 0 || (idea.cons?.length ?? 0) > 0) && { id: 'pros-cons', text: 'Pros & Cons', level: 2 },
    idea.proof_points?.length && { id: 'proof', text: 'Further Reading', level: 2 },
  ].filter(Boolean) as TocHeading[]

  const updatedDate = idea._updatedAt
    ? new Date(idea._updatedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : null
  const publishedDate = idea.published_at
    ? new Date(idea.published_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : null

  const coverUrl = idea.cover_image
    ? urlFor(idea.cover_image).width(1200).height(600).url()
    : null

  const hasNewMetrics =
    idea.monthly_revenue_range ||
    idea.time_to_first_revenue ||
    idea.breakeven_timeline ||
    idea.setup_cost_range ||
    idea.gross_margin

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
  })

  return (
    <>
      <Ld data={breadcrumb} />
      <Ld data={articleLd} />
    <article className="mx-auto max-w-7xl px-4 py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-ink-soft dark:text-paper-dark">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/business-ideas" className="hover:text-brand-600">Ideas</Link>
        {idea.industry && INDUSTRY_SLUG[idea.industry] && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/business-ideas/${INDUSTRY_SLUG[idea.industry]}`} className="hover:text-brand-600">{idea.industry}</Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-ink dark:text-paper-dark">{idea.title}</span>
      </nav>

      {/* Cover Image */}
      {coverUrl && (
        <div className="relative mb-8 h-64 w-full overflow-hidden rounded-2xl sm:h-80">
          <Image
            src={coverUrl}
            alt={idea.cover_image?.alt || idea.title}
            fill
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Header */}
      <header className="mb-8 max-w-4xl">
        <div className="mb-3 flex flex-wrap gap-2">
          {idea.featured && (
            <span className="badge border border-line dark:border-line-dark text-ink-soft dark:text-paper-dark bg-transparent">Featured</span>
          )}
          {idea.industry && INDUSTRY_SLUG[idea.industry] ? (
            <Link href={`/business-ideas/${INDUSTRY_SLUG[idea.industry]}`} className="badge border border-line dark:border-line-dark text-ink-soft dark:text-paper-dark bg-transparent text-xs hover:border-brand-600 hover:text-brand-600 transition-colors">{idea.industry}</Link>
          ) : (
            <span className="badge border border-line dark:border-line-dark text-ink-soft dark:text-paper-dark bg-transparent text-xs">{idea.industry}</span>
          )}
          {idea.market_saturation && (
            <span className={`badge text-xs border bg-transparent ${SATURATION_COLOR[idea.market_saturation]}`}>
              {MARKET_SATURATION_LABELS[idea.market_saturation] || idea.market_saturation}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-bold text-ink dark:text-paper-dark sm:text-4xl">{idea.title}</h1>
        <p className="mt-3 text-lg text-ink-soft dark:text-paper-dark">{idea.description}</p>

        {/* Author + meta + share */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          {/* Author + timestamps */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold select-none">
              BI
            </div>
            <div>
              <p className="text-sm font-medium text-ink dark:text-paper-dark leading-tight">
                <Link href="/how-we-research" className="hover:text-brand-600">BusinessIdeas.live</Link>
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft dark:text-paper-dark leading-tight mt-0.5">
                {publishedDate && <time dateTime={idea.published_at}>{publishedDate}</time>}
                {updatedDate && updatedDate !== publishedDate && (
                  <>
                    <span>·</span>
                    <time dateTime={idea._updatedAt}>Updated {updatedDate}</time>
                  </>
                )}
                <span>·</span>
                <span>{readingMinutes} min read</span>
              </div>
            </div>
          </div>

          {/* Share buttons */}
          <ShareButtons
            title={idea.title}
            url={`https://businessideas.live/business-ideas/${idea.slug ?? ''}`}
          />
        </div>
      </header>

      {/* Body area: ToC sidebar + content */}
      <div className="flex gap-10 items-start">
        {tocHeadings.length > 0 && (
          <aside className="hidden xl:block w-56 shrink-0 sticky top-24 self-start">
            <TableOfContents headings={tocHeadings} />
          </aside>
        )}
        <div className="min-w-0 flex-1 max-w-4xl">

      {/* ── At a Glance metrics ─────────────────────────────────────────────── */}
      {hasNewMetrics && (
        <section className="mb-10">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-ink-soft dark:text-paper-dark">At a glance</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {idea.monthly_revenue_range && (
              <GlanceCard label="Monthly Revenue" value={idea.monthly_revenue_range} accent="positive" />
            )}
            {idea.time_to_first_revenue && (
              <GlanceCard label="Time to First Revenue" value={idea.time_to_first_revenue} accent="neutral" />
            )}
            {idea.breakeven_timeline && (
              <GlanceCard label="Break-even" value={idea.breakeven_timeline} accent="caution" />
            )}
            {idea.setup_cost_range && (
              <GlanceCard label="Setup Cost" value={idea.setup_cost_range} accent="neutral" />
            )}
            {idea.gross_margin && (
              <GlanceCard label="Gross Margin" value={idea.gross_margin} accent="positive" />
            )}
            {idea.difficulty_level && (
              <GlanceCard
                label="Difficulty"
                value={DIFFICULTY_LABELS[idea.difficulty_level] || idea.difficulty_level}
                accent={idea.difficulty_level === 'beginner' ? 'positive' : idea.difficulty_level === 'intermediate' ? 'caution' : 'alert'}
              />
            )}
          </div>
          <p className="mt-2 text-xs text-caution">Our estimates, not measured results. Actual figures vary by city, scale and supplier.</p>
        </section>
      )}

      {/* ── Step 1 to Start ──────────────────────────────────────────────────── */}
      {idea.first_step && (
        <div className="mb-10 flex gap-4 rounded-2xl border border-brand-600/20 bg-brand-600/10 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xl font-bold tabular-nums">
            1
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-700 dark:text-brand-600 mb-1">Start Here — This Week</p>
            <p className="text-sm text-ink-soft dark:text-paper-dark leading-relaxed">{idea.first_step}</p>
          </div>
        </div>
      )}

      {/* Demand Signal */}
      {idea.demand_signal && (
        <div className="mb-10 rounded-xl border border-brand-600/20 bg-brand-600/10 px-5 py-3">
          <span className="text-xs font-bold uppercase tracking-wide text-brand-600">Market Demand Signal</span>
          <p className="mt-0.5 text-sm font-medium text-ink dark:text-paper-dark">{idea.demand_signal}</p>
        </div>
      )}

      {/* Revenue model & resources */}
      <div className="mb-10 grid gap-6 sm:grid-cols-2">
        {idea.revenue_model?.length > 0 && (
          <TagGroup label="Revenue Model" items={idea.revenue_model} />
        )}
        {idea.resources_needed?.length > 0 && (
          <TagGroup label="Resources Needed" items={idea.resources_needed} />
        )}
      </div>

      {/* Who Is It For */}
      {idea.target_audience && (
        <Section id="who-is-it-for" title="Who Is It For?">
          <PortableText value={injectAutoLinks(idea.target_audience as unknown[], pageAutoLinks) as Parameters<typeof PortableText>[0]['value']} components={PT_COMPONENTS} />
        </Section>
      )}

      {/* What Works & Why */}
      {idea.why_it_works && (
        <Section id="what-works" title="What Works in This & Why?">
          <PortableText value={injectAutoLinks(idea.why_it_works as unknown[], pageAutoLinks) as Parameters<typeof PortableText>[0]['value']} components={PT_COMPONENTS} />
        </Section>
      )}

      {/* ── Download Report CTA (mid-page) ───────────────────────────────────── */}
      <div className="my-12 overflow-hidden rounded-2xl bg-brand-700 p-8 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-1">Free Download</p>
            <h3 className="text-xl font-bold">Download this idea as a PDF</h3>
            <p className="mt-1 text-sm text-white/80">
              Cost and revenue estimates · Metrics to track · Risks · <span className="tabular-nums">90</span>-day plan
            </p>
          </div>
          <DownloadReportButton idea={idea} />
        </div>
      </div>

      {/* Scope in India */}
      {idea.scope_in_india && (
        <Section id="scope-in-india" title="Scope in India">
          <PortableText value={injectAutoLinks(idea.scope_in_india as unknown[], pageAutoLinks) as Parameters<typeof PortableText>[0]['value']} components={PT_COMPONENTS} />
        </Section>
      )}

      {/* Things to Be Mindful Of */}
      {idea.things_to_note && idea.things_to_note.length > 0 && (
        <Section id="things-to-note" title="Things to Be Mindful Of">
          <ul className="space-y-2">
            {idea.things_to_note.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-ink-soft dark:text-paper-dark">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Current Landscape */}
      {idea.current_landscape && (
        <Section id="current-landscape" title="Current Landscape in India">
          <PortableText value={injectAutoLinks(idea.current_landscape as unknown[], pageAutoLinks) as Parameters<typeof PortableText>[0]['value']} components={PT_COMPONENTS} />
        </Section>
      )}

      {/* ── Unit Economics ─────────────────────────────────────────────────────── */}
      {idea.unit_economics && Object.values(idea.unit_economics).some(Boolean) && (
        <section className="mb-10">
          <h2 id="unit-economics" className="mb-1 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Unit Economics</h2>
          <p className="mb-4 text-sm text-ink-soft dark:text-paper-dark">Our estimates, not measured figures. Check them against local quotes before you commit.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: 'Customer Acq. Cost', value: idea.unit_economics.cac,
                tip: 'How much you spend to win one paying customer — ads, commissions, referrals. Lower is better. Aim to recover this within 3–6 months.' },
              { label: 'Lifetime Value', value: idea.unit_economics.ltv,
                tip: 'Total revenue you expect from one customer over their entire relationship with you. Higher LTV = more room to spend on acquisition.' },
              { label: 'LTV : CAC', value: idea.unit_economics.ltv_cac_ratio,
                tip: 'Ratio of lifetime value to acquisition cost. A ratio above 3:1 is healthy; above 5:1 is excellent. Below 1:1 means you\'re losing money on each customer.' },
              { label: 'Avg Order Value', value: idea.unit_economics.avg_order_value,
                tip: 'Average amount a customer spends per transaction. Increasing this (via upsells or bundles) is one of the fastest ways to grow revenue without new customers.' },
              { label: 'Monthly Churn', value: idea.unit_economics.churn_rate,
                tip: 'Percentage of customers who stop paying each month. 2–5% is typical for Indian B2C; under 1% for B2B SaaS. High churn kills growth even with strong acquisition.' },
              { label: 'CAC Payback', value: idea.unit_economics.payback_period,
                tip: 'How long until a customer\'s payments cover what you spent to acquire them. Under 12 months is strong. Shorter payback = faster you can reinvest in growth.' },
            ].filter(r => r.value).map(row => (
              <div key={row.label} className="relative rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-paper-dark">{row.label}</p>
                  <button type="button" aria-label={`What ${row.label} means`} className="peer flex h-5 w-5 items-center justify-center rounded-full border border-line dark:border-line-dark text-[10px] font-bold text-ink-soft dark:text-paper-dark leading-none">i</button>
                  <div role="tooltip" className="absolute bottom-full left-0 right-0 z-50 mb-2 hidden rounded-lg border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-3 py-2.5 text-xs text-ink-soft dark:text-paper-dark shadow-lg peer-hover:block peer-focus:block">
                    {row.tip}
                  </div>
                </div>
                <p className="text-base font-bold tabular-nums text-ink dark:text-paper-dark">{row.value}</p>
              </div>
            ))}
          </div>
          {idea.unit_economics.context && (
            <p className="mt-3 text-xs text-ink-soft dark:text-paper-dark italic">{idea.unit_economics.context}</p>
          )}
        </section>
      )}

      {/* ── Google Trends ──────────────────────────────────────────────────────── */}
      {(() => {
        const kw = idea.google_trends_keyword || deriveTrendsKeyword(idea.title)
        return (
          <section className="mb-10">
            <h2 id="search-demand" className="mb-1 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Search Demand Trend</h2>
            <p className="mb-3 text-sm text-ink-soft dark:text-paper-dark">Google Trends — India — past <span className="tabular-nums">5</span> years</p>
            <TrendsChart
              keyword={kw}
              trendsUrl={`https://trends.google.com/trends/explore?q=${encodeURIComponent(kw)}&geo=IN&date=today%205-y`}
            />
          </section>
        )
      })()}

      {/* ── Indian Competitors ─────────────────────────────────────────────────── */}
      {((idea.competitors && idea.competitors.length > 0) || idea.industry) && (
        <section className="mb-10">
          <h2 id="competitors" className="mb-1 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Indian Competitors &amp; Players</h2>
          <p className="mb-4 text-sm text-ink-soft dark:text-paper-dark">Companies to look up before you start. Check their current status yourself.</p>

          {idea.competitors && idea.competitors.length > 0 && (
            <>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-ink-soft dark:text-paper-dark">Key players</p>
              <div className="overflow-hidden rounded-xl border border-line dark:border-line-dark mb-6">
                <table className="w-full text-sm">
                  <thead className="bg-surface-sunk dark:bg-surface-dark-raised text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-paper-dark">
                    <tr>
                      <th className="px-4 py-3 text-left">Company</th>
                      <th className="px-4 py-3 text-left hidden sm:table-cell">City</th>
                      <th className="px-4 py-3 text-left">What they do</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line dark:divide-line-dark">
                    {idea.competitors.map((c) => (
                      <tr key={c._key ?? c.name} className="hover:bg-surface-sunk dark:hover:bg-surface-dark-raised transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-ink dark:text-paper-dark">{c.name}</div>
                          {c.type && (
                            <span className="mt-0.5 inline-block rounded-full border border-line dark:border-line-dark px-2 py-0.5 text-xs font-medium text-ink-soft dark:text-paper-dark">{c.type}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-ink-soft dark:text-paper-dark hidden sm:table-cell">{c.city || '—'}</td>
                        <td className="px-4 py-3">
                          <p className="text-ink-soft dark:text-paper-dark">{c.description || c.differentiator || '—'}</p>
                          {c.description && c.differentiator && (
                            <p className="text-xs text-ink-soft dark:text-paper-dark mt-0.5">{c.differentiator}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {idea.industry && (
            <>
              <DPIITLookup industry={idea.industry} ideaTitle={idea.title} />
              <MSMELookup industry={idea.industry} ideaTitle={idea.title} />
              <StateIncentivesWidget />
            </>
          )}
        </section>
      )}

      {/* ── Regulatory Table ───────────────────────────────────────────────────── */}
      {idea.regulatory_table && idea.regulatory_table.length > 0 && (
        <section className="mb-10">
          <h2 id="regulatory" className="mb-1 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Licenses &amp; Regulatory Requirements</h2>
          <p className="mb-4 text-sm text-ink-soft dark:text-paper-dark">Exact costs and timelines — not estimates</p>
          <div className="overflow-hidden rounded-xl border border-line dark:border-line-dark">
            <table className="w-full text-sm">
              <thead className="bg-surface-sunk dark:bg-surface-dark-raised text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-paper-dark">
                <tr>
                  <th className="px-4 py-3 text-left">License / Registration</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">Authority</th>
                  <th className="px-4 py-3 text-right">Cost (₹)</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Time</th>
                  <th className="px-4 py-3 text-left hidden lg:table-cell">Portal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-line-dark">
                {idea.regulatory_table.map((reg, ri) => (
                  <tr key={reg._key ?? ri} className="hover:bg-surface-sunk dark:hover:bg-surface-dark-raised transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink dark:text-paper-dark">{reg.name}</div>
                      <span className={`text-xs font-medium ${reg.mandatory ? 'text-alert' : 'text-ink-soft dark:text-paper-dark'}`}>
                        {reg.mandatory ? 'Mandatory' : 'Optional'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft dark:text-paper-dark hidden sm:table-cell">{reg.authority || '—'}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-right text-ink dark:text-paper-dark">{reg.cost || '—'}</td>
                    <td className="px-4 py-3 text-ink-soft dark:text-paper-dark tabular-nums hidden md:table-cell">{reg.processing_time || '—'}</td>
                    <td className="px-4 py-3 text-ink-soft dark:text-paper-dark hidden lg:table-cell">{reg.portal || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Licenses Required */}
      {idea.licenses_required && idea.licenses_required.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-bold text-ink dark:text-paper-dark">Licenses &amp; Registrations</h2>
          <div className="flex flex-wrap gap-2">
            {idea.licenses_required.map((lic) => (
              <span key={lic} className="flex items-center gap-1.5 rounded-full border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-3 py-1.5 text-sm text-ink-soft dark:text-paper-dark">
                <span className="text-positive" aria-hidden>✓</span>
                {lic}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Pros & Cons */}
      {((idea.pros && idea.pros.length > 0) || (idea.cons && idea.cons.length > 0)) && (
        <section className="mb-10">
          <h2 id="pros-cons" className="mb-4 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Pros &amp; Cons</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {idea.pros && idea.pros.length > 0 && (
              <div className="rounded-xl border border-positive/20 bg-positive/[0.06] dark:bg-positive/10 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-positive">Pros</p>
                <ul className="space-y-2">
                  {idea.pros.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-ink-soft dark:text-paper-dark">
                      <span className="mt-0.5 text-positive" aria-hidden>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {idea.cons && idea.cons.length > 0 && (
              <div className="rounded-xl border border-alert/20 bg-alert/[0.06] dark:bg-alert/10 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-alert">Cons</p>
                <ul className="space-y-2">
                  {idea.cons.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-ink-soft dark:text-paper-dark">
                      <span className="mt-0.5 text-alert" aria-hidden>✕</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Proof Points */}
      {idea.proof_points && idea.proof_points.length > 0 && (
        <section className="mt-10 border-t border-line dark:border-line-dark pt-8">
          <h2 id="proof" className="mb-6 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">Further Reading</h2>
          <div className="space-y-4">
            {idea.proof_points.map((pp) => (
              <div
                key={pp._key}
                className={`rounded-xl border p-5 ${
                  pp.type === 'Case Study'
                    ? 'border-brand-600/20 bg-brand-600/[0.06] dark:bg-brand-600/10'
                    : pp.type === 'Government Source'
                    ? 'border-positive/20 bg-positive/[0.06] dark:bg-positive/10'
                    : 'border-caution/20 bg-caution/[0.06] dark:bg-caution/10'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                    pp.type === 'Case Study'
                      ? 'bg-brand-600/15 text-brand-700 dark:text-brand-600'
                      : pp.type === 'Government Source'
                      ? 'bg-positive/15 text-positive'
                      : 'bg-caution/15 text-caution'
                  }`}>
                    {pp.type}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft dark:text-paper-dark">{pp.source}</span>
                </div>
                {pp.url ? (
                  <a href={pp.url} target="_blank" rel="noopener noreferrer"
                    className="font-semibold text-ink dark:text-paper-dark hover:text-brand-700 dark:hover:text-brand-600 hover:underline leading-snug">
                    {pp.headline} ↗
                  </a>
                ) : (
                  <p className="font-semibold text-ink dark:text-paper-dark leading-snug">{pp.headline}</p>
                )}
                {pp.key_stat && (
                  <p className="mt-2 text-sm font-medium text-ink-soft dark:text-paper-dark">— {pp.key_stat}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sector cross-link strip */}
      {idea.industry && (
        <div className="mt-10 rounded-xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark-raised px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-soft dark:text-paper-dark mb-0.5">Explore more</p>
            <p className="text-sm font-semibold text-ink dark:text-paper-dark">
              Browse all <span className="text-brand-600">{idea.industry}</span> business ideas
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {INDUSTRY_SLUG[idea.industry] && (
              <Link
                href={`/business-ideas/${INDUSTRY_SLUG[idea.industry]}`}
                className="inline-flex items-center rounded-lg bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
              >
                Browse {idea.industry} ideas →
              </Link>
            )}
            <Link
              href={`/business-ideas?industry=${encodeURIComponent(idea.industry)}`}
              className="inline-flex items-center rounded-lg border border-line dark:border-line-dark px-3.5 py-1.5 text-sm font-medium text-ink-soft dark:text-paper-dark hover:border-brand-600 hover:text-brand-600 transition-colors"
            >
              Filter by industry
            </Link>
          </div>
        </div>
      )}

      {/* Tags */}
      {idea.tags?.length > 0 && (
        <div className="mt-10 border-t border-line dark:border-line-dark pt-6">
          <p className="mb-2 text-sm font-medium text-ink-soft dark:text-paper-dark">Tags</p>
          <div className="flex flex-wrap gap-2">
            {idea.tags.map((tag) => (
              <Link
                key={tag}
                href={`/business-ideas?tags=${encodeURIComponent(tag)}`}
                className="badge bg-surface-sunk dark:bg-surface-dark-raised text-ink-soft dark:text-paper-dark hover:bg-brand-600/10 hover:text-brand-700 dark:hover:text-brand-600 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      <FeedbackForm ideaSlug={idea.slug ?? ''} ideaTitle={idea.title} />

      {/* Sources & References */}
      <IdeaSources idea={idea} />

      {/* Disclaimer */}
      <Disclaimer className="mt-12" />

      {/* Back CTA */}
      <div className="mt-10 text-center">
        <Link href="/business-ideas" className="btn-outline">
          ← Browse More Ideas
        </Link>
      </div>
        </div>
      </div>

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

// ── Sub-components ────────────────────────────────────────────────────────────

// Semantic accents only — the value color carries the meaning of the figure.
const ACCENT_VALUE: Record<string, string> = {
  positive: 'text-positive',
  caution:  'text-caution',
  alert:    'text-alert',
  neutral:  'text-ink dark:text-paper-dark',
}

function GlanceCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  const valueColor = ACCENT_VALUE[accent] || ACCENT_VALUE.neutral
  return (
    <div className="rounded-lg border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-3.5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-soft dark:text-paper-dark mb-1.5">{label}</p>
      <p className={`text-base font-bold tabular-nums leading-snug ${valueColor}`}>{value}</p>
    </div>
  )
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 id={id} className="mb-3 text-xl font-bold text-ink dark:text-paper-dark scroll-mt-24">{title}</h2>
      <div className="prose-content">{children}</div>
    </section>
  )
}

// Extract plain text from a Portable Text array (or pass through plain string)
function deriveTrendsKeyword(title: string): string {
  const noise = /\b(business|india|indian|service|services|platform|startup|company|online|digital|solution|solutions|provider|maker|manufacturing|production|based|driven|enabled|and|the|a|an|in|of|for|with|by)\b/gi
  const cleaned = title.replace(noise, ' ').replace(/\s+/g, ' ').trim()
  const words = cleaned.split(' ').filter(Boolean).slice(0, 4)
  return words.join(' ') || title
}

function ptText(value: unknown): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  return value
    .map((block: { _type?: string; children?: { text?: string }[] }) => {
      if (block?._type !== 'block') return ''
      return (block.children ?? []).map(c => c?.text ?? '').join(' ')
    })
    .join(' ')
}

function countIdeaWords(idea: Idea): number {
  const parts = [
    idea.description,
    ptText(idea.target_audience),
    ptText(idea.why_it_works),
    ptText(idea.scope_in_india),
    ptText(idea.current_landscape),
    ptText(idea.problem),
    ptText(idea.solution),
    (idea.pros ?? []).join(' '),
    (idea.cons ?? []).join(' '),
    (idea.things_to_note ?? []).join(' '),
    idea.first_step,
    idea.demand_signal,
    idea.unit_economics?.context,
  ].filter(Boolean) as string[]
  const total = parts.join(' ')
  return total ? total.split(/\s+/).filter(Boolean).length : 0
}

function IdeaSources({ idea }: { idea: Idea }) {
  type SourceEntry = { label: string; url?: string; description?: string }
  const sources: SourceEntry[] = []

  // Proof points
  idea.proof_points?.forEach(pp => {
    if (pp.source) sources.push({ label: pp.source, url: pp.url, description: pp.headline })
  })

  // Regulatory portals
  idea.regulatory_table?.forEach(reg => {
    if (reg.portal && reg.name) {
      const already = sources.some(s => s.label === reg.portal)
      if (!already) sources.push({ label: reg.authority ?? reg.portal!, description: reg.portal! })
    }
  })

  // Always-present platform sources
  const platform: SourceEntry[] = [
    { label: 'Google Trends', description: 'Search demand index — India, 5-year window' },
    { label: 'DPIIT Startup Recognition Database (Dec 2023)', description: 'Ministry of Commerce & Industry — DPIIT recognised startups' },
    { label: 'MCA21 Company Master Data — data.gov.in', description: 'Ministry of Corporate Affairs — registered MSME companies' },
  ]

  const all = [...sources, ...platform]
  if (all.length === 0) return null

  return (
    <details className="group mt-10 border-t border-line dark:border-line-dark pt-6">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink-soft dark:text-paper-dark hover:text-ink dark:hover:text-paper-dark transition-colors select-none">
        <svg className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        Sources &amp; References
        <span className="ml-1 rounded-full bg-surface-sunk dark:bg-surface-dark-raised px-2 py-0.5 text-xs font-medium tabular-nums text-ink-soft dark:text-paper-dark">{all.length}</span>
      </summary>

      <ol className="mt-4 space-y-2.5">
        {all.map((src, i) => (
          <li key={i} className="flex gap-3 text-xs text-ink-soft dark:text-paper-dark leading-relaxed">
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-soft/60 dark:text-paper-dark/50 pt-0.5">[{i + 1}]</span>
            <span>
              {src.url ? (
                <a href={src.url} target="_blank" rel="noopener noreferrer"
                  className="font-medium text-ink dark:text-paper-dark hover:text-brand-600 hover:underline">
                  {src.label} ↗
                </a>
              ) : (
                <span className="font-medium text-ink dark:text-paper-dark">{src.label}</span>
              )}
              {src.description && (
                <span className="text-ink-soft dark:text-paper-dark"> — {src.description}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </details>
  )
}

function TagGroup({ label, items }: { label: string; items: string[]; color?: string }) {
  return (
    <div className="rounded-lg border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-3.5">
      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-ink-soft dark:text-paper-dark">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center rounded-full border border-line dark:border-line-dark px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:text-paper-dark">
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
