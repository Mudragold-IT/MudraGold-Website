import type { LocalizedString, Link as LinkT } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Media } from '../components/Placeholder'
import type { Ctx } from './types'

type Props = { heading?: LocalizedString; logos?: { image: string; alt: LocalizedString; link?: LinkT }[] }

export function LogoStrip(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const logos = props.logos ?? []
  if (!logos.length) return null
  return (
    <Section tint>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <div className="logo-strip">
        {logos.map((logo, i) => {
          const inner = <Media src={logo.image} alt={logo.alt} lang={lang} />
          return logo.link ? (
            <a key={i} href={logo.link.href} target="_blank" rel="noopener noreferrer">
              {inner}
            </a>
          ) : (
            <div key={i}>{inner}</div>
          )
        })}
      </div>
    </Section>
  )
}
