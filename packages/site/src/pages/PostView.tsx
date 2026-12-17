import { useParams } from 'react-router-dom'
import { postBySlug, publishedPosts, settings } from '../lib/content'
import { t, type Lang } from '../lib/i18n'
import { Section } from '../components/Section'
import { RichBody } from '../sections/RichBody'
import { NotFound } from './NotFound'

export function PostView({ lang }: { lang: Lang }) {
  const { slug } = useParams()
  const post = slug ? postBySlug(slug) : undefined
  if (!post) return <NotFound lang={lang} />
  const related = publishedPosts()
    .filter((p) => p.id !== post.id)
    .slice(0, 3)

  return (
    <article>
      <section className="hero">
        <div className="container">
          <p className="hero__eyebrow">{post.published_at.slice(0, 10)} &middot; {post.reading_minutes} min read</p>
          <h1>{t(post.title, lang)}</h1>
          <p className="hero__sub">{t(post.excerpt, lang)}</p>
        </div>
      </section>
      {post.placeholder ? (
        <div className="notice notice--page" role="note">
          Placeholder post: written to show the layout, not final copy.
        </div>
      ) : null}
      <Section>
        <div className="prose post-body">
          <RichBody text={t(post.body, lang)} />
        </div>
      </Section>
      {related.length ? (
        <Section tint>
          <h2>More</h2>
          <div className="post-list">
            {related.map((p) => (
              <div className="card" key={p.id}>
                <h3>{t(p.title, lang)}</h3>
                <p>{t(p.excerpt, lang)}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
      <Section>
        <p style={{ color: 'var(--muted)' }}>
          {t(settings.brand_name, lang)} &middot; {post.author}
        </p>
      </Section>
    </article>
  )
}
