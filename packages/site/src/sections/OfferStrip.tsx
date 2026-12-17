import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section } from '../components/Section'
import { Cta } from '../components/Cta'
import { content, liveOffers } from '../lib/content'
import type { Ctx } from './types'

type Props = { heading?: LocalizedString; offer_id?: string | null; style?: 'bar' | 'card' }

export function OfferStrip(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const live = liveOffers()
  const offer = props.offer_id ? content.offers.find((o) => o.id === props.offer_id) : live[0]
  const showable = offer && live.some((o) => o.id === offer.id)

  return (
    <Section tight>
      {showable && offer ? (
        <div className="card" style={{ gap: 6 }}>
          <span className="badge">Offer</span>
          <h3>{t(offer.title, lang)}</h3>
          <p>{t(offer.text, lang)}</p>
          <p className="card__meta">
            Valid {offer.valid_from} to {offer.valid_to}
          </p>
          {offer.cta ? (
            <div className="btn-row" style={{ marginTop: 4 }}>
              <Cta link={offer.cta} lang={lang} variant="navy" size="sm" />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-state__title">No offer is running right now</p>
          <p style={{ margin: 0 }}>
            When a branch runs an offer it appears here with its dates. Ask at the counter for what is running today.
          </p>
        </div>
      )}
    </Section>
  )
}
