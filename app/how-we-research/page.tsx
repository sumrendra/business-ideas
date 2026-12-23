import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage, { InfoSection } from '@/components/InfoPage'
import { SCHEMES_CHECKED } from '@/lib/schemes'
import { SITE_URL } from '@/lib/site'

const description = 'Where the figures on BusinessIdeas.live come from, which ones are estimates, how we use AI tools, and how mistakes are corrected.'

export const metadata: Metadata = {
  title: 'How We Research | BusinessIdeas.live',
  description,
  alternates: { canonical: `${SITE_URL}/how-we-research` },
  openGraph: { title: 'How We Research', description, url: `${SITE_URL}/how-we-research` },
}

export default function HowWeResearchPage() {
  return (
    <InfoPage
      title="How we research"
      path="/how-we-research"
      intro="Some of what you read here comes from official sources, and some of it is our own estimate. This page explains which is which."
    >
      <InfoSection title="Idea pages">
        <p>Unless a figure links to its source, it is our estimate. That includes setup costs, monthly sales, margins and the time to earn your money back. We have not measured them at real businesses.</p>
        <p>We are adding cost tables with a source beside each line, one idea at a time. A line without a link says &quot;Our estimate&quot;.</p>
        <p>The profit calculator opens with our estimates where we have them. Replace them with your own. Before you spend money, get at least two local quotes for your biggest costs and speak to someone already running a similar business.</p>
      </InfoSection>

      <InfoSection title="Licences and registrations">
        <p>We name the licences an idea usually needs. Fees and rules differ by state and change over time, so confirm them on the official portal or with a Chartered Accountant.</p>
      </InfoSection>

      <InfoSection title="Government schemes">
        <p>We last checked every scheme in the <Link href="/get-funded">scheme finder</Link> against official websites and documents on {SCHEMES_CHECKED}. Entries that an official source confirmed show a &quot;Checked&quot; date.</p>
        <p>An entry without a date means we could not confirm its current terms, or that it is open. Schemes open, close and change without much notice, so check the official portal before you apply.</p>
      </InfoSection>

      <InfoSection title="Startup profiles">
        <p>Profiles use public information. Where the company history is taken from Wikipedia, the page says so and links to the original article. Funding and revenue figures can be out of date.</p>
      </InfoSection>

      <InfoSection title="How we use AI">
        <p>We use AI tools to help research and draft pages, including blog posts and idea pages. AI can get facts wrong, which is one more reason to check important details with the official source.</p>
      </InfoSection>

      <InfoSection title="Corrections">
        <p>If something is wrong, <Link href="/contact">let us know</Link>. Tell us the page and the correct source, and we will review it.</p>
      </InfoSection>
    </InfoPage>
  )
}
