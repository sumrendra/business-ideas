import Link from 'next/link'

export default function ContactUsButton() {
  return (
    <Link
      href="/contact"
      className="fixed bottom-6 right-6 z-40 inline-flex min-h-[44px] items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-brand-700 shadow-lg transition-colors hover:bg-surface-sunk dark:border-line-dark dark:bg-surface-dark-raised dark:text-paper-dark"
    >
      Contact us
    </Link>
  )
}
