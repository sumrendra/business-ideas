import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Capex & Promise Tracker – What NSE Companies Said vs What They Delivered',
  description:
    'Track capex announcements by NSE-listed companies against what actually happened: capacity added, money spent and margins after.',
  alternates: { canonical: 'https://businessideas.live/capex-tracker' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
