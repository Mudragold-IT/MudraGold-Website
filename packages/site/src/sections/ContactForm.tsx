import { useState } from 'react'
import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { content, settings } from '../lib/content'
import { whatsappHref } from '../lib/site'
import { useCallSheet } from '../components/CallSheet'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  form_id?: 'enquiry' | 'callback'
  route_to_branch?: string | null
  show_whatsapp?: boolean
}

const INTENTS = [
  { value: 'sell_gold', label: 'Selling gold' },
  { value: 'sell_silver', label: 'Selling silver' },
  { value: 'pledged_gold', label: 'Pledged gold' },
  { value: 'coins', label: 'Coins' },
  { value: 'other', label: 'Something else' },
]

export function ContactForm(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const { openCall } = useCallSheet()
  const branches = content.branches.filter((b) => b.status !== 'closed').sort((a, b) => a.order - b.order)
  const [values, setValues] = useState({
    name: '',
    phone: '',
    city: '',
    intent: 'sell_gold',
    branch: props.route_to_branch ?? '',
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!values.name.trim()) next.name = 'Please enter your name.'
    const digits = values.phone.replace(/[^0-9]/g, '')
    if (digits.length < 10) next.phone = 'Please enter a 10 digit mobile number.'
    setErrors(next)
    if (Object.keys(next).length) return
    // Phase 1 has no form backend on purpose. The form validates, then tells the
    // customer the fastest way to reach the branch.
    setSent(true)
  }

  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : 'Send an enquiry'} />
      <div className="form-card">
        {sent ? (
          <div className="form-result" role="status">
            <p style={{ margin: '0 0 10px', fontWeight: 650 }}>
              This form is not taking messages yet.
            </p>
            <p style={{ margin: '0 0 12px' }}>
              Nothing was sent. Please call or message the branch and you will get today&rsquo;s rate straight away.
            </p>
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => openCall()} data-event="call_click">
                Call us
              </button>
              {props.show_whatsapp !== false ? (
                <a
                  className="btn btn--wa btn--sm"
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-event="whatsapp_click"
                >
                  WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="field--half">
              <div className="field">
                <label htmlFor="f-name">Your name</label>
                <input id="f-name" name="name" value={values.name} onChange={set('name')} autoComplete="name" />
                {errors.name ? <span className="field__error">{errors.name}</span> : null}
              </div>
              <div className="field">
                <label htmlFor="f-phone">Mobile number</label>
                <input
                  id="f-phone"
                  name="phone"
                  inputMode="tel"
                  value={values.phone}
                  onChange={set('phone')}
                  autoComplete="tel"
                />
                {errors.phone ? <span className="field__error">{errors.phone}</span> : null}
              </div>
            </div>
            <div className="field--half">
              <div className="field">
                <label htmlFor="f-intent">What is it about?</label>
                <select id="f-intent" name="intent" value={values.intent} onChange={set('intent')}>
                  {INTENTS.map((i) => (
                    <option key={i.value} value={i.value}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-branch">Branch</label>
                <select id="f-branch" name="branch" value={values.branch} onChange={set('branch')}>
                  <option value="">Any branch</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {t(b.name, lang)} &middot; {t(b.city, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-message">Message</label>
              <textarea id="f-message" name="message" value={values.message} onChange={set('message')} />
            </div>
            <div className="btn-row" style={{ marginTop: 8 }}>
              <button className="btn btn--primary" type="submit">
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </Section>
  )
}
