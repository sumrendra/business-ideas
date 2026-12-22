/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  transpilePackages: ['@react-pdf/renderer'],
  images: {
    // Sanity image URLs change when the image changes, so resized copies can be kept.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/images/**',
      },
    ],
  },
  async redirects() {
    return [
      // Hidden until they have a database again (DATABASE_URL is not set in production).
      // Temporary on purpose, so they can come back at the same address.
      { source: '/screener',      destination: '/tools', permanent: false },
      { source: '/capex-tracker', destination: '/tools', permanent: false },
      { source: '/tender-search', destination: '/tools', permanent: false },
      { source: '/business-ideas/services',      destination: '/business-ideas/local-services', permanent: true },
      { source: '/business-ideas/under-50k',     destination: '/business-ideas/under-1-lakh',   permanent: true },
      { source: '/business-ideas/for-women',     destination: '/business-ideas/for-beginners',  permanent: true },
      { source: '/business-ideas/agritech',      destination: '/business-ideas',                permanent: true },
      { source: '/business-ideas/manufacturing', destination: '/business-ideas',                permanent: true },
    ]
  },
}

export default config
