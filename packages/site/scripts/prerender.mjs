// Renders every route to real HTML after `vite build` + the SSR build.
// Output: dist/site - that is the folder Cloudflare Pages publishes.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkgDir = join(here, '..')
const distDir = join(pkgDir, 'dist')
const clientDir = join(distDir, 'client')
const serverEntry = join(distDir, 'server', 'entry-server.js')
const outDir = join(distDir, 'site')

const ORIGIN = (process.env.SITE_ORIGIN || 'https://mudra-gold.pages.dev').replace(/\/$/, '')

const bundle = JSON.parse(readFileSync(join(pkgDir, 'src', 'generated', 'content.json'), 'utf8'))
const template = readFileSync(join(clientDir, 'index.html'), 'utf8')
const { render } = await import(pathToFileURL(serverEntry).href)

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const pick = (loc, lang) => (lang === 'hi' && loc && loc.hi ? loc.hi : loc ? loc.en : '')

function otherRoute(route, lang) {
  if (lang === 'hi') {
    const s = route.replace(/^\/hi/, '')
    return s === '' ? '/' : s
  }
  return route === '/' ? '/hi' : '/hi' + route
}

// Organization + one LocalBusiness per open branch, from the same content the
// pages show. No firm name appears here, by the owner's instruction.
function structuredData(route) {
  const base = route.replace(/^\/hi/, '') || '/'
  if (base !== '/' && base !== '/branches' && base !== '/contact') return ''
  const s = bundle.settings
  const brand = pick(s.brand_name, 'en')
  const orgId = ORIGIN + '/#organization'
  const org = {
    '@type': 'Organization',
    '@id': orgId,
    name: brand,
    url: ORIGIN + '/',
    logo: ORIGIN + (s.logo || '/img/logo-lockup.png'),
    telephone: s.phone_primary,
  }
  if (s.email_public) org.email = s.email_public
  const sameAs = [s.instagram_url, s.facebook_url, s.youtube_url].filter((l) => l && l.href).map((l) => l.href)
  if (sameAs.length) org.sameAs = sameAs
  const places = (bundle.branches || [])
    .filter((b) => b.status === 'open' && b.address && b.address.en && !b.address.en.startsWith('['))
    .map((b) => ({
      '@type': 'LocalBusiness',
      '@id': ORIGIN + '/branches#' + b.id,
      name: brand + ' - ' + b.name.en,
      url: ORIGIN + '/branches',
      telephone: b.phone || s.phone_primary,
      parentOrganization: { '@id': orgId },
      address: {
        '@type': 'PostalAddress',
        streetAddress: b.address.en,
        addressLocality: b.city.en,
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
        ...(b.pincode ? { postalCode: b.pincode } : {}),
      },
    }))
  const data = { '@context': 'https://schema.org', '@graph': [org, ...places] }
  return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>'
}

function headFor({ title, description, route, lang, ogImage, noindex, isPost }) {
  const canonical = ORIGIN + (route === '/' ? '/' : route)
  const other = otherRoute(route, lang)
  const otherLang = lang === 'hi' ? 'en' : 'hi'
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : '<meta name="robots" content="index, follow" />',
    `<meta property="og:type" content="${isPost ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="Mudra Gold" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:locale" content="${lang === 'hi' ? 'hi_IN' : 'en_IN'}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  if (ogImage) tags.push(`<meta property="og:image" content="${esc(ORIGIN + ogImage)}" />`)
  if (!isPost) {
    tags.push(`<link rel="alternate" hreflang="en-IN" href="${esc(ORIGIN + (lang === 'hi' ? other : route))}" />`)
    tags.push(`<link rel="alternate" hreflang="hi-IN" href="${esc(ORIGIN + (lang === 'hi' ? route : other))}" />`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${esc(ORIGIN + (lang === 'hi' ? other : route))}" />`)
  }
  const ld = structuredData(route)
  if (ld) tags.push(ld)
  return tags.join('\n    ')
}

function writeRoute(route, html, head) {
  const page = template.replace('<!--head-->', head).replace('<!--app-html-->', html)
  const clean = route === '/' ? '' : route.replace(/\/$/, '')
  if (clean === '') {
    writeFileSync(join(outDir, 'index.html'), page)
    return
  }
  // Flat files, so /about is served with a 200 and no trailing-slash redirect:
  // every internal link and every canonical URL uses the no-slash form.
  const dir = dirname(join(outDir, clean))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(outDir, clean + '.html'), page)
}

// start from the built client output so /assets and /img come across
rmSync(outDir, { recursive: true, force: true })
cpSync(clientDir, outDir, { recursive: true })

const routes = []
for (const page of bundle.pages.filter((p) => p.status === 'published')) {
  const lang = page.lang
  const head = headFor({
    title: pick(page.title, lang),
    description: pick(page.meta_description, lang),
    route: page.route,
    lang,
    ogImage: page.og_image,
    noindex: page.noindex,
    isPost: false,
  })
  writeRoute(page.route, render(page.route), head)
  routes.push({ route: page.route, lang })
}

for (const post of bundle.posts.filter((p) => p.status === 'published')) {
  const route = '/blog/' + post.slug
  const head = headFor({
    title: pick(post.meta_title, 'en'),
    description: pick(post.meta_description, 'en'),
    route,
    lang: 'en',
    ogImage: post.cover,
    noindex: false,
    isPost: true,
  })
  writeRoute(route, render(route), head)
  routes.push({ route, lang: 'en' })
}

// 404
const notFoundHead = `<title>Page not found | Mudra Gold</title>\n    <meta name="robots" content="noindex" />`
writeFileSync(
  join(outDir, '404.html'),
  template.replace('<!--head-->', notFoundHead).replace('<!--app-html-->', render('/this-page-does-not-exist')),
)

// sitemap + robots
const urls = routes
  .map((r) => {
    const loc = ORIGIN + (r.route === '/' ? '/' : r.route)
    const alt = otherRoute(r.route, r.lang)
    return [
      '  <url>',
      `    <loc>${esc(loc)}</loc>`,
      `    <xhtml:link rel="alternate" hreflang="en-IN" href="${esc(ORIGIN + (r.lang === 'hi' ? alt : r.route))}" />`,
      `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${esc(ORIGIN + (r.lang === 'hi' ? r.route : alt))}" />`,
      '  </url>',
    ].join('\n')
  })
  .join('\n')
writeFileSync(
  join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)
writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nDisallow: /admin\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)

// old .aspx URLs from the current site, served by Cloudflare Pages itself
const redirects = bundle.redirects
  .map((r) => `${r.from}  ${r.to}  ${r.code}`)
  .join('\n')
writeFileSync(join(outDir, '_redirects'), redirects + '\n')

writeFileSync(
  join(outDir, '_headers'),
  [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  X-Frame-Options: SAMEORIGIN',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/img/*',
    '  Cache-Control: public, max-age=604800',
    '',
  ].join('\n'),
)

const bytes = readFileSync(join(outDir, 'index.html')).length
console.log('prerendered', routes.length + 1, 'pages into dist/site (home html', bytes, 'bytes)')
