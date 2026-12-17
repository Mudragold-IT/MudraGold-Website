import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { content, faqsFor } from '../lib/content'
import { RichBody } from './RichBody'
import type { Ctx } from './types'

type Props = {
  heading?: LocalizedString
  source?: 'collection' | 'manual'
  faq_ids?: string[]
  limit?: number
}

export function FaqAccordion(props: Props, ctx: Ctx) {
  const { lang, route } = ctx
  const pool =
    props.source === 'manual' && props.faq_ids?.length
      ? (props.faq_ids.map((id) => content.faqs.find((f) => f.id === id)).filter(Boolean) as typeof content.faqs)
      : faqsFor(route)
  const items = pool.slice(0, props.limit ?? 6)
  if (!items.length) return null
  return (
    <Section tint>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <div className="faq">
        {items.map((faq) => (
          <details key={faq.id}>
            <summary>{t(faq.question, lang)}</summary>
            <div className="faq__answer">
              <RichBody text={t(faq.answer, lang)} />
            </div>
          </details>
        ))}
      </div>
    </Section>
  )
}
