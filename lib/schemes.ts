// Limits for the central schemes quoted across the site. Change them here only.
// Checked 22 December 2026 against the sources beside each entry.
//
// Wording for the schemes below lives in components/SchemesFinder.tsx. Sources:
//   Stand-Up India  https://www.pib.gov.in/PressReleasePage.aspx?PRID=2334978
//   PM SVANidhi     https://www.pmindia.gov.in/?p=16675289
//   Startup India   https://pib.gov.in/PressReleasePage.aspx?PRID=2224069
//   Seed Fund       closed 31 May 2026, https://seedfund.startupindia.gov.in
//   PM Vishwakarma  https://pmvishwakarma.gov.in, https://www.sidbi.in/en/government-programmes
//   NDFDC           https://ndfdc.nic.in/schemes/DIVYANGJAN%20SWAVALAMBAN%20YOJANA.pdf
//   NSFDC           https://nsfdc.nic.in/scheme, https://nsfdc.nic.in/eligibility-requirements
//   SC/ST Hub       https://www.scsthub.in/content/special-credit-linked-capital-subsidy-scheme
//   AIM             https://pib.gov.in/PressReleasePage.aspx?PRID=2077102
//   NSIC            https://www.nsic.co.in/Schemes/SinglePointRegistration
//   PM E-DRIVE      https://pmedrive.heavyindustries.gov.in (charging guidelines under Guidelines)
//   Patent rebate   Startup Schemes Playbook, June 2026, https://www.startupindia.gov.in
//   Karnataka       https://eitbt.karnataka.gov.in/startup/public/165/elevate-2026/en
//   Kerala          https://startupmission.kerala.gov.in/schemes/early-stage-funding
//   Tamil Nadu      Startup and Innovation Policy 2023, section 7.3.1.1, https://startuptn.in
//   Rajasthan       https://istart.rajasthan.gov.in/funding-incentives
//   Uttar Pradesh   https://invest.up.gov.in/uttar-pradesh-startup-policy-2026/
//   Madhya Pradesh  https://startup.mp.gov.in/policyandscheme (policy 2025, sections 7.8 and 9)
//   Haryana         https://startupharyana.gov.in/pages/fiscal-benefits
//   WEP, NABVENTURES, Udyam, MAITRI, T-Hub, Punjab Rozgar: the portal linked on the card
//
// Listed without a "Checked" date, because current terms or dates are not confirmed:
//   PMEGP, PMFME    see the status notes below
//   SFURTI, ZED     guidelines end 31 March 2026, no renewal found
//   ASPIRE          no current funding limits found
//   PLI             rates and application dates differ by sector
//   DAY-NRLM        latest RBI circular found is for 2025-26
//
// Removed 22 December 2026:
//   Mahila Udyam Nidhi   not on SIDBI's current list of schemes
//   GUJCOST grant        no such startup grant on the GUJCOST site
//   Delhi 2022 policy    no official page confirms the ₹20L seed money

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

/** Notice shown on https://pmegp.msme.gov.in. No approval beyond 31 March 2026 found. */
export const PMEGP_STATUS =
  'New applications are paused. The official portal says they will open again once the scheme\'s continuation is approved.'

/** PIB announced an extension to September 2026; nothing later found. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2264199 */
export const PMFME_STATUS =
  'The last extension we could confirm ran to September 2026, so check that applications are open.'
