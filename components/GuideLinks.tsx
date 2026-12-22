import Link from 'next/link'
import guideLinks from '@/lib/guide-links.json'

/** Links to the guides at /blogs/. `current` leaves out the page being read. */
export default function GuideLinks({ heading, current, className = '' }: { heading: string; current?: string; className?: string }) {
  return (
    <nav aria-label={heading} className={className}>
      <h2 className="mb-3 text-sm font-semibold text-ink dark:text-paper-dark">{heading}</h2>
      <ul className="flex flex-wrap gap-2">
        {guideLinks.filter((g) => g.slug !== current).map((g) => (
          <li key={g.slug}>
            <Link
              href={`/blogs/${g.slug}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 text-sm text-ink-soft dark:text-paper-dark transition-colors hover:border-brand-600 hover:text-brand-700 dark:hover:text-brand-100"
            >
              {g.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
