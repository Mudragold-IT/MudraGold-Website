import { useEffect, useRef } from 'react'
import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'
import type { Ctx } from './types'

type Item = { value: number; prefix?: string | null; suffix?: string | null; label: LocalizedString }
type Props = { heading?: LocalizedString; intro?: LocalizedString; items: Item[] }

const inr = (n: number) => n.toLocaleString('en-IN')

/**
 * The figures, counted up once when the row comes into view. The final number is
 * what the prerendered HTML carries, so with no JavaScript or reduced motion the
 * row is simply correct and still - the count-up only ever happens on top of a
 * number that is already there. Nothing here is a rate: these are counts, never
 * a price, and every figure comes from the content file.
 */
export function ProofRow(props: Props, ctx: Ctx) {
  const { lang } = ctx
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const figures = Array.from(el.querySelectorAll<HTMLElement>('[data-count]'))
    if (!figures.length) return

    const run = () => {
      const start = performance.now()
      const step = (now: number) => {
        const p = Math.min((now - start) / 900, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        for (const f of figures) {
          const target = Number(f.dataset.count ?? '0')
          f.textContent = inr(Math.round(target * eased))
        }
        if (p < 1) requestAnimationFrame(step)
        else for (const f of figures) f.textContent = inr(Number(f.dataset.count ?? '0'))
      }
      for (const f of figures) f.textContent = '0'
      requestAnimationFrame(step)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.disconnect()
          run()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!props.items?.length) return null

  return (
    <Section>
      <div className="proof" ref={host}>
        <SectionHead heading={props.heading ? t(props.heading, lang) : undefined} />
        {props.intro ? <p className="section-intro">{t(props.intro, lang)}</p> : null}
        <dl className="proof__row">
          {props.items.map((item, i) => (
            <div className="proof__item" key={i}>
              <dt className="proof__num">
                {item.prefix ?? ''}
                <span data-count={item.value}>{inr(item.value)}</span>
                {item.suffix ?? ''}
              </dt>
              <dd className="proof__label">{t(item.label, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
