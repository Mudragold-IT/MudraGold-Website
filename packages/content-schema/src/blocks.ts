import { z } from 'zod'
import { ImageRef, Link, LocalizedString } from './localized.js'

/**
 * The 13 block types of the section library (build spec section 3).
 *
 * Two hard rules live in this file and must never be relaxed:
 *  - there is no field for a pledged-gold deduction rate;
 *  - there is no field for coin making charges or a staff rate list.
 * If a future block type needs one of those, it is out of scope, not a schema change.
 */

const Image = ImageRef
const OptLocalized = LocalizedString.optional()

export const HeroBlock = z.object({
  image_mobile: z.string().nullable().default(null),
  heading: LocalizedString,
  subheading: OptLocalized,
  image: Image.default(null),
  primary_cta: Link,
  secondary_cta: Link.optional(),
  variant: z.enum(['plain', 'image_right', 'overlay']).default('plain'),
})

export const RichTextBlock = z.object({
  heading: OptLocalized,
  body: LocalizedString,
  bullets: z.array(LocalizedString).default([]),
  align: z.enum(['left', 'center']).default('left'),
})

export const ImageTextBlock = z.object({
  image: Image.default(null),
  alt: LocalizedString,
  heading: LocalizedString,
  body: LocalizedString,
  image_side: z.enum(['left', 'right']).default('left'),
  /** 'compact' keeps a small supplied photo at its own size instead of stretching it. */
  image_size: z.enum(['default', 'compact']).default('default'),
  cta: Link.optional(),
})

export const ProcessStepsBlock = z.object({
  heading: OptLocalized,
  steps: z
    .array(
      z.object({
        icon: Image.default(null),
        title: LocalizedString,
        text: LocalizedString,
      }),
    )
    .min(3)
    .max(6),
  /** A line under the steps, for the one thing a reader must know before coming in. */
  note: OptLocalized,
  note_cta: Link.optional(),
})

export const RateStripBlock = z.object({
  heading: OptLocalized,
  cities: z.array(z.string()).default([]),
  metals: z.array(z.enum(['gold', 'silver'])).default([]),
  show_updated_at: z.boolean().default(true),
  disclaimer: LocalizedString,
})

export const CardGridBlock = z.object({
  heading: OptLocalized,
  source: z.enum(['branches', 'testimonials', 'coins']),
  limit: z.number().int().min(1).max(50).default(3),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  cta: Link.optional(),
})

export const GalleryStripBlock = z.object({
  heading: OptLocalized,
  album: z.string().nullable().default(null),
  photos: z.array(z.string()).default([]),
  limit: z.number().int().min(1).max(50).default(6),
})

export const FaqAccordionBlock = z.object({
  heading: OptLocalized,
  source: z.enum(['collection', 'manual']).default('collection'),
  faq_ids: z.array(z.string()).default([]),
  limit: z.number().int().min(1).max(50).default(6),
})

export const OfferStripBlock = z.object({
  heading: OptLocalized,
  offer_id: z.string().nullable().default(null),
  style: z.enum(['bar', 'card']).default('bar'),
})

export const CallToActionBlock = z.object({
  heading: LocalizedString,
  body: OptLocalized,
  primary_cta: Link,
  secondary_cta: Link.optional(),
  tone: z.enum(['brand', 'dark', 'quiet']).default('brand'),
})

export const VideoBlock = z.object({
  youtube_url: z.string().url(),
  caption: LocalizedString,
  poster: Image.default(null),
})

export const LogoStripBlock = z.object({
  heading: OptLocalized,
  logos: z
    .array(
      z.object({
        image: Image,
        alt: LocalizedString,
        link: Link.optional(),
      }),
    )
    .default([]),
})

export const ContactFormBlock = z.object({
  heading: OptLocalized,
  form_id: z.enum(['enquiry', 'callback']).default('enquiry'),
  route_to_branch: z.string().nullable().default(null),
  show_whatsapp: z.boolean().default(true),
})


/**
 * Bento grid: key features in boxes of different sizes. No rate figure may appear
 * in an item - a "live rate" feature is described, never numbered.
 */
export const BentoGridBlock = z.object({
  heading: OptLocalized,
  intro: OptLocalized,
  items: z
    .array(
      z.object({
        icon: Image.default(null),
        title: LocalizedString,
        text: LocalizedString,
        span: z.enum(['normal', 'wide', 'tall']).default('normal'),
        accent: z.boolean().default(false),
      }),
    )
    .min(2)
    .max(8),
})

/**
 * Value estimator. It collects weight and purity and hands off to a call or a
 * WhatsApp message that carries those details. It must never compute or show a
 * rupee figure: a price here would disclose the rate the owner refuses to publish.
 */
export const ValueEstimatorBlock = z.object({
  heading: LocalizedString,
  body: OptLocalized,
  min_grams: z.number().positive().default(1),
  max_grams: z.number().positive().default(200),
  step_grams: z.number().positive().default(0.5),
  default_grams: z.number().positive().default(10),
  purity_options: z
    .array(z.object({ label: LocalizedString, value: z.number().positive() }))
    .min(1),
  quick_amounts: z.array(z.number().positive()).default([2, 5, 10]),
  note: LocalizedString,
  /** Shown under the Calculate button: where the exact value is confirmed. */
  handoff_note: LocalizedString,
  whatsapp_message: LocalizedString,
  call_cta: Link,
  whatsapp_cta_label: LocalizedString,
})

/**
 * Customer testimonial videos, one per item. Portrait 9:16, self-hosted.
 * Nothing plays until the visitor presses play: no autoplay, no audio on load.
 */
export const TestimonialVideosBlock = z.object({
  heading: LocalizedString,
  intro: OptLocalized,
  items: z
    .array(
      z.object({
        video: z.string().min(1),
        poster: z.string().min(1),
        caption: OptLocalized,
        note: OptLocalized,
      }),
    )
    .min(1),
  cta: Link.optional(),
})

/**
 * The figures band. Counts only - customers, years, branches, cities. A rate, a
 * price or an amount of money is never a value here.
 */
export const ProofRowBlock = z.object({
  heading: OptLocalized,
  intro: OptLocalized,
  items: z
    .array(
      z.object({
        value: z.number().nonnegative(),
        prefix: z.string().nullable().default(null),
        suffix: z.string().nullable().default(null),
        label: LocalizedString,
      }),
    )
    .min(2)
    .max(4),
})

export const BLOCK_SCHEMAS = {
  hero: HeroBlock,
  rich_text: RichTextBlock,
  image_text: ImageTextBlock,
  process_steps: ProcessStepsBlock,
  rate_strip: RateStripBlock,
  card_grid: CardGridBlock,
  gallery_strip: GalleryStripBlock,
  faq_accordion: FaqAccordionBlock,
  offer_strip: OfferStripBlock,
  call_to_action: CallToActionBlock,
  video: VideoBlock,
  logo_strip: LogoStripBlock,
  contact_form: ContactFormBlock,
  bento_grid: BentoGridBlock,
  value_estimator: ValueEstimatorBlock,
  testimonial_videos: TestimonialVideosBlock,
  proof_row: ProofRowBlock,
} as const

export type BlockType = keyof typeof BLOCK_SCHEMAS
export const BLOCK_TYPES = Object.keys(BLOCK_SCHEMAS) as BlockType[]

export type Block =
  | ({ id: string; type: 'hero'; hidden: boolean } & z.infer<typeof HeroBlock>)
  | ({ id: string; type: 'rich_text'; hidden: boolean } & z.infer<typeof RichTextBlock>)
  | ({ id: string; type: 'image_text'; hidden: boolean } & z.infer<typeof ImageTextBlock>)
  | ({ id: string; type: 'process_steps'; hidden: boolean } & z.infer<typeof ProcessStepsBlock>)
  | ({ id: string; type: 'rate_strip'; hidden: boolean } & z.infer<typeof RateStripBlock>)
  | ({ id: string; type: 'card_grid'; hidden: boolean } & z.infer<typeof CardGridBlock>)
  | ({ id: string; type: 'gallery_strip'; hidden: boolean } & z.infer<typeof GalleryStripBlock>)
  | ({ id: string; type: 'faq_accordion'; hidden: boolean } & z.infer<typeof FaqAccordionBlock>)
  | ({ id: string; type: 'offer_strip'; hidden: boolean } & z.infer<typeof OfferStripBlock>)
  | ({ id: string; type: 'call_to_action'; hidden: boolean } & z.infer<typeof CallToActionBlock>)
  | ({ id: string; type: 'video'; hidden: boolean } & z.infer<typeof VideoBlock>)
  | ({ id: string; type: 'logo_strip'; hidden: boolean } & z.infer<typeof LogoStripBlock>)
  | ({ id: string; type: 'contact_form'; hidden: boolean } & z.infer<typeof ContactFormBlock>)
  | ({ id: string; type: 'bento_grid'; hidden: boolean } & z.infer<typeof BentoGridBlock>)
  | ({ id: string; type: 'value_estimator'; hidden: boolean } & z.infer<typeof ValueEstimatorBlock>)
  | ({ id: string; type: 'testimonial_videos'; hidden: boolean } & z.infer<typeof TestimonialVideosBlock>)

export const BlockEnvelope = z.object({
  id: z.string().min(1),
  type: z.enum(BLOCK_TYPES as [BlockType, ...BlockType[]]),
  hidden: z.boolean().default(false),
  props: z.record(z.string(), z.unknown()),
})
export type BlockEnvelope = z.infer<typeof BlockEnvelope>
