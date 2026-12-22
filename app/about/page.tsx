import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage, { InfoSection } from '@/components/InfoPage'
import { Ld } from '@/lib/jsonld'
import { AUTHORS, SITE_URL } from '@/lib/site'

const description = 'Who runs BusinessIdeas.live, what the site offers people starting a business in India, and how it handles estimates and mistakes.'

export const metadata: Metadata = {
  title: 'About BusinessIdeas.live',
  description,
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: { title: 'About BusinessIdeas.live', description, url: `${SITE_URL}/about` },
}

export default function AboutPage() {
  return (
    <InfoPage
      title="About us"
      path="/about"
      intro="BusinessIdeas.live helps people in India choose and start a business. It covers what an idea may cost, which licences it needs and where the money can come from."
    >
      <Ld data={{
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        url: `${SITE_URL}/about`,
        name: 'About BusinessIdeas.live',
        mainEntity: {
          '@type': 'Organization',
          name: 'BusinessIdeas.live',
          url: SITE_URL,
          member: AUTHORS.map(name => ({ '@type': 'Person', name })),
        },
      }} />

      <InfoSection title="Who is behind the site">
        <p>The site is written and run by {AUTHORS.join(' and ')}.</p>
      </InfoSection>

      <InfoSection title="What you will find here">
        <ul>
          <li><Link href="/business-ideas">Business ideas</Link> with setup costs, likely margins, licences and first steps.</li>
          <li><Link href="/get-funded">Government schemes</Link> and <Link href="/funding-calculators">funding calculators</Link> for MUDRA, CGTMSE and PMEGP.</li>
          <li><Link href="/startups">Profiles of Indian startups</Link> and a <Link href="/blog">blog</Link> on starting and funding a business.</li>
        </ul>
      </InfoSection>

      <InfoSection title="What the numbers mean">
        <p>Costs, revenue and margins on idea pages are our estimates. They are a starting point for your own checks, not a promise of what you will earn.</p>
        <p><Link href="/how-we-research">Read how we research and where the figures come from</Link>.</p>
      </InfoSection>

      <InfoSection title="What we do not do">
        <p>We are not a lender, a loan agent or a financial adviser. We do not charge for access to government schemes, and we do not take a commission on them.</p>
      </InfoSection>

      <InfoSection title="Found a mistake?">
        <p>Please <Link href="/contact">tell us</Link>. Include the page address and, if you have one, a link to the correct source.</p>
      </InfoSection>
    </InfoPage>
  )
}
