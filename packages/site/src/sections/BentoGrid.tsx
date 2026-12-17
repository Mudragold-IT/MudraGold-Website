import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Media } from '../components/Placeholder'
import type { Ctx } from './types'

type Item = {
  icon?: string | null
  title: LocalizedString
  text: LocalizedString
  span?: 'normal' | 'wide' | 'tall'
  accent?: boolean
}

type Props = {
  heading?: LocalizedString
  intro?: LocalizedString
  items: Item[]
}

/**
 * Features as boxes of different sizes. Nothing here may carry a rate figure:
 * the "live rate" box describes where the rate comes from, it does not print one.
 */
export function BentoGrid(props: Props, ctx: Ctx) {
  const { lang } = ctx
  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      {props.intro ? <p className="section__intro">{t(props.intro, lang)}</p> : null}
      <div className="bento">
        {props.items.map((item, i) => (
          <article
            key={i}
            className={[
              'bento__box',
              item.span && item.span !== 'normal' ? 'bento__box--' + item.span : '',
              item.accent ? 'bento__box--accent' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {item.icon ? (
              <div className="bento__icon">
                <Media src={item.icon} alt={item.title} lang={lang} />
              </div>
            ) : (
              <span className="bento__rule" aria-hidden="true" />
            )}
            <h3>{t(item.title, lang)}</h3>
            <p>{t(item.text, lang)}</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
