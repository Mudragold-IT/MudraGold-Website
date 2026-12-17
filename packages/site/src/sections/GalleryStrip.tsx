import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Media } from '../components/Placeholder'
import { content } from '../lib/content'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  album?: string | null
  photos?: string[]
  limit?: number
}

export function GalleryStrip(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const album = props.album ? content.albums.find((a) => a.id === props.album) : undefined
  const fromAlbum = album ? [...album.photos].sort((a, b) => a.order - b.order) : []
  const items = (fromAlbum.length
    ? fromAlbum.map((p) => ({ src: p.media, alt: p.alt }))
    : (props.photos ?? []).map((src) => ({ src, alt: { en: 'Photo' } as LocalizedString }))
  ).slice(0, props.limit ?? 6)

  if (!items.length) return null

  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <div className="gallery">
        {items.map((item, i) => (
          <Media key={i} src={item.src} alt={item.alt} lang={lang} />
        ))}
      </div>
    </Section>
  )
}
