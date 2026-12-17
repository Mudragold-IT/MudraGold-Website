import { useEffect } from 'react'

/**
 * One gold thread down the whole page. It is decoration only: aria-hidden,
 * pointer-events none, absolutely positioned so it can never affect layout.
 *
 * With JavaScript it is a path through the page measured from the sections
 * themselves, drawn as you scroll and ending on the coin in the closing band.
 * With reduced motion it is drawn complete and still. With no JavaScript it is
 * a plain hairline from CSS, so nothing depends on the animation to be read.
 */
export function GoldThread({ pathname }: { pathname: string }) {
  useEffect(() => {
    const host = document.querySelector<HTMLElement>('.thread')
    const svg = host?.querySelector<SVGSVGElement>('svg')
    const line = svg?.querySelector<SVGPathElement>('path')
    const main = document.querySelector<HTMLElement>('main')
    if (!host || !svg || !line || !main) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const build = () => {
      const width = main.clientWidth
      const height = main.scrollHeight
      if (width < 200 || height < 400) return

      const sections = Array.from(main.querySelectorAll<HTMLElement>('.section'))
      const top = main.offsetTop
      const coin = main.querySelector<HTMLElement>('.cta img, .cta .coin, .cta__coin')
      const phone = width < 860

      // anchor points: one per section, alternating across the column, with the
      // last one landing on the closing coin so the page resolves
      const pts: Array<[number, number]> = []
      sections.forEach((section, i) => {
        const rect = section.getBoundingClientRect()
        const y = rect.top + window.scrollY - top + rect.height / 2
        const x = phone
          ? 22
          : i % 2 === 0
            ? width * 0.5 - Math.min(width * 0.26, 320)
            : width * 0.5 + Math.min(width * 0.26, 320)
        pts.push([x, y])
      })
      if (coin) {
        const r = coin.getBoundingClientRect()
        pts.push([r.left + r.width / 2, r.top + window.scrollY - top + r.height / 2])
      }
      if (pts.length < 2) return

      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1]
        const [x1, y1] = pts[i]
        const my = (y0 + y1) / 2
        d += ` C ${x0.toFixed(1)} ${my.toFixed(1)}, ${x1.toFixed(1)} ${my.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
      }

      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(height))
      host.style.height = `${height}px`
      line.setAttribute('d', d)

      const len = line.getTotalLength()
      line.style.strokeDasharray = `${len}`
      line.style.strokeDashoffset = reduced ? '0' : `${len}`
      host.dataset.ready = '1'
    }

    let frame = 0
    const draw = () => {
      frame = 0
      if (!line || reduced) return
      const len = line.getTotalLength()
      const rect = main.getBoundingClientRect()
      const seen = Math.min(Math.max(-rect.top + window.innerHeight * 0.55, 0), rect.height)
      const progress = Math.min(seen / Math.max(rect.height, 1), 1)
      line.style.strokeDashoffset = `${len * (1 - progress)}`
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(draw)
    }

    build()
    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', build)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', build)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [pathname])

  return (
    <div className="thread" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" focusable="false">
        <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  )
}
