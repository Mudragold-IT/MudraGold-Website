import { useEffect, useRef } from 'react'
import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import { Cta } from '../components/Cta'
import type { Ctx } from './types'

type Step = { icon?: string | null; title: LocalizedString; text: LocalizedString }
type Props = { heading?: LocalizedString; steps: Step[] }

/** The four beats, in order. Each is a group of the steps the page already
 *  carries - no new copy is written here, the words stay the site's own. */
const BEATS: Array<{ title: string; from: number; to: number }> = [
  { title: 'Your gold is on the counter', from: 0, to: 2 },
  { title: 'The purity machine reads it', from: 2, to: 3 },
  { title: 'The weight and the rate are checked', from: 3, to: 5 },
  { title: 'The money is in your hand', from: 5, to: 6 },
]

/**
 * One band, self-contained: from 1024 up the wrapper sets the scroll length, a
 * single sticky stage holds still, and the four beats travel sideways across it
 * as you scroll. Nothing above or below this band moves or changes.
 *
 * The stage has no overflow of its own, so nothing can be clipped. Below 1024,
 * with reduced motion, or with no JavaScript the wrapper collapses and the
 * beats are a plain numbered list.
 */
export function ProcessSteps(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = wrap.current
    const row = track.current
    if (!host || !row) return
    if (window.innerWidth < 1024) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = host.getBoundingClientRect()
      const travel = host.offsetHeight - window.innerHeight
      if (travel <= 0) return
      const progress = Math.min(Math.max(-rect.top / travel, 0), 1)
      const distance = Math.max(row.scrollWidth - window.innerWidth + 96, 0)
      row.style.transform = `translate3d(${(-progress * distance).toFixed(1)}px, 0, 0)`
      /* the edge fade only means something while cards are still arriving */
      host.style.setProperty('--pan-fade', progress > 0.97 ? '0' : '1')
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }
    host.dataset.ready = '1'
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const beats = BEATS.map((beat) => ({ title: beat.title, steps: props.steps.slice(beat.from, beat.to) })).filter(
    (beat) => beat.steps.length > 0,
  )
  const list = beats.length ? beats : [{ title: '', steps: props.steps }]

  return (
    <Section>
      <div className="beats" ref={wrap}>
        <div className="beats__stage">
          <div className="beats__inner">
            <SectionHead
              heading={
                props.heading
                  ? t(props.heading, lang)
                  : lang === 'hi'
                    ? 'बिक्री कैसे होती है'
                    : 'How selling works'
              }
            />
          <div className="beats__track" ref={track}>
            {list.map((beat, i) => (
              <article className="beat" key={i}>
                <span className="beat__num" aria-hidden="true">
                  {i + 1}
                </span>
                {beat.title ? <h3 className="beat__title">{beat.title}</h3> : null}
                <ul className="beat__list">
                  {beat.steps.map((step, j) => (
                    <li key={j}>
                      <strong>{t(step.title, lang)}</strong>
                      <span>{t(step.text, lang)}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          {props.note ? (
            <div className="beats__note">
              <p>{t(props.note, lang)}</p>
              {props.note_cta ? <Cta link={props.note_cta} lang={lang} variant="primary" /> : null}
            </div>
          ) : null}
          </div>
          <span className="beats__fade" aria-hidden="true" />
        </div>
      </div>
    </Section>
  )
}
