import Link from 'next/link'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import type { Idea } from '@/lib/sanity/types'
import { DIFFICULTY_LABELS } from '@/lib/sanity/types'
import {
  calculatorStart, fundingFor, incentiveSectors, licenceLink, moneyFigure, rupeeText, saleNote, setupNote, setupRange,
} from '@/lib/idea-page'
import { rupeeRange } from '@/lib/money'
import { ALL_STATES, INCENTIVES } from '@/lib/incentives'
import { incentiveFits } from '@/lib/idea-incentives'
import { SCHEMES_CHECKED } from '@/lib/schemes'
import { INDUSTRY_SLUG } from '@/lib/categories'
import { injectAutoLinks, type AutoLink } from '@/lib/auto-links'
import TableOfContents, { type TocHeading } from '@/components/TableOfContents'
import DownloadReportButton from '@/components/DownloadReportButton'
import ShareButtons from '@/components/ShareButtons'
import FeedbackForm from '@/components/FeedbackForm'
import Disclaimer from '@/components/Disclaimer'
import ProfitCalculator from './ProfitCalculator'
import StateIncentives from './StateIncentives'

const LINK = 'text-brand-600 underline underline-offset-2 hover:text-brand-700 dark:text-indigo-400 dark:hover:text-indigo-300'
const SOFT = 'text-ink-soft dark:text-slate-300'
const STRONG = 'font-semibold text-ink dark:text-paper-dark'
const RULED = 'divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark'

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' })

const PT_COMPONENTS: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#'
      return href.startsWith('/') || href.startsWith('#')
        ? <Link href={href}>{children}</Link>
        : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    },
  },
}

export default function IdeaDetail({ idea, autoLinks }: { idea: Idea; autoLinks: AutoLink[] }) {
  const industrySlug = idea.industry ? INDUSTRY_SLUG[idea.industry] : undefined
  const setup = setupRange(idea)
  const start = calculatorStart(idea)
  const funding = fundingFor(idea)
  const sectors = incentiveSectors(idea.industry)
  const states = ALL_STATES.filter((s) => INCENTIVES.some((i) => i.state === s && incentiveFits(i, sectors)))
  const checked = idea.checked_by && idea.checked_on ? { by: idea.checked_by, on: longDate(idea.checked_on) } : null

  const howItWorks = idea.introduction ?? idea.solution
  const month1 = idea.execution_plan?.month_1 ?? []
  const cons = [...new Set(idea.cons ?? [])]
  // Many ideas repeat a drawback as a "thing to note".
  const goodToKnow = [...new Set(idea.things_to_note ?? [])].filter((n) => !cons.includes(n))
  const detailedRisks = idea.risks_detailed ?? []

  const has = {
    how: Boolean(howItWorks || idea.target_audience),
    start: Boolean(idea.first_step || month1.length),
    demand: Boolean(idea.demand_signal || idea.why_it_works || idea.scope_in_india || idea.current_landscape || idea.pros?.length),
    competitors: Boolean(idea.competitors?.length),
    risks: Boolean(cons.length || goodToKnow.length || detailedRisks.length || idea.not_for?.length),
  }
  const sections = [
    has.how && ['how-it-works', 'How it works'],
    ['costs', 'Costs'],
    ['calculator', 'Profit calculator'],
    ['licences', 'Licences'],
    ['loans', 'Loans and subsidies'],
    has.start && ['start', 'How to start'],
    has.demand && ['demand', 'Demand'],
    has.competitors && ['competitors', 'Competitors'],
    has.risks && ['risks', 'Risks'],
    ['sources', 'Sources'],
  ].filter(Boolean) as [string, string][]
  const headings: TocHeading[] = sections.map(([id, text]) => ({ id, text, level: 2 }))

  const text = (value: unknown[] | string) => (
    <div className="prose-content max-w-[70ch]">
      {typeof value === 'string'
        ? <p>{value}</p>
        : <PortableText value={injectAutoLinks(value, autoLinks) as Parameters<typeof PortableText>[0]['value']} components={PT_COMPONENTS} />}
    </div>
  )

  return (
    <>
      <nav aria-label="Breadcrumb" className={`mb-5 text-sm ${SOFT}`}>
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <Link href="/business-ideas" className="hover:text-brand-600">Ideas</Link>
        {industrySlug && (
          <>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href={`/business-ideas/${industrySlug}`} className="hover:text-brand-600">{idea.industry}</Link>
          </>
        )}
      </nav>

      <header className="max-w-4xl">
        <h1 className="text-3xl font-bold text-ink [text-wrap:balance] dark:text-paper-dark sm:text-4xl">{idea.title}</h1>
        <p className={`mt-3 max-w-[70ch] text-lg ${SOFT}`}>{idea.description}</p>
        <p className={`mt-3 text-sm ${SOFT}`}>
          {checked
            ? <>Checked by {checked.by} on {checked.on}</>
            : idea._updatedAt && <>Updated {longDate(idea._updatedAt)}</>}
          {' · '}
          <Link href="/how-we-research" className={LINK}>How we research</Link>
        </p>
      </header>

      <div className="mt-6 flex items-start gap-10">
        <aside className="sticky top-24 hidden w-56 shrink-0 self-start xl:block">
          <TableOfContents headings={headings} />
        </aside>

        <div className="min-w-0 max-w-4xl flex-1">
          <KeyFigures idea={idea} setup={setup ? rupeeRange(setup) : rupeeText(idea.setup_cost_range)} />

          <nav aria-label="On this page" className="mt-3 flex flex-wrap gap-x-5 xl:hidden">
            {sections.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={`inline-flex min-h-[44px] items-center text-sm ${LINK}`}>{label}</a>
            ))}
          </nav>

          {has.how && (
            <Section id="how-it-works" title="How it works">
              {howItWorks && text(howItWorks)}
              {idea.target_audience && (
                <>
                  <h3 className={`mb-2 mt-4 ${STRONG}`}>Who it suits</h3>
                  {text(idea.target_audience)}
                </>
              )}
            </Section>
          )}

          <Section id="costs" title="What it costs to start">
            <Costs idea={idea} setup={setup ? rupeeRange(setup) : null} />
          </Section>

          <Section
            id="calculator"
            title="Profit calculator"
            intro="It opens with our estimates where we have them. Replace them with figures from your own area."
          >
            <ProfitCalculator start={start} />
          </Section>

          <Section id="licences" title="Licences and registrations">
            <Licences idea={idea} checkedOn={checked?.on} />
          </Section>

          <Section id="loans" title="Loans and subsidies">
            {funding.length > 0 && (
              <>
                <p className={`mb-3 text-sm ${SOFT}`}>Central schemes to check, going by our setup estimate. The bank or department decides who qualifies. We checked them with official sources on {SCHEMES_CHECKED}, except where marked.</p>
                <ul className={RULED}>
                  {funding.map(({ scheme, fit }) => (
                    <li key={scheme.name} className="py-4">
                      <h3 className={STRONG}>
                        <a href={scheme.portal} target="_blank" rel="noopener noreferrer" className={LINK}>{scheme.name}</a>
                      </h3>
                      <p className={`mt-1 max-w-[70ch] text-sm ${SOFT}`}>{fit} {scheme.description}</p>
                      {!scheme.checked && <p className="mt-1 text-sm text-caution dark:text-amber-400">Current terms not confirmed</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className={`mb-6 mt-3 text-sm ${SOFT}`}>
              <Link href="/get-funded" className={LINK}>See every scheme</Link>, including ones for SC/ST, women and disabled founders, or <Link href="/funding-calculators" className={LINK}>work out an EMI</Link>.
            </p>
            <h3 className={`mb-2 ${STRONG}`}>State incentives</h3>
            {states.length > 0 && <StateIncentives states={states} sectors={sectors} />}
            <p className={`mt-3 max-w-[70ch] text-sm ${SOFT}`}>
              {states.length > 0
                ? 'Only states where we have listed something for this kind of business are shown. '
                : 'We have not listed a state incentive for this kind of business yet. '}
              <Link href="/incentives" className={LINK}>See all state incentives</Link>
            </p>
          </Section>

          {has.start && (
            <Section id="start" title="How to start">
              {idea.first_step && (
                <>
                  <h3 className={`mb-1 ${STRONG}`}>First step</h3>
                  <p className={`max-w-[70ch] ${SOFT}`}>{idea.first_step}</p>
                </>
              )}
              {month1.length > 0 && (
                <>
                  <h3 className={`mb-2 mt-5 ${STRONG}`}>Your first 30 days</h3>
                  <ol className={`max-w-[70ch] list-decimal space-y-2 pl-5 ${SOFT}`}>
                    {month1.map((s) => <li key={s}>{s}</li>)}
                  </ol>
                </>
              )}
            </Section>
          )}

          {has.demand && (
            <Section id="demand" title="Demand in India">
              {idea.demand_signal && <p className={`mb-4 max-w-[70ch] ${SOFT}`}>{idea.demand_signal}</p>}
              {idea.why_it_works && text(idea.why_it_works)}
              {idea.scope_in_india && text(idea.scope_in_india)}
              {idea.current_landscape && text(idea.current_landscape)}
              {idea.pros && idea.pros.length > 0 && (
                <>
                  <h3 className={`mb-2 mt-4 ${STRONG}`}>In its favour</h3>
                  <Bullets items={idea.pros} />
                </>
              )}
              {!checked && <p className={`mt-4 text-sm ${SOFT}`}>Market figures here are from our notes and have no linked source. Check them before you rely on them.</p>}
            </Section>
          )}

          {idea.competitors && idea.competitors.length > 0 && (
            <Section id="competitors" title="Who you would compete with" intro="Look these up before you start. Some may have changed or closed.">
              <ul className={RULED}>
                {idea.competitors.map((c) => (
                  <li key={c._key ?? c.name} className="py-3">
                    <p className={STRONG}>{c.name}{c.city && <span className={`font-normal ${SOFT}`}>, {c.city}</span>}</p>
                    <p className={`mt-0.5 max-w-[70ch] text-sm ${SOFT}`}>{[c.description, c.differentiator].filter(Boolean).join(' ')}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {has.risks && (
            <Section id="risks" title="Risks">
              {detailedRisks.length > 0 && (
                <ul className={`mb-5 ${RULED}`}>
                  {detailedRisks.map((r) => (
                    <li key={r._key ?? r.title} className="py-3">
                      <p className={STRONG}>{r.title}</p>
                      <p className={`mt-0.5 max-w-[70ch] text-sm ${SOFT}`}>{r.impact}</p>
                      {r.mitigation && <p className={`mt-0.5 max-w-[70ch] text-sm ${SOFT}`}>What to do: {r.mitigation}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {cons.length > 0 && <Bullets items={cons} />}
              {goodToKnow.length > 0 && (
                <>
                  <h3 className={`mb-2 mt-5 ${STRONG}`}>Good to know</h3>
                  <Bullets items={goodToKnow} />
                </>
              )}
              {idea.not_for && idea.not_for.length > 0 && (
                <>
                  <h3 className={`mb-2 mt-5 ${STRONG}`}>Who should not start this</h3>
                  <Bullets items={idea.not_for} />
                </>
              )}
            </Section>
          )}

          <Section id="sources" title="Sources">
            <Sources idea={idea} />
          </Section>

          <div className="mt-10 flex flex-wrap items-start justify-between gap-4 border-t border-line pt-6 dark:border-line-dark">
            <DownloadReportButton idea={idea} />
            <ShareButtons title={idea.title} url={`https://businessideas.live/business-ideas/${idea.slug}`} />
          </div>

          {idea.tags?.length > 0 && (
            <ul aria-label="Tags" className="mt-6 flex flex-wrap gap-2">
              {idea.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/business-ideas?tags=${encodeURIComponent(tag)}`}
                    className={`inline-flex min-h-[44px] items-center rounded-full border border-line px-4 text-sm transition-colors hover:border-brand-600 dark:border-line-dark ${SOFT}`}
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <FeedbackForm ideaSlug={idea.slug ?? ''} ideaTitle={idea.title} />
          <Disclaimer className="mt-10" />
        </div>
      </div>
    </>
  )
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10" aria-labelledby={id}>
      <h2 id={id} className="scroll-mt-24 text-2xl font-bold text-ink dark:text-paper-dark">{title}</h2>
      {intro && <p className={`mt-1 text-sm ${SOFT}`}>{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className={`max-w-[70ch] list-disc space-y-2 pl-5 ${SOFT}`}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function KeyFigures({ idea, setup }: { idea: Idea; setup: string | null }) {
  const dashes = (s?: string) => s?.replace(/(\d)\s*[-–]\s*(\d)/g, '$1 to $2')
  const rows = ([
    ['Setup cost', setup],
    idea.monthly_profit_range
      ? ['Profit in a month', rupeeText(idea.monthly_profit_range)]
      : ['Sales in a month', rupeeText(idea.monthly_revenue_range)],
    ['Left after direct costs', dashes(idea.gross_margin)],
    ['Earns back setup cost in', dashes(idea.breakeven_timeline)],
    ['First sale in', dashes(idea.time_to_first_revenue)],
    ['Space', idea.space_needed],
    ['People', idea.people_needed],
    ['Difficulty', DIFFICULTY_LABELS[idea.difficulty_level] ?? idea.difficulty_level],
  ] as [string, string | null | undefined][]).filter(([, v]) => v)

  return (
    <section aria-label="Key figures">
      <dl className="border-t border-line dark:border-line-dark sm:grid sm:grid-cols-2 sm:gap-x-8">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 dark:border-line-dark">
            <dt className={`shrink-0 text-sm ${SOFT}`}>{label}</dt>
            <dd className={`text-right tabular-nums ${STRONG}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-2 text-sm ${SOFT}`}>
        {idea.cost_breakup?.some((c) => c.source_url)
          ? 'Setup cost adds up the table below. The other figures are our estimates.'
          : 'These are our estimates, not measured results. City, scale and suppliers change them.'}
      </p>
    </section>
  )
}

function Costs({ idea, setup }: { idea: Idea; setup: string | null }) {
  const lines = idea.cost_breakup ?? []
  const covers = setupNote(idea.setup_cost_range)
  const e = idea.unit_economics
  const asText = (v?: string | number) => (typeof v === 'string' ? v : null)
  const perSale = ([
    ['Typical order', 'What one customer pays at a time', moneyFigure(e?.avg_order_value)],
    ['Cost of winning a customer', 'Ads, visits and commission', moneyFigure(e?.cac)],
    ['Earned from one customer', 'Over the whole time they buy from you', moneyFigure(e?.ltv)],
    ['Time to earn that cost back', null, asText(e?.payback_period)],
    ['Customers who stop buying', null, asText(e?.churn_rate)],
  ] as [string, string | null, string | null][]).filter(([, , v]) => v)
  const note = saleNote(e?.context)

  return (
    <>
      {lines.length > 0 ? (
        <table className="w-full text-left">
          <thead className={`border-b border-line text-sm dark:border-line-dark ${SOFT}`}>
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">Item</th>
              <th scope="col" className="py-2 text-right font-medium">Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line dark:divide-line-dark">
            {lines.map((c) => (
              <tr key={c._key} className="align-top">
                <th scope="row" className="py-3 pr-4 font-normal">
                  <span className={STRONG}>{c.item}</span>
                  {c.detail && <span className={`block text-sm ${SOFT}`}>{c.detail}</span>}
                  <span className={`block text-sm ${SOFT}`}>
                    {c.source_url
                      ? <>Source: <a href={c.source_url} target="_blank" rel="noopener noreferrer" className={LINK}>{c.source_name || new URL(c.source_url).hostname}</a></>
                      : 'Our estimate'}
                  </span>
                </th>
                <td className={`py-3 text-right tabular-nums ${STRONG}`}>{rupeeRange(c)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-ink dark:border-paper-dark">
            <tr>
              <th scope="row" className={`py-3 pr-4 ${STRONG}`}>Total</th>
              <td className={`py-3 text-right font-bold tabular-nums text-ink dark:text-paper-dark`}>{setup}</td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <p className={`max-w-[70ch] ${SOFT}`}>
          We estimate <strong className={`tabular-nums ${STRONG}`}>{setup ?? idea.setup_cost_range}</strong> to set up{covers && `, which covers ${covers}`}.
          {' '}We have not split this into separate costs with supplier prices yet. Get at least two local quotes for your biggest costs before you commit.
        </p>
      )}

      {perSale.length > 0 && (
        <>
          <h3 className={`mb-2 mt-6 ${STRONG}`}>What each customer costs and brings in</h3>
          <dl className={RULED}>
            {perSale.map(([label, help, value]) => (
              <div key={label} className="py-2.5 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                <dt className={`text-sm sm:w-2/5 sm:shrink-0 ${SOFT}`}>
                  {label}
                  {help && <span className="block text-ink-soft/80 dark:text-slate-400">{help}</span>}
                </dt>
                <dd className={`tabular-nums sm:text-right ${STRONG}`}>{value}</dd>
              </div>
            ))}
          </dl>
          <p className={`mt-2 text-sm ${SOFT}`}>Our estimates.</p>
        </>
      )}
      {note && <p className={`mt-3 max-w-[70ch] text-sm ${SOFT}`}>{note}</p>}
    </>
  )
}

function Licences({ idea, checkedOn }: { idea: Idea; checkedOn?: string }) {
  const table = idea.regulatory_table ?? []
  const names = idea.licenses_required ?? []
  // GST and Udyam apply to almost every business, so say so where our notes leave them out.
  const listed = [...table.map((r) => r.name), ...names].join(' ')
  const common = [
    !/\bGST\b/i.test(listed) && {
      name: 'GST registration', link: 'https://www.gst.gov.in',
      note: 'Usually needed once yearly turnover passes ₹20 lakh for services or ₹40 lakh for goods. Some states have lower limits, and selling online or to other states can change the rule.',
    },
    !/udyam/i.test(listed) && {
      name: 'Udyam (MSME) registration', link: 'https://udyamregistration.gov.in',
      note: 'Free and optional. Many loans, subsidies and government tenders ask for it.',
    },
  ].filter(Boolean) as { name: string; link: string; note: string }[]

  const title = (name: string, link: string | null) =>
    link ? <a href={link} target="_blank" rel="noopener noreferrer" className={LINK}>{name}</a> : name

  return (
    <>
      <ul className={RULED}>
        {table.map((r) => (
          <li key={r._key ?? r.name} className="py-3 sm:flex sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <p className={STRONG}>{title(r.name, licenceLink(r.name, r.portal))}</p>
              <p className={`text-sm ${SOFT}`}>{[r.mandatory ? 'Must have' : 'Only in some cases', r.authority].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="mt-1 sm:mt-0 sm:w-2/5 sm:shrink-0 sm:text-right">
              {r.cost && <p className={`tabular-nums ${STRONG}`}>{r.cost}</p>}
              {r.processing_time && <p className={`text-sm tabular-nums ${SOFT}`}>{r.processing_time}</p>}
            </div>
          </li>
        ))}
        {table.length === 0 && names.map((name) => (
          <li key={name} className={`py-3 ${STRONG}`}>{title(name, licenceLink(name))}</li>
        ))}
        {common.map((c) => (
          <li key={c.name} className="py-3">
            <p className={STRONG}>{title(c.name, c.link)}</p>
            <p className={`mt-0.5 max-w-[70ch] text-sm ${SOFT}`}>{c.note}</p>
          </li>
        ))}
      </ul>
      <p className={`mt-3 max-w-[70ch] text-sm ${SOFT}`}>
        {checkedOn
          ? `Checked on ${checkedOn}. `
          : table.length > 0
            ? 'Fees and times are approximate and may have changed. '
            : 'This list may not be complete. '}
        Your city or state may also ask for a trade licence or shop registration. Confirm on the official portal or with a Chartered Accountant.
        {' '}<Link href="/compliance-map" className={LINK}>See licences by type of business</Link>
      </p>
    </>
  )
}

function Sources({ idea }: { idea: Idea }) {
  const all = [
    ...(idea.cost_breakup ?? []).filter((c) => c.source_url).map((c) => ({ url: c.source_url!, name: c.source_name || c.item, about: c.item })),
    ...(idea.sources ?? []).map((s) => ({ url: s.url, name: s.name, about: '' })),
    ...(idea.proof_points ?? []).filter((p) => p.url).map((p) => ({ url: p.url!, name: p.headline, about: p.source })),
  ]
  const unique = all.filter((s, i) => all.findIndex((o) => o.url === s.url) === i)
  if (!unique.length) {
    return (
      <p className={`max-w-[70ch] ${SOFT}`}>
        This page has no linked sources for its figures yet, so treat them as our estimates.
        {' '}<Link href="/how-we-research" className={LINK}>How we research</Link>
      </p>
    )
  }
  return (
    <ol className={`max-w-[70ch] list-decimal space-y-2 pl-5 ${SOFT}`}>
      {unique.map((s) => (
        <li key={s.url}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK}>{s.name}</a>
          {s.about && s.about !== s.name && `, ${s.about}`}
        </li>
      ))}
    </ol>
  )
}
