import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import { client } from '@/lib/sanity/client'
import { POST_BY_SLUG_QUERY, POLICY_PULSE_SLUGS_QUERY, RELATED_POSTS_QUERY } from '@/lib/sanity/queries'
import { clip } from '@/lib/seo'
import { urlFor } from '@/lib/sanity/image'
import type { Post } from '@/lib/sanity/types'
import ShareButtons from '@/components/ShareButtons'
import ContactUsButton from '@/components/ContactUsButton'
import TableOfContents, { type TocHeading } from '@/components/TableOfContents'
import IdeaCard from '@/components/IdeaCard'
import { RELATED_IDEAS_FOR_POST_QUERY } from '@/lib/sanity/queries'
import type { Idea } from '@/lib/sanity/types'
import { REPLACED_POST_SLUGS } from '@/lib/guides'
import { Ld, articleSchema, breadcrumbSchema, faqSchema } from '@/lib/jsonld'

interface PageProps {
  params: Promise<{ slug: string }>
}

function slugify(text: string) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function MetaRow({ author, publishedDate, updatedDate, publishedAt, updatedAt, readingTime }: {
  author: string; publishedDate: string | null; updatedDate: string | null
  publishedAt?: string | null; updatedAt?: string | null; readingTime?: number | null
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft dark:text-slate-400">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600/10 dark:bg-brand-600/20 text-xs font-bold text-brand-700 dark:text-brand-600 shrink-0">
          {author.charAt(0).toUpperCase()}
        </div>
        <span className="font-medium text-ink dark:text-slate-300">{author}</span>
      </div>
      {publishedDate && <><span className="text-line dark:text-slate-600">·</span><time dateTime={publishedAt ?? ''} className="tabular-nums">{publishedDate}</time></>}
      {updatedDate && updatedDate !== publishedDate && <><span className="text-line dark:text-slate-600">·</span><time dateTime={updatedAt ?? ''} className="tabular-nums">Updated {updatedDate}</time></>}
      {readingTime && (
        <><span className="text-line dark:text-slate-600">·</span>
        <span className="flex items-center gap-1 tabular-nums">
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12,6 12,12 16,14" strokeWidth="2"/></svg>
          {readingTime} min read
        </span></>
      )}
    </div>
  )
}

function extractHeadings(body: unknown[]): TocHeading[] {
  const headings: TocHeading[] = []
  for (const block of body as any[]) {
    if (block._type !== 'block') continue
    if (block.style !== 'h2' && block.style !== 'h3') continue
    const text = (block.children ?? []).map((c: any) => c.text ?? '').join('')
    if (!text) continue
    headings.push({ id: slugify(text), text, level: block.style === 'h2' ? 2 : 3 })
  }
  return headings
}

export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(POLICY_PULSE_SLUGS_QUERY)
  return slugs.map(({ slug }) => ({ slug }))
}

const BASE = 'https://businessideas.live'

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await client.fetch<Post | null>(POST_BY_SLUG_QUERY, { slug })
  if (!post) return {}
  // Titles are often full press-release headlines (some 1000+ chars): keep <title> and snippet sane.
  const title = clip(post.seo_title || post.title, 65)
  const description = clip(post.seo_description || post.excerpt || '', 155)
  const ogImage = post.cover_image
    ? urlFor(post.cover_image).width(1200).height(630).url()
    : `${BASE}/og-blog.png`
  return {
    title,
    description,
    // These republish public press releases (duplicate content): readable, but not for Google's index.
    robots: { index: false, follow: true },
    alternates: { canonical: `${BASE}/policy-pulse/${slug}` },
    openGraph: {
      title, description,
      url: `${BASE}/policy-pulse/${slug}`,
      siteName: 'businessideas.live',
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: 'article',
      publishedTime: post.published_at,
    },
    twitter: {
      card: 'summary_large_image',
      site: '@businessideaslive',
      title, description,
      images: [ogImage],
    },
  }
}

export default async function PolicyPulsePostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await client.fetch<Post | null>(
    POST_BY_SLUG_QUERY,
    { slug },
    { next: { tags: ['posts'] } }
  )

  if (!post) notFound()
  // Only serve policy-pulse tagged posts here
  if (!post.tags?.includes('policy-pulse')) notFound()

  const [relatedPosts, relatedIdeas] = await Promise.all([
    post.category
      ? client.fetch<Post[]>(RELATED_POSTS_QUERY, { slug, category: post.category, exclude: REPLACED_POST_SLUGS }, { next: { tags: ['posts'] } })
      : Promise.resolve([]),
    post.tags?.length
      ? client.fetch<Idea[]>(RELATED_IDEAS_FOR_POST_QUERY, { tags: post.tags }, { next: { tags: ['business-ideas'] } })
      : Promise.resolve([]),
  ])

  const coverUrl = post.cover_image
    ? urlFor(post.cover_image).width(1200).height(600).url()
    : null

  const fmtDate = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : null
  const publishedDate = fmtDate(post.published_at)
  const updatedDate = fmtDate(post._updatedAt)

  const pageUrl = `${BASE}/policy-pulse/${slug}`
  const author = post.author || 'BusinessIdeas.live'
  const headings = post.body ? extractHeadings(post.body as unknown[]) : []

  const articleLd = articleSchema({
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    url: pageUrl,
    imageUrl: coverUrl || undefined,
    datePublished: post.published_at,
    dateModified: post._updatedAt,
    author,
  })
  const breadcrumb = breadcrumbSchema([
    { name: 'Home', url: BASE },
    { name: 'Policy Pulse', url: `${BASE}/policy-pulse` },
    { name: post.title, url: pageUrl },
  ])
  const faqLd = post.faqs?.length ? faqSchema(post.faqs.map(f => ({ q: f.question, a: f.answer }))) : null

  const headingComponent = (level: 2 | 3) =>
    function HeadingBlock({ children, value }: any) {
      const text = (value?.children ?? []).map((c: any) => c.text ?? '').join('')
      const id = slugify(text)
      const Tag = `h${level}` as 'h2' | 'h3'
      return <Tag id={id}>{children}</Tag>
    }

  return (
    <>
      <Ld data={articleLd} />
      <Ld data={breadcrumb} />
      {faqLd && <Ld data={faqLd} />}
      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex min-w-0 items-center gap-1 text-sm text-ink-soft dark:text-slate-400">
          <Link href="/" className="shrink-0 hover:text-brand-600 dark:hover:text-brand-600">Home</Link>
          <span className="shrink-0 mx-1">/</span>
          <Link href="/policy-pulse" className="shrink-0 hover:text-brand-600 dark:hover:text-brand-600">Policy Pulse</Link>
          <span className="shrink-0 mx-1">/</span>
          <span className="min-w-0 truncate text-ink dark:text-slate-300">{post.title}</span>
        </nav>

        {/* Hero */}
        {coverUrl ? (
          /* With image: full-width image then title below */
          <div className="mb-10">
            <div className="relative mb-8 h-64 w-full overflow-hidden rounded-2xl sm:h-80 lg:h-96">
              <Image src={coverUrl} alt={post.cover_image?.alt || post.title} fill className="object-cover" priority />
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-alert/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  Policy Pulse
                </span>
              </div>
            </div>
            <h1 className="text-2xl font-bold leading-snug tracking-tight text-ink dark:text-slate-100 sm:text-3xl lg:text-4xl max-w-4xl">
              {post.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <MetaRow author={author} publishedDate={publishedDate} updatedDate={updatedDate} publishedAt={post.published_at} updatedAt={post._updatedAt} readingTime={post.reading_time} />
              <ShareButtons title={post.title} url={pageUrl} />
            </div>
          </div>
        ) : (
          /* No image: two-column hero — title left, info card right */
          <div className="mb-10 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:items-start">
            {/* Left: badge + title */}
            <div className="lg:col-span-3">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-alert px-3 py-1 text-xs font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                Policy Pulse
              </span>
              <h1 className="text-2xl font-bold leading-snug tracking-tight text-ink dark:text-slate-100 sm:text-3xl">
                {post.title}
              </h1>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <MetaRow author={author} publishedDate={publishedDate} updatedDate={updatedDate} publishedAt={post.published_at} updatedAt={post._updatedAt} readingTime={post.reading_time} />
              </div>
              <div className="mt-4">
                <ShareButtons title={post.title} url={pageUrl} />
              </div>
            </div>

            {/* Right: excerpt summary card */}
            {post.excerpt && (
              <div className="lg:col-span-2 rounded-2xl border border-alert/20 dark:border-alert/30 bg-alert/5 dark:bg-alert/10 p-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-alert">Summary</p>
                <p className="text-sm leading-relaxed text-ink-soft dark:text-slate-300">{post.excerpt}</p>
                {post.reading_time && (
                  <p className="mt-4 text-xs tabular-nums text-ink-soft dark:text-slate-500">{post.reading_time} min read · Government Policy Update</p>
                )}
              </div>
            )}
          </div>
        )}

        <hr className="mb-8 border-line dark:border-line-dark" />

        {/* Body + TOC */}
        <div className="flex gap-10 items-start">
          {headings.length > 0 && (
            <aside className="hidden xl:block w-56 shrink-0 sticky top-24 self-start">
              <TableOfContents headings={headings} />
            </aside>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-lg leading-relaxed text-ink-soft dark:text-slate-400 mb-10">{post.excerpt}</p>

            {post.body && (
              <div className="prose-content">
                <PortableText
                  value={post.body as Parameters<typeof PortableText>[0]['value']}
                  components={{
                    block: { h2: headingComponent(2), h3: headingComponent(3) },
                    marks: {
                      link: ({ value, children }) => {
                        const href: string = value?.href ?? ''
                        const isInternal = href.startsWith('/') || href.includes('businessideas.live')
                        const internalHref = isInternal ? href.replace(/^https?:\/\/businessideas\.live/, '') : href
                        if (isInternal) return <Link href={internalHref} className="text-brand-600 underline underline-offset-2 hover:text-brand-700 transition-colors">{children}</Link>
                        return <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline underline-offset-2 hover:text-brand-700 transition-colors">{children}</a>
                      },
                    },
                    types: {
                      image: ({ value }) => {
                        if (!value?.asset) return null
                        return (
                          <figure className="my-8">
                            <div className="relative h-64 w-full overflow-hidden rounded-xl sm:h-80">
                              <Image src={urlFor(value).width(800).url()} alt={value.alt || ''} fill className="object-cover" />
                            </div>
                            {value.caption && <figcaption className="mt-2 text-center text-sm text-ink-soft dark:text-slate-400">{value.caption}</figcaption>}
                          </figure>
                        )
                      },
                    },
                  }}
                />
              </div>
            )}

            {post.faqs && post.faqs.length > 0 && (
              <section className="mt-12">
                <h2 className="mb-6 text-2xl font-bold tracking-tight text-ink dark:text-slate-100">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {post.faqs.map((faq, i) => (
                    <details key={i} className="group rounded-xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark/50 p-5 open:bg-surface dark:open:bg-surface-dark-raised open:shadow-sm transition-all">
                      <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-ink dark:text-slate-100 list-none">
                        {faq.question}
                        <span className="shrink-0 text-ink-soft dark:text-slate-500 group-open:rotate-180 transition-transform duration-200">
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </span>
                      </summary>
                      <p className="mt-3 text-ink-soft dark:text-slate-400 leading-relaxed">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {post.tags?.length > 0 && (
              <div className="mt-10 border-t border-line dark:border-line-dark pt-6">
                <p className="mb-2 text-sm font-medium text-ink-soft dark:text-slate-400">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Link key={tag} href={tag === 'policy-pulse' ? '/policy-pulse' : `/blog?tag=${encodeURIComponent(tag)}`}
                      className="badge bg-surface-sunk text-ink-soft hover:bg-brand-600/10 hover:text-brand-700 dark:bg-surface-dark-raised dark:text-slate-400 transition-colors">
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 border-t border-line dark:border-line-dark pt-6">
              <p className="mb-1 text-sm font-medium text-ink-soft dark:text-slate-400">Share this article</p>
              <ShareButtons title={post.title} url={pageUrl} />
            </div>

            {relatedIdeas.length > 0 && (
              <section className="mt-16 border-t border-line dark:border-line-dark pt-10">
                <h2 className="mb-2 text-xl font-bold tracking-tight text-ink dark:text-slate-100">Related Business Ideas</h2>
                <p className="mb-6 text-sm text-ink-soft dark:text-slate-400">Ideas you can start based on this policy change</p>
                <div className="grid gap-5 sm:grid-cols-3">
                  {relatedIdeas.map(idea => <IdeaCard key={idea._id} idea={idea} />)}
                </div>
              </section>
            )}

            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              <Link href="/policy-pulse" className="btn-outline">← Back to Policy Pulse</Link>
              <Link href="/business-ideas" className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors">
                Browse Business Ideas →
              </Link>
            </div>
          </div>
        </div>
      </div>
      <ContactUsButton />
    </>
  )
}
