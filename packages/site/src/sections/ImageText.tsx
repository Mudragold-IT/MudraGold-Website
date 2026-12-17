import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Media } from '../components/Placeholder'
import { Cta } from '../components/Cta'
import { Section } from '../components/Section'
import { RichBody } from './RichBody'
import type { Ctx } from './types'

type Props = {
  image?: string | null
  alt: LocalizedString
  heading: LocalizedString
  body: LocalizedString
  image_side?: 'left' | 'right'
  image_size?: 'default' | 'compact'
  cta?: LinkT
}

export function ImageText(props: Props, ctx: Ctx) {
  const { lang } = ctx
  return (
    <Section tint>
      <div className={'split' + (props.image_side === 'right' ? ' split--right' : '')}>
        <div className={'split__media' + (props.image_size === 'compact' ? ' split__media--compact' : '')}>
          <Media alt={props.alt} src={props.image} lang={lang} size="wide" />
        </div>
        <div className="prose">
          <h2>{t(props.heading, lang)}</h2>
          <RichBody text={t(props.body, lang)} />
          {props.cta ? (
            <div className="btn-row">
              <Cta link={props.cta} lang={lang} variant="navy" />
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  )
}
