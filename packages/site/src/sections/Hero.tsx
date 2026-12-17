import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Media } from '../components/Placeholder'
import { Cta } from '../components/Cta'
import type { Ctx } from './types'

type RateCard = {
  enabled: boolean
  heading: LocalizedString
  text: LocalizedString
  primary_cta: LinkT
  secondary_cta?: LinkT
}

type Props = {
  heading: LocalizedString
  subheading?: LocalizedString
  image?: string | null
  image_alt?: LocalizedString
  primary_cta: LinkT
  secondary_cta?: LinkT
  variant?: 'plain' | 'image_right' | 'overlay'
  rate_card?: RateCard
}

export function Hero(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const card = props.rate_card?.enabled ? props.rate_card : undefined
  return (
    <section className="hero">
      <div className="container">
        <div
          className={
            'hero__grid' + (card || props.image ? '' : ' hero__grid--single')
          }
        >
          <div className="hero__copy">
            <p className="hero__eyebrow">Gold and silver buyers &middot; Gorakhpur &amp; Lucknow</p>
            <h1>{t(props.heading, lang)}</h1>
            {props.subheading ? <p className="hero__sub">{t(props.subheading, lang)}</p> : null}
            <div className="btn-row">
              <Cta link={props.primary_cta} lang={lang} />
              {props.secondary_cta ? <Cta link={props.secondary_cta} lang={lang} variant="ghost-light" /> : null}
            </div>
          </div>
          {card || props.image ? (
          <div className="hero__visual">
            <div className="hero__photo">
              <Media alt={props.image_alt ?? props.heading} src={props.image} lang={lang} size="tall" />
            </div>
            {card ? (
              <div className="glass">
                <p className="glass__eyebrow">{t(card.heading, lang)}</p>
                <p className="glass__text">{t(card.text, lang)}</p>
                <div className="glass__actions">
                  <Cta link={card.primary_cta} lang={lang} size="sm" />
                  {card.secondary_cta ? (
                    <Cta link={card.secondary_cta} lang={lang} variant="ghost-light" size="sm" />
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
