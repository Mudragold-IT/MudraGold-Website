import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section } from '../components/Section'
import { content, settings } from '../lib/content'
import { whatsappHref } from '../lib/site'
import { useCallSheet } from '../components/CallSheet'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  cities?: string[]
  metals?: string[]
  show_updated_at?: boolean
  disclaimer: LocalizedString
}

const METAL_LABEL: Record<string, string> = { gold: 'Gold', silver: 'Silver' }

export function RateStrip(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const { openCall } = useCallSheet()
  const rates = content.rates
  // This owner does not publish rates (see content/rates/current.json). The block
  // type stays registered so pages keep validating, but nothing renders.
  if (!rates.publish) return null
  const rows = rates.cities.filter((row) => {
    if (!(row.rate_per_gram > 0)) return false // spec: only rows with a real rate are shown
    if (props.metals?.length && !props.metals.includes(row.metal)) return false
    if (props.cities?.length && !props.cities.includes(row.city.en)) return false
    return true
  })

  return (
    <Section tight>
      <div className="rate-card">
        <div className="rate-card__head">
          <h3>{props.heading ? t(props.heading, lang) : 'Rate board'}</h3>
          {props.show_updated_at && rates.updated_at ? (
            <span className="rate-card__stamp">Updated {rates.updated_at}</span>
          ) : (
            <span className="rate-card__stamp">Rates are entered by the branch</span>
          )}
        </div>
        {rows.length ? (
          <table className="rate-table">
            <thead>
              <tr>
                <th scope="col">Metal</th>
                <th scope="col">Karat</th>
                <th scope="col">City</th>
                <th scope="col">Per gram</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  <td>{METAL_LABEL[row.metal] ?? row.metal}</td>
                  <td>{row.karat === 999 ? '999' : row.karat + 'K'}</td>
                  <td>{t(row.city, lang)}</td>
                  <td className="rate-value">{'\u20b9' + row.rate_per_gram.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="rate-empty">
            <p className="rate-empty__title">Today&rsquo;s rate is not on this board yet</p>
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              The board fills up once rates are entered each morning. Until then, ask the branch and you will get
              the exact rate for right now.
            </p>
            <div className="btn-row" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => openCall()} data-event="call_click">
                Call us
              </button>
              <a
                className="btn btn--wa btn--sm"
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                data-event="whatsapp_click"
              >
                WhatsApp us
              </a>
            </div>
          </div>
        )}
        <div className="rate-card__foot">{t(props.disclaimer, lang)}</div>
      </div>
    </Section>
  )
}
