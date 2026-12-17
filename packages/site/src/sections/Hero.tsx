import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Cta } from '../components/Cta'
import type { CSSProperties } from 'react'
import type { Lang } from '../lib/i18n'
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
 * The brand panel that stands in the hero until a photograph arrives. Built in
 * HTML and CSS around the supplied coin asset so it stays crisp at any width
 * and reflows on a phone, rather than a flat image pasted into the page.
 */
function BrandLockup({ lang }: { lang: Lang }) {
  return (
    <div className="lockup" role="img" aria-label="Mudra Gold. We buy gold and silver. 9621319818. mymudragold.in">
      <img className="lockup__coin" src="/img/logo-coin-sm.png" alt="" width="800" height="800" />
      <div className="lockup__text">
        <p className="lockup__name">{lang === 'hi' ? 'मुद्रा गोल्ड' : 'Mudra Gold'}</p>
        <p className="lockup__tag">{lang === 'hi' ? 'सोना और चांदी खरीदते हैं' : 'We buy Gold & Silver'}</p>
        <p className="lockup__meta">
          <span className="lockup__phone">9621319818</span>
          <span className="lockup__site">mymudragold.in</span>
        </p>
      </div>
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
