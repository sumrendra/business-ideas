'use client'

import { useState, useMemo } from 'react'
import { SCHEMES_CHECKED } from '@/lib/schemes'
import { SCHEMES, type Scheme, type SchemeSector, type SchemeType } from '@/lib/scheme-list'


// ─── Static maps ──────────────────────────────────────────────────────────────

const STATES = [...new Set(SCHEMES.filter(s => s.state).map(s => s.state as string))].sort()

const TYPE_META: Record<SchemeType, { label: string; color: string }> = {
  loan:       { label: 'Loan',       color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  subsidy:    { label: 'Subsidy',    color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  grant:      { label: 'Grant',      color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  equity:     { label: 'Equity',     color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  training:   { label: 'Training',   color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  incubation: { label: 'Incubation', color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
}

const SECTOR_META: { value: SchemeSector; label: string }[] = [
  { value: 'all',           label: 'Any / General'       },
  { value: 'food',          label: 'Food & Beverage'     },
  { value: 'agriculture',   label: 'Agriculture / Agri'  },
  { value: 'manufacturing', label: 'Manufacturing'       },
  { value: 'technology',    label: 'Tech / SaaS / AI'    },
  { value: 'retail',        label: 'Retail / E-commerce' },
  { value: 'services',      label: 'Services / B2B'      },
  { value: 'textile',       label: 'Textile / Garments'  },
  { value: 'healthcare',    label: 'Healthcare'          },
  { value: 'education',     label: 'Education / EdTech'  },
  { value: 'energy',        label: 'Energy / EV / Solar' },
  { value: 'rural',         label: 'Rural / Handicrafts' },
]

// ─── Wizard Steps ─────────────────────────────────────────────────────────────

type WizardStep = 'sector' | 'stage' | 'amount' | 'category' | 'location'

const WIZARD_STEPS: { id: WizardStep; title: string; subtitle: string }[] = [
  { id: 'sector',   title: 'What sector is your business in?',     subtitle: 'We\'ll match schemes relevant to your industry' },
  { id: 'stage',    title: 'Is this a new or existing business?',  subtitle: 'Some schemes are only for new ventures' },
  { id: 'amount',   title: 'How much funding are you looking for?', subtitle: 'We\'ll filter by the maximum support available' },
  { id: 'category', title: 'Do any of these apply to you?',        subtitle: 'Special categories unlock additional schemes' },
  { id: 'location', title: 'Which state are you in?',              subtitle: 'Shows national schemes + your state\'s schemes' },
]

// ─── Component ────────────────────────────────────────────────────────────────

export default function SchemesFinder() {
  // Mode
  const [mode, setMode] = useState<'wizard' | 'browse'>('wizard')

  // Wizard state
  const [wizardStep, setWizardStep] = useState(0)
  const [wizardDone, setWizardDone] = useState(false)
  const [wSector, setWSector] = useState<SchemeSector>('all')
  const [wStage, setWStage] = useState<'any' | 'new' | 'existing'>('any')
  const [wAmount, setWAmount] = useState<'any' | 'under50' | '50to100' | 'above100'>('any')
  const [wWomen, setWWomen] = useState(false)
  const [wDisabled, setWDisabled] = useState(false)
  const [wScSt, setWScSt] = useState(false)
  const [wYouth, setWYouth] = useState(false)
  const [wState, setWState] = useState<string>('')

  // Browse state
  const [bSearch, setBSearch] = useState('')
  const [bLevel, setBLevel] = useState<'all' | 'national' | 'state'>('all')
  const [bState, setBState] = useState('')
  const [bSector, setBSector] = useState<SchemeSector | ''>('')
  const [bTypes, setBTypes] = useState<Set<SchemeType>>(new Set())
  const [bWomen, setBWomen] = useState(false)
  const [bDisabled, setBDisabled] = useState(false)
  const [bScSt, setBScSt] = useState(false)

  // Sort
  const [sortBy, setSortBy] = useState<'relevance' | 'amount'>('relevance')

  const toggleType = (t: SchemeType) =>
    setBTypes(prev => { const n = new Set(prev); n.has(t) ? n.delete(t) : n.add(t); return n })

  // ── Filter logic ────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const isWizard = mode === 'wizard' && wizardDone
    const results = SCHEMES.filter(s => {
      // Sector match: scheme must cover 'all' OR the selected sector
      const sector = isWizard ? wSector : (bSector as SchemeSector || 'all')
      if (sector !== 'all' && !s.sectors.includes('all') && !s.sectors.includes(sector)) return false

      if (isWizard) {
        if (wStage === 'new' && !s.newOnly && s.newOnly !== false) return false
        if (wStage === 'existing' && s.newOnly) return false
        if (wAmount === 'under50'  && s.maxFundLakh !== 0 && s.maxFundLakh > 50)   return false
        if (wAmount === '50to100'  && s.maxFundLakh !== 0 && (s.maxFundLakh <= 50 || s.maxFundLakh > 100)) return false
        if (wAmount === 'above100' && s.maxFundLakh !== 0 && s.maxFundLakh <= 100) return false
        if (wWomen    && !s.forWomen)    return false
        if (wDisabled && !s.forDisabled) return false
        if (wScSt     && !s.forScSt)    return false
        if (wYouth    && !s.forYouth)   return false
        if (wState) {
          if (s.level === 'state' && s.state !== wState) return false
        }
      } else {
        if (bLevel === 'national' && s.level !== 'national') return false
        if (bLevel === 'state') {
          if (s.level !== 'state') return false
          if (bState && s.state !== bState) return false
        }
        if (bTypes.size > 0 && !s.types.some(t => bTypes.has(t))) return false
        if (bWomen    && !s.forWomen)    return false
        if (bDisabled && !s.forDisabled) return false
        if (bScSt     && !s.forScSt)    return false
        if (bSearch.trim()) {
          const q = bSearch.toLowerCase()
          if (
            !s.name.toLowerCase().includes(q) &&
            !s.description.toLowerCase().includes(q) &&
            !s.eligibility.toLowerCase().includes(q) &&
            !(s.state?.toLowerCase().includes(q))
          ) return false
        }
      }
      return true
    })

    if (sortBy === 'amount') {
      return [...results].sort((a, b) => {
        const av = a.maxFundLakh === 0 ? 9999 : a.maxFundLakh
        const bv = b.maxFundLakh === 0 ? 9999 : b.maxFundLakh
        return bv - av
      })
    }
    return results
  }, [mode, wizardDone, wSector, wStage, wAmount, wWomen, wDisabled, wScSt, wYouth, wState,
      bSearch, bLevel, bState, bSector, bTypes, bWomen, bDisabled, bScSt, sortBy])

  // ── Wizard navigation ───────────────────────────────────────────────────────

  const currentStep = WIZARD_STEPS[wizardStep]

  function resetWizard() {
    setWizardStep(0); setWizardDone(false)
    setWSector('all'); setWStage('any'); setWAmount('any')
    setWWomen(false); setWDisabled(false); setWScSt(false); setWYouth(false); setWState('')
  }

  // ── Render helpers ──────────────────────────────────────────────────────────

  function SchemeCard({ s }: { s: Scheme }) {
    return (
      <div className="group flex flex-col gap-3 rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-5 transition-all hover:shadow-[0_6px_24px_-8px_rgba(22,24,29,0.12)]">
        {/* Badges row */}
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200">
            {s.level === 'national' ? 'National' : s.state ?? 'State'}
          </span>
          {s.newOnly && (
            <span className="inline-flex items-center rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">
              New business only
            </span>
          )}
          {s.forWomen    && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Women</span>}
          {s.forDisabled && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Divyang</span>}
          {s.forScSt     && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">SC/ST</span>}
          {s.forYouth    && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Youth</span>}
        </div>

        {/* Name + highlight */}
        <div>
          <p className="font-semibold text-ink dark:text-white text-base">{s.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium tabular-nums text-positive">
            <span aria-hidden="true">✓</span>
            <span>{s.highlight}</span>
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-ink-soft dark:text-slate-400 leading-relaxed">{s.description}</p>

        {/* Eligibility */}
        <div className="rounded-lg bg-surface-sunk dark:bg-surface-dark-raised px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-500 mb-0.5">Who can apply</p>
          <p className="text-xs text-ink-soft dark:text-slate-300">{s.eligibility}</p>
        </div>
        {s.checked && (
          <p className="text-xs text-ink-soft dark:text-slate-400">Checked {SCHEMES_CHECKED}</p>
        )}

        {/* Types + CTA */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
          <div className="flex flex-wrap gap-1">
            {s.types.map(t => (
              <span key={t} className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${TYPE_META[t].color}`}>
                {TYPE_META[t].label}
              </span>
            ))}
          </div>
          <a
            href={s.portal}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-full bg-brand-50 dark:bg-surface-dark-raised px-3 py-1.5 text-xs font-semibold text-brand-700 dark:text-slate-200 hover:bg-brand-100 dark:hover:bg-line-dark transition-colors"
          >
            Apply ↗
          </a>
        </div>
      </div>
    )
  }

  // ── Step content ─────────────────────────────────────────────────────────────

  function WizardStepContent() {
    if (currentStep.id === 'sector') {
      return (
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
          {SECTOR_META.map(s => (
            <button
              key={s.value}
              onClick={() => { setWSector(s.value); setWizardStep(1) }}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 min-h-[44px] text-sm font-medium text-left transition-all
                ${wSector === s.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised text-brand-700 dark:text-white'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-200 hover:border-brand-600'
                }`}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'stage') {
      const opts = [
        { value: 'new',      label: 'Starting fresh',  sub: 'New / greenfield business' },
        { value: 'existing', label: 'Already running', sub: 'Existing business' },
        { value: 'any',      label: 'Not sure yet',    sub: 'Show me everything' },
      ] as const
      return (
        <div className="grid gap-3 sm:grid-cols-3">
          {opts.map(o => (
            <button
              key={o.value}
              onClick={() => { setWStage(o.value); setWizardStep(2) }}
              className={`flex flex-col items-center gap-1 rounded-xl border px-4 py-5 text-center transition-all
                ${wStage === o.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}
            >
              <span className="font-semibold text-ink dark:text-white text-sm">{o.label}</span>
              <span className="text-xs text-ink-soft dark:text-slate-400">{o.sub}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'amount') {
      const opts = [
        { value: 'under50',  label: 'Up to ₹50L'   },
        { value: '50to100',  label: '₹50L – ₹1Cr'  },
        { value: 'above100', label: 'Above ₹1Cr'   },
        { value: 'any',      label: 'Any amount'   },
      ] as const
      return (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
          {opts.map(o => (
            <button
              key={o.value}
              onClick={() => { setWAmount(o.value); setWizardStep(3) }}
              className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-5 text-center transition-all
                ${wAmount === o.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}
            >
              <span className="font-semibold tabular-nums text-ink dark:text-white text-sm">{o.label}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'category') {
      return (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: 'I am a woman entrepreneur', state: wWomen, setter: setWWomen },
              { label: 'I am a person with disability (Divyang)', state: wDisabled, setter: setWDisabled },
              { label: 'I belong to SC or ST community', state: wScSt, setter: setWScSt },
              { label: 'I am a youth entrepreneur (18–35 years)', state: wYouth, setter: setWYouth },
            ].map(({ label, state, setter }) => (
              <label key={label} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 min-h-[44px] transition-all
                ${state
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}>
                <input
                  type="checkbox" checked={state}
                  onChange={e => setter(e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-brand-600"
                />
                <span className="text-sm font-medium text-ink-soft dark:text-slate-200">{label}</span>
              </label>
            ))}
          </div>
          <button
            onClick={() => setWizardStep(4)}
            className="w-full min-h-[44px] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Continue →
          </button>
        </div>
      )
    }

    if (currentStep.id === 'location') {
      return (
        <div className="space-y-4">
          <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 max-h-72 overflow-y-auto pr-1">
            {['', ...STATES].map(st => (
              <button
                key={st || '__all'}
                onClick={() => setWState(st)}
                className={`rounded-xl border px-3 py-2.5 min-h-[44px] text-sm font-medium text-left transition-all
                  ${wState === st
                    ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised text-brand-700 dark:text-white'
                    : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-200 hover:border-brand-600'
                  }`}
              >
                {st || 'All India / Any State'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setWizardDone(true)}
            className="w-full min-h-[44px] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Show my schemes →
          </button>
        </div>
      )
    }
    return null
  }

  // ── Main render ──────────────────────────────────────────────────────────────

  return (
    <div className="mt-16">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Funding</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink dark:text-white">Government Scheme Finder</h2>
          <p className="mt-1 text-sm text-ink-soft dark:text-slate-400">
            <span className="tabular-nums">{SCHEMES.length}</span> national & state schemes — find what fits you in seconds
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-line dark:border-line-dark overflow-hidden self-start">
          {(['wizard', 'browse'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 min-h-[44px] text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-300 hover:bg-surface-sunk dark:hover:bg-surface-dark-raised'
              }`}
            >
              {m === 'wizard' ? 'Guided' : 'Browse All'}
            </button>
          ))}
        </div>
      </div>

      {/* ── WIZARD MODE ────────────────────────────────────────────────────── */}
      {mode === 'wizard' && !wizardDone && (
        <div className="rounded-2xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark overflow-hidden">
          {/* Progress bar */}
          <div className="h-1.5 bg-surface-sunk dark:bg-surface-dark-raised">
            <div
              className="h-full bg-brand-600 transition-all duration-300"
              style={{ width: `${((wizardStep + 1) / WIZARD_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="p-6 sm:p-8">
            {/* Step counter */}
            <p className="text-xs font-semibold tabular-nums text-brand-600 mb-1">
              Step {wizardStep + 1} of {WIZARD_STEPS.length}
            </p>
            <h3 className="text-xl font-bold tracking-tight text-ink dark:text-white mb-1">
              {currentStep.title}
            </h3>
            <p className="text-sm text-ink-soft dark:text-slate-400 mb-6">{currentStep.subtitle}</p>

            <WizardStepContent />

            {/* Back */}
            {wizardStep > 0 && (
              <button
                onClick={() => setWizardStep(s => s - 1)}
                className="mt-4 text-sm text-ink-soft hover:text-ink dark:hover:text-slate-200 transition-colors"
              >
                ← Back
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── WIZARD RESULTS ─────────────────────────────────────────────────── */}
      {mode === 'wizard' && wizardDone && (
        <>
          {/* Summary bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark px-4 py-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="font-semibold text-brand-600">Your profile:</span>
              <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                {SECTOR_META.find(s => s.value === wSector)?.label ?? 'Any sector'}
              </span>
              {wStage !== 'any' && (
                <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                  {wStage === 'new' ? 'New business' : 'Existing business'}
                </span>
              )}
              {wState && (
                <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                  {wState}
                </span>
              )}
              {wWomen    && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Women</span>}
              {wScSt     && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">SC/ST</span>}
              {wDisabled && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Divyang</span>}
              {wYouth    && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Youth</span>}
            </div>
            <button
              onClick={resetWizard}
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              ← Redo quiz
            </button>
          </div>

          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-soft dark:text-slate-400">
              <span className="text-lg font-bold tabular-nums text-ink dark:text-white">{filtered.length}</span>
              {' '}scheme{filtered.length !== 1 ? 's' : ''} match your profile
            </p>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs border border-line dark:border-line-dark rounded-lg px-3 py-1.5 bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="amount">Sort: Max amount</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line dark:border-line-dark py-16 text-center">
              <p className="text-ink-soft dark:text-slate-500">No schemes match your exact profile.</p>
              <button onClick={resetWizard} className="mt-3 text-sm font-medium text-brand-600 hover:underline">
                Try broadening your answers
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map(s => <SchemeCard key={s.name} s={s} />)}
            </div>
          )}
        </>
      )}

      {/* ── BROWSE MODE ────────────────────────────────────────────────────── */}
      {mode === 'browse' && (
        <>
          {/* Search + Sort */}
          <div className="mb-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search schemes by name, keyword, or state…"
                value={bSearch}
                onChange={e => setBSearch(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark-raised pl-10 pr-4 py-2.5 text-sm text-ink dark:text-white placeholder:text-ink-soft focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
              />
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm min-h-[44px] border border-line dark:border-line-dark rounded-xl px-3 py-2.5 bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
            >
              <option value="relevance">Sort: Default</option>
              <option value="amount">Sort: Max amount</option>
            </select>
          </div>

          {/* Filters */}
          <div className="rounded-2xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark p-5 mb-5 space-y-5">

            {/* Sector */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Sector</p>
              <div className="flex flex-wrap gap-2">
                {[{ value: '', label: 'All Sectors' }, ...SECTOR_META.filter(s => s.value !== 'all').map(s => ({ value: s.value, label: s.label }))].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setBSector(opt.value as SchemeSector | '')}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      bSector === opt.value
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Scheme Level</p>
              <div className="flex flex-wrap gap-2">
                {(['all', 'national', 'state'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => { setBLevel(v); setBState('') }}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      bLevel === v
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {v === 'all' ? 'All' : v === 'national' ? 'National' : 'State-specific'}
                  </button>
                ))}
                {bLevel === 'state' && (
                  <select
                    value={bState}
                    onChange={e => setBState(e.target.value)}
                    className="rounded-full border border-line dark:border-line-dark bg-surface dark:bg-surface-dark-raised px-3 py-1.5 text-xs text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="">All States</option>
                    {STATES.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                )}
              </div>
            </div>

            {/* Type */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Support Type</p>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(TYPE_META) as [SchemeType, typeof TYPE_META[SchemeType]][]).map(([key, meta]) => (
                  <button
                    key={key}
                    onClick={() => toggleType(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      bTypes.has(key) ? 'bg-brand-600 text-white' : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Beneficiary */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Special Category</p>
              <div className="flex flex-wrap gap-4">
                {[
                  { label: 'Women', state: bWomen, setter: setBWomen },
                  { label: 'Divyang', state: bDisabled, setter: setBDisabled },
                  { label: 'SC/ST', state: bScSt, setter: setBScSt },
                ].map(({ label, state, setter }) => (
                  <label key={label} className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={state} onChange={e => setter(e.target.checked)}
                      className="h-4 w-4 rounded border-line accent-brand-600" />
                    <span className="text-sm text-ink-soft dark:text-slate-200">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Results count */}
          <p className="mb-4 text-sm font-medium text-ink-soft dark:text-slate-400">
            <span className="text-lg font-bold tabular-nums text-ink dark:text-white">{filtered.length}</span>
            {' '}of <span className="tabular-nums">{SCHEMES.length}</span> schemes shown
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line dark:border-line-dark py-16 text-center">
              <p className="text-ink-soft dark:text-slate-500">No schemes match your filters. Try widening your selection.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map(s => <SchemeCard key={s.name} s={s} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
