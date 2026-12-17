import { useRef, useState } from 'react'
import type { Link as LinkT, LocalizedString } from '@mudra/content-schema'
import { t, type Lang } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Cta } from '../components/Cta'
import type { Ctx } from './types'

type Item = {
  video: string
  poster: string
  caption?: LocalizedString | null
  note?: LocalizedString | null
}
type Props = { heading: LocalizedString; intro?: LocalizedString | null; items: Item[]; cta?: LinkT | null }

/**
 * One video. The poster is drawn as its own image over the player until the
 * visitor presses play, so nothing the browser paints from the video file
 * (first frame, intro card) is ever what they see, and nothing downloads or
 * plays before the press.
 */
function TestimonialFrame({ item, lang }: { item: Item; lang: Lang }) {
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLVideoElement>(null)
  const label = item.caption ? t(item.caption, lang) : 'Mudra Gold customer video'

  const start = () => {
    setPlaying(true)
    ref.current?.play().catch(() => {})
  }

  return (
    <div className="testimonial__frame">
      <video
        ref={ref}
        className="testimonial__video"
        controls
        preload="none"
        playsInline
        poster={playing ? item.poster : undefined}
        aria-label={label}
      >
        <source src={item.video} type="video/mp4" />
      </video>
      {!playing ? (
        <button className="testimonial__play" type="button" onClick={start} aria-label={'Play: ' + label}>
          <img src={item.poster} alt="" width="720" height="1280" loading="lazy" />
          <span className="testimonial__playbtn" aria-hidden="true">
            &#9654;
          </span>
        </button>
      ) : null}
    </div>
  )
}

export function TestimonialVideos(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const items = props.items ?? []
  if (!items.length) return null
  return (
    <Section>
      <div className="reviews-band">
      <SectionHead heading={t(props.heading, lang)} />
      {props.intro ? <p className="section-intro">{t(props.intro, lang)}</p> : null}
      <div className="testimonials">
        {items.map((item, i) => (
          <figure className="testimonial" key={i}>
            <TestimonialFrame item={item} lang={lang} />
            {item.caption ? <figcaption>{t(item.caption, lang)}</figcaption> : null}
            {item.note ? <p className="testimonial__note">{t(item.note, lang)}</p> : null}
          </figure>
        ))}
      </div>
      {props.cta ? (
        <div className="btn-row">
          <Cta link={props.cta} lang={lang} variant="outline" />
        </div>
      ) : null}
      </div>
    </Section>
  )
}
