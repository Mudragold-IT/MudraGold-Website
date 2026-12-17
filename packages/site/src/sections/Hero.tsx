import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Cta } from '../components/Cta'
import type { CSSProperties } from 'react'
import type { Lang } from '../lib/i18n'
import { useCallSheet } from '../components/CallSheet'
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
  image_mobile?: string | null
  image_alt?: LocalizedString
  primary_cta: LinkT
  secondary_cta?: LinkT
  variant?: 'plain' | 'image_right' | 'overlay'
  rate_card?: RateCard
}

/**
 * The caption lockup exactly as the owner supplied it: the coin, the wordmark
 * and the tagline are already set into the artwork, so none of it is typeset
 * here by hand.
 */
function BrandLockup({ lang }: { lang: Lang }) {
  const { openCall } = useCallSheet()
  return (
    <div className="lockup">
      <img
        className="lockup__art"
        src="/img/logo-lockup-hero.webp"
        alt={(lang === 'hi' ? 'मुद्रा गोल्ड' : 'Mudra Gold') + ', we buy gold and silver'}
        width="640"
        height="429"
      />
      <p className="lockup__meta">
        <button type="button" className="lockup__phone" onClick={() => openCall()} data-event="call_click">
          {lang === 'hi' ? 'कॉल करें' : 'Call us'}
        </button>
        <span className="lockup__site">mymydragold.in</span>
      </p>
    </div>
  )
}

export function Hero(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const card = props.rate_card?.enabled ? props.rate_card : undefined
  return (
    <section
      className={'hero' + (props.image ? ' hero--photo' : '')}
      style={
        props.image
          ? ({
              '--hero-img': 'url(' + props.image + ')',
              '--hero-img-m': 'url(' + (props.image_mobile || props.image) + ')',
            } as CSSProperties)
          : undefined
      }
    >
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
              <BrandLockup lang={lang} />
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
