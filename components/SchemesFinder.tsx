'use client'

import { useState, useMemo } from 'react'
import { PMEGP_STATUS, PMFME_STATUS, SCHEMES_CHECKED } from '@/lib/schemes'

// ─── Types ────────────────────────────────────────────────────────────────────

type SchemeType = 'loan' | 'subsidy' | 'grant' | 'equity' | 'training' | 'incubation'
type SchemeSector =
  | 'all'
  | 'food'
  | 'manufacturing'
  | 'technology'
  | 'agriculture'
  | 'retail'
  | 'services'
  | 'textile'
  | 'healthcare'
  | 'education'
  | 'energy'
  | 'rural'

export interface Scheme {
  name: string
  description: string
  eligibility: string
  level: 'national' | 'state'
  state?: string
  sectors: SchemeSector[]        // 'all' means applies to any sector
  types: SchemeType[]
  newOnly: boolean               // true = new/greenfield businesses only
  maxFundLakh: number            // 0 = varies/not fixed
  forWomen: boolean
  forDisabled: boolean
  forScSt: boolean
  forYouth: boolean
  portal: string
  highlight: string
  checked?: boolean              // official source confirmed it on SCHEMES_CHECKED (lib/schemes.ts)
}

// ─── Scheme Data ──────────────────────────────────────────────────────────────

const SCHEMES: Scheme[] = [
  // ── National — General ────────────────────────────────────────────────────
  {
    name: 'PM MUDRA Yojana',
    description: 'Collateral-free loans in four tiers: Shishu (up to ₹50K), Kishor (up to ₹5L), Tarun (up to ₹10L) and Tarun Plus (up to ₹20L, only after repaying a Tarun loan).',
    eligibility: 'Non-corporate, non-farm small/micro enterprises. Any Indian citizen 18+.',
    level: 'national', sectors: ['all'], types: ['loan'], newOnly: false,
    maxFundLakh: 20, forWomen: true, forDisabled: true, forScSt: true, forYouth: true,
    portal: 'https://www.mudra.org.in',
    highlight: 'Up to ₹10L, or ₹20L for repeat borrowers',
    checked: true,
  },
  {
    name: 'PMEGP',
    description: `Capital subsidy of 15–35% of project cost for new manufacturing or service enterprises. Max project cost ₹50L (manufacturing) / ₹20L (services). ${PMEGP_STATUS}`,
    eligibility: 'Any individual 18+. Only for new units, not for existing businesses.',
    level: 'national', sectors: ['all'], types: ['subsidy', 'loan'], newOnly: true,
    maxFundLakh: 50, forWomen: true, forDisabled: false, forScSt: true, forYouth: true,
    portal: 'https://pmegp.msme.gov.in',
    highlight: 'Up to 35% subsidy, applications paused',
  },
  {
    name: 'Stand-Up India',
    description: 'Bank loans above ₹10L and up to ₹1Cr to set up a new business in manufacturing, services, trading or agri-allied work. Approved until 31 March 2031.',
    eligibility: 'Women, SC and ST entrepreneurs setting up a new business.',
    level: 'national', sectors: ['all'], types: ['loan'], newOnly: true,
    maxFundLakh: 100, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://www.standupmitra.in',
    highlight: '₹10L–₹1Cr for SC/ST & Women',
    checked: true,
  },
  {
    name: 'CGTMSE',
    description: 'Credit guarantee for collateral-free loans up to ₹10 Cr through member lenders. Covers 75% to 90% of the loan, depending on the borrower.',
    eligibility: 'New and existing micro/small enterprises. Apply through member banks.',
    level: 'national', sectors: ['all'], types: ['loan'], newOnly: false,
    maxFundLakh: 1000, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://www.cgtmse.in',
    highlight: 'Up to ₹10 Cr without collateral, via banks',
    checked: true,
  },
  {
    name: 'Startup India Recognition & Tax Holiday',
    description: 'DPIIT recognition opens up a 3-year income tax holiday (80-IAC, separate approval needed), self-certification under some labour laws and faster patent filing.',
    eligibility: 'Under 10 years old with turnover up to ₹200 Cr. Deep tech startups: under 20 years and up to ₹300 Cr. Must be innovative or scalable.',
    level: 'national', sectors: ['technology', 'all'], types: ['grant'], newOnly: true,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://www.startupindia.gov.in/content/sih/en/startupgov/startup_recognition_page.html',
    highlight: 'Access to a 3-year tax holiday',
    checked: true,
  },
  {
    name: 'PM SVANidhi',
    description: 'Working capital loans for street vendors in three steps, ₹15K, ₹25K and ₹50K, with an interest subsidy. Lending is approved until 31 March 2030.',
    eligibility: 'Urban street vendors with Letter of Recommendation or vendor certificate from TVC.',
    level: 'national', sectors: ['retail', 'food'], types: ['loan'], newOnly: false,
    maxFundLakh: 0.5, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://pmsvanidhi.mohua.gov.in',
    highlight: 'Up to ₹50K for street vendors',
    checked: true,
  },
  {
    name: 'PM Vishwakarma Yojana',
    description: 'For 18 traditional crafts and trades: skill training with a stipend, a toolkit grant of up to ₹15K, and collateral-free loans at 5% interest (₹1L first, then ₹2L). The registration target was reached in September 2025, so check whether new registrations are being accepted.',
    eligibility: 'Artisans aged 18+ working with hands and tools in one of the 18 trades. One member per family. Not for government employees or their families, or anyone who took a PMEGP, PM SVANidhi or MUDRA loan in the past 5 years.',
    level: 'national', sectors: ['manufacturing', 'textile', 'rural'], types: ['loan', 'grant', 'training'], newOnly: false,
    maxFundLakh: 3, forWomen: true, forDisabled: false, forScSt: true, forYouth: true,
    portal: 'https://pmvishwakarma.gov.in',
    highlight: '₹15K toolkit grant and loans at 5% interest',
    checked: true,
  },
  {
    name: 'NDFDC loans (formerly NHFDC)',
    description: 'Concessional loans of up to ₹50L for persons with disability to start or expand a business. Interest runs from 5% on loans up to ₹50K to 9% on loans above ₹30L.',
    eligibility: 'Indian citizens aged 18+ with 40% or more disability and a UDID card. Apply through a state agency or partner bank.',
    level: 'national', sectors: ['all'], types: ['loan'], newOnly: false,
    maxFundLakh: 50, forWomen: false, forDisabled: true, forScSt: false, forYouth: false,
    portal: 'https://ndfdc.nic.in',
    highlight: 'Up to ₹50L at 5% to 9% for Divyang',
    checked: true,
  },
  {
    name: 'NSFDC',
    description: 'Term loans of up to ₹45L at 8% interest, covering up to 90% of a project costing up to ₹50L. Micro finance of up to ₹1.25L at 6.5%.',
    eligibility: 'Scheduled Caste applicants with annual family income up to ₹5L. Apply through a state channel agency or partner bank.',
    level: 'national', sectors: ['all'], types: ['loan'], newOnly: false,
    maxFundLakh: 45, forWomen: false, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://nsfdc.nic.in',
    highlight: 'Loans up to ₹45L at 8% for SC entrepreneurs',
    checked: true,
  },
  {
    name: 'National SC/ST Hub',
    description: '25% subsidy, up to ₹25L, on plant and machinery bought with a bank loan. Also offers training, mentoring and help with selling to government buyers.',
    eligibility: 'SC/ST-owned micro and small enterprises with Udyam registration. The machinery subsidy covers manufacturing and services, not trading.',
    level: 'national', sectors: ['all'], types: ['subsidy', 'incubation', 'training'], newOnly: false,
    maxFundLakh: 25, forWomen: false, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://www.scsthub.in',
    highlight: '25% machinery subsidy, up to ₹25L',
    checked: true,
  },
  {
    name: 'Women Entrepreneurship Platform (WEP)',
    description: 'A NITI Aayog platform where women entrepreneurs can find mentors, training, government schemes and lenders. It does not give money itself.',
    eligibility: 'Women entrepreneurs at any stage of business.',
    level: 'national', sectors: ['all'], types: ['incubation', 'training'], newOnly: false,
    maxFundLakh: 0, forWomen: true, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://wep.gov.in',
    highlight: 'Mentors, training and scheme search for women',
    checked: true,
  },
  {
    name: 'Atal Innovation Mission (AIM)',
    description: 'Atal Incubation Centres at universities, institutes and companies give startups workspace, labs and mentoring. The mission is approved until 31 March 2028.',
    eligibility: 'Early-stage startups and innovators. Apply directly to an Atal Incubation Centre near you.',
    level: 'national', sectors: ['technology', 'all'], types: ['incubation'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://aim.gov.in',
    highlight: 'Incubation at Atal Incubation Centres',
    checked: true,
  },
  {
    name: 'NABVENTURES (NABARD venture funds)',
    description: 'NABARD\'s venture capital arm buys equity stakes in agriculture, food, rural and climate startups. It does not give loans or grants.',
    eligibility: 'Fund II looks for companies past their Series A round. The AgriSURE fund backs agriculture and rural startups.',
    level: 'national', sectors: ['agriculture', 'food', 'rural'], types: ['equity'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://nabventures.in',
    highlight: 'Equity funding for agri and food startups',
    checked: true,
  },
  {
    name: 'NSIC Tender and Raw Material Support',
    description: 'Single Point Registration lets you bid for government tenders without an earnest money deposit. It is valid for 2 years. NSIC also gives credit of up to 180 days for raw material against a bank guarantee.',
    eligibility: 'Micro and small manufacturers and service businesses with Udyam registration. Traders cannot register.',
    level: 'national', sectors: ['manufacturing', 'services'], types: ['loan'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://www.nsic.co.in',
    highlight: 'Bid for govt tenders with no earnest money',
    checked: true,
  },
  {
    name: 'Udyam Registration (Free)',
    description: 'Free online MSME registration. Many schemes, priority sector loans and government tender benefits ask for it. This is the only official portal, and there is no fee.',
    eligibility: 'Businesses with up to ₹125Cr invested in plant and equipment and turnover up to ₹500Cr.',
    level: 'national', sectors: ['all'], types: ['training'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://udyamregistration.gov.in',
    highlight: 'Free, and needed for many MSME schemes',
    checked: true,
  },

  // ── National: sector-specific ─────────────────────────────────────────────
  {
    name: 'PMFME (Food Processing)',
    description: `35% subsidy, up to ₹10L per unit, with a bank loan to set up or upgrade a micro food processing unit. SHG members can get ₹40K each as seed capital. ${PMFME_STATUS}`,
    eligibility: 'Individuals, firms, companies, FPOs, SHGs and cooperatives with a new or existing micro food processing unit.',
    level: 'national', sectors: ['food', 'agriculture'], types: ['subsidy', 'loan'], newOnly: false,
    maxFundLakh: 10, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://pmfme.mofpi.gov.in/pmfme/#/Home-Page',
    highlight: '35% subsidy, up to ₹10L, for food units',
  },
  {
    name: 'ASPIRE (Livelihood Business Incubators)',
    description: 'Funds institutions to set up Livelihood Business Incubators, which train people to start small rural and agri businesses. We could not confirm the current funding limits.',
    eligibility: 'Institutions apply for the funding. If you want to start a business, contact an incubator listed on the portal for training.',
    level: 'national', sectors: ['agriculture', 'food', 'rural'], types: ['incubation', 'training'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://aspire.msme.gov.in',
    highlight: 'Training at rural business incubators',
  },
  {
    name: 'PM E-DRIVE (Public EV Charging)',
    description: 'Money for public EV chargers goes through government bodies. Support for most streets, malls and highways is up to 80% of the power connection cost, with nothing for the charger. Runs until 31 March 2028.',
    eligibility: 'Only central ministries, states, union territories and government companies can submit proposals. A private operator takes part by winning their tender.',
    level: 'national', sectors: ['energy'], types: ['subsidy'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://pmedrive.heavyindustries.gov.in/',
    highlight: 'Through government tenders, not direct to you',
    checked: true,
  },
  {
    name: 'SFURTI (Traditional Industry Clusters)',
    description: 'Funds shared workshops, tools, training and marketing for clusters of artisans: up to ₹2.5Cr for clusters of up to 500 artisans and up to ₹5Cr for larger ones. The guidelines covered the years up to March 2026, so confirm that new proposals are being accepted.',
    eligibility: 'Clusters of artisans in khadi, coir, handicrafts and similar trades. An NGO, institution or government body applies for the cluster, not an individual.',
    level: 'national', sectors: ['manufacturing', 'textile', 'rural'], types: ['grant', 'training'], newOnly: false,
    maxFundLakh: 0, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://sfurti.msme.gov.in',
    highlight: 'Shared facilities for artisan clusters',
  },
  {
    name: 'ZED Certification Scheme',
    description: 'Subsidy on the fee for Zero Defect Zero Effect quality certification: 80% for micro, 60% for small and 50% for medium enterprises. Free for women-owned MSMEs. The guidelines ran to 31 March 2026, so confirm the subsidy before you pay.',
    eligibility: 'MSMEs with Udyam registration. SC/ST-owned units can get 10% extra.',
    level: 'national', sectors: ['manufacturing'], types: ['subsidy'], newOnly: false,
    maxFundLakh: 0, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://zed.msme.gov.in',
    highlight: '50% to 100% off certification fees',
  },
  {
    name: 'PLI (Production Linked Incentive)',
    description: 'Cash incentives on extra production or sales across 14 sectors, including food processing, pharma, textiles and electronics. Rates and dates differ by sector, so check that your sector is still taking applications.',
    eligibility: 'Mostly larger manufacturers that meet minimum investment and sales targets, which vary by sector.',
    level: 'national', sectors: ['manufacturing', 'food', 'healthcare', 'textile', 'technology'], types: ['subsidy'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: false,
    portal: 'https://www.dpiit.gov.in/schemes/production-linked-incentive-scheme',
    highlight: 'Incentives for manufacturers in 14 sectors',
  },
  {
    name: 'Startup India Patent and Trademark Rebate',
    description: '80% off patent filing fees and 50% off trademark and design filing fees.',
    eligibility: 'Startups recognised by DPIIT.',
    level: 'national', sectors: ['technology', 'all'], types: ['subsidy'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://www.startupindia.gov.in',
    highlight: '80% off patent fees for recognised startups',
    checked: true,
  },
  {
    name: 'DAY-NRLM (Rural Livelihood Mission)',
    description: 'Bank loans for women\'s self-help groups, with no collateral up to ₹20L. In 2025-26 the interest rate was 7% on loans up to ₹3L. Ask your bank for this year\'s rate.',
    eligibility: 'Women in rural self-help groups under DAY-NRLM. Members of older, well-run groups can be considered for individual loans of up to ₹10L.',
    level: 'national', sectors: ['rural', 'food', 'retail'], types: ['loan', 'training'], newOnly: false,
    maxFundLakh: 20, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://www.lakhpatididi.gov.in',
    highlight: 'Collateral-free loans for rural women\'s groups',
  },

  // ── State Schemes ─────────────────────────────────────────────────────────
  {
    name: 'Karnataka ELEVATE',
    description: 'One-time grants of up to ₹50L for startups chosen through state competitions. Separate calls run for SC/ST founders, women founders and startups outside Bengaluru Urban. Each call has its own dates.',
    eligibility: 'Startups based in Karnataka, within 10 years of incorporation and with turnover under ₹200Cr.',
    level: 'state', state: 'Karnataka', sectors: ['technology', 'all'], types: ['grant'], newOnly: false,
    maxFundLakh: 50, forWomen: true, forDisabled: false, forScSt: true, forYouth: true,
    portal: 'https://eitbt.karnataka.gov.in/startup/public/165/elevate-2026/en',
    highlight: 'Grants up to ₹50L',
    checked: true,
  },
  {
    name: 'Kerala Startup Mission (KSUM)',
    description: 'Grants from ₹3L at the idea stage to ₹15L for scaling up. Women-led and transgender-led startups can get up to ₹12L to build a product. Loans go up to ₹25L.',
    eligibility: 'Kerala-based startups. Each grant and loan has its own conditions.',
    level: 'state', state: 'Kerala', sectors: ['technology', 'all'], types: ['grant', 'loan', 'incubation'], newOnly: false,
    maxFundLakh: 25, forWomen: true, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://startupmission.kerala.gov.in/schemes/early-stage-funding',
    highlight: 'Grants up to ₹15L, loans up to ₹25L',
    checked: true,
  },
  {
    name: 'Maharashtra MAITRI',
    description: 'The state\'s single window for business approvals, with services from 15 departments. It also has an incentive estimator to show what your unit may qualify for.',
    eligibility: 'Anyone setting up or running a business in Maharashtra.',
    level: 'state', state: 'Maharashtra', sectors: ['manufacturing', 'services', 'all'], types: ['training'], newOnly: false,
    maxFundLakh: 0, forWomen: true, forDisabled: false, forScSt: true, forYouth: false,
    portal: 'https://maitri.maharashtra.gov.in',
    highlight: 'Approvals and incentive estimates in one place',
    checked: true,
  },
  {
    name: 'Tamil Nadu TANSEED',
    description: 'Seed funding from StartupTN: up to ₹15L for women-led, rural impact and climate startups, and up to ₹10L for others. StartupTN takes a 3% stake. Applications open in rounds.',
    eligibility: 'Early-stage startups in Tamil Nadu. A quarter of the funding is kept for women-led startups.',
    level: 'state', state: 'Tamil Nadu', sectors: ['technology', 'all'], types: ['equity', 'grant'], newOnly: false,
    maxFundLakh: 15, forWomen: true, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://startuptn.in',
    highlight: 'Up to ₹15L for a 3% stake',
    checked: true,
  },
  {
    name: 'Rajasthan iStart',
    description: 'Idea-stage grant of ₹2.4L, with ₹60K more when women founders hold over half the company. Seed-stage grants run from ₹10L to ₹60L, based on your iStart rating.',
    eligibility: 'Startups registered and rated on the iStart portal.',
    level: 'state', state: 'Rajasthan', sectors: ['technology', 'all'], types: ['grant', 'incubation'], newOnly: false,
    maxFundLakh: 60, forWomen: true, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://istart.rajasthan.gov.in/funding-incentives',
    highlight: 'Grants up to ₹60L',
    checked: true,
  },
  {
    name: 'Telangana T-Hub',
    description: 'A state-backed startup hub in Hyderabad with incubation and accelerator programmes, mentors and links to investors and companies. We found no general cash grant.',
    eligibility: 'Startups that meet the entry rules of a T-Hub programme.',
    level: 'state', state: 'Telangana', sectors: ['technology', 'all'], types: ['incubation'], newOnly: false,
    maxFundLakh: 0, forWomen: false, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://www.t-hub.co/programs',
    highlight: 'Incubation and accelerator programmes',
    checked: true,
  },
  {
    name: 'Uttar Pradesh Startup Policy 2026',
    description: 'Seed capital of up to ₹15L, a prototype grant of up to ₹10L, and ₹20K a month for up to 2 years until the prototype stage. Seed and prototype grants can be 50% higher for women, Divyang, transgender and EWS founders with a 51% stake, and for startups in Purvanchal or Bundelkhand.',
    eligibility: 'Startups registered with both DPIIT and StartinUP. Early-stage startups also need a recommendation from an incubator.',
    level: 'state', state: 'Uttar Pradesh', sectors: ['technology', 'all'], types: ['grant', 'subsidy', 'incubation'], newOnly: false,
    maxFundLakh: 15, forWomen: true, forDisabled: true, forScSt: false, forYouth: true,
    portal: 'https://www.startupmission.up.gov.in/en',
    highlight: 'Up to ₹15L seed capital',
    checked: true,
  },
  {
    name: 'Punjab Rozgar (formerly Ghar Ghar Rozgar)',
    description: 'The state\'s portal for jobs, skill training, career counselling and self-employment help.',
    eligibility: 'Punjab residents looking for work, training or help with self-employment.',
    level: 'state', state: 'Punjab', sectors: ['services', 'all'], types: ['training'], newOnly: false,
    maxFundLakh: 0, forWomen: true, forDisabled: false, forScSt: true, forYouth: true,
    portal: 'https://punjabrozgar.punjab.gov.in',
    highlight: 'Skill training and self-employment help',
    checked: true,
  },
  {
    name: 'Madhya Pradesh Startup Policy 2025',
    description: 'Seed grant of up to ₹30L through approved incubators, up to ₹15L back on product development costs, and half your workspace rent (up to ₹10K a month) for 3 years.',
    eligibility: 'DPIIT-recognised startups registered in Madhya Pradesh. Apply for the seed grant within 2 years of recognition.',
    level: 'state', state: 'Madhya Pradesh', sectors: ['technology', 'all'], types: ['grant', 'subsidy'], newOnly: false,
    maxFundLakh: 30, forWomen: true, forDisabled: true, forScSt: true, forYouth: true,
    portal: 'https://startup.mp.gov.in',
    highlight: 'Seed grant up to ₹30L',
    checked: true,
  },
  {
    name: 'Haryana Startup Policy',
    description: 'Seed grant of up to ₹10L, half of net SGST paid back for 7 years, 30% of lease rent for a year (45% for women founders), and patent costs refunded up to ₹25L.',
    eligibility: 'DPIIT-recognised startups with a registered office in Haryana, up to 10 years old and with turnover up to ₹100Cr.',
    level: 'state', state: 'Haryana', sectors: ['technology', 'all'], types: ['grant', 'subsidy'], newOnly: false,
    maxFundLakh: 10, forWomen: true, forDisabled: false, forScSt: false, forYouth: true,
    portal: 'https://startupharyana.gov.in',
    highlight: 'Seed grant up to ₹10L and SGST refund',
    checked: true,
  },
]

// ─── Static maps ──────────────────────────────────────────────────────────────

const STATES = [...new Set(SCHEMES.filter(s => s.state).map(s => s.state as string))].sort()

const TYPE_META: Record<SchemeType, { label: string; color: string }> = {
  loan:       { label: 'Loan',       color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  subsidy:    { label: 'Subsidy',    color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  grant:      { label: 'Grant',      color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  equity:     { label: 'Equity',     color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  training:   { label: 'Training',   color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
  incubation: { label: 'Incubation', color: 'bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200' },
}

const SECTOR_META: { value: SchemeSector; label: string }[] = [
  { value: 'all',           label: 'Any / General'       },
  { value: 'food',          label: 'Food & Beverage'     },
  { value: 'agriculture',   label: 'Agriculture / Agri'  },
  { value: 'manufacturing', label: 'Manufacturing'       },
  { value: 'technology',    label: 'Tech / SaaS / AI'    },
  { value: 'retail',        label: 'Retail / E-commerce' },
  { value: 'services',      label: 'Services / B2B'      },
  { value: 'textile',       label: 'Textile / Garments'  },
  { value: 'healthcare',    label: 'Healthcare'          },
  { value: 'education',     label: 'Education / EdTech'  },
  { value: 'energy',        label: 'Energy / EV / Solar' },
  { value: 'rural',         label: 'Rural / Handicrafts' },
]

// ─── Wizard Steps ─────────────────────────────────────────────────────────────

type WizardStep = 'sector' | 'stage' | 'amount' | 'category' | 'location'

const WIZARD_STEPS: { id: WizardStep; title: string; subtitle: string }[] = [
  { id: 'sector',   title: 'What sector is your business in?',     subtitle: 'We\'ll match schemes relevant to your industry' },
  { id: 'stage',    title: 'Is this a new or existing business?',  subtitle: 'Some schemes are only for new ventures' },
  { id: 'amount',   title: 'How much funding are you looking for?', subtitle: 'We\'ll filter by the maximum support available' },
  { id: 'category', title: 'Do any of these apply to you?',        subtitle: 'Special categories unlock additional schemes' },
  { id: 'location', title: 'Which state are you in?',              subtitle: 'Shows national schemes + your state\'s schemes' },
]

// ─── Component ────────────────────────────────────────────────────────────────

export default function SchemesFinder() {
  // Mode
  const [mode, setMode] = useState<'wizard' | 'browse'>('wizard')

  // Wizard state
  const [wizardStep, setWizardStep] = useState(0)
  const [wizardDone, setWizardDone] = useState(false)
  const [wSector, setWSector] = useState<SchemeSector>('all')
  const [wStage, setWStage] = useState<'any' | 'new' | 'existing'>('any')
  const [wAmount, setWAmount] = useState<'any' | 'under50' | '50to100' | 'above100'>('any')
  const [wWomen, setWWomen] = useState(false)
  const [wDisabled, setWDisabled] = useState(false)
  const [wScSt, setWScSt] = useState(false)
  const [wYouth, setWYouth] = useState(false)
  const [wState, setWState] = useState<string>('')

  // Browse state
  const [bSearch, setBSearch] = useState('')
  const [bLevel, setBLevel] = useState<'all' | 'national' | 'state'>('all')
  const [bState, setBState] = useState('')
  const [bSector, setBSector] = useState<SchemeSector | ''>('')
  const [bTypes, setBTypes] = useState<Set<SchemeType>>(new Set())
  const [bWomen, setBWomen] = useState(false)
  const [bDisabled, setBDisabled] = useState(false)
  const [bScSt, setBScSt] = useState(false)

  // Sort
  const [sortBy, setSortBy] = useState<'relevance' | 'amount'>('relevance')

  const toggleType = (t: SchemeType) =>
    setBTypes(prev => { const n = new Set(prev); n.has(t) ? n.delete(t) : n.add(t); return n })

  // ── Filter logic ────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const isWizard = mode === 'wizard' && wizardDone
    const results = SCHEMES.filter(s => {
      // Sector match: scheme must cover 'all' OR the selected sector
      const sector = isWizard ? wSector : (bSector as SchemeSector || 'all')
      if (sector !== 'all' && !s.sectors.includes('all') && !s.sectors.includes(sector)) return false

      if (isWizard) {
        if (wStage === 'new' && !s.newOnly && s.newOnly !== false) return false
        if (wStage === 'existing' && s.newOnly) return false
        if (wAmount === 'under50'  && s.maxFundLakh !== 0 && s.maxFundLakh > 50)   return false
        if (wAmount === '50to100'  && s.maxFundLakh !== 0 && (s.maxFundLakh <= 50 || s.maxFundLakh > 100)) return false
        if (wAmount === 'above100' && s.maxFundLakh !== 0 && s.maxFundLakh <= 100) return false
        if (wWomen    && !s.forWomen)    return false
        if (wDisabled && !s.forDisabled) return false
        if (wScSt     && !s.forScSt)    return false
        if (wYouth    && !s.forYouth)   return false
        if (wState) {
          if (s.level === 'state' && s.state !== wState) return false
        }
      } else {
        if (bLevel === 'national' && s.level !== 'national') return false
        if (bLevel === 'state') {
          if (s.level !== 'state') return false
          if (bState && s.state !== bState) return false
        }
        if (bTypes.size > 0 && !s.types.some(t => bTypes.has(t))) return false
        if (bWomen    && !s.forWomen)    return false
        if (bDisabled && !s.forDisabled) return false
        if (bScSt     && !s.forScSt)    return false
        if (bSearch.trim()) {
          const q = bSearch.toLowerCase()
          if (
            !s.name.toLowerCase().includes(q) &&
            !s.description.toLowerCase().includes(q) &&
            !s.eligibility.toLowerCase().includes(q) &&
            !(s.state?.toLowerCase().includes(q))
          ) return false
        }
      }
      return true
    })

    if (sortBy === 'amount') {
      return [...results].sort((a, b) => {
        const av = a.maxFundLakh === 0 ? 9999 : a.maxFundLakh
        const bv = b.maxFundLakh === 0 ? 9999 : b.maxFundLakh
        return bv - av
      })
    }
    return results
  }, [mode, wizardDone, wSector, wStage, wAmount, wWomen, wDisabled, wScSt, wYouth, wState,
      bSearch, bLevel, bState, bSector, bTypes, bWomen, bDisabled, bScSt, sortBy])

  // ── Wizard navigation ───────────────────────────────────────────────────────

  const currentStep = WIZARD_STEPS[wizardStep]

  function resetWizard() {
    setWizardStep(0); setWizardDone(false)
    setWSector('all'); setWStage('any'); setWAmount('any')
    setWWomen(false); setWDisabled(false); setWScSt(false); setWYouth(false); setWState('')
  }

  // ── Render helpers ──────────────────────────────────────────────────────────

  function SchemeCard({ s }: { s: Scheme }) {
    return (
      <div className="group flex flex-col gap-3 rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-5 transition-all hover:shadow-[0_6px_24px_-8px_rgba(22,24,29,0.12)]">
        {/* Badges row */}
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-brand-50 text-brand-700 dark:bg-surface-dark-raised dark:text-slate-200">
            {s.level === 'national' ? 'National' : s.state ?? 'State'}
          </span>
          {s.newOnly && (
            <span className="inline-flex items-center rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">
              New business only
            </span>
          )}
          {s.forWomen    && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Women</span>}
          {s.forDisabled && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Divyang</span>}
          {s.forScSt     && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">SC/ST</span>}
          {s.forYouth    && <span className="rounded-full bg-surface-sunk px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:bg-surface-dark-raised dark:text-slate-300">Youth</span>}
        </div>

        {/* Name + highlight */}
        <div>
          <p className="font-semibold text-ink dark:text-white text-base">{s.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium tabular-nums text-positive">
            <span aria-hidden="true">✓</span>
            <span>{s.highlight}</span>
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-ink-soft dark:text-slate-400 leading-relaxed">{s.description}</p>

        {/* Eligibility */}
        <div className="rounded-lg bg-surface-sunk dark:bg-surface-dark-raised px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-500 mb-0.5">Who can apply</p>
          <p className="text-xs text-ink-soft dark:text-slate-300">{s.eligibility}</p>
        </div>
        {s.checked && (
          <p className="text-xs text-ink-soft dark:text-slate-400">Checked {SCHEMES_CHECKED}</p>
        )}

        {/* Types + CTA */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
          <div className="flex flex-wrap gap-1">
            {s.types.map(t => (
              <span key={t} className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${TYPE_META[t].color}`}>
                {TYPE_META[t].label}
              </span>
            ))}
          </div>
          <a
            href={s.portal}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-full bg-brand-50 dark:bg-surface-dark-raised px-3 py-1.5 text-xs font-semibold text-brand-700 dark:text-slate-200 hover:bg-brand-100 dark:hover:bg-line-dark transition-colors"
          >
            Apply ↗
          </a>
        </div>
      </div>
    )
  }

  // ── Step content ─────────────────────────────────────────────────────────────

  function WizardStepContent() {
    if (currentStep.id === 'sector') {
      return (
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
          {SECTOR_META.map(s => (
            <button
              key={s.value}
              onClick={() => { setWSector(s.value); setWizardStep(1) }}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 min-h-[44px] text-sm font-medium text-left transition-all
                ${wSector === s.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised text-brand-700 dark:text-white'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-200 hover:border-brand-600'
                }`}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'stage') {
      const opts = [
        { value: 'new',      label: 'Starting fresh',  sub: 'New / greenfield business' },
        { value: 'existing', label: 'Already running', sub: 'Existing business' },
        { value: 'any',      label: 'Not sure yet',    sub: 'Show me everything' },
      ] as const
      return (
        <div className="grid gap-3 sm:grid-cols-3">
          {opts.map(o => (
            <button
              key={o.value}
              onClick={() => { setWStage(o.value); setWizardStep(2) }}
              className={`flex flex-col items-center gap-1 rounded-xl border px-4 py-5 text-center transition-all
                ${wStage === o.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}
            >
              <span className="font-semibold text-ink dark:text-white text-sm">{o.label}</span>
              <span className="text-xs text-ink-soft dark:text-slate-400">{o.sub}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'amount') {
      const opts = [
        { value: 'under50',  label: 'Up to ₹50L'   },
        { value: '50to100',  label: '₹50L – ₹1Cr'  },
        { value: 'above100', label: 'Above ₹1Cr'   },
        { value: 'any',      label: 'Any amount'   },
      ] as const
      return (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
          {opts.map(o => (
            <button
              key={o.value}
              onClick={() => { setWAmount(o.value); setWizardStep(3) }}
              className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-5 text-center transition-all
                ${wAmount === o.value
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}
            >
              <span className="font-semibold tabular-nums text-ink dark:text-white text-sm">{o.label}</span>
            </button>
          ))}
        </div>
      )
    }

    if (currentStep.id === 'category') {
      return (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: 'I am a woman entrepreneur', state: wWomen, setter: setWWomen },
              { label: 'I am a person with disability (Divyang)', state: wDisabled, setter: setWDisabled },
              { label: 'I belong to SC or ST community', state: wScSt, setter: setWScSt },
              { label: 'I am a youth entrepreneur (18–35 years)', state: wYouth, setter: setWYouth },
            ].map(({ label, state, setter }) => (
              <label key={label} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 min-h-[44px] transition-all
                ${state
                  ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised'
                  : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark hover:border-brand-600'
                }`}>
                <input
                  type="checkbox" checked={state}
                  onChange={e => setter(e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-brand-600"
                />
                <span className="text-sm font-medium text-ink-soft dark:text-slate-200">{label}</span>
              </label>
            ))}
          </div>
          <button
            onClick={() => setWizardStep(4)}
            className="w-full min-h-[44px] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Continue →
          </button>
        </div>
      )
    }

    if (currentStep.id === 'location') {
      return (
        <div className="space-y-4">
          <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 max-h-72 overflow-y-auto pr-1">
            {['', ...STATES].map(st => (
              <button
                key={st || '__all'}
                onClick={() => setWState(st)}
                className={`rounded-xl border px-3 py-2.5 min-h-[44px] text-sm font-medium text-left transition-all
                  ${wState === st
                    ? 'border-brand-600 bg-brand-50 dark:bg-surface-dark-raised text-brand-700 dark:text-white'
                    : 'border-line dark:border-line-dark bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-200 hover:border-brand-600'
                  }`}
              >
                {st || 'All India / Any State'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setWizardDone(true)}
            className="w-full min-h-[44px] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Show my schemes →
          </button>
        </div>
      )
    }
    return null
  }

  // ── Main render ──────────────────────────────────────────────────────────────

  return (
    <div className="mt-16">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Funding</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink dark:text-white">Government Scheme Finder</h2>
          <p className="mt-1 text-sm text-ink-soft dark:text-slate-400">
            <span className="tabular-nums">{SCHEMES.length}</span> national & state schemes — find what fits you in seconds
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-line dark:border-line-dark overflow-hidden self-start">
          {(['wizard', 'browse'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 min-h-[44px] text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface dark:bg-surface-dark text-ink-soft dark:text-slate-300 hover:bg-surface-sunk dark:hover:bg-surface-dark-raised'
              }`}
            >
              {m === 'wizard' ? 'Guided' : 'Browse All'}
            </button>
          ))}
        </div>
      </div>

      {/* ── WIZARD MODE ────────────────────────────────────────────────────── */}
      {mode === 'wizard' && !wizardDone && (
        <div className="rounded-2xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark overflow-hidden">
          {/* Progress bar */}
          <div className="h-1.5 bg-surface-sunk dark:bg-surface-dark-raised">
            <div
              className="h-full bg-brand-600 transition-all duration-300"
              style={{ width: `${((wizardStep + 1) / WIZARD_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="p-6 sm:p-8">
            {/* Step counter */}
            <p className="text-xs font-semibold tabular-nums text-brand-600 mb-1">
              Step {wizardStep + 1} of {WIZARD_STEPS.length}
            </p>
            <h3 className="text-xl font-bold tracking-tight text-ink dark:text-white mb-1">
              {currentStep.title}
            </h3>
            <p className="text-sm text-ink-soft dark:text-slate-400 mb-6">{currentStep.subtitle}</p>

            <WizardStepContent />

            {/* Back */}
            {wizardStep > 0 && (
              <button
                onClick={() => setWizardStep(s => s - 1)}
                className="mt-4 text-sm text-ink-soft hover:text-ink dark:hover:text-slate-200 transition-colors"
              >
                ← Back
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── WIZARD RESULTS ─────────────────────────────────────────────────── */}
      {mode === 'wizard' && wizardDone && (
        <>
          {/* Summary bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark px-4 py-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="font-semibold text-brand-600">Your profile:</span>
              <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                {SECTOR_META.find(s => s.value === wSector)?.label ?? 'Any sector'}
              </span>
              {wStage !== 'any' && (
                <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                  {wStage === 'new' ? 'New business' : 'Existing business'}
                </span>
              )}
              {wState && (
                <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">
                  {wState}
                </span>
              )}
              {wWomen    && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Women</span>}
              {wScSt     && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">SC/ST</span>}
              {wDisabled && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Divyang</span>}
              {wYouth    && <span className="rounded-full bg-surface dark:bg-surface-dark-raised border border-line dark:border-line-dark px-2.5 py-0.5 text-ink-soft dark:text-slate-300">Youth</span>}
            </div>
            <button
              onClick={resetWizard}
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              ← Redo quiz
            </button>
          </div>

          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-soft dark:text-slate-400">
              <span className="text-lg font-bold tabular-nums text-ink dark:text-white">{filtered.length}</span>
              {' '}scheme{filtered.length !== 1 ? 's' : ''} match your profile
            </p>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs border border-line dark:border-line-dark rounded-lg px-3 py-1.5 bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="amount">Sort: Max amount</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line dark:border-line-dark py-16 text-center">
              <p className="text-ink-soft dark:text-slate-500">No schemes match your exact profile.</p>
              <button onClick={resetWizard} className="mt-3 text-sm font-medium text-brand-600 hover:underline">
                Try broadening your answers
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map(s => <SchemeCard key={s.name} s={s} />)}
            </div>
          )}
        </>
      )}

      {/* ── BROWSE MODE ────────────────────────────────────────────────────── */}
      {mode === 'browse' && (
        <>
          {/* Search + Sort */}
          <div className="mb-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search schemes by name, keyword, or state…"
                value={bSearch}
                onChange={e => setBSearch(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark-raised pl-10 pr-4 py-2.5 text-sm text-ink dark:text-white placeholder:text-ink-soft focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
              />
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm min-h-[44px] border border-line dark:border-line-dark rounded-xl px-3 py-2.5 bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
            >
              <option value="relevance">Sort: Default</option>
              <option value="amount">Sort: Max amount</option>
            </select>
          </div>

          {/* Filters */}
          <div className="rounded-2xl border border-line dark:border-line-dark bg-surface-sunk dark:bg-surface-dark p-5 mb-5 space-y-5">

            {/* Sector */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Sector</p>
              <div className="flex flex-wrap gap-2">
                {[{ value: '', label: 'All Sectors' }, ...SECTOR_META.filter(s => s.value !== 'all').map(s => ({ value: s.value, label: s.label }))].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setBSector(opt.value as SchemeSector | '')}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      bSector === opt.value
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Scheme Level</p>
              <div className="flex flex-wrap gap-2">
                {(['all', 'national', 'state'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => { setBLevel(v); setBState('') }}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      bLevel === v
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {v === 'all' ? 'All' : v === 'national' ? 'National' : 'State-specific'}
                  </button>
                ))}
                {bLevel === 'state' && (
                  <select
                    value={bState}
                    onChange={e => setBState(e.target.value)}
                    className="rounded-full border border-line dark:border-line-dark bg-surface dark:bg-surface-dark-raised px-3 py-1.5 text-xs text-ink-soft dark:text-slate-200 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="">All States</option>
                    {STATES.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                )}
              </div>
            </div>

            {/* Type */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Support Type</p>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(TYPE_META) as [SchemeType, typeof TYPE_META[SchemeType]][]).map(([key, meta]) => (
                  <button
                    key={key}
                    onClick={() => toggleType(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      bTypes.has(key) ? 'bg-brand-600 text-white' : 'bg-surface dark:bg-surface-dark-raised text-ink-soft dark:text-slate-300 border border-line dark:border-line-dark hover:border-brand-600'
                    }`}
                  >
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Beneficiary */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Special Category</p>
              <div className="flex flex-wrap gap-4">
                {[
                  { label: 'Women', state: bWomen, setter: setBWomen },
                  { label: 'Divyang', state: bDisabled, setter: setBDisabled },
                  { label: 'SC/ST', state: bScSt, setter: setBScSt },
                ].map(({ label, state, setter }) => (
                  <label key={label} className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={state} onChange={e => setter(e.target.checked)}
                      className="h-4 w-4 rounded border-line accent-brand-600" />
                    <span className="text-sm text-ink-soft dark:text-slate-200">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Results count */}
          <p className="mb-4 text-sm font-medium text-ink-soft dark:text-slate-400">
            <span className="text-lg font-bold tabular-nums text-ink dark:text-white">{filtered.length}</span>
            {' '}of <span className="tabular-nums">{SCHEMES.length}</span> schemes shown
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line dark:border-line-dark py-16 text-center">
              <p className="text-ink-soft dark:text-slate-500">No schemes match your filters. Try widening your selection.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map(s => <SchemeCard key={s.name} s={s} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
