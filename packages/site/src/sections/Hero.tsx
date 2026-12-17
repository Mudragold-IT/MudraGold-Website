import { Fragment } from 'react'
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
 * The caption lockup exactly as the owner supplied it: the coin, the wordmark
 * and the tagline are already set into the artwork, so none of it is typeset
 * here by hand.
 */
/**
 * The tagline is two phrases. The break between them is set here rather than
 * left to the browser, and the second phrase carries the section's one gold
 * accent, so the line lands where it should and nothing else competes with it.
 */
function Headline({ text }: { text: string }) {
  const at = text.lastIndexOf(',')
  if (at === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, at + 1)}
      <br />
      <span className="hero__accent">{text.slice(at + 1).trim()}</span>
    </>
  )
}

// The eyebrow is two phrases with a dot between them. On a phone each phrase
// takes its own line and the dot is dropped, so no line ends on a separator.
function HeroEyebrow({ text }: { text: string }) {
  const parts = text.split('\u00b7').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2) return <p className="hero__eyebrow">{text}</p>
  return (
    <p className="hero__eyebrow">
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className="hero__eyebrow-sep" aria-hidden="true">{' \u00b7 '}</span> : null}
          <span className="hero__eyebrow-phrase">{part}</span>
        </Fragment>
      ))}
    </p>
  )
}

function BrandLockup({ lang }: { lang: Lang }) {
  return (
    <div className="lockup">
      <img
        className="lockup__art"
        src="/img/logo-lockup-hero.webp"
        alt={(lang === 'hi' ? 'मुद्रा गोल्ड' : 'Mudra Gold') + ', we buy gold and silver'}
        width="640"
        height="429"
      />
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
      <div className="hero__bg" aria-hidden="true" />
      <div className="container">
        <div
          className={
            'hero__grid' + (card || props.image ? '' : ' hero__grid--single')
          }
        >
          <div className="hero__copy">
            <HeroEyebrow
              text={
                lang === 'hi'
                  ? 'सोना और चांदी खरीदने वाले · गोरखपुर और लखनऊ'
                  : 'Gold and silver buyers \u00b7 Gorakhpur & Lucknow'
              }
            />
            <h1>
              <Headline text={t(props.heading, lang)} />
            </h1>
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
          ) : (
            <div className="hero__mark">
              <BrandLockup lang={lang} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
