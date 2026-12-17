// Reads /content and writes src/generated/content.json for the site build.
// The JSON files under /content stay the source of truth; this is only a bundle step.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const contentRoot = join(here, '..', '..', '..', 'content')
const outFile = join(here, '..', 'src', 'generated', 'content.json')

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))

function collection(name) {
  const dir = join(contentRoot, name)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJson(join(dir, f)))
}

const bundle = {
  settings: readJson(join(contentRoot, 'settings.json')),
  pages: collection('pages'),
  branches: collection('branches'),
  rates: readJson(join(contentRoot, 'rates', 'current.json')),
  testimonials: collection('testimonials'),
  albums: collection('albums'),
  offers: collection('offers'),
  posts: collection('posts'),
  faqs: collection('faqs'),
  coins: collection('coins'),
  redirects: readJson(join(contentRoot, 'redirects.json')),
}

mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, JSON.stringify(bundle, null, 2) + '\n')
console.log(
  'bundled content:',
  bundle.pages.length, 'pages,',
  bundle.branches.length, 'branches,',
  bundle.faqs.length, 'faqs,',
  bundle.posts.length, 'posts,',
  bundle.coins.length, 'coins,',
  bundle.albums.length, 'albums',
)
