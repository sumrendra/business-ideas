import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ThemeProvider from '@/components/ThemeProvider'
import { SearchProvider } from '@/components/search/SearchProvider'
import { GlobalSearchPalette } from '@/components/search/GlobalSearch'

const GA_ID = 'G-47YBE53LVP'

export const metadata: Metadata = {
  metadataBase: new URL('https://businessideas.live'),
  title: {
    default: 'Business Ideas in India 2026 – Low Investment & High Profit',
    template: '%s',
  },
  description:
    'Find business ideas in India filtered by investment, profit and difficulty. Get costs, setup steps and funding options to start today.',
  keywords: [
    'business ideas',
    'business suggestions',
    'bijnes idea',
    'small business ideas',
    'little business ideas',
    'business ideas for small business',
    'small entrepreneur ideas',
    'small company ideas',
    'small it business ideas',
    'small biz ideas',
    'small business suggestions',
    'tiny business ideas',
    'best business ideas',
    'great business ideas',
    'new business ideas',
    'latest business ideas',
    'business ideas for women',
    'business ideas India',
    'startup ideas India',
    'low investment business ideas',
  ],
  authors: [{ name: 'BusinessIdeas.live', url: 'https://businessideas.live' }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'BusinessIdeas.live',
    url: 'https://businessideas.live',
    images: [{ url: '/logo.png', width: 512, height: 512 }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@businessideaslive',
  },
}

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'BusinessIdeas.live',
  url: 'https://businessideas.live/',
  logo: 'https://businessideas.live/logo.png',
  publishingPrinciples: 'https://businessideas.live/how-we-research',
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Business Ideas India',
  url: 'https://businessideas.live/',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://businessideas.live/business-ideas?search={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>
      </head>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <ThemeProvider>
          <SearchProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <GlobalSearchPalette />
          </SearchProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
