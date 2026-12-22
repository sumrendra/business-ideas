import Link from 'next/link'
import { breadcrumbSchema, Ld } from '@/lib/jsonld'
import { POLICY_UPDATED, SITE_URL } from '@/lib/site'

/** Shared layout for About, Contact, Privacy, Terms and the method page. */
export default function InfoPage({
  title, path, intro, showUpdated = true, children,
}: {
  title: string
  path: string
  intro: string
  showUpdated?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Ld data={breadcrumbSchema([
        { name: 'Home', url: SITE_URL },
        { name: title, url: `${SITE_URL}${path}` },
      ])} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-soft dark:text-paper-dark">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-ink dark:text-paper-dark">{title}</span>
      </nav>
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-paper-dark sm:text-4xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft dark:text-paper-dark">{intro}</p>
        {showUpdated && (
          <p className="mt-3 text-sm text-ink-soft dark:text-paper-dark">Last updated {POLICY_UPDATED}</p>
        )}
      </header>
      <div className="space-y-10">{children}</div>
    </div>
  )
}

export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-ink dark:text-paper-dark">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft dark:text-paper-dark [&_a]:font-medium [&_a]:text-brand-600 [&_a]:underline [&_a]:underline-offset-2 dark:[&_a]:text-brand-500 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </div>
    </section>
  )
}
