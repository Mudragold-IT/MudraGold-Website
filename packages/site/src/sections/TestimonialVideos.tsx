import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import type { Ctx } from './types'

type Item = {
  video: string
  poster: string
  caption?: LocalizedString | null
  note?: LocalizedString | null
}
type Props = { heading: LocalizedString; intro?: LocalizedString | null; items: Item[] }

/**
 * Customer videos, portrait 9:16, served from the site itself.
 * Nothing loads or plays until the visitor presses play: no autoplay, no audio
 * on page load, and the poster carries the first frame so there is no black box.
 */
export function TestimonialVideos(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const items = props.items ?? []
  if (!items.length) return null
  return (
    <Section>
      <SectionHead heading={t(props.heading, lang)} />
      {props.intro ? <p className="section-intro">{t(props.intro, lang)}</p> : null}
      <div className="testimonials">
        {items.map((item, i) => (
          <figure className="testimonial" key={i}>
            <div className="testimonial__frame">
              <video
                className="testimonial__video"
                controls
                preload="none"
                playsInline
                poster={item.poster}
                aria-label={item.caption ? t(item.caption, lang) : undefined}
              >
                <source src={item.video} type="video/mp4" />
              </video>
            </div>
            {item.caption ? <figcaption>{t(item.caption, lang)}</figcaption> : null}
            {item.note ? <p className="testimonial__note">{t(item.note, lang)}</p> : null}
          </figure>
        ))}
      </div>
    </Section>
  )
}
