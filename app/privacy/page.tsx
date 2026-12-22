import type { Metadata } from 'next'
import InfoPage, { InfoSection } from '@/components/InfoPage'
import { AUTHORS, CONTACT_EMAIL, SITE_URL } from '@/lib/site'

const description = 'What data BusinessIdeas.live collects, why, which services process it, and how to have it corrected or deleted.'

export const metadata: Metadata = {
  title: 'Privacy Policy | BusinessIdeas.live',
  description,
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: { title: 'Privacy Policy', description, url: `${SITE_URL}/privacy` },
}

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy policy"
      path="/privacy"
      intro="You can use this site without an account. This page lists the data we do handle, and why."
    >
      <InfoSection title="Who is responsible">
        <p>BusinessIdeas.live is run by {AUTHORS.join(' and ')}. For any privacy question, write to <a href={`mailto:${CONTACT_EMAIL}`} className="break-all">{CONTACT_EMAIL}</a>.</p>
      </InfoSection>

      <InfoSection title="What we collect">
        <ul>
          <li><strong>Visits.</strong> Google Analytics records the pages you open, your approximate location, and your device and browser type. It uses cookies to do this.</li>
          <li><strong>Feedback you send.</strong> The form on idea pages saves your message and the page it is about. Your email address is optional, and we use it only to reply.</li>
          <li><strong>Emails.</strong> If you write to us, we keep the message so that we can answer it.</li>
          <li><strong>Tool searches.</strong> A place or business type you enter in a location tool is sent to Google Maps to find results. Please do not type personal details into these tools.</li>
          <li><strong>Server logs.</strong> Our hosting providers record technical details such as IP addresses to deliver the site and keep it secure.</li>
        </ul>
      </InfoSection>

      <InfoSection title="What stays on your device">
        <p>Your saved ideas, recent searches and light or dark setting are stored in your own browser. They are not sent to us. Clearing your browser data removes them.</p>
      </InfoSection>

      <InfoSection title="Services that process data for us">
        <ul>
          <li>Google Analytics, for visitor statistics</li>
          <li>Google Cloud and Cloudflare, for hosting, delivery and security</li>
          <li>Google Fonts, which loads the typeface used on the site</li>
          <li>Google Maps, CARTO and OpenStreetMap, for location tools and maps</li>
          <li>Sanity, which stores our content and the feedback you send</li>
        </ul>
        <p>These companies may process data outside India. We do not sell your data.</p>
      </InfoSection>

      <InfoSection title="Your choices">
        <ul>
          <li>Block or delete cookies in your browser settings. The site still works without them.</li>
          <li>Install Google&apos;s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Analytics opt-out add-on</a>.</li>
          <li>Email us to see, correct or delete personal data you have sent us. India&apos;s Digital Personal Data Protection Act, 2023 sets out your rights.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Children">
        <p>The site is meant for adults. We do not knowingly collect personal data from anyone under 18.</p>
      </InfoSection>

      <InfoSection title="Changes">
        <p>If we change how we handle data, we will update this page and the date at the top.</p>
      </InfoSection>
    </InfoPage>
  )
}
