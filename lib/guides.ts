/**
 * The guides at /blogs/[slug]. Each serves one kind of reader, with ideas chosen by
 * hand. Costs and margins shown next to an idea are read from that idea's own page.
 *
 * Fourteen older pages that overlapped with these or with the category pages now
 * redirect; the list is in retired-pages.json and is applied in next.config.mjs.
 * Menu names are in guide-links.json, so menus don't load this text. A new guide
 * needs an entry in both files.
 */
import retired from './retired-pages.json'

export interface Guide {
  title: string
  h1: string
  description: string
  intro: string
  groups: { heading: string; note: string; slugs: string[] }[]
  checks: { heading: string; text: string }[]
  faqs: { q: string; a: string }[]
  /** Category pages to read next (keys of SEO_CATEGORIES). */
  related: string[]
}

export const GUIDES: Record<string, Guide> = {
  'best-business-ideas-india': {
    title: 'Best Business Ideas in India, by Budget',
    h1: 'Best Business Ideas in India',
    description: 'Business ideas in India grouped by budget, from under ₹1 lakh to ₹50 lakh. Compare estimated setup costs and margins, then choose one to check locally.',
    intro: 'The best business for you depends on your money, your skills and what people near you already pay for. This list is grouped by budget, so you can start with what you can afford. The figures are estimates, so check local prices before you decide.',
    groups: [
      { heading: 'Under ₹1 lakh', note: 'You sell your time and skill first, and spend on equipment later.', slugs: ['home-tiffin-meal-subscription-service', 'school-hostel-tiffin-aggregator', 'ai-powered-social-media-content-agency', 'ai-powered-resume-linkedin-profile-writing-service', 'online-pet-training-platform'] },
      { heading: '₹1 lakh to ₹10 lakh', note: 'Enough for tools, a first hire or a small batch of stock.', slugs: ['online-nutrition-diet-consultation', 'water-tank-cleaning-service', 'car-wash-detailing-on-demand', 'document-pickup-govt-service-assistance', 'black-soldier-fly-insect-farming', 'hyperlocal-senior-care-companionship-services'] },
      { heading: '₹10 lakh to ₹50 lakh', note: 'These need machines, vehicles or a team, so test demand before you spend.', slugs: ['solar-panel-installation-maintenance-business', 'paper-edge-protector-angle-board', 'rebar-cover-block-manufacturing', 'home-deep-cleaning-service', 'organic-waste-composting-service', 'msme-gst-filing-automation'] },
    ],
    checks: [
      { heading: 'Talk to ten possible customers', text: 'Ask what they use now, what they pay and what annoys them. If nobody will pay for a small trial, change the idea before you spend more.' },
      { heading: 'Work out how long your money lasts', text: 'Add up setup costs and at least six months of running costs. Payments from business customers often arrive late.' },
      { heading: 'Check licences first', text: 'Food businesses need FSSAI registration or a licence. Many products need BIS certification. Your local body may also ask for a trade licence.' },
    ],
    faqs: [
      { q: 'Which business is best to start in India?', a: 'There is no single best one. A good first business uses a skill you already have, serves people you can reach easily, and costs an amount you can afford to lose. Shortlist three ideas and test each with a few paying customers.' },
      { q: 'How much money do I need to start a small business?', a: 'Many service businesses can start with an estimated ₹10,000 to ₹60,000. Businesses that need tools or stock often take ₹1 lakh to ₹10 lakh, and small manufacturing usually needs more than ₹8 lakh.' },
      { q: 'Can I get a loan for a new business?', a: 'New borrowers can apply for a MUDRA loan of up to ₹10 lakh. Banks can also lend without collateral under the CGTMSE guarantee. The bank decides, so prepare a simple plan with costs and expected sales.' },
    ],
    related: ['under-1-lakh', 'low-investment', 'manufacturing', 'agritech'],
  },
  'business-ideas-for-women': {
    title: 'Business Ideas for Women in India: Home, Online and Local',
    h1: 'Business Ideas for Women in India',
    description: 'Business ideas for women in India, from home kitchens to services and product brands, with estimated costs and the loan schemes open to women.',
    intro: 'Any idea on this site can be run by a woman. This list picks ones with flexible hours, a low starting cost, or customers who are mostly women. It also covers the loan schemes that give women better terms.',
    groups: [
      { heading: 'Start from your kitchen', note: 'You need FSSAI registration or a licence before you sell food.', slugs: ['home-tiffin-meal-subscription-service', 'spice-brand-farmer-traceability', 'indian-snacks-subscription-box', 'cooking-culinary-skills-platform'] },
      { heading: 'Offer a service near you', note: 'You can choose your hours and begin with people who already know you.', slugs: ['tailoring-alteration-on-demand', 'yoga-fitness-at-home-platform', 'event-decoration-service-platform', 'photography-on-demand-service', 'home-salon-beauty-service'] },
      { heading: 'Work online', note: 'A laptop and a steady connection are enough to begin.', slugs: ['ai-powered-social-media-content-agency', 'ai-powered-resume-linkedin-profile-writing-service', 'online-nutrition-diet-consultation', 'financial-literacy-for-youth'] },
      { heading: 'Build a product brand', note: 'These cost more, so sell a small batch before you order in bulk.', slugs: ['hyperlocal-d2c-skincare-brand', 'reusable-menstrual-products-d2c', 'personalised-jewellery-d2c'] },
    ],
    checks: [
      { heading: 'Stand-Up India', text: 'Bank loans above ₹10 lakh and up to ₹1 crore for women setting up a new business. The scheme is approved until 31 March 2031.' },
      { heading: 'CGTMSE cover', text: 'The guarantee fund covers 90% of an eligible loan to a woman entrepreneur, which can make a bank more willing to lend without collateral.' },
      { heading: 'Keep money and papers in your name', text: 'Open a separate business account and register the business in your own name. Schemes for women check who owns and runs the business.' },
    ],
    faqs: [
      { q: 'Which business can a woman start from home?', a: 'A tiffin service, spice or snack brand, tailoring, online tutoring, nutrition advice and social media work can all begin at home. Food businesses need FSSAI registration or a licence first.' },
      { q: 'Are there loans for women entrepreneurs in India?', a: 'Yes. Stand-Up India offers loans above ₹10 lakh and up to ₹1 crore for new businesses. New borrowers can also apply for a MUDRA loan of up to ₹10 lakh. Compare them in our scheme finder.' },
      { q: 'What can I start with under ₹50,000?', a: 'Resume writing, social media management and a small home tiffin service all have an estimated starting cost that can fall below ₹50,000.' },
    ],
    related: ['under-1-lakh', 'local-services', 'ecommerce', 'health'],
  },
  'business-ideas-for-students': {
    title: 'Business Ideas for Students in India: Low Cost, Flexible Hours',
    h1: 'Business Ideas for Students in India',
    description: 'Business ideas for students in India that fit around classes and exams. See estimated costs, what to check first, and how to begin with one paid job.',
    intro: 'A student business should fit around classes, pause during exams and cost little. These ideas mostly sell a skill or solve a problem on campus. Begin with one paid job, not a big launch.',
    groups: [
      { heading: 'Sell a skill online', note: 'Best if you can write, design, edit video or explain things well.', slugs: ['ai-powered-resume-linkedin-profile-writing-service', 'ai-powered-social-media-content-agency', 'youtube-automation-faceless-content-channel'] },
      { heading: 'Serve your campus', note: 'You know these customers and see them every day.', slugs: ['school-hostel-tiffin-aggregator', 'photography-on-demand-service', 'textile-waste-upcycling-brand', 'vernacular-content-merchandise'] },
      { heading: 'Teach or build', note: 'These take longer to set up. They suit a final-year project or a small team.', slugs: ['digital-literacy-senior-citizens', 'financial-literacy-for-youth', 'student-hostel-management-system', 'gym-fitness-studio-management'] },
    ],
    checks: [
      { heading: 'Read your college and hostel rules', text: 'Some do not allow selling on campus or cooking in rooms. Ask before you spend.' },
      { heading: 'Protect your exam time', text: 'Take work with clear dates. Tell customers early when you will be away.' },
      { heading: 'Under 18?', text: 'A contract with a minor is generally not valid in India, so a parent or guardian may need to sign for you and help with the bank account.' },
    ],
    faqs: [
      { q: 'Which business can a student start with little money?', a: 'Resume writing, social media management and running orders for a tiffin kitchen each have an estimated starting cost that can stay under ₹30,000. Most of the investment is your time.' },
      { q: 'Do I need to register a business as a student?', a: 'You can test an idea as an individual. Register once you have regular income or when a customer, marketplace or bank asks for it. Food businesses need FSSAI registration or a licence before they sell.' },
      { q: 'How do I get my first customer?', a: 'Offer one clear service to people you already know, at a fair price, and ask for a review. Three finished jobs with proof will help you more than a logo or website.' },
    ],
    related: ['under-1-lakh', 'for-beginners', 'edtech', 'ai-ml'],
  },
  'home-business-ideas': {
    title: 'Home Business Ideas in India: Food, Craft and Online Work',
    h1: 'Home Business Ideas in India',
    description: 'Businesses you can run from home in India, with estimated costs, food licence needs and the housing rules to check before you start.',
    intro: 'Working from home saves rent, which is often the biggest fixed cost for a new business. It also brings limits on space, noise and visitors. These ideas can begin in one room or a home kitchen.',
    groups: [
      { heading: 'Food', note: 'Home kitchens need FSSAI registration or a licence, clean storage and proper labels on packed food.', slugs: ['home-tiffin-meal-subscription-service', 'spice-brand-farmer-traceability', 'dtc-honey-bee-products-brand', 'indian-snacks-subscription-box'] },
      { heading: 'Craft and products', note: 'Make a small batch, sell it, then decide what to make again.', slugs: ['textile-waste-upcycling-brand', 'tailoring-alteration-on-demand', 'indian-handicraft-global-marketplace', 'vernacular-content-merchandise'] },
      { heading: 'Services from a desk', note: 'These need the least space and are the easiest to pause.', slugs: ['ai-powered-resume-linkedin-profile-writing-service', 'ai-powered-social-media-content-agency', 'youtube-automation-faceless-content-channel', 'online-nutrition-diet-consultation', 'online-pet-training-platform'] },
    ],
    checks: [
      { heading: 'Ask your housing society or landlord', text: 'Rent agreements and society rules may limit business use, signs, deliveries or visitors. Get permission in writing.' },
      { heading: 'Check your address proof', text: 'GST, FSSAI and bank forms ask for proof of the business address. If you rent, you may need a no-objection letter from the owner.' },
      { heading: 'Count your electricity and time', text: 'Ovens, freezers and machines raise your bill. Add that cost, and your own hours, before you set a price.' },
    ],
    faqs: [
      { q: 'Which business is best to start from home?', a: 'Choose by space. A desk is enough for writing, design and online coaching. A clean kitchen suits tiffin, spices and snacks. Craft and tailoring need storage and a work table.' },
      { q: 'Do I need a licence to sell food from home?', a: 'Yes. Home food sellers need FSSAI registration or a licence. The type depends on the size of your business, so check the current limits on the FSSAI website.' },
      { q: 'Can I run a home business from a rented flat?', a: 'Often yes, but read your rent agreement and society rules first. Quiet desk work rarely causes trouble. Regular visitors, machines and deliveries can.' },
    ],
    related: ['under-1-lakh', 'ecommerce', 'local-services', 'for-beginners'],
  },
  'online-business-ideas-india': {
    title: 'Online Business Ideas in India: Services, Teaching and Selling',
    h1: 'Online Business Ideas in India',
    description: 'Online business ideas in India, from freelance services to teaching, content and small brands, with estimated costs and what to check first.',
    intro: 'Online businesses need less space and can serve customers across India. The hard part is getting noticed. Services usually earn sooner than content or products, so many people start there and build the rest on the side.',
    groups: [
      { heading: 'Sell a service', note: 'Usually the quickest route to a first payment.', slugs: ['ai-powered-social-media-content-agency', 'ai-powered-resume-linkedin-profile-writing-service', 'online-nutrition-diet-consultation', 'fractional-cfo-network-startups'] },
      { heading: 'Teach or create', note: 'Growth is slower, but one lesson or video can be sold or watched many times.', slugs: ['youtube-automation-faceless-content-channel', 'online-pet-training-platform', 'cooking-culinary-skills-platform', 'financial-literacy-for-youth'] },
      { heading: 'Sell products', note: 'Plan for returns, delivery charges and advertising, not only the product cost.', slugs: ['vernacular-content-merchandise', 'indian-snacks-subscription-box', 'hyperlocal-d2c-skincare-brand', 'indian-handicraft-global-marketplace'] },
      { heading: 'Build simple software', note: 'Pick one trade you know, and speak to its owners before you write code.', slugs: ['freelancer-invoicing-tax-platform', 'gym-fitness-studio-management', 'social-media-scheduling-indian-smbs', 'creator-legal-contract-tools'] },
    ],
    checks: [
      { heading: 'Check GST rules for your model', text: 'The rules differ for services, for goods and for selling through a marketplace. Many marketplaces ask for a GST number before you can list, so check before you buy stock.' },
      { heading: 'Know your cost to win a customer', text: 'Spend a small amount on ads or outreach and count how many people buy. If winning a customer costs more than you earn from them, fix that first.' },
      { heading: 'Do not depend on one platform', text: 'An account can be limited or suspended. Collect customer contacts with their consent, and keep your own simple website.' },
    ],
    faqs: [
      { q: 'Which online business is easiest to start in India?', a: 'A service based on a skill you already have, such as writing, design, tutoring or social media management. You need no stock and can begin with one customer.' },
      { q: 'How much does an online business cost to start?', a: 'Service businesses in our list start at an estimated ₹10,000 to ₹60,000. Product brands often need ₹1 lakh to ₹8 lakh for stock, packaging and advertising.' },
      { q: 'Do I need GST to sell online?', a: 'It depends on what you sell, where you sell it and your turnover. Marketplaces may also have their own requirement. Check the GST portal or ask an accountant before you start.' },
    ],
    related: ['ecommerce', 'saas', 'ai-ml', 'edtech'],
  },
  'zero-investment-business-ideas': {
    title: 'Zero Investment Business Ideas in India: What Is Realistic',
    h1: 'Zero Investment Business Ideas in India',
    description: 'No business is completely free. These ideas in India can start with very little money, using skills and tools you may already have.',
    intro: 'No business is completely free. You still need a phone, internet, travel and your own time. If you already have those, the ideas below can start with very little extra money, because customers pay for your work and not for stock.',
    groups: [
      { heading: 'Use a skill and a laptop', note: 'Begin with free versions of tools, and pay only when a customer needs more.', slugs: ['ai-powered-resume-linkedin-profile-writing-service', 'ai-powered-social-media-content-agency', 'youtube-automation-faceless-content-channel', 'online-pet-training-platform'] },
      { heading: 'Connect buyers and sellers', note: 'You bring people together and take a fee, so you do not hold stock.', slugs: ['school-hostel-tiffin-aggregator', 'fractional-cfo-network-startups', 'freelance-tech-talent-marketplace-startups', 'pet-sitting-dog-walking-marketplace'] },
      { heading: 'Make small batches at home', note: 'Take advance orders, so customers pay for the materials.', slugs: ['home-tiffin-meal-subscription-service', 'textile-waste-upcycling-brand', 'spice-brand-farmer-traceability'] },
    ],
    checks: [
      { heading: 'Avoid anyone who asks for money first', text: 'Be careful with offers that promise a fixed income after you pay a joining fee, buy a starter kit or recruit others.' },
      { heading: 'Ask for an advance', text: 'A part payment before you begin covers your costs and shows that the customer is serious.' },
      { heading: 'Save from the first month', text: 'Put aside part of each payment for tools, tax and slow months. That way you may not need a loan.' },
    ],
    faqs: [
      { q: 'Can I really start a business with zero investment?', a: 'Almost. Selling a skill can cost you nothing extra if you already own a phone or laptop. Our estimates for these ideas start at about ₹10,000, which covers tools, a simple website and travel.' },
      { q: 'Which business has the lowest risk?', a: 'One where the customer pays before you spend. Writing, tutoring, design and commission work fit this well. Buying stock before you have orders carries more risk.' },
      { q: 'How soon can I earn?', a: 'It depends on how quickly you find a paying customer. Offer one small, clear service to people you know, and ask each one to introduce you to someone else.' },
    ],
    related: ['under-1-lakh', 'for-beginners', 'ai-ml'],
  },
}

export const GUIDE_SLUGS = Object.keys(GUIDES)

/** Sanity posts whose address now leads to a guide or category page. Never list or recommend them. */
export const REPLACED_POST_SLUGS = [...GUIDE_SLUGS, ...Object.keys(retired)]

export const guideIdeaSlugs = (guide: Guide) => [...new Set(guide.groups.flatMap((g) => g.slugs))]
