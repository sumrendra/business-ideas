import { createClient } from '@sanity/client'
import { readFileSync, writeFileSync, mkdirSync, createReadStream } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

// ── Auth ──────────────────────────────────────────────────────────────────────

let authToken = process.env.SANITY_WRITE_TOKEN
if (!authToken) {
  try {
    const cliConfig = JSON.parse(readFileSync(join(process.env.HOME, '.config/sanity/config.json'), 'utf8'))
    authToken = cliConfig.authToken
  } catch {}
}
if (!authToken) authToken = process.env.SANITY_API_TOKEN
if (!authToken) {
  console.error('ERROR: No Sanity auth token. Set SANITY_WRITE_TOKEN in .env.local.')
  process.exit(1)
}

const client = createClient({
  projectId: '5p3rso81',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token: authToken,
  useCdn: false,
})

// ── PortableText helpers ──────────────────────────────────────────────────────

let _key = 0
const key = () => `k${++_key}`

const p     = (text) => ({ _type: 'block', _key: key(), style: 'normal',     markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const h2    = (text) => ({ _type: 'block', _key: key(), style: 'h2',         markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const h3    = (text) => ({ _type: 'block', _key: key(), style: 'h3',         markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const li    = (text) => ({ _type: 'block', _key: key(), style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const num   = (text) => ({ _type: 'block', _key: key(), style: 'normal', listItem: 'number', level: 1, markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const quote = (text) => ({ _type: 'block', _key: key(), style: 'blockquote', markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] })
const faq   = (question, answer) => ({ question, answer })

const pLink     = (...parts) => buildLinkParagraph(parts, '/business-ideas')
const pLinkPost = (...parts) => buildLinkParagraph(parts, '/blog')

function buildLinkParagraph(parts, prefix) {
  const markDefs = []
  const children = []
  for (const part of parts) {
    if (typeof part === 'string') {
      if (part) children.push({ _type: 'span', _key: key(), text: part, marks: [] })
    } else if (Array.isArray(part)) {
      for (const { text, slug } of part) {
        const mk = key()
        markDefs.push({ _key: mk, _type: 'link', href: `${prefix}/${slug}` })
        children.push({ _type: 'span', _key: key(), text, marks: [mk] })
      }
    }
  }
  return { _type: 'block', _key: key(), style: 'normal', markDefs, children }
}

// ── Cover image ───────────────────────────────────────────────────────────────

const coverImage = {
  query: 'india factory supplier invoice desk documents',
  fallbackQueries: ['indian manufacturer small business paperwork', 'india small business finance payment'],
  alt: 'An Indian MSME factory owner reviewing supplier invoices at a desk, with manufacturing equipment in the background',
}

// ── Post payload ──────────────────────────────────────────────────────────────

const post = {
  _type: 'post',
  title: "TReDS: How Indian MSME Suppliers Get Paid in 2 Days Instead of 90",
  slug: { _type: 'slug', current: 'treds-india-msme-invoice-discounting-guide' },
  excerpt: "Over 6 crore Indian MSME suppliers wait an average of 73 days to collect on approved invoices. TReDS, the government's invoice discounting platform, can cut that to 2 days — at interest rates set by your buyer's credit score, not yours. Here is how to actually use it.",
  category: 'Funding & Finance',
  tags: ['funding-finance', 'msme', 'working-capital', 'treds', 'invoice-discounting', 'operations', 'entrepreneurship', 'b2b'],
  reading_time: 14,
  featured: false,
  author: 'BusinessIdeas.live',
  published_at: new Date().toISOString(),
  seo_title: "TReDS India: MSME Invoice Discounting Guide 2026",
  seo_description: "TReDS prices invoice discounting on your buyer's credit rating, not yours. MSME suppliers to 250cr+ companies can get paid in 2 days. Full guide.",
  body: [

    // ── Opening (Pattern C: What just changed) ───────────────────────────────

    p("On March 31, 2025, the deadline expired for every Indian company with annual turnover above ₹250 crore to register on TReDS, the Trade Receivables Discounting System. The Ministry of MSME had issued this mandate in November 2024 — the latest in a string of regulatory interventions targeting India's long-running MSME payment crisis. As of that deadline, there were 135,093 MSME sellers registered across all TReDS platforms, against a universe of 6.3 crore registered MSMEs in India. That is a penetration rate of approximately 0.2%."),

    p("A mandate now exists. A platform exists. Adoption has barely moved. And the reason matters, because TReDS is not a complicated product — it is the most financially favourable invoice financing mechanism available to Indian MSME suppliers, pricing capital at 7-9% per annum based on your buyer's credit rating rather than your own. SIDBI's May 2025 study on MSME credit placed the total addressable credit gap in the sector at ₹30 lakh crore. TReDS does not solve all of that. But for the specific problem of a supplier waiting 73 days to collect on a confirmed invoice — which Recordent's June 2026 report found to be the national average — it is the most direct instrument available, and most of the suppliers who would benefit from it have never heard of it."),

    // ── Thesis ───────────────────────────────────────────────────────────────

    p("What most MSME suppliers do not know is that a government-regulated platform exists specifically to solve this. TReDS lets MSME sellers upload their approved invoices and receive payment from banks within one to two business days, at an interest rate determined not by the MSME's own creditworthiness but by the buyer's. A 10-person auto-parts supplier selling to Maruti Suzuki or Bharat Heavy Electricals can access capital at the same 7-9% annual rate available to those large corporates. That is fundamentally different from every other MSME loan product in India, where the small business's own weak credit profile sets the price."),

    p("In November 2024, the Ministry of MSME went further. Its notification dated November 7, 2024 made TReDS registration mandatory for every company under the Companies Act with annual turnover above ₹250 crore, and for every Central Public Sector Enterprise. The compliance deadline was March 31, 2025. As of early 2026, the TReDS system has facilitated over ₹3.47 lakh crore in invoice financing in a single year — up eight-fold from ₹40,000 crore in FY 2021-22, according to a PIB press release from July 2026. And yet, as of March 2025, only about 1.5 lakh of India's 6.3 crore registered MSMEs had ever uploaded a single invoice. Platform, mandate, adoption — the first two arrived. The third has not."),

    // ── H2: What TReDS Actually Does ─────────────────────────────────────────
    h2("What TReDS Actually Does"),

    p("TReDS is an RBI-authorised electronic marketplace for invoice discounting. The structure is simple: an MSME seller uploads a confirmed invoice to the platform; the buyer (a corporate that has registered as a buyer on the same platform) confirms the invoice is genuine and they owe the amount; financiers — banks and RBI-registered NBFCs — then bid to discount that invoice at a competitive interest rate; the MSME accepts a bid and receives the discounted amount in its bank account the next business day; the buyer pays the full invoice amount to the financier at the original maturity date, usually 30 to 90 days out."),

    p("There are five RBI-authorised TReDS platforms operating in India as of 2026. The three original exchanges are RXIL (Receivables Exchange of India Limited, backed by NSE and SIDBI), M1xchange (founded by Sundeep Mohindru in Gurugram, backed by Mayfield India, SIDBI Ventures, and Amazon), and Invoicemart (backed by Axis Bank and mjunction services). Two newer entrants, C2treds and DTX (the TReDS arm of Bengaluru-based KredX, founded by Manish Kumar), round out the field. RXIL is the market leader by registration, with over 44,000 MSMEs registered and ₹80,500 crore financed in FY25 alone. M1xchange has crossed ₹4 lakh crore in cumulative financing."),

    p("One critical practical constraint: the buyer and seller must be registered on the same platform. If your corporate customer has registered on RXIL and you sign up on M1xchange, the cross-platform transaction does not happen. Before registering anywhere, ask your buyer which platform they have joined — or which one they are actively using. The platform choice is your buyer's choice, not yours. This single fact trips up more MSME onboardings than any paperwork requirement."),

    pLinkPost("The broader cash-flow mechanics behind why these payment delays are so damaging — and the other tools beyond TReDS that address them — are covered in depth in ", [{ text: "the working capital trap guide for Indian SMBs", slug: "working-capital-trap-india-sme-cash-flow" }], "."),

    // ── H2: The Interest Rate That Inverts the Normal Logic ──────────────────
    h2("The Interest Rate That Inverts the Normal Logic"),

    p("Every bank loan that an MSME has ever applied for prices risk on the borrower's creditworthiness. No formal credit history, no CIBIL score, no collateral — higher rate, or no loan. This is the central reason why the MSME credit gap in India runs to roughly ₹30 lakh crore, according to SIDBI's May 2025 landmark study on the sector. The borrower's profile is the bottleneck."),

    p("TReDS breaks that logic entirely. The rate on a discounted invoice is set by the buyer's credit profile, not the seller's. When an MSME supplies to a large public sector company or a Fortune 500 India subsidiary, the financier on the TReDS platform knows that the ultimate payment obligation rests with that well-rated corporate. The MSME is not the credit risk. The buyer is. Banks on TReDS bid competitively against each other for the right to hold that high-quality receivable, and the winning rate is whatever the market will pay for the buyer's creditworthiness."),

    p("In practice, MSMEs supplying to investment-grade buyers — large CPSEs, public sector banks, Nifty 500 companies — have seen discount rates of 7% to 9% per annum on TReDS, according to platform operators and industry practitioners. Compare that to the 15% to 24% per annum that most MSMEs pay on working capital loans from scheduled commercial banks and NBFCs. For a supplier carrying ₹50 lakh in receivables at any given time and historically borrowing at 18% to bridge cash flow, the annual saving from TReDS can exceed ₹4 lakh — without any change in the underlying business."),

    quote("TReDS does not ask how creditworthy you are. It asks how creditworthy your buyer is. If you supply to Maruti or NTPC, their balance sheet becomes your borrowing rate."),

    pLink("The same buyer-creditworthiness dynamic applies to supply chain finance in manufacturing. Founders building in the ", [{ text: "contract electronics manufacturing space", slug: "contract-electronics-manufacturing-marketplace" }], " consistently report that upstream suppliers to large OEMs have far more financing options than those supplying to mid-market buyers — and TReDS is the most accessible route in that tier."),

    // ── H2: Who Is Legally Required to Be on TReDS ───────────────────────────
    h2("Who Is Legally Required to Be on TReDS — and Whether They Are"),

    p("The mandatory registration history matters, because it tells you which of your corporate customers you can pressure to join — and which ones have no legal obligation. The first mandate dates to November 2018, when the Ministry of MSME required all companies with turnover above ₹500 crore and all Central Public Sector Enterprises to register on TReDS platforms. Compliance was weak. The 2018 mandate applied to roughly 2,000 companies; a 2022 industry survey found that fewer than 800 had actually registered."),

    p("The November 7, 2024 notification changed the threshold. Companies under the Companies Act 2013 with annual turnover above ₹250 crore — not ₹500 crore — are now required to register. The Ministry estimates this brings in several thousand more corporates who were previously exempt. The compliance deadline was March 31, 2025. Each state's Registrar of Companies is the designated enforcement authority. Bharat Khera, Secretary of the Ministry of MSME, stated publicly in 2025 that TReDS transactions had grown four-fold and invoice value nine-fold over the preceding years — a trajectory the November 2024 mandate was intended to accelerate."),

    p("The June 2026 addition is the most significant for MSME government suppliers: a Ministry of MSME notification in June 2026 mandated that all Central Public Sector Enterprises procuring from MSMEs must settle invoices through TReDS. This covers every Indian defence PSU, every infrastructure CPSE, every public sector bank procurement function. For an MSME supplying BHEL, SAIL, ONGC, NTPC, or any state-owned entity, the buyer now has no legal cover for refusing TReDS registration."),

    p("The honest assessment is that compliance has not matched the mandate. Many ₹250 crore+ companies registered as required but have not actively onboarded their MSME supplier base or approved invoices on the platform. Registration and active use are different things. If your corporate buyer says they have registered on TReDS but cannot immediately tell you which platform or give you their buyer ID, that is a signal they registered to meet the deadline and have not set up operational workflows."),

    // ── H2: Section 43B(h) and the Tax Hook ──────────────────────────────────
    h2("Section 43B(h): The Tax Hook That Changes Your Buyer's Math"),

    p("From April 1, 2024, Section 43B(h) of the Income Tax Act has a direct bearing on how your corporate buyers think about payment timelines. The provision, inserted by the Finance Act 2023, requires that any amount owed to a registered micro or small enterprise be actually paid before the payer can claim it as a deductible expense. The window is 45 days if there is a written agreement setting a credit period, or 15 days if there is no agreement. Miss the window and the entire unpaid amount becomes a disallowed deduction in that assessment year."),

    p("For a large company in the 25% corporate tax bracket, every ₹1 crore unpaid to MSME suppliers beyond 45 days costs ₹25 lakh in additional tax — real money, not a theoretical risk. The Ministry of MSME noted in a 2026 annual report that this provision had measurably changed payment behaviour in organised sectors, particularly in FMCG, automotive, and pharmaceuticals, where corporate finance teams had implemented payment discipline processes to protect tax deductions."),

    p("What this means for you as an MSME supplier: when you register on TReDS and onboard a corporate buyer, you are not asking them a favour. You are asking them to use a mechanism that keeps their payments within the 43B(h) window. TReDS gives the finance team at your buyer an auditable, automated trail showing when each invoice was confirmed, when it was due, and when it was settled. That is a tax compliance tool for them, not just a financing tool for you. Frame the conversation accordingly."),

    // ── H2: How to Onboard on TReDS ──────────────────────────────────────────
    h2("How to Get Onboarded on TReDS in 2026"),

    p("The onboarding process has simplified considerably since 2022. For MSME sellers, the five steps below cover the full registration path on any of the three original platforms. DTX and C2treds have similar flows."),

    h3("Step 1: Confirm your Udyam registration"),

    p("TReDS is available only to businesses registered under the MSME Development Act — which in practice means you need an active Udyam certificate. If you registered your enterprise as a micro or small business on the Udyam portal (udyamregistration.gov.in) with your Aadhaar-linked PAN, you already have this. Medium enterprises — turnover above ₹50 crore — are eligible for TReDS but not for the MSMED Act's delayed-payment protections. Confirm your classification before registering."),

    h3("Step 2: Choose the platform your buyer uses"),

    p("Contact your corporate buyer's accounts payable team and ask which TReDS platform they are registered on. If they have not registered — even if they are legally required to — you have a concrete tax argument: Section 43B(h) disallows tax deductions on every MSME invoice paid beyond 45 days, and TReDS registration resolves that exposure cleanly. Most corporate finance teams respond to tax risk faster than they respond to supplier payment requests."),

    h3("Step 3: Register as a seller on the chosen platform"),

    p("RXIL, M1xchange, and Invoicemart all support digital onboarding with KYC. Required documents are consistent across platforms: Udyam certificate, PAN, GST registration certificate, bank account details, cancelled cheque, and your most recent two years of audited financials (or ITR for smaller firms). Onboarding is typically completed within five to seven working days after document submission. RXIL charges a nominal registration fee and an annual renewal fee; the fee schedule varies and is published on each platform's website. The interest cost of discounting is deducted from the invoice amount at the time of payment — the MSME receives the face value minus the discount rate applied to the remaining days."),

    h3("Step 4: Get your buyer to confirm invoices on the platform"),

    p("Once registered, you upload an invoice to the platform and your buyer's registered representative receives a notification to confirm it. The confirmation step is where most onboardings stall. The person who registered the company on TReDS and the person handling invoice approvals are often different — sometimes they do not know who the other is. Identify the specific accounts payable contact at your buyer who will handle TReDS confirmations, and establish a workflow before you upload your first invoice. A single confirmed invoice, end-to-end, is the proof of concept that makes subsequent transactions mechanical."),

    h3("Step 5: Accept a financier bid and receive payment"),

    p("After your buyer confirms an invoice, it appears on the marketplace visible to all registered financiers. Banks and NBFCs submit bids stating the discount rate they will apply. You can see all bids and accept the lowest rate. Payment reaches your designated bank account the next business day — T+1 — after bid acceptance. The financier then collects the full invoice amount from your buyer on the original maturity date. Your only ongoing obligation is ensuring your buyer completes their side of the confirmation within the platform's window."),

    pLink("MSME founders building manufacturing or component-supply businesses — from ", [{ text: "packaging procurement platforms for SMEs", slug: "packaging-design-procurement-platform-smes" }], " to precision components — consistently report that the first TReDS transaction is the hardest and all subsequent ones take under 30 minutes of active time."),

    // ── H2: When TReDS Does Not Work ─────────────────────────────────────────
    h2("When TReDS Does Not Work For Your Business"),

    p("TReDS has real limitations and knowing them upfront saves you months of frustration."),

    p("The first limitation is buyer coverage. TReDS is only useful for invoices from buyers who are themselves registered on the platform. If your corporate customer is a mid-sized private firm with ₹80 crore turnover — well below the ₹250 crore threshold — there is no legal pressure on them to register, and no practical mechanism to get them onto TReDS. Most MSME suppliers have a mix of buyers: a few large ones above ₹250 crore and many smaller ones below. TReDS addresses only the large-buyer portion of your receivables."),

    p("The second limitation is invoice formality. TReDS requires GST-compliant, formally issued invoices. If you supply services on purchase orders with no formal invoice, or if your buyer has delayed confirming the invoice in their own system, you cannot upload it. Many MSME supplier relationships — particularly in construction, services, and small-scale manufacturing — still run on verbal agreements and informal billing. TReDS cannot discount an invoice that does not exist in a confirmable form."),

    p("The third limitation is buyer activation. The November 2024 mandate brought thousands of companies onto the registration rolls. It did not force them to actually confirm and approve MSME invoices through the platform. A buyer who has registered but not operationalised TReDS is functionally useless to you. The gap between registration and active use is the central adoption problem — and it is one the MSME Ministry has not yet solved."),

    quote("Registering on TReDS and using TReDS are two different things. Many ₹250 crore companies registered by March 2025 to avoid compliance risk and have not approved a single supplier invoice since."),

    // ── H2: What to Do If TReDS Is Not Available to You ─────────────────────
    h2("What to Try If TReDS Is Not Available to You"),

    p("For MSME suppliers whose buyers fall below the ₹250 crore threshold or have not operationalised TReDS, three alternatives are worth evaluating."),

    p("Invoice discounting NBFCs and fintech platforms offer similar economics to TReDS but without the buyer registration requirement. KredX (through its DTX arm), Clear Finance, and Cashflo offer invoice discounting for trade receivables where the MSME can apply without the buyer being on a formal platform. The tradeoff is that rates are higher — typically 12% to 18% per annum rather than 7% to 9% — because the platform is taking a risk on the buyer's creditworthiness without an institutional guarantee. These platforms work well when your buyers are smaller but have strong payment histories and you have documentation to show it."),

    p("Dynamic discounting is a second lever. If your corporate buyer has a treasury surplus but no formal TReDS onboarding, you can negotiate directly: offer a 1.5% to 2% discount on the invoice value in exchange for payment within 10 to 15 days instead of 90. That annualises to roughly 6% to 8% — cheaper than any working capital loan and entirely within the buyer's existing cash management. Credflow, the Mumbai-based B2B receivables platform built by Kunal Aggarwal, automates this negotiation between buyers and suppliers and has documented consistent early-payment acceptance rates above 60% when the offer is properly structured."),

    p("MUDRA loans under the Pradhan Mantri MUDRA Yojana remain the last-resort instrument for MSMEs that cannot access either TReDS or discounting platforms. Kishor and Tarun category loans (₹50,000 to ₹10 lakh and ₹10 lakh to ₹50 lakh respectively) are available through scheduled commercial banks with Udyam registration as the primary eligibility criterion and no collateral requirement. The Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE) provides cover for these loans, allowing banks to approve them without asking for property as security. The rate — typically 9% to 14% — is higher than TReDS but accessible to businesses with no large formal buyers."),

    pLink("For MSME founders managing the financial operations of a small manufacturing or trading business, the ", [{ text: "MSME GST filing automation idea", slug: "msme-gst-filing-automation" }], " captures the adjacent pain point: once your invoice discounting is set up and working, the next bottleneck is usually the GST reconciliation and ITC management that sits upstream of every invoice you raise."),

    // ── H2: Where to Start This Quarter ──────────────────────────────────────
    h2("Where to Start This Quarter"),

    p("The sequence that works is narrow and specific. First: identify all corporate buyers in your current customer list with annual turnover above ₹250 crore. Run a quick search on the Ministry of Corporate Affairs (MCA21) portal for each — turnover is in their annual filings. For CPSEs, every one of them is now mandated. Second: for each qualifying buyer, ask your accounts payable contact which TReDS platform they are registered on and whether they have confirmed any MSME invoices on it. The answer reveals whether you are dealing with real adoption or compliance-only registration. Third: register on the platform your largest buyer is actually using, upload one invoice, see the full cycle end to end. The first transaction demystifies a system that looks complex from the outside."),

    pLinkPost("For founders who supply to Central Government and PSU buyers and have not yet explored the Government e-Marketplace, ", [{ text: "the GeM portal guide for MSME sellers", slug: "gem-portal-india-msme-seller-operations-guide" }], " covers how government procurement digitisation and TReDS overlap — once you are a registered GeM seller, your CPSE buyers are already in a TReDS-eligible relationship with you."),

    pLinkPost("The structural reason why Indian MSMEs stay undercapitalised despite being profitable — and how payment timing is one of three systemic constraints on MSME growth — is examined in ", [{ text: "the missing middle: why Indian businesses stay small", slug: "missing-middle-india-msme-why-businesses-stay-small" }], "."),

    p("Last updated: December 2026"),

  ],
  faqs: [
    faq(
      "What is TReDS and who can use it?",
      "TReDS (Trade Receivables Discounting System) is an RBI-regulated platform where MSME sellers upload confirmed invoices and receive payment from banks within one to two business days. Only businesses with Udyam registration (micro, small, or medium enterprises) can register as sellers. The five authorised platforms are RXIL, M1xchange, Invoicemart, C2treds, and DTX. The buyer (your corporate customer) must also be registered on the same platform."
    ),
    faq(
      "Which companies are legally required to register on TReDS?",
      "Under the Ministry of MSME notification dated November 7, 2024, all companies registered under the Companies Act 2013 with annual turnover above ₹250 crore must register on TReDS. All Central Public Sector Enterprises (CPSEs) are separately mandated and, since June 2026, are specifically required to settle MSME invoices through TReDS. The Registrar of Companies in each state is the enforcement authority. The compliance deadline was March 31, 2025."
    ),
    faq(
      "What interest rate does TReDS charge MSME suppliers?",
      "TReDS discount rates are set by competitive bidding among registered financiers (banks and NBFCs) and are based on the buyer's creditworthiness, not the seller's. MSME suppliers to investment-grade buyers — large CPSEs, PSU banks, Nifty 500 companies — have seen rates of 7% to 9% per annum. This is significantly lower than the 15% to 24% most MSMEs pay on conventional working capital loans. The rate varies with buyer credit quality, invoice tenor, and market conditions."
    ),
    faq(
      "What documents does an MSME need to register on TReDS?",
      "Standard requirements across platforms include: Udyam registration certificate, PAN card, GST registration certificate, bank account details with cancelled cheque, and two years of audited financials or ITR. RXIL and M1xchange both support fully digital onboarding. The process typically takes five to seven working days after document submission. Some platforms charge a one-time registration fee and annual renewal fee — check each platform's current schedule."
    ),
    faq(
      "What if my buyer has not registered on TReDS?",
      "If your buyer is below the ₹250 crore turnover threshold and not legally required to register, your options are: invoice discounting NBFCs and fintechs (KredX DTX, Clear Finance, Cashflo) that do not require buyer registration but charge higher rates; direct dynamic discounting offers (1.5-2% discount for early payment, negotiated bilaterally); or MUDRA loans under Pradhan Mantri MUDRA Yojana for collateral-free working capital up to ₹50 lakh. For buyers above ₹250 crore who have registered but not operationalised TReDS, cite Section 43B(h) — the tax deduction they lose on every MSME invoice paid beyond 45 days."
    ),
    faq(
      "Can I use TReDS for invoices to multiple buyers simultaneously?",
      "Yes, but you need to register on whichever platform each buyer is using. If your three large buyers are on RXIL, M1xchange, and Invoicemart respectively, you need three separate registrations. The platforms do not cross-match. Each registration is independent. In practice, most MSME suppliers with multiple large buyers find that one or two platforms cover the majority of their eligible invoice volume."
    ),
  ],
}

// ── Helpers: image fetch + upload ─────────────────────────────────────────────

async function unsplashSearch(query, accessKey) {
  const u = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=10&orientation=landscape`
  const res = await fetch(u, { headers: { Authorization: `Client-ID ${accessKey}` } })
  if (!res.ok) throw new Error(`Unsplash search failed (${res.status}) for query "${query}"`)
  const data = await res.json()
  return data.results || []
}

async function resolveImageUrl(cfg) {
  if (cfg.url && !cfg.url.startsWith('__')) return { url: cfg.url, source: 'direct' }
  if (cfg.query) {
    const k = process.env.UNSPLASH_ACCESS_KEY
    if (!k) throw new Error('coverImage.query set but UNSPLASH_ACCESS_KEY missing in env')

    const queries = [cfg.query, ...(cfg.fallbackQueries || []), 'india business', 'small business']
    let pick = null
    let triedQuery = null
    for (const q of queries) {
      const results = await unsplashSearch(q, k)
      if (results.length > 0) {
        pick = results[Math.floor(Math.random() * Math.min(5, results.length))]
        triedQuery = q
        break
      }
    }
    if (!pick) throw new Error(`No photos found for any of: ${queries.join(' | ')}`)
    return { url: `${pick.urls.raw}&w=1600&q=80&fm=jpg`, source: `unsplash-api(${triedQuery})`, credit: pick.user?.name }
  }
  throw new Error('coverImage requires either .url or .query')
}

async function downloadImage(url, filepath) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; bi-blog-writer/1.0)' },
    redirect: 'follow',
  })
  if (!res.ok) throw new Error(`Download failed: ${url} → HTTP ${res.status}`)
  writeFileSync(filepath, Buffer.from(await res.arrayBuffer()))
}

async function uploadCoverImage() {
  const resolved = await resolveImageUrl(coverImage)
  const tmpDir = join(tmpdir(), 'bi-blog-images')
  mkdirSync(tmpDir, { recursive: true })
  const tmpFile = join(tmpDir, `${post.slug.current}.jpg`)

  console.log(`  ↓ Cover image: ${resolved.source}${resolved.credit ? ` (by ${resolved.credit})` : ''}`)
  await downloadImage(resolved.url, tmpFile)

  console.log(`  ↑ Uploading cover to Sanity...`)
  const asset = await client.assets.upload('image', createReadStream(tmpFile), {
    filename: `${post.slug.current}.jpg`,
    contentType: 'image/jpeg',
  })
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: asset._id },
    alt: coverImage.alt,
  }
}

// ── Publish ───────────────────────────────────────────────────────────────────

async function publish() {
  const existing = await client.fetch('*[_type == "post" && slug.current == $s][0]{_id}', { s: post.slug.current })
  if (existing) {
    console.error(`SKIP: post with slug "${post.slug.current}" already exists (${existing._id})`)
    process.exit(1)
  }
  post.cover_image = await uploadCoverImage()
  const created = await client.create(post)
  console.log(`✓ Published: ${post.title}`)
  console.log(`  _id: ${created._id}`)
  console.log(`  URL: https://businessideas.live/blog/${post.slug.current}`)
}

publish().catch((err) => { console.error('ERROR:', err.message); process.exit(1) })
