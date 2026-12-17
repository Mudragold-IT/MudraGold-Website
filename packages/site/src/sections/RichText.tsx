import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { RichBody } from './RichBody'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  body: LocalizedString
  bullets?: LocalizedString[]
  align?: 'left' | 'center'
}

export function RichText(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const bullets = props.bullets ?? []
  return (
    <Section>
      <div className={'rich' + (props.align === 'center' ? ' rich--center' : '')}>
      {props.heading ? <SectionHead heading={t(props.heading, lang)} /> : null}
      <div className={'prose' + (props.align === 'center' ? ' prose--center' : '')}>
        <RichBody text={t(props.body, lang)} />
        {bullets.length ? (
          <ul>
            {bullets.map((b, i) => (
              <li key={i}>{t(b, lang)}</li>
            ))}
          </ul>
        ) : null}
      </div>
      </div>
    </Section>
  )
}
