import { z } from 'zod'
import { BlockEnvelope } from './blocks.js'
import { ImageRef, Link, LocalizedString } from './localized.js'

const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase slug')
const Route = z.string().regex(/^\/[a-z0-9\-/]*$/, 'route must start with /')

export const Settings = z.object({
  brand_name: LocalizedString,
  brand_name_hi: LocalizedString,
  tagline: LocalizedString,
  logo: ImageRef.default(null),
  logo_dark: ImageRef.default(null),
  phone_primary: z.string().regex(/^\+91[0-9]{10}$/, 'phone_primary must be +91XXXXXXXXXX'),
  phone_secondary: z.string().nullable().default(null),
  whatsapp_number: z.string().regex(/^\+91[0-9]{10}$/),
  email_public: z.string().email(),
  enquiry_inbox: z.string().email(),
  address_registered: LocalizedString,
  instagram_url: Link.nullable().default(null),
  facebook_url: Link.nullable().default(null),
  linkedin_url: Link.nullable().default(null),
  google_business_url: Link.nullable().default(null),
  youtube_url: Link.nullable().default(null),
  announcement: z.object({
    enabled: z.boolean().default(false),
    text: LocalizedString,
    link: Link.optional(),
    from: z.string().nullable().default(null),
    to: z.string().nullable().default(null),
  }),
  footer_note: LocalizedString,
  analytics_ids: z
    .object({ ga4: z.string().optional(), meta_pixel: z.string().optional() })
    .default({}),
  default_language: z.enum(['en', 'hi']).default('en'),
  rate_reminder_hour: z.number().int().min(0).max(23).default(11),
})
export type Settings = z.infer<typeof Settings>

export const Page = z.object({
  id: Slug,
  lang: z.enum(['en', 'hi']),
  route: Route,
  title: LocalizedString,
  meta_description: LocalizedString,
  og_title: LocalizedString,
  og_description: LocalizedString,
  og_image: ImageRef.default(null),
  noindex: z.boolean().default(false),
  status: z.enum(['draft', 'published']),
  /** true while the copy is a layout preview rather than final copy. Renders a visible notice. */
  placeholder: z.boolean().default(false),
  blocks: z.array(BlockEnvelope).default([]),
})
export type Page = z.infer<typeof Page>

export const Branch = z.object({
  id: Slug,
  name: LocalizedString,
  status: z.enum(['open', 'opening_soon', 'closed']),
  address: LocalizedString,
  city: LocalizedString,
  pincode: z.string().nullable().default(null),
  phone: z.string().nullable().default(null),
  whatsapp: z.string().nullable().default(null),
  hours: z
    .array(z.object({ days: LocalizedString, open: z.string(), close: z.string() }))
    .default([]),
  map_lat: z.number().nullable().default(null),
  map_lng: z.number().nullable().default(null),
  map_link: z.string().nullable().default(null),
  google_profile_url: z.string().nullable().default(null),
  photos: z.array(z.string()).default([]),
  is_head_office: z.boolean().default(false),
  order: z.number().int().default(0),
})
export type Branch = z.infer<typeof Branch>

export const RateRow = z.object({
  city: LocalizedString,
  metal: z.enum(['gold', 'silver']),
  karat: z.union([z.literal(24), z.literal(22), z.literal(18), z.literal(14), z.literal(999)]),
  rate_per_gram: z.number().min(0),
  note: LocalizedString.optional(),
})

export const Rates = z.object({
  updated_at: z.string(),
  updated_by: z.string(),
  /**
   * Off by default and switched off for this owner: he will not publish a rate,
   * because the counter negotiates and quotes a rate that can move. The collection
   * stays so a feed or a per-branch quote can be turned on later without a migration;
   * while this is false nothing renders and no rate screen belongs in the admin.
   */
  publish: z.boolean().default(false),
  note: z.string().optional(),
  cities: z.array(RateRow).default([]),
  disclaimer: LocalizedString,
  stale_after_hours: z.number().int().default(26),
})
export type Rates = z.infer<typeof Rates>

export const Testimonial = z.object({
  id: Slug,
  name: LocalizedString,
  quote: LocalizedString,
  city: LocalizedString,
  branch: z.string().nullable().default(null),
  photo: ImageRef.default(null),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  source: z.enum(['site', 'google', 'whatsapp']),
  consent_on_file: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().default(0),
})
export type Testimonial = z.infer<typeof Testimonial>

export const Album = z.object({
  id: Slug,
  title: LocalizedString,
  cover: ImageRef.default(null),
  order: z.number().int().default(0),
  photos: z
    .array(z.object({ media: z.string(), alt: LocalizedString, order: z.number().int().default(0) }))
    .default([]),
})
export type Album = z.infer<typeof Album>

export const Offer = z.object({
  id: Slug,
  title: LocalizedString,
  text: LocalizedString,
  image: ImageRef.default(null),
  branches: z.array(z.string()).default([]),
  valid_from: z.string(),
  valid_to: z.string(),
  enabled: z.boolean().default(false),
  cta: Link.optional(),
})
export type Offer = z.infer<typeof Offer>

export const Category = z.object({
  id: Slug,
  name: LocalizedString,
  slug: Slug,
})

export const Post = z.object({
  id: Slug,
  slug: Slug,
  title: LocalizedString,
  excerpt: LocalizedString,
  cover: ImageRef.default(null),
  body: LocalizedString,
  category: z.string().nullable().default(null),
  tags: z.array(z.string()).default([]),
  author: z.string(),
  published_at: z.string(),
  status: z.enum(['draft', 'scheduled', 'published']),
  meta_title: LocalizedString,
  meta_description: LocalizedString,
  reading_minutes: z.number().int().min(1).default(3),
  placeholder: z.boolean().default(false),
})
export type Post = z.infer<typeof Post>

export const Faq = z.object({
  id: Slug,
  question: LocalizedString,
  answer: LocalizedString,
  show_on: z.array(z.string()).default(['all']),
  order: z.number().int().default(0),
})
export type Faq = z.infer<typeof Faq>

export const Coin = z.object({
  id: Slug,
  name: LocalizedString,
  metal: z.enum(['gold', 'silver']),
  weight_g: z.number().positive().nullable().default(null),
  description: LocalizedString,
  image: ImageRef.default(null),
  custom_logo: z.boolean().default(false),
  placeholder: z.boolean().default(false),
})
export type Coin = z.infer<typeof Coin>

export const Media = z.object({
  key: z.string(),
  url: z.string(),
  width: z.number().int(),
  height: z.number().int(),
  mime: z.string(),
  alt: LocalizedString,
  byte_size: z.number().int(),
  uploaded_at: z.string(),
  uploaded_by: z.string(),
  used_on: z.array(z.string()).default([]),
})

export const Redirect = z.object({
  from: z.string(),
  to: z.string(),
  code: z.union([z.literal(301), z.literal(302)]),
})
export type Redirect = z.infer<typeof Redirect>
