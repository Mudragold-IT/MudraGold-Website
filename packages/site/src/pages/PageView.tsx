import { Fragment } from 'react'
import type { Page } from '@mudra/content-schema'
import { BlockRenderer } from '../sections'
import { BlogList } from './BlogList'
import type { Ctx } from '../sections/types'

const PLACEHOLDER_NOTICE = {
  en: 'Placeholder copy: this page shows the layout. The final words are still being written.',
  hi: 'यह पेज अभी placeholder है: layout तैयार है, हिंदी कॉपी अभी लिखी जा रही है।',
}

export function PageView({ page }: { page: Page }) {
  const lang = page.lang
  const ctx: Ctx = { lang, route: page.route }
  const isBlogIndex = page.route === '/blog' || page.route === '/hi/blog'
  return (
    <>
      {page.placeholder ? (
        <div className="notice notice--page" role="note">
          {PLACEHOLDER_NOTICE[lang]}
        </div>
      ) : null}
      {page.blocks.map((block, index) => (
        <Fragment key={block.id}>
          <BlockRenderer block={block} ctx={ctx} />
          {isBlogIndex && index === 0 ? <BlogList lang={lang} /> : null}
        </Fragment>
      ))}
    </>
  )
}
