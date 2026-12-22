import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { client } from '@/lib/sanity/client'
import { IDEA_ROWS_QUERY } from '@/lib/sanity/queries'
import { Ld, breadcrumbSchema, collectionPageSchema, faqSchema } from '@/lib/jsonld'
import type { Idea } from '@/lib/sanity/types'
import { SEO_CATEGORIES } from '@/lib/categories'
import { GUIDES, GUIDE_SLUGS, guideIdeaSlugs } from '@/lib/guides'
import { inOrder } from '@/lib/related'
import { shortFigure } from '@/lib/figures'
import GuideLinks from '@/components/GuideLinks'

const BASE = 'https://businessideas.live'

export const dynamicParams = false

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return GUIDE_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const guide = GUIDES[slug]
  if (!guide) return {}
  const url = `${BASE}/blogs/${slug}`
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: { title: guide.title, description: guide.description, url, type: 'article' },
  }
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params
  const guide = GUIDES[slug]
  if (!guide) notFound()

  const slugs = guideIdeaSlugs(guide)
  const ideas = inOrder(
    await client.fetch<Idea[]>(IDEA_ROWS_QUERY, { slugs }, { next: { tags: ['business-ideas'] } }),
    slugs,
  )
  const url = `${BASE}/blogs/${slug}`

  return (
    <>
      <Ld data={collectionPageSchema({
        title: guide.h1,
        description: guide.description,
        url,
        items: ideas.map((i) => ({ name: i.title, url: `${BASE}/business-ideas/${i.slug}` })),
      })} />
      <Ld data={breadcrumbSchema([
        { name: 'Home', url: BASE },
        { name: 'Business Ideas', url: `${BASE}/business-ideas` },
        { name: guide.h1, url },
      ])} />
      <Ld data={faqSchema(guide.faqs)} />

      <article className="mx-auto max-w-4xl px-4 py-12 text-ink dark:text-paper-dark">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-soft dark:text-slate-400">
          <Link href="/" className="hover:text-brand-600">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/business-ideas" className="hover:text-brand-600">Business Ideas</Link>
          <span className="mx-2">/</span>
          <span className="text-ink dark:text-paper-dark">{guide.h1}</span>
        </nav>

        <header className="mb-12 max-w-[68ch]">
          <h1 className="text-3xl font-bold sm:text-4xl">{guide.h1}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft dark:text-slate-300">{guide.intro}</p>
          <p className="mt-3 text-sm text-ink-soft dark:text-slate-400">
            Costs and margins are estimates.{' '}
            <Link href="/how-we-research" className="underline underline-offset-2 hover:text-brand-600">How we research</Link>
          </p>
        </header>

        {guide.groups.map((group) => (
          <section key={group.heading} className="mb-12">
            <h2 className="text-xl font-bold">{group.heading}</h2>
            <p className="mt-1 text-ink-soft dark:text-slate-300">{group.note}</p>
            <ul className="mt-4 border-t border-line dark:border-line-dark">
              {inOrder(ideas, group.slugs).map((idea) => (
                <li key={idea.slug} className="border-b border-line dark:border-line-dark py-4 sm:flex sm:gap-8">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">
                      <Link href={`/business-ideas/${idea.slug}`} className="hover:text-brand-700 dark:hover:text-brand-100">
                        {idea.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft dark:text-slate-300 line-clamp-2">{idea.description}</p>
                  </div>
                  <dl className="mt-3 flex shrink-0 gap-6 text-sm sm:mt-0 sm:w-72">
                    {idea.setup_cost_range && (
                      <div className="flex-1">
                        <dt className="text-ink-soft dark:text-slate-400">Setup cost</dt>
                        <dd className="whitespace-nowrap font-semibold tabular-nums">{shortFigure(idea.setup_cost_range)}</dd>
                      </div>
                    )}
                    {idea.gross_margin && (
                      <div className="flex-1">
                        <dt className="text-ink-soft dark:text-slate-400">Gross margin</dt>
                        <dd className="font-semibold tabular-nums">{shortFigure(idea.gross_margin)}</dd>
                      </div>
                    )}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mb-12 max-w-[68ch]">
          <h2 className="text-xl font-bold">Before you start</h2>
          {guide.checks.map((c) => (
            <div key={c.heading} className="mt-5">
              <h3 className="font-semibold">{c.heading}</h3>
              <p className="mt-1 leading-relaxed text-ink-soft dark:text-slate-300">{c.text}</p>
            </div>
          ))}
          <p className="mt-6">
            <Link href="/get-funded" className="font-semibold text-brand-700 dark:text-brand-100 underline underline-offset-2">
              Compare loans and schemes
            </Link>
          </p>
        </section>

        <section className="mb-12 max-w-[68ch]">
          <h2 className="text-xl font-bold">Common questions</h2>
          {guide.faqs.map((f) => (
            <div key={f.q} className="mt-5">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-1 leading-relaxed text-ink-soft dark:text-slate-300">{f.a}</p>
            </div>
          ))}
        </section>

        <section className="mb-10">
          <h2 className="mb-3 text-sm font-semibold">Browse by category</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {guide.related.map((r) => (
              <li key={r}>
                <Link href={`/business-ideas/${r}`} className="text-brand-700 dark:text-brand-100 underline underline-offset-2">
                  {SEO_CATEGORIES[r].h1.replace(' (2026)', '')}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <GuideLinks heading="More guides" current={slug} />
      </article>
    </>
  )
}
