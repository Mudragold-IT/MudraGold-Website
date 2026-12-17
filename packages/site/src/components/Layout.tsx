import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { content, pageByRoute, pages, settings } from '../lib/content'
import { formatPhone, telHref, whatsappHref } from '../lib/site'
import { otherLangRoute, t, type Lang } from '../lib/i18n'
import { FOOTER_NAV, MAIN_NAV } from '../lib/nav'

function langFromPath(path: string): Lang {
  return path === '/hi' || path.startsWith('/hi/') ? 'hi' : 'en'
}

/** Nav hrefs follow the current language. */
function localizedHref(href: string, lang: Lang): string {
  return lang === 'hi' ? '/hi' + href : href
}

function Header({ lang, path }: { lang: Lang; path: string }) {
  const other: Lang = lang === 'hi' ? 'en' : 'hi'
  const switchHref = otherLangRoute(path, other)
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
            <img className="brand__logo" src="/img/logo-lockup.png" alt="" width="84" height="56" />
            <span className="brand__text">
              <span className="brand__tagline">{t(settings.tagline, lang)}</span>
            </span>
          </Link>
          <div className="header-actions">
            <Link className="lang-switch" to={switchHref} hrefLang={other} lang={other}>
              {other === 'hi' ? 'हिंदी' : 'English'}
            </Link>
            <a className="btn btn--primary btn--sm header-call" href={telHref(settings.phone_primary)} data-event="call_click">
              {formatPhone(settings.phone_primary)}
            </a>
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
            <p style={{ margin: 0, display: 'flex', gap: 14 }}>
              {settings.instagram_url ? (
                <a href={settings.instagram_url.href} target="_blank" rel="noopener noreferrer">
                  {t(settings.instagram_url.label, lang)}
                </a>
              ) : null}
              {settings.facebook_url ? (
                <a href={settings.facebook_url.href} target="_blank" rel="noopener noreferrer">
                  {t(settings.facebook_url.label, lang)}
                </a>
              ) : null}
            </p>
          </div>
          <div>
            <h3>Pages</h3>
            <ul className="footer-list">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link to={localizedHref(item.href, lang)}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Branches</h3>
            <ul className="footer-list">
              {branches.map((b) => (
                <li key={b.id}>
                  {t(b.name, lang)}
                  {b.status === 'opening_soon' ? ' (opening soon)' : ''} &middot; {t(b.city, lang)}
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
              <li>
                <Link to={localizedHref('/faq', lang)}>Questions</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-brand">
            <img src="/img/logo-lockup.png" alt="" width="72" height="48" loading="lazy" />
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

function StickyBar({ lang }: { lang: Lang }) {
  return (
    <div className="stickybar">
      <a className="btn btn--primary" href={telHref(settings.phone_primary)} data-event="call_click">
        Call
      </a>
      <a className="btn btn--wa" href={whatsappHref()} data-event="whatsapp_click" target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
    </div>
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

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header lang={lang} path={pathname} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <StickyBar lang={lang} />
    </>
  )
}

export { pages }
