import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { content, pageByRoute, pages, settings } from '../lib/content'
import { formatPhone, telHref, whatsappHref } from '../lib/site'
import { t, type Lang } from '../lib/i18n'
import { FOOTER_NAV, MAIN_NAV } from '../lib/nav'
import { CallSheetProvider, useCallSheet } from './CallSheet'
import { SOCIAL_ICONS } from './socialIcons'

function langFromPath(path: string): Lang {
  return path === '/hi' || path.startsWith('/hi/') ? 'hi' : 'en'
}

/** Nav hrefs follow the current language. */
function localizedHref(href: string, lang: Lang): string {
  return lang === 'hi' ? '/hi' + href : href
}

function Header({ lang, path }: { lang: Lang; path: string }) {
  const { openCall } = useCallSheet()
  return (
    <>
      {settings.announcement.enabled ? (
        <div className="announcement">
          {t(settings.announcement.text, lang)}
        </div>
      ) : null}
      <header className="site-header">
        <div className="site-header__bar">
          <Link className="brand" to={lang === 'hi' ? '/hi' : '/'} aria-label={t(settings.brand_name, lang) + ' home'}>
            <img className="brand__logo" src="/img/logo-coin-xs.webp" alt={t(settings.brand_name, lang)} width="160" height="160" />
            <span className="brand__slogan">{t(settings.tagline, lang)}</span>
          </Link>
          <div className="header-actions">
            <button
              type="button"
              className="btn btn--primary btn--sm header-call"
              onClick={() => openCall()}
              data-event="call_click"
            >
              {lang === 'hi' ? 'कॉल करें' : 'Call us'}
            </button>
          </div>
        </div>
        <div className="site-nav-wrap">
        <nav className="site-nav" aria-label="Main">
          <ul className="site-nav__list">
            {MAIN_NAV.map((item) => {
              const href = localizedHref(item.href, lang)
              return (
                <li key={item.href}>
                  <Link className="site-nav__link" to={href} aria-current={path === href ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        </div>
      </header>
    </>
  )
}

function Footer({ lang }: { lang: Lang }) {
  const branches = content.branches.filter((b) => b.status !== 'closed').sort((a, b) => a.order - b.order)
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3>{t(settings.brand_name, lang)}</h3>
            <p style={{ margin: '0 0 12px' }}>{t(settings.tagline, lang)}</p>
            <p style={{ margin: '0 0 12px' }}>{t(settings.address_registered, lang)}</p>
            <p style={{ margin: '0 0 6px' }}>
              <a href={telHref(settings.phone_primary)} data-event="call_click">
                {formatPhone(settings.phone_primary)}
              </a>
            </p>
            <p style={{ margin: '0 0 12px' }}>
              <a href={'mailto:' + settings.email_public}>{settings.email_public}</a>
            </p>
          <nav className="footer-social" aria-label={t({ en: 'Mudra Gold on social media', hi: 'Mudra Gold सोशल मीडिया पर' }, lang)}>
            {[settings.instagram_url, settings.facebook_url, settings.youtube_url]
              .filter((l): l is NonNullable<typeof l> => Boolean(l && l.href))
              .map((l) => {
                const name = t(l.label, lang)
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social__link"
                    aria-label={`Mudra Gold on ${name}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d={SOCIAL_ICONS[name.toLowerCase()]} />
                    </svg>
                  </a>
                )
              })}
            <span
              className="footer-social__link footer-social__link--pending"
              role="img"
              aria-label={t({ en: 'LinkedIn, coming soon', hi: 'LinkedIn, जल्द आ रहा है' }, lang)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d={SOCIAL_ICONS.linkedin} />
              </svg>
            </span>
          </nav>
          </div>
          <div>
            <h3>Pages</h3>
            <ul className="footer-list footer-list--2">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link to={localizedHref(item.href, lang)}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-stack">
            <div>
              <h3>Branches</h3>
              <ul className="footer-list">
                {branches.map((b) => (
                  <li key={b.id}>
                    {t(b.name, lang)}
                    {b.status === 'opening_soon' ? <span className="footer-branch-note"> (opening soon)</span> : ''}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Legal</h3>
              <ul className="footer-list">
                <li>
                  <Link to={localizedHref('/privacy', lang)}>Privacy</Link>
                </li>
                <li>
                  <Link to={localizedHref('/terms', lang)}>Terms</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-brand">
            <img src="/img/logo-coin-xs.webp" alt="" width="160" height="160" loading="lazy" />
            {t(settings.footer_note, lang)}
          </span>
          <span>
            {t(settings.brand_name, lang)} &middot; {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  )
}

function BottomNav({ lang, path }: { lang: Lang; path: string }) {
  const { openCall } = useCallSheet()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const hi = lang === 'hi'
  const items = [
    { href: hi ? '/hi' : '/', label: hi ? 'होम' : 'Home', icon: 'M3 11.2 12 4l9 7.2M5.5 9.6V20h13V9.6' },
    { href: localizedHref('/sell-gold', lang), label: hi ? 'बेचें' : 'Sell', icon: 'M4 8h16v10H4zM8 8V6h8v2M9.5 13h5' },
    { href: localizedHref('/gold-rate', lang), label: hi ? 'रेट' : 'Rate', icon: 'M4 18V9m5 9V5m5 13v-7m5 7V7' },
    { href: localizedHref('/branches', lang), label: hi ? 'शाखा' : 'Branches', icon: 'M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
  ]
  const isActive = (href: string) => (href === '/' || href === '/hi' ? path === href : path === href)
  return (
    <nav className={'bottomnav' + (scrolled ? ' bottomnav--scrolled' : '')} aria-label="Main">
      {items.map((it) => (
        <Link
          key={it.href}
          className="bottomnav__item"
          to={it.href}
          aria-current={isActive(it.href) ? 'page' : undefined}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={it.icon} />
          </svg>
          {it.label}
        </Link>
      ))}
      <button type="button" className="bottomnav__item bottomnav__call" onClick={() => openCall()} data-event="call_click">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" />
        </svg>
        {hi ? 'कॉल' : 'Call'}
      </button>
    </nav>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const lang = langFromPath(pathname)

  useEffect(() => {
    const page = pageByRoute(pathname)
    const title = page ? t(page.title, lang) : t(settings.brand_name, lang)
    document.title = title
    document.documentElement.lang = lang
    const desc = page ? t(page.meta_description, lang) : ''
    let tag = document.querySelector('meta[name="description"]')
    if (!desc) return
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'description')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', desc)
    // keep the canonical link in step with client-side navigation
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (canonical) canonical.href = window.location.origin + pathname
  }, [pathname, lang])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    // groups whose children arrive one after another rather than all at once
    const groups = Array.from(document.querySelectorAll('main .grid, main .bento, main .steps, main .testimonials'))
    groups.forEach((group) => {
      group.classList.add('stagger')
      Array.from(group.children).forEach((child, i) => {
        ;(child as HTMLElement).style.setProperty('--i', String(i))
      })
    })

    const sections = Array.from(document.querySelectorAll('main .section'))
    sections.forEach((el) => el.classList.add('reveal'))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.15 },
    )
    sections.forEach((el) => io.observe(el))

    // section stack: each band holds while the next slides over it, and the
    // outgoing one eases back and dims. Reads scroll position only.
    const mainEl = document.querySelector<HTMLElement>('main')
    const stackSections = Array.from(document.querySelectorAll<HTMLElement>('main > .section'))
    const wantsStack =
      window.innerWidth >= 1024 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (mainEl && wantsStack && stackSections.length > 2) {
      mainEl.classList.add('stack')
      const restack = () => {
        stackSections.forEach((section, i) => {
          const next = stackSections[i + 1]
          if (!next) return
          const r = next.getBoundingClientRect()
          const covered = Math.min(Math.max(1 - r.top / window.innerHeight, 0), 1)
          section.style.transform = `scale(${(1 - covered * 0.04).toFixed(4)})`
          section.style.opacity = `${(1 - covered * 0.28).toFixed(3)}`
        })
      }
      const onStackScroll = () => {
        if (frame) return
        frame = window.requestAnimationFrame(() => {
          frame = 0
          restack()
        })
      }
      restack()
      window.addEventListener('scroll', onStackScroll, { passive: true })
    }

    // the hero photo answers the scroll instead of drifting on its own
    const hero = document.querySelector('.hero')
    let frame = 0
    const move = () => {
      frame = 0
      if (!hero) return
      // capped at 7% of the band's own height: depth, not a moving background
      const band = hero.getBoundingClientRect().height || 1
      const shift = Math.min(window.scrollY * 0.12, band * 0.07)
      ;(hero as HTMLElement).style.setProperty('--shift', shift.toFixed(1) + 'px')
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(move)
    }
    move()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [pathname])

  return (
    <CallSheetProvider lang={lang}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header lang={lang} path={pathname} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <BottomNav lang={lang} path={pathname} />
    </CallSheetProvider>
  )
}

export { pages }
