import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Cta } from '../components/Cta'
import { content, liveBranches, liveTestimonials } from '../lib/content'
import { useCallSheet } from '../components/CallSheet'
import { clockLabel, whatsappHref } from '../lib/site'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  source: 'branches' | 'testimonials' | 'coins'
  limit?: number
  columns?: 2 | 3 | 4
  cta?: LinkT
}

function BranchCards(props: Props, ctx: Ctx, openCall: (phone?: string | null) => void) {
  const { lang } = ctx
  const branches = liveBranches().slice(0, props.limit ?? 3)
  return (
    <>
      {branches.map((b) => {
        const opening = b.status === 'opening_soon'
        const address = t(b.address, lang)
        const hours = b.hours.map((h) => t(h.days, lang) + ', ' + clockLabel(h.open) + ' to ' + clockLabel(h.close))
        return (
          <article className="card branch-card" key={b.id}>
            <div className="branch-card__top">
              <h3>{t(b.name, lang)}</h3>
              {opening ? <span className="badge">Opening soon</span> : null}
            </div>
            {!opening && address ? <p>{address}</p> : null}
            {opening ? <p>Address will be added when the branch opens.</p> : null}
            {/* a live branch whose address has not arrived yet still reads honestly */}
            {!opening && !address ? <p className="card__meta">[Address to be added]</p> : null}
            {hours.length && !opening ? <p className="card__meta">{hours.join(' \u00b7 ')}</p> : null}
            <div className="card__actions">
              <button
                type="button"
                className="btn btn--navy btn--sm"
                data-event="call_click"
                onClick={() => openCall(b.phone)}
              >
                Call us
              </button>
              <a
                className="btn btn--outline btn--sm"
                href={whatsappHref(b.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                data-event="whatsapp_click"
              >
                WhatsApp
              </a>
              {b.map_link && !opening ? (
                <a
                  className="btn btn--outline btn--sm"
                  href={b.map_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-event="direction_click"
                >
                  Directions
                </a>
              ) : null}
            </div>
          </article>
        )
      })}
    </>
  )
}

function TestimonialCards(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const items = liveTestimonials().slice(0, props.limit ?? 3)
  if (!items.length) {
    return (
      <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
        <p className="empty-state__title">No customer quotes are published yet</p>
        <p style={{ margin: 0 }}>
          A quote goes up here only after the customer has agreed in writing. Ask the branch if you would like
          yours to appear.
        </p>
      </div>
    )
  }
  return (
    <>
      {items.map((item) => (
        <article className="card" key={item.id}>
          <p className="quote">&ldquo;{t(item.quote, lang)}&rdquo;</p>
          <p className="quote__who">
            {t(item.name, lang)} &middot; {t(item.city, lang)}
          </p>
        </article>
      ))}
    </>
  )
}

function CoinCards(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const coins = content.coins.slice(0, props.limit ?? 4)
  if (!coins.length) {
    return (
      <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
        <p className="empty-state__title">Coin options are shown on enquiry</p>
        <p style={{ margin: 0 }}>The branch will confirm the weight, the design and the delivery time with you.</p>
      </div>
    )
  }
  return (
    <>
      {coins.map((coin) => (
        <article className="card" key={coin.id}>
          {coin.placeholder ? <span className="badge">Placeholder</span> : null}
          <h3>{t(coin.name, lang)}</h3>
          <p>{t(coin.description, lang)}</p>
          <p className="card__meta">
            {coin.metal === 'gold' ? 'Gold' : 'Silver'}
            {coin.weight_g ? ' \u00b7 ' + coin.weight_g + ' g' : ''}
            {coin.custom_logo ? ' \u00b7 Your logo allowed' : ''}
          </p>
        </article>
      ))}
    </>
  )
}

export function CardGrid(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const { openCall } = useCallSheet()
  const columns = props.columns ?? 3
  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <div className={'grid grid--' + columns}>
        {props.source === 'branches' ? BranchCards(props, ctx, openCall) : null}
        {props.source === 'testimonials' ? TestimonialCards(props, ctx) : null}
        {props.source === 'coins' ? CoinCards(props, ctx) : null}
      </div>
      {props.cta ? (
        <div className="btn-row">
          <Cta link={props.cta} lang={lang} variant="outline" />
        </div>
      ) : null}
    </Section>
  )
}
