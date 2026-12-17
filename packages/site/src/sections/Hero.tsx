import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Media } from '../components/Placeholder'
import { Cta } from '../components/Cta'
import type { Ctx } from './types'

type Props = {
  heading: LocalizedString
  subheading?: LocalizedString
  image?: string | null
  primary_cta: LinkT
  secondary_cta?: LinkT
  variant?: 'plain' | 'image_right' | 'overlay'
}

export function Hero(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const variant = props.variant ?? 'plain'
  const withImage = Boolean(props.image) && variant === 'image_right'
  return (
    <section className="hero">
      <div className="container">
        <div className={'hero__inner' + (withImage ? ' hero__inner--image_right' : '')}>
          <div>
            <p className="hero__eyebrow">Gold and silver buyers &middot; Gorakhpur &amp; Lucknow</p>
            <h1>{t(props.heading, lang)}</h1>
            {props.subheading ? <p className="hero__sub">{t(props.subheading, lang)}</p> : null}
            <div className="btn-row">
              <Cta link={props.primary_cta} lang={lang} />
              {props.secondary_cta ? <Cta link={props.secondary_cta} lang={lang} variant="ghost-light" /> : null}
            </div>
          </div>
          {withImage ? (
            <div className="hero__media">
              <Media alt={props.heading} src={props.image} lang={lang} size="wide" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
