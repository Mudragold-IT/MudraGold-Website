import { Link } from 'react-router-dom'
import type { Lang } from '../lib/i18n'

export function NotFound({ lang = 'en' }: { lang?: Lang }) {
  return (
    <section className="hero">
      <div className="container">
        <p className="hero__eyebrow">404</p>
        <h1>{lang === 'hi' ? 'यह पेज नहीं मिला' : 'That page is not here'}</h1>
        <p className="hero__sub">
          {lang === 'hi'
            ? 'जिस पेज को आप ढूंढ रहे हैं वह मौजूद नहीं है। नीचे से आगे बढ़ें।'
            : 'The page you were looking for does not exist. Try one of these instead.'}
        </p>
        <div className="btn-row">
          <Link className="btn btn--primary" to={lang === 'hi' ? '/hi' : '/'}>
            {lang === 'hi' ? 'होम' : 'Home'}
          </Link>
          <Link className="btn btn--ghost-light" to={lang === 'hi' ? '/hi/branches' : '/branches'}>
            {lang === 'hi' ? 'ब्रांच' : 'Branches'}
          </Link>
        </div>
      </div>
    </section>
  )
}
