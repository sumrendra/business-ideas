import { groq } from 'next-sanity'
import { STARTUP_INDEXABLE_GROQ, FOUNDER_INDEXABLE_GROQ } from '@/lib/seo'

// ─── Shared projection fragments ─────────────────────────────────────────────

/** Never show a publish date earlier than the day the document was created. */
const TRUE_PUBLISHED_AT = `"published_at": select(published_at < _createdAt => _createdAt, published_at)`

const IDEA_CARD_FIELDS = groq`
  _id,
  title,
  "slug": slug.current,
  description,
  budget_range,
  industry,
  market_saturation,
  stage,
  difficulty_level,
  revenue_model,
  tags,
  featured,
  ${TRUE_PUBLISHED_AT},
  monthly_revenue_range,
  time_to_first_revenue,
  "cover_image": cover_image { asset->{ url }, alt }
`

const POST_CARD_FIELDS = groq`
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  tags,
  featured,
  ${TRUE_PUBLISHED_AT},
  author,
  reading_time,
  "cover_image": cover_image { asset->{ url }, alt }
`

// ─── Business Ideas ───────────────────────────────────────────────────────────

/**
 * Only proof points that link to a specific page. Entries with no URL, or with
 * just a site's homepage, can't be checked by a reader. Quotes are left out
 * because they have not been checked against the linked article.
 */
const LINKED_PROOF_POINTS = `"proof_points": proof_points[
      defined(url)
      && defined(string::split(url, "/")[3])
      && string::split(url, "/")[3] != ""
    ]{ _key, type, source, url, headline, key_stat }`

/** Funding and revenue figures are left out: none of them carries a source. */
const COMPETITOR_FIELDS = `competitors[]{ _key, name, type, city, differentiator, description }`

export const IDEA_BY_SLUG_QUERY = groq`
  *[_type == "businessIdea" && slug.current == $slug][0] {
    ${IDEA_CARD_FIELDS},
    _updatedAt,
    introduction,
    target_audience,
    why_it_works,
    scope_in_india,
    things_to_note,
    current_landscape,
    gross_margin,
    setup_cost_range,
    pivot_options,
    financing_options,
    pros,
    cons,
    problem,
    solution,
    resources_needed,
    monthly_revenue_range,
    time_to_first_revenue,
    breakeven_timeline,
    licenses_required,
    demand_signal,
    first_step,
    ${LINKED_PROOF_POINTS},
    kpis,
    risks_detailed,
    execution_plan,
    unit_economics,
    ${COMPETITOR_FIELDS},
    google_trends_keyword,
    trend_data,
    regulatory_table,
    cost_breakup[]{ _key, item, detail, low, high, source_name, source_url },
    calculator,
    monthly_profit_range,
    space_needed,
    people_needed,
    not_for,
    sources[]{ _key, name, url },
    checked_by,
    checked_on,
    seo_title,
    seo_description
  }
`

/** Light list of every idea, used to choose related ideas (lib/related.ts). */
export const ALL_IDEAS_FOR_LINKING_QUERY = groq`
  *[_type == "businessIdea" && defined(slug.current) && defined(published_at)] {
    "slug": slug.current,
    industry,
    tags
  }
`

/** Just what a list or table row shows, without the cover image and card fields. */
export const IDEA_ROWS_QUERY = groq`
  *[_type == "businessIdea" && slug.current in $slugs && defined(published_at)] {
    "slug": slug.current,
    title,
    description,
    setup_cost_range,
    gross_margin
  }
`

export const IDEAS_BY_SLUGS_QUERY = groq`
  *[_type == "businessIdea" && slug.current in $slugs] {
    ${IDEA_CARD_FIELDS}
  }
`

export const IDEA_SLUGS_QUERY = groq`
  *[_type == "businessIdea" && defined(slug.current)] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, _createdAt)
  }
`

export const CATEGORY_IDEAS_QUERY = groq`
  *[
    _type == "businessIdea"
    && defined(slug.current)
    && defined(published_at)
    && ($industry == "" || industry == $industry)
    && ($budget   == "" || budget_range == $budget)
    && ($difficulty == "" || difficulty_level == $difficulty)
  ] | order(featured desc, published_at desc, _id asc)[0...24] {
    ${IDEA_CARD_FIELDS},
    setup_cost_range,
    gross_margin,
    breakeven_timeline
  }
`

export const SECTOR_HEROES_QUERY = groq`
  *[_type == "businessIdea" && defined(published_at)]
  | order(featured desc, _updatedAt desc) {
    industry,
    "cover": cover_image { asset->{ url }, alt }
  }
`

export const SECTOR_COUNTS_QUERY = groq`
  {
    "saas":          count(*[_type == "businessIdea" && industry == "SaaS"                     && defined(published_at)]),
    "ecommerce":     count(*[_type == "businessIdea" && industry == "E-commerce"               && defined(published_at)]),
    "localServices": count(*[_type == "businessIdea" && industry == "Local Services"           && defined(published_at)]),
    "health":        count(*[_type == "businessIdea" && industry == "Health & Wellness"        && defined(published_at)]),
    "edtech":        count(*[_type == "businessIdea" && industry == "EdTech"                   && defined(published_at)]),
    "aiml":          count(*[_type == "businessIdea" && industry == "AI / ML"                  && defined(published_at)]),
    "climate":       count(*[_type == "businessIdea" && industry == "Climate / Sustainability" && defined(published_at)]),
    "fintech":       count(*[_type == "businessIdea" && industry == "FinTech"                  && defined(published_at)])
  }
`

export const RELATED_IDEAS_FOR_POST_QUERY = groq`
  *[
    _type == "businessIdea"
    && defined(slug.current)
    && (count(tags[@ in $tags]) > 0)
  ] | order(featured desc, published_at desc)[0...3] {
    ${IDEA_CARD_FIELDS}
  }
`

export const POSTS_BY_SLUGS_QUERY = groq`
  *[_type == "post" && slug.current in $slugs] {
    ${POST_CARD_FIELDS}
  }
`

export const FEATURED_IDEAS_QUERY = groq`
  *[_type == "businessIdea" && featured == true && defined(published_at)]
  | order(published_at desc)[0...6] {
    ${IDEA_CARD_FIELDS}
  }
`

/** Count of ideas matching the same filters — for "Showing X ideas" display */
export const IDEAS_COUNT_QUERY = groq`
  count(*[
    _type == "businessIdea"
    && defined(slug.current)
    && defined(published_at)
    && ($industry   == "" || industry          == $industry)
    && ($budget     == "" || budget_range      == $budget)
    && ($saturation == "" || market_saturation == $saturation)
    && ($difficulty == "" || difficulty_level  == $difficulty)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
    && ($search     == "" || [title, description, industry, tags[]] match $search)
  ])
`

export const IDEA_TAGS_QUERY = groq`
  array::unique(*[_type == "businessIdea" && defined(tags)].tags[])
`

/**
 * Paginated version: pass $from (0-based), $to (inclusive), and $sort.
 * The final _id sort keeps ideas with equal dates from repeating or going missing between pages.
 */
export const IDEAS_PAGE_QUERY = groq`
  *[
    _type == "businessIdea"
    && defined(slug.current)
    && defined(published_at)
    && ($industry    == "" || industry           == $industry)
    && ($budget      == "" || budget_range       == $budget)
    && ($saturation  == "" || market_saturation  == $saturation)
    && ($difficulty  == "" || difficulty_level   == $difficulty)
    && (count($tags) == 0  || count(tags[@ in $tags]) > 0)
    && ($search      == "" || [title, description, industry, tags[]] match $search)
  ] | order(
    select($sort == "featured" => featured, false) desc,
    select($sort == "newest" => published_at, "") desc,
    select(
      $sort == "budget_asc" =>
        select(
          budget_range == "under_1l"  => 1,
          budget_range == "1l_10l"    => 2,
          budget_range == "10l_50l"   => 3,
          budget_range == "50l_2cr"   => 4,
          budget_range == "2cr_plus"  => 5,
          99
        ),
      99
    ) asc,
    select(
      $sort == "budget_desc" =>
        select(
          budget_range == "under_1l"  => 1,
          budget_range == "1l_10l"    => 2,
          budget_range == "10l_50l"   => 3,
          budget_range == "50l_2cr"   => 4,
          budget_range == "2cr_plus"  => 5,
          0
        ),
      0
    ) desc,
    select(
      $sort == "easiest" =>
        select(
          difficulty_level == "beginner"     => 1,
          difficulty_level == "intermediate" => 2,
          difficulty_level == "advanced"     => 3,
          difficulty_level == "expert"       => 4,
          99
        ),
      99
    ) asc,
    featured desc,
    published_at desc,
    _id asc
  ) [$from..$to] {
    ${IDEA_CARD_FIELDS}
  }
`

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export const POSTS_QUERY = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && ($category == "" || category == $category)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
  ] | order(published_at desc) {
    ${POST_CARD_FIELDS}
  }
`

export const POST_BY_SLUG_QUERY = groq`
  *[_type == "post" && slug.current == $slug][0] {
    ${POST_CARD_FIELDS},
    _updatedAt,
    body,
    faqs,
    seo_title,
    seo_description
  }
`

export const POLICY_PULSE_SLUGS_QUERY = groq`
  *[_type == "post" && "policy-pulse" in tags && defined(slug.current)] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, _createdAt)
  }
`

export const POLICY_PULSE_QUERY = groq`
  *[_type == "post" && "policy-pulse" in tags && defined(published_at)]
  | order(published_at desc)[0...3] {
    ${POST_CARD_FIELDS}
  }
`

export const RELATED_POSTS_QUERY = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && slug.current != $slug
    && !(slug.current in $exclude)
    && !("policy-pulse" in coalesce(tags, []))
    && category == $category
  ] | order(published_at desc)[0...3] {
    ${POST_CARD_FIELDS}
  }
`

export const POST_TAGS_QUERY = groq`
  array::unique(*[_type == "post" && defined(tags)].tags[])
`

export const POST_SLUGS_QUERY = groq`
  *[_type == "post" && defined(slug.current)] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, _createdAt)
  }
`

/** Count of posts matching the same filters */
export const POSTS_COUNT_QUERY = groq`
  count(*[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && ($category == "" || category == $category)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
  ])
`

/** Paginated version — pass $from and $to */
export const POSTS_PAGE_QUERY = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && ($category == "" || category == $category)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
  ] | order(published_at desc) [$from..$to] {
    ${POST_CARD_FIELDS}
  }
`

/** Authored blog posts only (excludes policy-pulse tag) */
export const AUTHORED_POSTS_PAGE_QUERY = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && !(slug.current in $exclude)
    && !("policy-pulse" in coalesce(tags, []))
    && ($category == "" || category == $category)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
  ] | order(
    select($sort == "featured" => featured, false) desc,
    select($sort == "newest"   => published_at, "") desc,
    select($sort == "oldest"   => published_at, "9999") asc,
    select($sort == "shortest" => coalesce(reading_time, 9999), 9999) asc,
    select($sort == "longest"  => coalesce(reading_time, 0),    0)    desc,
    featured desc,
    published_at desc
  ) [$from..$to] {
    ${POST_CARD_FIELDS}
  }
`

export const AUTHORED_POSTS_COUNT_QUERY = groq`
  count(*[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && !(slug.current in $exclude)
    && !("policy-pulse" in coalesce(tags, []))
    && ($category == "" || category == $category)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
  ])
`

export const AUTHORED_POST_TAGS_QUERY = groq`
  array::unique(*[_type == "post" && defined(tags) && !(slug.current in $exclude) && !("policy-pulse" in coalesce(tags, []))].tags[])
`

/** Policy Pulse posts only */
export const POLICY_PULSE_PAGE_QUERY = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && "policy-pulse" in coalesce(tags, [])
  ] | order(published_at desc) [$from..$to] {
    ${POST_CARD_FIELDS}
  }
`

export const POLICY_PULSE_COUNT_QUERY = groq`
  count(*[
    _type == "post"
    && defined(slug.current)
    && defined(published_at)
    && "policy-pulse" in coalesce(tags, [])
  ])
`

export const RECENT_POSTS_QUERY = groq`
  *[_type == "post" && defined(published_at) && !("policy-pulse" in tags)]
  | order(published_at desc)[0...4] {
    ${POST_CARD_FIELDS}
  }
`

/** Our own guides only. Policy Pulse items are republished press releases, so we don't recommend them. */
export const ALL_POSTS_FOR_LINKING_QUERY = groq`
  *[_type == "post" && defined(slug.current) && defined(title) && !("policy-pulse" in coalesce(tags, []))] {
    "slug": slug.current,
    title,
    tags
  }
`

// ─── Global Search Index ──────────────────────────────────────────────────────

export const SEARCH_IDEAS_INDEX_QUERY = groq`
  *[_type == "businessIdea" && defined(slug.current) && defined(published_at)] {
    "slug": slug.current,
    title,
    industry,
    tags,
    budget_range,
    difficulty_level,
    featured,
    "cover": cover_image.asset->url
  }
`

export const SEARCH_POSTS_INDEX_QUERY = groq`
  *[_type == "post" && defined(slug.current) && defined(published_at)] {
    "slug": slug.current,
    title,
    category,
    tags,
    featured,
    "cover": cover_image.asset->url
  }
`

// ─── Startups ─────────────────────────────────────────────────────────────────

const STARTUP_CARD_FIELDS = groq`
  _id,
  name,
  legal_name,
  "slug": slug.current,
  tagline,
  short_description,
  industry,
  sub_industry,
  business_model,
  stage,
  status,
  hq_city,
  hq_state,
  founded_year,
  total_funding_raised,
  latest_valuation,
  tags,
  featured,
  verified,
  published_at,
  last_updated_at,
  "logo": logo { asset->{ url }, alt },
  "cover_image": cover_image { asset->{ url }, alt }
`

const FOUNDER_CARD_FIELDS = groq`
  _id,
  name,
  "slug": slug.current,
  short_bio,
  hometown,
  background,
  linkedin_url,
  "photo": photo { asset->{ url }, alt }
`

/**
 * STARTUPS_QUERY — filtered listing for /startups.
 *
 * All filter params are nullable and "" = no filter, mirroring IDEAS_PAGE_QUERY.
 * Funding range is matched by min/max bounds (pass null on $fundingMax to mean "no upper limit").
 * $city is matched case-insensitively against hq_city.
 */
export const STARTUPS_QUERY = groq`
  *[
    _type == "startup"
    && defined(slug.current)
    && defined(published_at)
    && ($industry == "" || industry == $industry)
    && ($stage    == "" || stage    == $stage)
    && ($status   == "" || status   == $status)
    && ($model    == "" || business_model == $model)
    && ($city     == "" || lower(coalesce(hq_city, "")) == lower($city))
    && ($foundedFrom == 0 || coalesce(founded_year, 0) >= $foundedFrom)
    && ($foundedTo   == 0 || coalesce(founded_year, 9999) <= $foundedTo)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
    && (
      $fundingMin == 0
        || coalesce(total_funding_raised, 0) >= $fundingMin
    )
    && (
      $fundingMax == 0
        || coalesce(total_funding_raised, 0) <= $fundingMax
    )
    && ($search == "" || [name, legal_name, tagline, short_description, industry, sub_industry, tags[]] match $search)
  ] | order(featured desc, coalesce(last_updated_at, published_at) desc, _id asc) [$from..$to] {
    ${STARTUP_CARD_FIELDS}
  }
`

export const STARTUPS_COUNT_QUERY = groq`
  count(*[
    _type == "startup"
    && defined(slug.current)
    && defined(published_at)
    && ($industry == "" || industry == $industry)
    && ($stage    == "" || stage    == $stage)
    && ($status   == "" || status   == $status)
    && ($model    == "" || business_model == $model)
    && ($city     == "" || lower(coalesce(hq_city, "")) == lower($city))
    && ($foundedFrom == 0 || coalesce(founded_year, 0) >= $foundedFrom)
    && ($foundedTo   == 0 || coalesce(founded_year, 9999) <= $foundedTo)
    && (count($tags) == 0 || count(tags[@ in $tags]) > 0)
    && ($fundingMin == 0 || coalesce(total_funding_raised, 0) >= $fundingMin)
    && ($fundingMax == 0 || coalesce(total_funding_raised, 0) <= $fundingMax)
    && ($search == "" || [name, legal_name, tagline, short_description, industry, sub_industry, tags[]] match $search)
  ])
`

export const STARTUP_BY_SLUG_QUERY = groq`
  *[_type == "startup" && slug.current == $slug][0] {
    ${STARTUP_CARD_FIELDS},
    _updatedAt,
    cin,
    website,
    long_story,
    milestones,
    financials,
    funding_rounds,
    key_executives,
    board,
    seo_title,
    seo_description,
    "og_image": og_image { asset->{ url } },
    data_sources,
    "founders": founders[]-> {
      ${FOUNDER_CARD_FIELDS}
    },
    "competitors": competitors[]-> {
      _id,
      name,
      "slug": slug.current,
      tagline,
      industry,
      stage,
      "logo": logo { asset->{ url }, alt }
    },
    "related_ideas": related_ideas[]-> {
      _id,
      title,
      "slug": slug.current,
      industry,
      "cover_image": cover_image { asset->{ url }, alt }
    },
    "parent_company": parent_company-> {
      _id,
      name,
      "slug": slug.current
    }
  }
`

export const STARTUP_SLUGS_QUERY = groq`
  *[_type == "startup" && defined(slug.current)] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, last_updated_at, _createdAt)
  }
`

export const STARTUP_TAGS_QUERY = groq`
  array::unique(*[_type == "startup" && defined(tags)].tags[])
`

export const STARTUP_CITIES_QUERY = groq`
  array::unique(*[_type == "startup" && defined(hq_city)].hq_city)
`

/** Recently updated startups — homepage / sidebar surface. */
export const RECENT_STARTUPS_QUERY = groq`
  *[_type == "startup" && defined(published_at)]
  | order(coalesce(last_updated_at, published_at) desc)[0...6] {
    ${STARTUP_CARD_FIELDS}
  }
`

/** Light list of indexable startups, used to link profiles to each other. */
export const STARTUPS_FOR_LINKING_QUERY = groq`
  *[_type == "startup" && defined(slug.current) && ${STARTUP_INDEXABLE_GROQ}] {
    "slug": slug.current,
    name,
    tagline,
    industry
  }
`

// Sitemap-only: just the profiles worth indexing (see lib/seo.ts). The plain
// *_SLUGS_QUERY constants above are still used by generateStaticParams.
export const STARTUP_SITEMAP_QUERY = groq`
  *[_type == "startup" && defined(slug.current) && ${STARTUP_INDEXABLE_GROQ}] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, last_updated_at, _createdAt)
  }
`

export const FOUNDER_SITEMAP_QUERY = groq`
  *[_type == "startupFounder" && defined(slug.current) && ${FOUNDER_INDEXABLE_GROQ}] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, last_updated_at, _createdAt)
  }
`

export const FOUNDER_BY_SLUG_QUERY = groq`
  *[_type == "startupFounder" && slug.current == $slug][0] {
    ${FOUNDER_CARD_FIELDS},
    _updatedAt,
    long_bio,
    twitter_handle,
    personal_site,
    verified,
    data_sources,
    "startups": *[_type == "startup" && references(^._id)] | order(coalesce(last_updated_at, published_at) desc) {
      ${STARTUP_CARD_FIELDS}
    }
  }
`

export const FOUNDER_SLUGS_QUERY = groq`
  *[_type == "startupFounder" && defined(slug.current)] {
    "slug": slug.current,
    "lastmod": coalesce(_updatedAt, last_updated_at, _createdAt)
  }
`

export const SEARCH_DEEP_QUERY = groq`
  {
    "ideas": *[
      _type == "businessIdea"
      && defined(slug.current)
      && defined(published_at)
      && [title, description, industry, tags[]] match $q
    ] | order(featured desc, published_at desc)[0...8] {
      "slug": slug.current,
      title,
      industry,
      tags,
      "cover": cover_image.asset->url
    },
    "posts": *[
      _type == "post"
      && defined(slug.current)
      && defined(published_at)
      && [title, excerpt, category, tags[]] match $q
    ] | order(featured desc, published_at desc)[0...6] {
      "slug": slug.current,
      title,
      category,
      tags,
      "cover": cover_image.asset->url
    }
  }
`
