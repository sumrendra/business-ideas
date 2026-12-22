import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage, { InfoSection } from '@/components/InfoPage'
import { CONTACT_EMAIL, SITE_URL } from '@/lib/site'

const description = 'Email BusinessIdeas.live to report a mistake, ask a question about a page, or request removal of your data.'

export const metadata: Metadata = {
  title: 'Contact BusinessIdeas.live',
  description,
  alternates: { canonical: `${SITE_URL}/contact` },
  openGraph: { title: 'Contact BusinessIdeas.live', description, url: `${SITE_URL}/contact` },
}

export default function ContactPage() {
  return (
    <InfoPage
      title="Contact us"
      path="/contact"
      intro="Email is the best way to reach us."
      showUpdated={false}
    >
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="inline-flex min-h-[44px] max-w-full items-center break-all rounded-lg bg-brand-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-brand-700"
      >
        {CONTACT_EMAIL}
      </a>

      <InfoSection title="Reporting a mistake">
        <p>Send the page address, what is wrong and, if you can, a link to the correct source. Every idea page also has a feedback form at the bottom.</p>
      </InfoSection>

      <InfoSection title="If your company is listed">
        <p>To correct or remove details on a startup or founder page, write from your company email address and tell us which page it is.</p>
      </InfoSection>

      <InfoSection title="Your personal data">
        <p>To ask what we hold about you, or to have it corrected or deleted, see the <Link href="/privacy">privacy policy</Link>.</p>
      </InfoSection>

      <InfoSection title="What we cannot help with">
        <p>We cannot apply for a loan or scheme for you or check the status of an application. Please contact the bank or the scheme&apos;s official portal. We never ask for your Aadhaar, PAN, bank details or an OTP.</p>
      </InfoSection>
    </InfoPage>
  )
}
