import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section } from '../components/Section'
import { Cta } from '../components/Cta'
import type { Ctx } from './types'

type Props = {
  heading: LocalizedString
  body?: LocalizedString
  primary_cta: LinkT
  secondary_cta?: LinkT
  tone?: 'brand' | 'dark' | 'quiet'
}

export function CallToAction(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const tone = props.tone ?? 'brand'
  const secondaryVariant = tone === 'quiet' ? 'outline' : 'ghost-light'
  return (
    <Section>
      <div className={'cta cta--' + tone}>
        <h2>{t(props.heading, lang)}</h2>
        {props.body ? <p>{t(props.body, lang)}</p> : null}
        <div className="btn-row">
          <Cta link={props.primary_cta} lang={lang} variant={tone === 'quiet' ? 'navy' : 'primary'} />
          {props.secondary_cta ? <Cta link={props.secondary_cta} lang={lang} variant={secondaryVariant} /> : null}
        </div>
      </div>
    </Section>
  )
}
