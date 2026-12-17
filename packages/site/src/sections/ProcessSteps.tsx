import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import type { Ctx } from './types'

type Step = { icon?: string | null; title: LocalizedString; text: LocalizedString }
type Props = { heading?: LocalizedString; steps: Step[] }

export function ProcessSteps(props: Props, ctx: Ctx) {
  const { lang } = ctx
  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <ol className="steps">
        {props.steps.map((step, i) => (
          <li className="step" key={i}>
            <span className="step__num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3>{t(step.title, lang)}</h3>
              <p>{t(step.text, lang)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
