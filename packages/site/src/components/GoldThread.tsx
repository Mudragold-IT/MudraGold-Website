import { useEffect } from 'react'

/**
 * The gold spine: one continuous line down the left margin of every page, drawn
 * as the page is scrolled, with a small node where each section begins and the
 * coin at the end so the page resolves.
 *
 * It lives in the gutter, so it crosses nothing. Decoration only: aria-hidden,
 * pointer-events none, absolutely positioned so it cannot affect layout. With
 * reduced motion it is drawn complete and still; with no JavaScript there is no
 * spine at all, and nothing depends on it to be understood.
 */
export function GoldThread({ pathname }: { pathname: string }) {
  useEffect(() => {
    const host = document.querySelector<HTMLElement>('.thread')
    const svg = host?.querySelector<SVGSVGElement>('svg')
    const line = svg?.querySelector<SVGPathElement>('path.spine')
    const nodeLayer = svg?.querySelector<SVGGElement>('g.nodes')
    const coin = host?.querySelector<HTMLElement>('.thread__coin')
    const main = document.querySelector<HTMLElement>('main')
    if (!host || !svg || !line || !nodeLayer || !coin || !main) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let nodes: Array<{ el: SVGCircleElement; y: number }> = []

    const build = () => {
      const width = main.clientWidth
      const height = main.scrollHeight
      const sections = Array.from(main.querySelectorAll<HTMLElement>('.section'))
      if (width < 200 || !sections.length) return

      const container = main.querySelector<HTMLElement>('.container')
      const gutter = container ? container.getBoundingClientRect().left : 16
      // half the gutter, so the line sits in the margin and never touches content
      const x = Math.max(7, Math.round(gutter * 0.5))

      const top = main.offsetTop
      const last = sections[sections.length - 1].getBoundingClientRect()
      const endY = Math.round(last.bottom + window.scrollY - top)

      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(height))
      host.style.height = `${height}px`
      line.setAttribute('d', `M ${x} 0 L ${x} ${endY}`)

      nodeLayer.textContent = ''
      nodes = sections.map((section) => {
        const r = section.getBoundingClientRect()
        const y = Math.round(r.top + window.scrollY - top)
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        el.setAttribute('cx', String(x))
        el.setAttribute('cy', String(y))
        el.setAttribute('r', '2.5')
        el.setAttribute('class', 'thread__node')
        nodeLayer.appendChild(el)
        return { el, y }
      })

      coin.style.left = `${x - 14}px`
      coin.style.top = `${endY - 14}px`

      const len = line.getTotalLength()
      line.style.strokeDasharray = `${len}`
      line.style.strokeDashoffset = reduced ? '0' : `${len}`
      host.dataset.ready = '1'
    }

    let frame = 0
    const draw = () => {
      frame = 0
      const rect = main.getBoundingClientRect()
      const reached = Math.min(Math.max(-rect.top + window.innerHeight * 0.6, 0), rect.height)
      if (!reduced) {
        const len = line.getTotalLength()
        const progress = Math.min(reached / Math.max(rect.height, 1), 1)
        line.style.strokeDashoffset = `${len * (1 - progress)}`
      }
      for (const n of nodes) n.el.classList.toggle('is-on', reached >= n.y || reduced)
      coin.classList.toggle('is-on', reached >= rect.height * 0.92 || reduced)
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
      <svg xmlns="http://www.w3.org/2000/svg" focusable="false">
        <path className="spine" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <g className="nodes" fill="currentColor" />
      </svg>
      <img className="thread__coin" src="/img/logo-coin-xs.webp" alt="" width="28" height="28" loading="lazy" />
    </div>
  )
}
