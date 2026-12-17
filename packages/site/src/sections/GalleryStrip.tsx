import { useCallback, useEffect, useRef, useState } from 'react'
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

/**
 * Photos. From 1024 up they are a distributed grid; below that they are a
 * sideways carousel with real previous/next buttons, the position announced to a
 * screen reader, and nothing that traps the page's own vertical scrolling.
 */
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
      <GalleryRail items={items} lang={lang} />
    </Section>
  )
}

/**
 * The rail and its buttons. A real component element, not a function called
 * inline: the section renderers run as plain functions, so hooks inside them
 * would land on the wrong fibre.
 */
function GalleryRail({ items, lang }: { items: { src: string; alt: LocalizedString }[]; lang: string }) {
  const rail = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  /* positions are read from the cards themselves: the card nearest the rail's
     left edge is the one the reader is looking at, whatever the gap or width */
  const cardLefts = useCallback(() => {
    const el = rail.current
    if (!el) return []
    const railLeft = el.getBoundingClientRect().left
    return Array.from(el.children).map(
      (k) => (k as HTMLElement).getBoundingClientRect().left - railLeft + el.scrollLeft,
    )
  }, [])

  const nearest = useCallback(() => {
    const el = rail.current
    if (!el) return 0
    const lefts = cardLefts()
    let best = 0
    let bestD = Infinity
    lefts.forEach((left, i) => {
      const d = Math.abs(left - el.scrollLeft)
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    return best
  }, [cardLefts])

  const step = useCallback(
    (dir: number) => {
      const el = rail.current
      if (!el) return
      const lefts = cardLefts()
      const target = Math.min(Math.max(nearest() + dir, 0), lefts.length - 1)
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollTo({ left: lefts[target], behavior: reduce ? 'auto' : 'smooth' })
    },
    [cardLefts, nearest],
  )

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const onScroll = () => setIndex(nearest())
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [nearest, items.length])

  return (
      <div className="gallery-block">
        <div className="gallery" ref={rail}>
          {items.map((item, i) => (
            <Media key={i} src={item.src} alt={item.alt} lang={lang} />
          ))}
        </div>
        {items.length > 1 ? (
          <div className="gallery__nav">
            <button
              type="button"
              className="gallery__btn"
              onClick={() => step(-1)}
              disabled={index === 0}
              aria-label={lang === 'hi' ? 'पिछली फ़ोटो' : 'Previous photo'}
            >
              <span aria-hidden="true">←</span>
            </button>
            <p className="gallery__pos" aria-live="polite">
              {lang === 'hi'
                ? `फ़ोटो ${index + 1} / ${items.length}`
                : `Photo ${index + 1} of ${items.length}`}
            </p>
            <button
              type="button"
              className="gallery__btn"
              onClick={() => step(1)}
              disabled={index === items.length - 1}
              aria-label={lang === 'hi' ? 'अगली फ़ोटो' : 'Next photo'}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : null}
      </div>
  )
}
