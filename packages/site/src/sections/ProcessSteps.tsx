import { useEffect, useRef } from 'react'
import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import type { Ctx } from './types'

type Step = { icon?: string | null; title: LocalizedString; text: LocalizedString }
type Props = { heading?: LocalizedString; steps: Step[] }

/**
 * The process, as one piece of gold travelling from beat to beat.
 *
 * From 1024 up the stage holds still while the steps travel sideways as you
 * scroll past - the one place on the page where scrolling down moves content
 * across. The wheel and the touch gesture stay native: nothing is captured, we
 * only read the scroll position. On a phone, with reduced motion, or with no
 * JavaScript, it is the plain numbered list it has always been.
 */
export function ProcessSteps(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = wrap.current
    if (!host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.innerWidth < 1024) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = host.getBoundingClientRect()
      const travel = host.offsetHeight - window.innerHeight
      if (travel <= 0) return
      const progress = Math.min(Math.max(-rect.top / travel, 0), 1)
      host.style.setProperty('--p', progress.toFixed(4))
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <Section>
      <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
      <div className="pan" ref={wrap} style={{ ['--pan-count' as string]: String(props.steps.length) }}>
        <div className="pan__stage">
          <ol className="steps steps--pan">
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
          <img className="pan__coin" src="/img/logo-coin-xs.webp" alt="" width="44" height="44" loading="lazy" />
        </div>
      </div>
    </Section>
  )
}
