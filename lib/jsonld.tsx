const BASE = 'https://businessideas.live'

export function articleSchema({
  title, description, url, imageUrl, datePublished, dateModified, author,
}: {
  title: string; description: string; url: string
  imageUrl?: string; datePublished?: string; dateModified?: string; author?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url,
    ...(imageUrl && { image: imageUrl }),
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
    author: author && author !== 'BusinessIdeas.live'
      ? { '@type': 'Person', name: author }
      : { '@type': 'Organization', name: 'BusinessIdeas.live', url: `${BASE}/about` },
    publisher: {
      '@type': 'Organization',
      name: 'BusinessIdeas.live',
      url: BASE,
      logo: { '@type': 'ImageObject', url: `${BASE}/logo.png` },
    },
  }
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
}

export function collectionPageSchema({
  title, description, url, items,
}: {
  title: string; description: string; url: string
  items: { name: string; url: string }[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: item.url,
      })),
    },
  }
}

/** A page about a company we don't own. Only facts shown on the page go in. */
export function companyPageSchema(s: {
  name: string; url: string; description?: string; legalName?: string; website?: string
  logo?: string; foundedYear?: number; city?: string; state?: string
  founders?: { name: string; url: string }[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: s.name,
    url: s.url,
    mainEntity: {
      '@type': 'Organization',
      name: s.name,
      ...(s.legalName && s.legalName !== s.name && { legalName: s.legalName }),
      ...(s.description && { description: s.description }),
      ...(s.website && { url: s.website }),
      ...(s.logo && { logo: s.logo }),
      ...(s.foundedYear && { foundingDate: String(s.foundedYear) }),
      ...(s.city && {
        address: {
          '@type': 'PostalAddress',
          addressLocality: s.city,
          ...(s.state && { addressRegion: s.state }),
          addressCountry: 'IN',
        },
      }),
      ...(s.founders?.length && {
        founder: s.founders.map((f) => ({ '@type': 'Person', name: f.name, url: f.url })),
      }),
    },
  }
}

export function personPageSchema(p: {
  name: string; url: string; description?: string; sameAs?: string[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: p.url,
    mainEntity: {
      '@type': 'Person',
      name: p.name,
      ...(p.description && { description: p.description }),
      ...(p.sameAs?.length && { sameAs: p.sameAs }),
    },
  }
}

export function Ld({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so text from the CMS can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
