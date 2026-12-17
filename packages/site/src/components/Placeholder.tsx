import { t, type Lang } from '../lib/i18n'
import type { LocalizedString } from '@mudra/content-schema'

type Props = {
  alt: LocalizedString
  src?: string | null
  lang: Lang
  size?: 'default' | 'tall' | 'wide'
}

/**
 * Renders the image if there is one. With no image it draws a clearly labelled
 * placeholder tile - never a stock photo and never a made-up scene.
 */
export function Media({ alt, src, lang, size = 'default' }: Props) {
  const label = t(alt, lang)
  if (src) {
    return <img src={src} alt={label} loading="lazy" decoding="async" />
  }
  return (
    <div className={['ph', size === 'tall' ? 'ph--tall' : '', size === 'wide' ? 'ph--wide' : ''].filter(Boolean).join(' ')} role="img" aria-label={label}>
      <span className="ph__label">{label}</span>
    </div>
  )
}
