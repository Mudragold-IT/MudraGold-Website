import { Link } from 'react-router-dom'
import { publishedPosts } from '../lib/content'
import { t, type Lang } from '../lib/i18n'
import { Section, SectionHead } from '../components/Section'

export function BlogList({ lang }: { lang: Lang }) {
  const posts = publishedPosts()
  const prefix = lang === 'hi' ? '/hi/blog/' : '/blog/'
  return (
    <Section>
      <SectionHead heading={lang === 'hi' ? 'लेख' : 'Latest'} />
      {posts.length ? (
        <div className="post-list">
          {posts.map((post) => (
            <Link className="card post-item" to={prefix + post.slug} key={post.id}>
              {post.placeholder ? <span className="badge">Placeholder</span> : null}
              <h3>{t(post.title, lang)}</h3>
              <p>{t(post.excerpt, lang)}</p>
              <p className="card__meta">
                {post.published_at.slice(0, 10)} &middot; {post.reading_minutes} min read
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-state__title">Nothing published yet</p>
          <p style={{ margin: 0 }}>Articles go up here once they are written.</p>
        </div>
      )}
    </Section>
  )
}
