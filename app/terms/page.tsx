import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage, { InfoSection } from '@/components/InfoPage'
import { SITE_URL } from '@/lib/site'

const description = 'The terms for using BusinessIdeas.live, including what our estimates and calculators can and cannot tell you.'

export const metadata: Metadata = {
  title: 'Terms of Use | BusinessIdeas.live',
  description,
  alternates: { canonical: `${SITE_URL}/terms` },
  openGraph: { title: 'Terms of Use', description, url: `${SITE_URL}/terms` },
}

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of use"
      path="/terms"
      intro="By using BusinessIdeas.live, you agree to these terms."
    >
      <InfoSection title="General information, not advice">
        <p>Everything here is general information. It is not financial, investment, tax or legal advice. Speak to a qualified professional before you invest, borrow or sign anything.</p>
      </InfoSection>

      <InfoSection title="Estimates and calculators">
        <p>Costs, revenue, margins and calculator results are estimates. They do not guarantee income, profit or loan approval. Only the lender or government body decides whether you are eligible and on what terms.</p>
      </InfoSection>

      <InfoSection title="Accuracy">
        <p>We try to keep pages correct, but scheme rules, prices and company details change. Check important facts with the official source. See <Link href="/how-we-research">how we research</Link>.</p>
      </InfoSection>

      <InfoSection title="Links to other sites">
        <p>We link to government portals, companies and other sites for convenience. We do not control them and are not responsible for what they publish.</p>
      </InfoSection>

      <InfoSection title="Using our content">
        <p>You may read, share and link to our pages, and quote short parts with a link back. Please ask before you republish a full page. Text credited to Wikipedia is available under its own Creative Commons licence.</p>
      </InfoSection>

      <InfoSection title="Fair use of the site">
        <p>Do not try to break, overload or gain unauthorised access to the site, or use its tools for anything unlawful.</p>
      </InfoSection>

      <InfoSection title="Liability">
        <p>As far as the law allows, we are not liable for losses that come from relying on this site.</p>
      </InfoSection>

      <InfoSection title="Governing law">
        <p>These terms are governed by the laws of India.</p>
      </InfoSection>

      <InfoSection title="Questions">
        <p>Write to us through the <Link href="/contact">contact page</Link>.</p>
      </InfoSection>
    </InfoPage>
  )
}
