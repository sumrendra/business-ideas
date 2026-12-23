import { defineField, defineType } from 'sanity'
import { AUTHORS } from '../../lib/site'

export default defineType({
  name: 'businessIdea',
  title: 'Business Idea',
  type: 'document',
  fields: [
    // ── Core ────────────────────────────────────────────────────────────────
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required().min(10).max(100),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'cover_image',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt Text',
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'description',
      title: 'Short Description',
      description: 'One or two sentences shown on cards and in meta description.',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),

    // ── Filters ─────────────────────────────────────────────────────────────
    defineField({
      name: 'budget_range',
      title: 'Budget Range',
      type: 'string',
      options: {
        list: [
          { title: 'Under ₹1 Lakh',        value: 'under_1l' },
          { title: '₹1 Lakh – ₹10 Lakh',   value: '1l_10l' },
          { title: '₹10 Lakh – ₹50 Lakh',  value: '10l_50l' },
          { title: '₹50 Lakh – ₹2 Crore',  value: '50l_2cr' },
          { title: '₹2 Crore+',            value: '2cr_plus' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'industry',
      title: 'Industry / Category',
      type: 'string',
      options: {
        list: [
          'SaaS',
          'E-commerce',
          'Health & Wellness',
          'EdTech',
          'FinTech',
          'Creator Economy',
          'Local Services',
          'Climate / Sustainability',
          'AI / ML',
          'AgriTech & Food',
          'Manufacturing',
          'Travel & Hospitality',
          'B2B Services',
          'Real Estate & PropTech',
          'Pet & Animal Care',
          'Logistics & Supply Chain',
          'Export & Trade',
          'Other',
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'market_saturation',
      title: 'Market Saturation',
      description: 'How competitive / proven is this market right now?',
      type: 'string',
      options: {
        list: [
          { title: 'Concept Stage',   value: 'concept' },
          { title: 'Validated',       value: 'validated' },
          { title: 'Competitive',     value: 'competitive' },
          { title: 'Proven Market',   value: 'proven' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'difficulty_level',
      title: 'Complexity to Establish',
      type: 'string',
      options: {
        list: [
          { title: 'Beginner',     value: 'beginner' },
          { title: 'Intermediate', value: 'intermediate' },
          { title: 'Advanced',     value: 'advanced' },
          { title: 'Expert',       value: 'expert' },
        ],
        layout: 'radio',
      },
    }),

    // ── Rich Content Sections ────────────────────────────────────────────────
    defineField({
      name: 'introduction',
      title: 'Introduction',
      description: 'What is this business? Set the scene in 2–4 paragraphs.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'target_audience',
      title: 'Who Is It For?',
      description: 'Describe the ideal founder profile and target customer.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'why_it_works',
      title: 'What Works in This & Why?',
      description: 'Core reasons why this business model is viable.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'scope_in_india',
      title: 'Scope in India',
      description: 'Market size, relevant geographies, and growth potential in India.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'things_to_note',
      title: 'Things to Be Mindful Of',
      description: 'Key risks, gotchas and operational considerations. Add one per line.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'current_landscape',
      title: 'Current Landscape in India',
      description: 'Who are the existing players? What does the competitive map look like?',
      type: 'array',
      of: [{ type: 'block' }],
    }),

    // ── New Validation Metrics ───────────────────────────────────────────────
    defineField({
      name: 'monthly_revenue_range',
      title: 'Monthly Revenue Range',
      description: 'Realistic earnings range at 6 months. e.g. "₹40,000–₹1.2L/month"',
      type: 'string',
    }),
    defineField({
      name: 'time_to_first_revenue',
      title: 'Time to First Revenue',
      description: 'How quickly can a founder make their first rupee? e.g. "3–6 weeks"',
      type: 'string',
    }),
    defineField({
      name: 'breakeven_timeline',
      title: 'Break-even Timeline',
      description: 'Estimated months to recover setup cost. e.g. "4–7 months"',
      type: 'string',
    }),
    defineField({
      name: 'licenses_required',
      title: 'Licenses / Registrations Required',
      description: 'Mandatory legal registrations to operate this business.',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          'GST Registration',
          'FSSAI License',
          'Shop & Establishment Act',
          'MSME / Udyam Registration',
          'Trade License',
          'Import Export Code (IEC)',
          'Drug License',
          'BIS Certification',
          'RERA Registration',
          'ISO Certification',
          'No License Required',
        ],
        layout: 'tags',
      },
    }),
    defineField({
      name: 'demand_signal',
      title: 'Demand Signal',
      description: 'One real data point proving market demand. e.g. "Google Trends: 3× rise in 2 years" or "1.2L monthly searches"',
      type: 'string',
    }),
    defineField({
      name: 'first_step',
      title: 'Step 1 to Start Today',
      description: 'The single most concrete first action a founder can take this week.',
      type: 'text',
      rows: 2,
    }),

    // ── Business Key Metrics ─────────────────────────────────────────────────
    defineField({
      name: 'gross_margin',
      title: 'Gross Margin',
      description: 'e.g. "55–70%" or "20–30% on installation; 60–70% on AMC"',
      type: 'string',
    }),
    defineField({
      name: 'setup_cost_range',
      title: 'Setup Cost',
      description: 'e.g. "₹20,000–₹60,000"',
      type: 'string',
    }),
    defineField({
      name: 'pivot_options',
      title: 'Pivot Options',
      description: 'Adjacent pivots and expansion paths if the primary model needs adjusting.',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'financing_options',
      title: 'Financing Options',
      description: 'How can a founder fund this? e.g. bootstrapped, angel, MUDRA loan.',
      type: 'text',
      rows: 2,
    }),

    // ── Pros & Cons ──────────────────────────────────────────────────────────
    defineField({
      name: 'pros',
      title: 'Pros',
      description: 'Key advantages of this business. One item per entry.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'cons',
      title: 'Cons',
      description: 'Key challenges or risks. One item per entry.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),

    // ── Legacy Rich Content (kept for backward compat) ───────────────────────
    defineField({
      name: 'problem',
      title: 'Problem Being Solved (legacy)',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'solution',
      title: 'Proposed Solution (legacy)',
      type: 'array',
      of: [{ type: 'block' }],
    }),

    // ── Meta & Taxonomy ──────────────────────────────────────────────────────
    defineField({
      name: 'stage',
      title: 'Idea Stage',
      type: 'string',
      options: {
        list: [
          { title: 'Raw Concept',     value: 'concept' },
          { title: 'Validated',       value: 'validated' },
          { title: 'Has Competitors', value: 'competitive' },
          { title: 'MVP Possible',    value: 'mvp_ready' },
          { title: 'Proven Market',   value: 'proven' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'revenue_model',
      title: 'Revenue Model',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          'Subscription (SaaS)',
          'One-time Sale',
          'Marketplace %',
          'Advertising',
          'Freemium',
          'Consulting / Services',
          'Licensing',
          'Affiliate',
        ],
      },
    }),
    defineField({
      name: 'resources_needed',
      title: 'Resources Needed',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          'Solo Founder OK',
          'Technical Co-founder',
          'Designer',
          'Domain Expertise',
          'Regulatory Approval',
          'Physical Space',
          'Hardware / Manufacturing',
          'Large Capital',
        ],
      },
    }),
    defineField({
      name: 'tags',
      title: 'Tags / Keywords',
      description: 'Add SEO keywords and topic tags. Users can filter by these.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'seo_title',
      title: 'SEO Title',
      type: 'string',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'seo_description',
      title: 'SEO Meta Description',
      type: 'text',
      rows: 2,
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'proof_points',
      title: 'Proof Points',
      description: 'Real case studies and data sources that validate this idea.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'proof_point',
          fields: [
            defineField({ name: 'type', title: 'Type', type: 'string', options: { list: ['Case Study', 'Market Data', 'Government Source'], layout: 'radio' }, validation: (Rule) => Rule.required() }),
            defineField({ name: 'source', title: 'Source Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'url', title: 'URL', type: 'url' }),
            defineField({ name: 'headline', title: 'Headline / Stat', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'founder', title: 'Founder / Author', type: 'string' }),
            defineField({ name: 'key_stat', title: 'Key Number / Milestone', type: 'string' }),
            defineField({ name: 'quote', title: 'Pull Quote', type: 'text', rows: 2 }),
          ],
          preview: {
            select: { title: 'headline', subtitle: 'source' },
          },
        },
      ],
    }),
    // ── Depth Intelligence ───────────────────────────────────────────────────
    defineField({
      name: 'unit_economics',
      title: 'Unit Economics',
      description: 'Real benchmarks from Indian operators. All figures in INR.',
      type: 'object',
      fields: [
        defineField({ name: 'cac', title: 'Customer Acquisition Cost (CAC)', type: 'string' }),
        defineField({ name: 'ltv', title: 'Customer Lifetime Value (LTV)', type: 'string' }),
        defineField({ name: 'ltv_cac_ratio', title: 'LTV:CAC Ratio', type: 'string' }),
        defineField({ name: 'avg_order_value', title: 'Avg Order / Transaction Value', type: 'string' }),
        defineField({ name: 'churn_rate', title: 'Monthly Churn Rate', type: 'string' }),
        defineField({ name: 'payback_period', title: 'CAC Payback Period', type: 'string' }),
        defineField({ name: 'context', title: 'Context / Source Note', type: 'text', rows: 2 }),
      ],
    }),
    defineField({
      name: 'competitors',
      title: 'Indian Competitors',
      description: 'Named players in this space — bootstrapped, funded, or listed.',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'name', title: 'Company Name', type: 'string', validation: (Rule) => Rule.required() }),
          defineField({ name: 'type', title: 'Type', type: 'string',
            options: { list: ['Bootstrapped', 'Funded', 'Listed', 'MNC'], layout: 'radio' } }),
          defineField({ name: 'city', title: 'HQ City', type: 'string' }),
          defineField({ name: 'funding_raised', title: 'Funding Raised', type: 'string' }),
          defineField({ name: 'revenue_signal', title: 'Revenue / Scale Signal', type: 'string' }),
          defineField({ name: 'differentiator', title: 'What they do differently', type: 'string' }),
        ],
        preview: { select: { title: 'name', subtitle: 'type' } },
      }],
    }),
    defineField({
      name: 'google_trends_keyword',
      title: 'Google Trends Keyword',
      description: 'Exact keyword to embed Google Trends chart (e.g. "tiffin service")',
      type: 'string',
    }),
    defineField({
      name: 'trend_data',
      title: 'Search Trend Data',
      description: 'Monthly interest values (0-100) for the past 12 months, comma-separated. Plus direction and summary.',
      type: 'object',
      fields: [
        defineField({ name: 'monthly_values', title: 'Monthly Values (12 months, 0-100)', type: 'string', description: 'e.g. "45,48,52,55,60,58,62,65,70,68,72,75"' }),
        defineField({ name: 'direction', title: 'Trend Direction', type: 'string', options: { list: ['Growing', 'Stable', 'Declining', 'Seasonal'], layout: 'radio' } }),
        defineField({ name: 'summary', title: 'Trend Summary', type: 'string', description: '1 line insight e.g. "Up 40% in 2 years, driven by PM Surya Ghar scheme"' }),
        defineField({ name: 'peak_month', title: 'Peak Month / Season', type: 'string' }),
      ],
    }),
    defineField({
      name: 'regulatory_table',
      title: 'Regulatory Requirements',
      description: 'Itemised licenses, registrations, and compliances with real costs and timelines.',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'name', title: 'License / Registration', type: 'string', validation: (Rule) => Rule.required() }),
          defineField({ name: 'authority', title: 'Issuing Authority / Ministry', type: 'string' }),
          defineField({ name: 'cost', title: 'Cost (₹)', type: 'string' }),
          defineField({ name: 'processing_time', title: 'Processing Time', type: 'string' }),
          defineField({ name: 'mandatory', title: 'Mandatory?', type: 'boolean', initialValue: true }),
          defineField({ name: 'portal', title: 'Portal / Where to Apply', type: 'string' }),
        ],
        preview: { select: { title: 'name', subtitle: 'authority' } },
      }],
    }),
    defineField({
      name: 'case_study',
      title: 'Real Founder Case Study',
      description: 'A named Indian founder who has done this — with real revenue numbers.',
      type: 'object',
      fields: [
        defineField({ name: 'founder_name', title: 'Founder Name', type: 'string' }),
        defineField({ name: 'business_name', title: 'Business Name', type: 'string' }),
        defineField({ name: 'city', title: 'City', type: 'string' }),
        defineField({ name: 'started_year', title: 'Year Started', type: 'string' }),
        defineField({ name: 'revenue_6m', title: 'Revenue at 6 Months', type: 'string' }),
        defineField({ name: 'revenue_12m', title: 'Revenue at 12 Months', type: 'string' }),
        defineField({ name: 'team_size', title: 'Team Size', type: 'string' }),
        defineField({ name: 'key_insight', title: 'Key Insight / What Worked', type: 'text', rows: 3 }),
        defineField({ name: 'biggest_mistake', title: 'Biggest Mistake / Hard Lesson', type: 'text', rows: 2 }),
        defineField({ name: 'source_url', title: 'Source URL (interview / article)', type: 'url' }),
      ],
    }),
    // ── Report-only Deep Content ─────────────────────────────────────────────
    defineField({
      name: 'kpis',
      title: 'Key Performance Indicators',
      description: 'Measurable KPIs a founder should track for this business.',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'metric', title: 'Metric Name', type: 'string' }),
          defineField({ name: 'target', title: 'Target / Benchmark', type: 'string' }),
          defineField({ name: 'timeframe', title: 'Timeframe', type: 'string' }),
          defineField({ name: 'category', title: 'Category', type: 'string',
            options: { list: ['Revenue', 'Operations', 'Customer', 'Marketing', 'Finance'], layout: 'radio' } }),
        ],
        preview: { select: { title: 'metric', subtitle: 'target' } },
      }],
    }),
    defineField({
      name: 'risks_detailed',
      title: 'Risk Register',
      description: 'Structured risk assessment with severity and mitigation.',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Risk', type: 'string' }),
          defineField({ name: 'severity', title: 'Severity', type: 'string',
            options: { list: ['High', 'Medium', 'Low'], layout: 'radio' } }),
          defineField({ name: 'impact', title: 'Business Impact', type: 'string' }),
          defineField({ name: 'mitigation', title: 'Mitigation Strategy', type: 'string' }),
        ],
        preview: { select: { title: 'title', subtitle: 'severity' } },
      }],
    }),
    defineField({
      name: 'execution_plan',
      title: '90-Day Execution Plan',
      description: 'Month-by-month action plan for a founder starting this business.',
      type: 'object',
      fields: [
        defineField({ name: 'month_1', title: 'Month 1 — Foundation', type: 'array', of: [{ type: 'string' }] }),
        defineField({ name: 'month_2', title: 'Month 2 — Launch', type: 'array', of: [{ type: 'string' }] }),
        defineField({ name: 'month_3', title: 'Month 3 — Scale', type: 'array', of: [{ type: 'string' }] }),
      ],
    }),

    // ── Researched figures (new idea page) ──────────────────────────────────
    defineField({
      name: 'cost_breakup',
      title: 'Cost Breakup',
      description: 'One row per cost. A row without a source link is shown to readers as "our estimate".',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'item', title: 'Item', type: 'string', validation: (Rule) => Rule.required() }),
          defineField({ name: 'detail', title: 'Detail (size, quantity, what is included)', type: 'string' }),
          defineField({ name: 'low', title: 'Lowest cost (₹)', type: 'number', validation: (Rule) => Rule.required().min(0) }),
          defineField({
            name: 'high', title: 'Highest cost (₹)', type: 'number',
            validation: (Rule) => Rule.required().min(0).custom((high, context) => {
              const low = (context.parent as { low?: number } | undefined)?.low
              return high === undefined || low === undefined || high >= low || 'Must not be lower than the lowest cost'
            }),
          }),
          defineField({ name: 'source_name', title: 'Source name', type: 'string' }),
          defineField({ name: 'source_url', title: 'Source link', type: 'url' }),
        ],
        preview: { select: { title: 'item', subtitle: 'source_name' } },
      }],
    }),
    defineField({
      name: 'calculator',
      title: 'Calculator Starting Figures',
      description: 'Lets readers change price and quantity. Fill in the first four, or leave the whole group empty.',
      type: 'object',
      fields: [
        defineField({ name: 'unit', title: 'What one sale is, in singular (kg, plate, packet)', type: 'string' }),
        defineField({ name: 'price', title: 'Selling price of one (₹)', type: 'number', validation: (Rule) => Rule.min(0) }),
        defineField({ name: 'units_per_month', title: 'Number sold in a month', type: 'number', validation: (Rule) => Rule.min(0) }),
        defineField({ name: 'unit_cost', title: 'Material and direct cost of one (₹)', type: 'number', validation: (Rule) => Rule.min(0) }),
        defineField({ name: 'rent', title: 'Monthly rent (₹)', type: 'number', validation: (Rule) => Rule.min(0) }),
        defineField({ name: 'bills', title: 'Monthly salaries, power and other bills (₹)', type: 'number', validation: (Rule) => Rule.min(0) }),
      ],
    }),
    defineField({ name: 'monthly_profit_range', title: 'Monthly Profit Range', description: 'e.g. "₹20,000–₹45,000"', type: 'string' }),
    defineField({ name: 'space_needed', title: 'Space Needed', description: 'e.g. "300 to 500 sq ft"', type: 'string' }),
    defineField({ name: 'people_needed', title: 'People Needed', description: 'e.g. "You and 2 helpers"', type: 'string' }),
    defineField({ name: 'not_for', title: 'Who Should Not Start This', type: 'array', of: [{ type: 'string' }] }),
    defineField({
      name: 'sources',
      title: 'Other Sources',
      description: 'Pages used for this idea, apart from the ones linked in the cost breakup.',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required() }),
          defineField({ name: 'url', title: 'Link', type: 'url', validation: (Rule) => Rule.required() }),
        ],
      }],
    }),
    defineField({ name: 'checked_by', title: 'Checked By', type: 'string', options: { list: [...AUTHORS] } }),
    defineField({ name: 'checked_on', title: 'Checked On', type: 'date' }),

    defineField({
      name: 'featured',
      title: 'Featured on Homepage',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'published_at',
      title: 'Published At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'industry',
      media: 'cover_image',
    },
  },
  orderings: [
    {
      title: 'Newest First',
      name: 'publishedAtDesc',
      by: [{ field: 'published_at', direction: 'desc' }],
    },
  ],
})
