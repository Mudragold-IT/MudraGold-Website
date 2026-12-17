import type { BlockEnvelope } from '@mudra/content-schema'
import { Hero } from './Hero'
import { RichText } from './RichText'
import { ImageText } from './ImageText'
import { ProcessSteps } from './ProcessSteps'
import { RateStrip } from './RateStrip'
import { CardGrid } from './CardGrid'
import { GalleryStrip } from './GalleryStrip'
import { FaqAccordion } from './FaqAccordion'
import { OfferStrip } from './OfferStrip'
import { CallToAction } from './CallToAction'
import { Video } from './Video'
import { LogoStrip } from './LogoStrip'
import { ContactForm } from './ContactForm'
import { BentoGrid } from './BentoGrid'
import { ValueEstimator } from './ValueEstimator'
import { TestimonialVideos } from './TestimonialVideos'
import { ProofRow } from './ProofRow'
import type { Ctx } from './types'

type Renderer = (props: any, ctx: Ctx) => JSX.Element | null

/**
 * One entry per block type. A block type that is not in this map is skipped at
 * render, never fatal - that is what keeps old pages safe as the library grows.
 */
export const SECTION_RENDERERS: Record<string, Renderer> = {
  hero: Hero,
  rich_text: RichText,
  image_text: ImageText,
  process_steps: ProcessSteps,
  rate_strip: RateStrip,
  card_grid: CardGrid,
  gallery_strip: GalleryStrip,
  faq_accordion: FaqAccordion,
  offer_strip: OfferStrip,
  call_to_action: CallToAction,
  video: Video,
  logo_strip: LogoStrip,
  contact_form: ContactForm,
  bento_grid: BentoGrid,
  value_estimator: ValueEstimator,
  testimonial_videos: TestimonialVideos,
  proof_row: ProofRow,
}

export function BlockRenderer({ block, ctx }: { block: BlockEnvelope; ctx: Ctx }) {
  if (block.hidden) return null
  const renderer = SECTION_RENDERERS[block.type]
  if (!renderer) return null
  return <>{renderer(block.props, ctx)}</>
}
