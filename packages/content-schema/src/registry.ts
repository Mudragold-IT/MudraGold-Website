import { BLOCK_SCHEMAS, BLOCK_TYPES, type BlockType } from './blocks.js'

/**
 * Field descriptors. Phase 2's admin builds one form per entry from this table,
 * so a new block type appears in the "add section" menu with no admin code.
 */
export type FieldDescriptor = {
  name: string
  type: 'text' | 'richtext' | 'number' | 'bool' | 'select' | 'image' | 'image_list' | 'link' | 'ref' | 'array'
  label: string
  required?: boolean
}

const BLOCK_LABELS: Record<BlockType, string> = {
  hero: 'Hero',
  rich_text: 'Text',
  image_text: 'Image + text',
  process_steps: 'Process steps',
  rate_strip: 'Rate strip',
  card_grid: 'Card grid',
  gallery_strip: 'Gallery strip',
  faq_accordion: 'FAQ accordion',
  offer_strip: 'Offer strip',
  call_to_action: 'Call to action',
  video: 'Video',
  logo_strip: 'Logo strip',
  contact_form: 'Contact form',
  bento_grid: 'Bento grid',
  value_estimator: 'Value estimator',
  testimonial_videos: 'Testimonial videos',
  proof_row: 'Figures band',
}

const BLOCK_FIELDS: Record<BlockType, FieldDescriptor[]> = {
  proof_row: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'intro', type: 'text', label: 'Intro line' },
    { name: 'items', type: 'array', label: 'Figures (2-4)', required: true },
  ],
  hero: [
    { name: 'heading', type: 'text', label: 'Heading', required: true },
    { name: 'subheading', type: 'text', label: 'Subheading' },
    { name: 'image', type: 'image', label: 'Image' },
    { name: 'primary_cta', type: 'link', label: 'Primary button', required: true },
    { name: 'secondary_cta', type: 'link', label: 'Second button' },
    { name: 'variant', type: 'select', label: 'Layout', required: true },
  ],
  rich_text: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'body', type: 'richtext', label: 'Body', required: true },
    { name: 'bullets', type: 'array', label: 'Bullets' },
    { name: 'align', type: 'select', label: 'Align', required: true },
  ],
  image_text: [
    { name: 'image', type: 'image', label: 'Image' },
    { name: 'alt', type: 'text', label: 'Image description', required: true },
    { name: 'heading', type: 'text', label: 'Heading', required: true },
    { name: 'body', type: 'richtext', label: 'Body', required: true },
    { name: 'image_side', type: 'select', label: 'Image side', required: true },
    { name: 'image_size', type: 'select', label: 'Image size' },
    { name: 'cta', type: 'link', label: 'Button' },
  ],
  process_steps: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'steps', type: 'array', label: 'Steps (3-6)', required: true },
    { name: 'note', type: 'text', label: 'Line under the steps' },
    { name: 'note_cta', type: 'link', label: 'Button under the steps' },
  ],
  rate_strip: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'cities', type: 'array', label: 'Cities (empty = all)' },
    { name: 'metals', type: 'array', label: 'Metals' },
    { name: 'show_updated_at', type: 'bool', label: 'Show last updated' },
    { name: 'disclaimer', type: 'text', label: 'Disclaimer', required: true },
  ],
  card_grid: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'source', type: 'select', label: 'Source', required: true },
    { name: 'limit', type: 'number', label: 'How many' },
    { name: 'columns', type: 'select', label: 'Columns' },
    { name: 'cta', type: 'link', label: 'Button' },
  ],
  gallery_strip: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'album', type: 'ref', label: 'Album' },
    { name: 'photos', type: 'image_list', label: 'Photos (album wins if set)' },
    { name: 'limit', type: 'number', label: 'How many' },
  ],
  faq_accordion: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'source', type: 'select', label: 'Source' },
    { name: 'faq_ids', type: 'ref', label: 'Questions' },
    { name: 'limit', type: 'number', label: 'How many' },
  ],
  offer_strip: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'offer_id', type: 'ref', label: 'Offer (empty = newest live)' },
    { name: 'style', type: 'select', label: 'Style' },
  ],
  call_to_action: [
    { name: 'heading', type: 'text', label: 'Heading', required: true },
    { name: 'body', type: 'text', label: 'Body' },
    { name: 'primary_cta', type: 'link', label: 'Primary button', required: true },
    { name: 'secondary_cta', type: 'link', label: 'Second button' },
    { name: 'tone', type: 'select', label: 'Tone' },
  ],
  video: [
    { name: 'youtube_url', type: 'text', label: 'YouTube link', required: true },
    { name: 'caption', type: 'text', label: 'Caption', required: true },
    { name: 'poster', type: 'image', label: 'Poster' },
  ],
  logo_strip: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'logos', type: 'array', label: 'Logos' },
  ],
  contact_form: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'form_id', type: 'select', label: 'Form' },
    { name: 'route_to_branch', type: 'ref', label: 'Route to branch' },
    { name: 'show_whatsapp', type: 'bool', label: 'Show WhatsApp' },
  ],
  bento_grid: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'intro', type: 'text', label: 'Intro' },
    { name: 'items', type: 'array', label: 'Boxes (2-8)', required: true },
  ],
  value_estimator: [
    { name: 'heading', type: 'text', label: 'Heading', required: true },
    { name: 'body', type: 'richtext', label: 'Body' },
    { name: 'min_grams', type: 'number', label: 'Lightest weight' },
    { name: 'max_grams', type: 'number', label: 'Heaviest weight' },
    { name: 'step_grams', type: 'number', label: 'Slider step' },
    { name: 'default_grams', type: 'number', label: 'Starting weight' },
    { name: 'purity_options', type: 'array', label: 'Purity choices', required: true },
    { name: 'quick_amounts', type: 'array', label: 'Quick weight buttons' },
    { name: 'note', type: 'text', label: 'Note under the control', required: true },
    { name: 'handoff_note', type: 'text', label: 'Line under the Calculate button', required: true },
    { name: 'whatsapp_message', type: 'text', label: 'WhatsApp message template', required: true },
    { name: 'call_cta', type: 'link', label: 'Call button', required: true },
    { name: 'whatsapp_cta_label', type: 'text', label: 'WhatsApp button label', required: true },
  ],
  testimonial_videos: [
    { name: 'heading', type: 'text', label: 'Heading', required: true },
    { name: 'intro', type: 'text', label: 'Intro' },
    { name: 'items', type: 'array', label: 'Videos' },
    { name: 'cta', type: 'link', label: 'Link under the videos' },
  ],
}

export const SECTION_REGISTRY = BLOCK_TYPES.map((type) => ({
  type,
  label: BLOCK_LABELS[type],
  schema: BLOCK_SCHEMAS[type],
  fields: BLOCK_FIELDS[type],
}))

export const SECTION_REGISTRY_BY_TYPE = Object.fromEntries(
  SECTION_REGISTRY.map((entry) => [entry.type, entry]),
)
