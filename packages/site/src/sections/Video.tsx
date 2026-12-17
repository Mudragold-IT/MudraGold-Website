import type { LocalizedString } from '@mudra/content-schema'
import { t } from '../lib/i18n'
import { Section } from '../components/Section'
import type { Ctx } from './types'

type Props = { youtube_url: string; caption: LocalizedString; poster?: string | null }

function embedUrl(url: string): string {
  const id = url.match(/(?:youtu\.be\/|v=)([\w-]{6,})/)?.[1]
  return id ? 'https://www.youtube-nocookie.com/embed/' + id : url
}

export function Video(props: Props, ctx: Ctx) {
  const { lang } = ctx
  return (
    <Section>
      <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: 14, overflow: 'hidden' }}>
        <iframe
          src={embedUrl(props.youtube_url)}
          title={t(props.caption, lang)}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>
      <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: '0.94rem' }}>{t(props.caption, lang)}</p>
    </Section>
  )
}
