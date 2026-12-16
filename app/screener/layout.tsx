import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'India KPI Screener – Sector-Specific Metrics for Listed Companies',
  description:
    'Rank listed Indian companies on the KPIs that matter for each sector, not just PE and ROE. Sort any column to compare instantly.',
  alternates: { canonical: 'https://businessideas.live/screener' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
