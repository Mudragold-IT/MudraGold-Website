import { useMemo, useState } from 'react'
import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { useCallSheet } from '../components/CallSheet'
import { Section, SectionHead } from '../components/Section'
import { RichBody } from './RichBody'
import type { Ctx } from './types'

type Purity = { label: LocalizedString; value: number }

type Props = {
  heading: LocalizedString
  body?: LocalizedString
  min_grams?: number
  max_grams?: number
  step_grams?: number
  default_grams?: number
  purity_options: Purity[]
  quick_amounts?: number[]
  note: LocalizedString
  handoff_note: LocalizedString
  whatsapp_message: LocalizedString
  call_cta: LinkT
  whatsapp_cta_label: LocalizedString
}

/**
 * Collects weight and purity, then hands the customer to the branch with those
 * details in hand. It deliberately shows no rupee figure: any price worked out
 * here would disclose the rate the owner chooses not to publish.
 */
export function ValueEstimator(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const { openCall } = useCallSheet()
  const min = props.min_grams ?? 1
  const max = props.max_grams ?? 200
  const step = props.step_grams ?? 0.5
  const [grams, setGrams] = useState(props.default_grams ?? 10)
  const [purity, setPurity] = useState(props.purity_options[0]?.value ?? 22)
  const quick = props.quick_amounts ?? [2, 5, 10]

  const purityLabel = useMemo(() => {
    const found = props.purity_options.find((p) => p.value === purity)
    return found ? t(found.label, lang) : String(purity) + 'K'
  }, [purity, props.purity_options, lang])

  const message = useMemo(() => {
    const template = t(props.whatsapp_message, lang)
    return template
      .replace(/\{weight\}/g, String(grams))
      .replace(/\{purity\}/g, purityLabel)
  }, [props.whatsapp_message, lang, grams, purityLabel])

  const waNumber = '919621319818'
  const waLink = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(message)

  return (
    <Section tint id="value">
      <SectionHead heading={t(props.heading, lang)} />
      {props.body ? (
        <div className="prose section__intro">
          <RichBody text={t(props.body, lang)} />
        </div>
      ) : null}

      <div className="calc">
        <div className="calc__panel">
          <div className="calc__row">
            <span className="calc__label" id="calc-weight-label">
              Weight
            </span>
            <span className="calc__value">
              <input
                className="calc__num"
                type="number"
                inputMode="decimal"
                min={min}
                max={max}
                step={step}
                value={grams}
                aria-labelledby="calc-weight-label"
                onChange={(e) => {
                  const v = Number(e.target.value)
                  if (!Number.isNaN(v)) setGrams(Math.min(max, Math.max(min, v)))
                }}
              />
              <span aria-hidden="true">g</span>
            </span>
          </div>
          <input
            id="calc-weight"
            className="calc__slider"
            type="range"
            min={min}
            max={max}
            step={step}
            value={grams}
            style={{ ['--pct' as string]: ((grams - min) / (max - min)) * 100 + '%' }}
            aria-labelledby="calc-weight-label"
            aria-valuetext={grams + ' grams'}
            onChange={(e) => setGrams(Number(e.target.value))}
          />
          <div className="calc__scale" aria-hidden="true">
            <span>{min} g</span>
            <span>{max} g</span>
          </div>

          <div className="calc__chips" role="group" aria-label="Common coin weights">
            {quick.map((q) => (
              <button
                key={q}
                type="button"
                className={'chip' + (grams === q ? ' chip--on' : '')}
                aria-pressed={grams === q}
                onClick={() => setGrams(q)}
              >
                {q} g coin
              </button>
            ))}
          </div>

          <fieldset className="calc__fieldset">
            <legend className="calc__label">Purity</legend>
            <div className="calc__chips">
              {props.purity_options.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={'chip' + (purity === p.value ? ' chip--on' : '')}
                  aria-pressed={purity === p.value}
                  onClick={() => setPurity(p.value)}
                >
                  {t(p.label, lang)}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="calc__result" aria-live="polite">
          <p className="calc__summary">
            <strong>{grams} g</strong> of <strong>{purityLabel}</strong> gold
          </p>
          <p className="calc__note">{t(props.note, lang)}</p>
          <div className="btn-row">
            <a
              className="btn btn--primary btn--wide"
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              data-event="whatsapp_click"
            >
              {t(props.whatsapp_cta_label, lang)}
            </a>
          </div>
          <p className="calc__handoff">{t(props.handoff_note, lang)}</p>
          <p className="calc__call">
            <button
              type="button"
              onClick={() => openCall(props.call_cta.href.replace(/^tel:/, ''))}
              data-event="call_click"
            >
              {t(props.call_cta.label, lang)}
            </button>
          </p>
        </div>
      </div>
    </Section>
  )
}
