// Category landing pages under /business-ideas/<slug>. Used by the page and the sitemap.

// Maps Sanity industry value → category page slug (for internal linking)
export const INDUSTRY_SLUG: Record<string, string> = {
  'SaaS':                    'saas',
  'E-commerce':              'ecommerce',
  'Health & Wellness':       'health',
  'EdTech':                  'edtech',
  'FinTech':                 'fintech',
  'Local Services':          'local-services',
  'Climate / Sustainability':'climate',
  'AI / ML':                 'ai-ml',
  'manufacturing':           'manufacturing',
  'agritech':                'agritech',
}

// ── Programmatic SEO category definitions ─────────────────────────────────────
export interface CategoryConfig {
  title: string
  h1: string
  description: string
  intro: string
  industry?: string
  budget?: string
  difficulty?: string
  faqs: { q: string; a: string }[]
  related: string[]   // other category slugs to cross-link
}

export const SEO_CATEGORIES: Record<string, CategoryConfig> = {
  'saas': {
    title: 'SaaS Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'SaaS Business Ideas in India (2026)',
    description: 'Discover profitable SaaS business ideas for the Indian market with estimated revenue, setup costs and step-by-step launch guides.',
    intro: 'India\'s SaaS market is growing at 25% CAGR and is expected to reach $50 billion by 2030. Whether you\'re a developer, domain expert, or operator, there has never been a better time to build a software business for Indian SMEs, enterprises, or consumers.',
    industry: 'SaaS',
    faqs: [
      { q: 'What are the best SaaS business ideas in India?', a: 'Top SaaS ideas in India include GST filing tools, HR management for SMEs, vernacular content platforms, and farm-to-market agri-tech software — all solving uniquely Indian problems with recurring revenue models.' },
      { q: 'How much investment is needed to start a SaaS business in India?', a: 'Most SaaS businesses can be started with ₹2–10 lakh covering cloud hosting, development tools, and initial marketing. Many successful Indian SaaS companies started with under ₹5 lakh.' },
      { q: 'Can a non-technical founder start a SaaS business in India?', a: 'Yes. No-code tools like Bubble, Glide, and Webflow allow non-technical founders to build and launch SaaS products. Alternatively, hiring a technical co-founder or agency is common.' },
    ],
    related: ['ai-ml', 'edtech', 'fintech', 'for-beginners'],
  },
  'ecommerce': {
    title: 'E-commerce Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'E-commerce Business Ideas in India (2026)',
    description: 'Explore e-commerce business ideas for India, from niche D2C brands to marketplace selling, with estimated margins, setup costs and launch steps.',
    intro: 'India\'s e-commerce market is projected to reach $300 billion by 2030, driven by 800 million internet users and growing tier-2 and tier-3 city adoption. From selling on Meesho and Amazon to building your own D2C brand, the opportunity is massive.',
    industry: 'E-commerce',
    faqs: [
      { q: 'What are the best e-commerce business ideas in India?', a: 'High-potential e-commerce ideas include D2C ethnic wear, organic food products, regional handicrafts on global marketplaces, and private-label personal care — all with 40–60% gross margins.' },
      { q: 'How do I start an e-commerce business in India with low investment?', a: 'Start by reselling on Meesho or Flipkart with zero inventory (dropshipping model). Then graduate to your own private-label product once you validate demand. Initial investment can be under ₹50,000.' },
      { q: 'Is GST required for e-commerce in India?', a: 'Yes. GST registration is mandatory for all e-commerce sellers in India, regardless of turnover threshold. You\'ll also need a PAN card and bank account.' },
    ],
    related: ['local-services', 'under-1-lakh', 'for-beginners'],
  },
  'health': {
    title: 'Health & Wellness Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'Health & Wellness Business Ideas in India (2026)',
    description: 'Find profitable health and wellness business ideas in India — from fitness studios to Ayurveda products, online nutrition consulting, and mental health platforms.',
    intro: 'India\'s health and wellness market is a ₹4.5 lakh crore opportunity growing at 12% annually. Post-pandemic health awareness, rising disposable incomes, and digital health adoption have created multiple entry points for entrepreneurs.',
    industry: 'Health & Wellness',
    faqs: [
      { q: 'What are the best health business ideas in India?', a: 'Top health business ideas include home physiotherapy services, Ayurvedic supplement D2C brands, corporate wellness programs, mental health apps in regional languages, and diet consultation services.' },
      { q: 'Do I need a medical degree to start a health business in India?', a: 'Not necessarily. Many health businesses like yoga studios, wellness consulting, supplement sales, and health tech platforms don\'t require medical degrees. However, clinical services do require proper licensing.' },
      { q: 'How profitable is the wellness business in India?', a: 'Wellness businesses typically achieve 40–70% gross margins. A home-based nutrition consulting practice can generate ₹1–3L/month within 6 months with minimal investment.' },
    ],
    related: ['local-services', 'under-1-lakh', 'edtech'],
  },
  'edtech': {
    title: 'EdTech Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'EdTech Business Ideas in India (2026)',
    description: 'Discover India\'s hottest EdTech business opportunities — from online tutoring platforms to skill development courses, with setup costs and revenue models.',
    intro: 'India has the world\'s largest 5–24 year old population and a $4 billion EdTech market growing at 39% CAGR. With 250 million students and severe shortage of quality teachers in tier-2/3 cities, education businesses have enormous demand.',
    industry: 'EdTech',
    faqs: [
      { q: 'What are the best EdTech business ideas in India?', a: 'High-demand EdTech businesses include UPSC/SSC coaching online, coding bootcamps for rural students, vernacular skill courses, school management SaaS, and exam preparation platforms for competitive exams.' },
      { q: 'How do I start an online tutoring business in India?', a: 'Start by teaching 5–10 students on Zoom or Google Meet. Use Teachable or Thinkific to host recorded courses. Build an audience on YouTube first for free. Initial investment under ₹20,000.' },
      { q: 'Is EdTech profitable in India?', a: 'EdTech has 60–80% gross margins on digital products and 40–60% on live classes. A solo tutor running online classes can earn ₹80,000–₹2L/month with 30–50 students.' },
    ],
    related: ['saas', 'health', 'for-beginners'],
  },
  'fintech': {
    title: 'FinTech Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'FinTech Business Ideas in India (2026)',
    description: 'Explore India\'s booming FinTech sector — from insurance distribution to credit scoring, micro-investment platforms, and rural banking solutions.',
    intro: 'India processes 40% of global real-time digital payments and has 190 million unbanked adults. The combination of UPI infrastructure, SEBI regulations, and massive underserved population makes FinTech one of the highest-opportunity sectors.',
    industry: 'FinTech',
    faqs: [
      { q: 'What FinTech business can I start in India?', a: 'Accessible FinTech businesses include insurance POSP agency, mutual fund distribution (ARN holder), chartered accountant firm, GST filing service, and financial literacy platform for tier-2 cities.' },
      { q: 'Do I need RBI licence to start a FinTech in India?', a: 'For distribution/advisory businesses like insurance POSP or mutual fund distribution, you need IRDAI or AMFI registration respectively — not an RBI licence. Full payment businesses require separate licensing.' },
      { q: 'How much can I earn from a FinTech business in India?', a: 'A mutual fund distribution business earns 0.5–1% of AUM annually. With ₹10 crore in AUM, that\'s ₹5–10L/year in passive income. Building to that level typically takes 2–3 years.' },
    ],
    related: ['saas', 'for-beginners', 'medium-investment'],
  },
  'local-services': {
    title: 'Local Services Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'Local Services Business Ideas in India (2026)',
    description: 'Find the best local services business ideas in India — from home maintenance to food delivery, event management, and hyperlocal delivery businesses.',
    intro: 'Service businesses are the fastest path to cash in India. With no inventory risk, minimal capital, and immediate local demand, a skilled service provider can be profitable within weeks. India\'s service sector accounts for 55% of GDP and continues to grow.',
    industry: 'Local Services',
    faqs: [
      { q: 'What are the best local service businesses in India?', a: 'Top local service businesses include home cleaning services, tiffin/meal subscription, AC and appliance repair, event photography, pet care, and beauty services — all with quick payback periods.' },
      { q: 'Can I run a local services business without office space?', a: 'Yes. Most local service businesses are operated from home. You go to the customer. Initial setup costs can be under ₹50,000 for tools and marketing.' },
      { q: 'How do I get first customers for my local service business?', a: 'List on JustDial, Urban Company, Sulekha, and local Facebook groups. Offer a discounted trial for first 5 customers and ask for reviews. Word of mouth builds fast in local markets.' },
    ],
    related: ['under-1-lakh', 'for-beginners', 'health'],
  },
  'climate': {
    title: 'Sustainable Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'Climate & Sustainability Business Ideas in India (2026)',
    description: 'Discover green business opportunities in India — from solar installation to EV charging, waste management, organic farming, and sustainable packaging.',
    intro: 'India has committed to net-zero by 2070 and is the world\'s third largest renewable energy market. Government subsidies, rising energy costs, and corporate ESG mandates have created a massive window for sustainability entrepreneurs.',
    industry: 'Climate / Sustainability',
    faqs: [
      { q: 'What are the best green business ideas in India?', a: 'Top sustainability businesses include solar panel installation, EV charging station, organic vermicompost, e-waste recycling, sustainable packaging supply, and carbon credit consultancy.' },
      { q: 'Are there government subsidies for green businesses in India?', a: 'Yes, but most do not go straight to a new business. PM Surya Ghar gives households a subsidy for rooftop solar, which creates work for installers. PM E-DRIVE supports public EV charging through government bodies, so a private operator has to win their tender. PMEGP gives a 15–35% subsidy to new units, but new applications are paused for now.' },
      { q: 'Is solar installation a profitable business in India?', a: 'Solar installation earns 20–30% on hardware and 60–70% on Annual Maintenance Contracts. A 3-person team can install 2–3 systems per month, generating ₹1.5–3L/month gross.' },
    ],
    related: ['local-services', 'medium-investment', 'for-beginners'],
  },
  'ai-ml': {
    title: 'AI Business Ideas in India 2026 | BusinessIdeas.live',
    h1: 'AI & Machine Learning Business Ideas in India (2026)',
    description: 'Explore profitable AI business ideas for India — from building AI agents for SMEs to computer vision, vernacular NLP tools, and AI consulting services.',
    intro: 'India has 5 million AI/ML professionals — the second largest talent pool globally — yet 90% of Indian SMEs haven\'t adopted any AI tools. This gap between talent availability and business adoption represents one of the biggest entrepreneurial opportunities of the decade.',
    industry: 'AI / ML',
    faqs: [
      { q: 'What AI business can I start in India?', a: 'Practical AI businesses include AI chatbot setup for Indian SMEs, invoice and document digitisation for CA firms, AI-powered call center tools, vernacular voice assistants, and WhatsApp automation for local businesses.' },
      { q: 'Do I need to know coding to start an AI business?', a: 'Not necessarily. Many AI tools like ChatGPT, Claude, and Zapier allow non-coders to build AI workflows and sell them as services. Technical knowledge helps but isn\'t a prerequisite.' },
      { q: 'How much can an AI consultant earn in India?', a: 'AI consultants in India charge ₹50,000–₹2L per project and ₹1–3L/month on retainer. Enterprise AI projects can be worth ₹20–50L. Demand is outpacing supply significantly.' },
    ],
    related: ['saas', 'edtech', 'medium-investment'],
  },
  'manufacturing': {
    title: 'Manufacturing Business Ideas in India: Costs and Margins | BusinessIdeas.live',
    h1: 'Manufacturing Business Ideas in India',
    description: 'Small manufacturing business ideas in India, from packaging to construction and safety products. Compare estimated setup costs, margins and break-even time.',
    intro: 'Many of these products are simple, and other businesses buy them again and again. Some are mostly imported today. The usual starting budget is ₹10 lakh to ₹50 lakh. Before you buy a machine, get price quotes from three buyers and check whether the product needs BIS certification.',
    industry: 'manufacturing',
    faqs: [
      { q: 'Which manufacturing business can I start with ₹10 lakh?', a: 'Concrete cover blocks and paper edge protectors both have an estimated setup cost starting at about ₹8 lakh. The real cost depends on the machine, your shed and the electricity connection, so ask for written quotes first.' },
      { q: 'Do I need BIS certification to manufacture in India?', a: 'Only for products covered by a Quality Control Order. Some orders exempt very small makers, but the limits differ. Check the BIS website for your exact product before you order machinery.' },
      { q: 'Is there a government subsidy for small manufacturers?', a: 'PMEGP gives 15–35% of project cost for projects of up to ₹50 lakh in manufacturing, but new applications are paused for now. States also have their own capital subsidies. Banks can lend without collateral under the CGTMSE guarantee.' },
      { q: 'How long does a small factory take to break even?', a: 'Our estimates for manufacturing ideas mostly fall between 8 months and 2 years. Late payments can stretch this, so keep enough working capital for at least three months of raw material and wages.' },
    ],
    related: ['medium-investment', 'climate', 'agritech'],
  },
  'agritech': {
    title: 'Agriculture Business Ideas in India: Farming and Food | BusinessIdeas.live',
    h1: 'Agriculture and Agritech Business Ideas in India',
    description: 'Agriculture business ideas in India, from insect farming and nurseries to spice and honey brands and farm software. Compare estimated costs and margins.',
    intro: 'These ideas fall into three groups: growing or raising something, turning farm produce into a brand, and selling a service or software to farmers. Start with the one closest to land, farmers or buyers you already know. Season and location change the numbers, so treat every figure as a starting point.',
    industry: 'agritech',
    faqs: [
      { q: 'Which agriculture business can I start without owning land?', a: 'Spice, honey and millet brands buy from farmers, so you do not need a farm. Services such as drone spraying and software for farmer groups do not need land either.' },
      { q: 'Do I need a licence for an agriculture business?', a: 'It depends on what you sell. Food products need FSSAI registration or a licence. Selling seeds, fertilisers or pesticides needs its own licence, so ask your state agriculture department. Drone operators must follow DGCA rules.' },
      { q: 'What support is there for food processing?', a: 'PMFME supports small food processing units. The last extension we could confirm ran to September 2026, so check that applications are open. Your state horticulture or agriculture department may have its own schemes.' },
      { q: 'How do I test an agriculture idea before investing?', a: 'Run it for one season or one small batch. Record what you spent, what was lost and the price you received. Speak to buyers before you plant or produce, not after.' },
    ],
    related: ['under-1-lakh', 'climate', 'manufacturing'],
  },
  'under-1-lakh': {
    title: 'Business Ideas Under 1 Lakh in India 2026 | BusinessIdeas.live',
    h1: 'Business Ideas Under ₹1 Lakh in India (2026)',
    description: 'Start a business in India with under ₹1 lakh. Compare low investment business ideas with estimated setup costs and earning potential.',
    intro: 'You don\'t need a large budget to start a successful business in India. These ideas have an estimated setup cost under ₹1 lakh. Use the figures as a starting point and check local prices before you commit.',
    budget: 'under_1l',
    faqs: [
      { q: 'Which business can I start in India with ₹50,000 or less?', a: 'Service businesses like home cleaning, tiffin service, tutoring, freelance content writing, and social media management can all be started for under ₹50,000. These require skills and time more than capital.' },
      { q: 'What is the most profitable business under 1 lakh in India?', a: 'High-ROI businesses under ₹1L include online tutoring (90%+ margin), social media management (85% margin), and home-based tiffin service (60–70% margin). All can generate ₹30,000–₹1L/month.' },
      { q: 'Can I start a business at home with under ₹1 lakh?', a: 'Yes. Home-based businesses like meal prep, handicrafts, beauty services, online coaching, and reselling on Meesho can all be started from home with under ₹1 lakh in investment.' },
    ],
    related: ['for-beginners', 'local-services', 'ecommerce'],
  },
  'low-investment': {
    title: 'Low Investment Business Ideas India 2026 (₹1L–₹10L) | BusinessIdeas.live',
    h1: 'Low Investment Business Ideas in India ₹1L–₹10L (2026)',
    description: 'Discover business ideas in India requiring ₹1 lakh to ₹10 lakh. See estimated costs, break-even timelines and first steps.',
    intro: 'The ₹1L–₹10L investment bracket is the sweet spot for first-time Indian entrepreneurs — enough capital to build a real operation, but small enough to validate before committing more. These businesses can achieve break-even in 3–8 months.',
    budget: '1l_10l',
    faqs: [
      { q: 'What business can I start with ₹5 lakh in India?', a: 'With ₹5 lakh, you can start a small food manufacturing unit, an educational franchise, a digital marketing agency, a mobile repair shop, or a small clothing brand. Many achieve ROI within 12–18 months.' },
      { q: 'Which low investment business is most profitable in India?', a: 'Digital services (marketing agencies, freelancing), education, and food service businesses consistently deliver the highest ROI per rupee invested, with gross margins of 50–80%.' },
      { q: 'How do I fund a ₹5–10 lakh business in India?', a: 'Options include personal savings, family, MUDRA Loan (collateral-free up to ₹10L), or a small personal loan. PMEGP gives a subsidy of 15–35% of project cost, but new applications are paused for now. Most lenders require a simple business plan.' },
    ],
    related: ['under-1-lakh', 'local-services', 'ecommerce'],
  },
  'medium-investment': {
    title: 'Business Ideas ₹10L–₹50L Investment India 2026 | BusinessIdeas.live',
    h1: 'Business Ideas Requiring ₹10 Lakh–₹50 Lakh Investment (India 2026)',
    description: 'Explore serious business opportunities in India for ₹10–50 lakh investment — manufacturing, tech, services, and retail with detailed financial breakdowns.',
    intro: 'Businesses in the ₹10–50 lakh bracket can build real defensible operations with systems, staff, and brand presence. These are typically the entry point for scalable businesses that can grow to crores in revenue.',
    budget: '10l_50l',
    faqs: [
      { q: 'What business can I start with ₹20 lakh in India?', a: 'With ₹20 lakh, you can open a cloud kitchen, start a solar installation business, launch a franchise outlet, set up a small manufacturing unit, or build a tech product (SaaS/app). Break-even is typically 12–24 months.' },
      { q: 'How do I get funding for a ₹10–50 lakh business in India?', a: 'CGTMSE guarantees collateral-free bank loans up to ₹10 Cr. MUDRA Tarun covers up to ₹10L, and Tarun Plus up to ₹20L if you have already repaid a Tarun loan. Angel investors and seed funds are options for tech businesses. Stand-Up India offers ₹10L–₹1Cr for SC/ST and women.' },
      { q: 'Is ₹50 lakh enough to start a manufacturing business in India?', a: 'Yes for small-scale manufacturing. PMEGP supports projects up to ₹50L in manufacturing with 15–35% subsidy, but new applications are paused for now. Sectors like food processing, garments, and home products are well-suited to this budget.' },
    ],
    related: ['low-investment', 'climate', 'fintech'],
  },
  'for-beginners': {
    title: 'Business Ideas for Beginners in India 2026 | BusinessIdeas.live',
    h1: 'Business Ideas for Beginners in India (2026)',
    description: 'Start your entrepreneurial journey with these beginner-friendly business ideas in India — no prior experience needed, with step-by-step launch guidance.',
    intro: 'Starting your first business doesn\'t require years of experience. These ideas have been selected for their low learning curve, quick path to first revenue, and forgiving economics — perfect for first-time entrepreneurs in India.',
    difficulty: 'beginner',
    faqs: [
      { q: 'Which is the easiest business to start in India for beginners?', a: 'Easiest businesses for beginners include reselling on Meesho, home tiffin service, tutoring, social media management, and content writing — all require minimal skills and can start generating income within weeks.' },
      { q: 'How do I start a business in India with no experience?', a: 'Start with a service business using skills you already have. Take one small paid project first before scaling. Focus on your first 10 customers before thinking about growth. Fail fast, learn faster.' },
      { q: 'What are good first-time business ideas in India for students?', a: 'Students can start with tutoring, content creation, social media management, photography, or freelance graphic design — all can run alongside college with flexible hours and zero capital investment.' },
    ],
    related: ['under-1-lakh', 'local-services', 'health'],
  },
}
