import Link from 'next/link'
import { ALL_STATES } from '@/lib/incentives'

/** Pointer to the incentives database. Matching by state and sector happens there. */
export default function StateIncentivesWidget() {
  return (
    <section className="mb-10 mt-6">
      <h2 className="text-xl font-bold text-ink dark:text-slate-100">State incentives</h2>
      <p className="mt-1 text-sm text-ink-soft dark:text-slate-400">
        Many states refund part of your machinery cost, SGST, interest or power bill.{' '}
        <Link href="/incentives" className="font-medium text-brand-600 dark:text-indigo-400 hover:underline">
          Check the schemes in {ALL_STATES.length} states
        </Link>
      </p>
    </section>
  )
}
