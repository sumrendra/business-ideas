'use client'

import { useState } from 'react'
import type { Idea } from '@/lib/sanity/types'

type Status = 'idle' | 'working' | 'failed'

/**
 * The PDF library is about 470 KB, so it is fetched only when someone asks for the
 * PDF, not on every idea page view.
 */
export default function DownloadReportButton({ idea }: { idea: Idea }) {
  const [status, setStatus] = useState<Status>('idle')

  async function download() {
    setStatus('working')
    try {
      const [{ pdf }, { default: IdeaReportDocument }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./IdeaReportDocument'),
      ])
      const blob = await pdf(<IdeaReportDocument idea={idea} />).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${idea.slug}-business-launch-kit.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setStatus('idle')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={download}
        disabled={status === 'working'}
        className="w-full rounded-full bg-white px-6 py-3 text-center text-sm font-bold text-indigo-700 transition-colors hover:bg-indigo-50 disabled:cursor-wait sm:w-auto"
      >
        {status === 'working' ? 'Preparing PDF…' : 'Download Report ↓'}
      </button>
      <p role="status" className={status === 'failed' ? 'mt-2 text-sm text-white' : 'sr-only'}>
        {status === 'failed' && 'The PDF could not be made. Check your connection and try again.'}
      </p>
    </div>
  )
}
