import { PMEGP_STATUS, PMFME_STATUS } from '@/lib/schemes'

// ─── Types ────────────────────────────────────────────────────────────────────

export type SchemeType = 'loan' | 'subsidy' | 'grant' | 'equity' | 'training' | 'incubation'
export type SchemeSector =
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

export const SCHEMES: Scheme[] = [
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
