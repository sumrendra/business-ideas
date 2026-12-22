// Limits for the central schemes quoted across the site. Change them here only.
// Checked 22 December 2026 against the sources beside each entry.
//
// Wording for the schemes below lives in components/SchemesFinder.tsx. Sources:
//   Stand-Up India  https://www.pib.gov.in/PressReleasePage.aspx?PRID=2334978
//   PM SVANidhi     https://www.pmindia.gov.in/?p=16675289
//   Startup India   https://pib.gov.in/PressReleasePage.aspx?PRID=2224069
//   Seed Fund       closed 31 May 2026, https://seedfund.startupindia.gov.in

export const SCHEMES_CHECKED = '22 December 2026'

/** https://indianbank.bank.in/departments/pmmy-mudra-tarun-plus/ */
export const MUDRA = {
  newBorrowerMax: 1_000_000,
  max: 2_000_000,
}

/**
 * Ceiling: https://cgtmse.in/Home/VS/96
 * Cover: CGTMSE Circular 241 (10 December 2024). The circular's top slab ends
 * at ₹5 Cr; CGTMSE's FAQ confirms 75% general cover up to the ₹10 Cr ceiling.
 */
export const CGTMSE = {
  max: 100_000_000,
  maxLabel: '₹10 Cr',
}

export type CgtmseCategory = 'general' | 'micro' | 'women' | 'sc_st' | 'north_east'

export function cgtmseCover(amount: number, category: CgtmseCategory): number | null {
  if (amount > CGTMSE.max) return null
  switch (category) {
    case 'women':      return 90
    case 'sc_st':      return 85
    case 'north_east': return amount <= 5_000_000 ? 80 : 75
    case 'micro':      return amount <= 500_000 ? 85 : 75
    default:           return 75
  }
}

/** No official renewal found; reports on whether applications are open conflict. */
export const PMEGP_STATUS =
  'The last approval we could confirm ran to 31 March 2026. Check the KVIC portal to see whether new applications are open.'
