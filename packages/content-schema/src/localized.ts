import { z } from 'zod'

/**
 * Every user-visible text field is LocalizedString. `hi` may be missing in
 * Phase 1..4; the renderer falls back to `en` per field.
 */
export const LocalizedString = z.object({
  en: z.string(),
  hi: z.string().optional(),
})
export type LocalizedString = z.infer<typeof LocalizedString>

export const LINK_KINDS = ['internal', 'external', 'tel', 'whatsapp'] as const

export const Link = z.object({
  label: LocalizedString,
  href: z.string(),
  kind: z.enum(LINK_KINDS),
})
export type Link = z.infer<typeof Link>

/** Media key or repo path. Null means "no image yet" - the site draws a labelled placeholder tile. */
export const ImageRef = z.string().min(1).nullable()
export type ImageRef = z.infer<typeof ImageRef>
