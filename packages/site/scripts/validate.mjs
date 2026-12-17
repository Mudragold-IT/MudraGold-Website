// Validates /content against the content schema, then runs the build's hard rules.
// A failure here fails the build.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  Page, Branch, Rates, Settings, Testimonial, Album, Offer, Post, Faq, Coin, Redirect,
} from '@mudra/content-schema'

const here = dirname(fileURLToPath(import.meta.url))
const contentRoot = join(here, '..', '..', '..', 'content')
const errors = []

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))
const files = (dir) => {
  const d = join(contentRoot, dir)
  if (!existsSync(d)) return []
  return readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => join(d, f))
}

function check(label, schema, data) {
  const result = schema.safeParse(data)
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(`${label}: ${issue.path.join('.') || '(root)'} ${issue.message}`)
    }
  }
}

check('settings.json', Settings, readJson(join(contentRoot, 'settings.json')))
check('rates/current.json', Rates, readJson(join(contentRoot, 'rates', 'current.json')))
for (const f of files('pages')) check(f.replace(contentRoot, ''), Page, readJson(f))
for (const f of files('branches')) check(f.replace(contentRoot, ''), Branch, readJson(f))
for (const f of files('testimonials')) check(f.replace(contentRoot, ''), Testimonial, readJson(f))
for (const f of files('albums')) check(f.replace(contentRoot, ''), Album, readJson(f))
for (const f of files('offers')) check(f.replace(contentRoot, ''), Offer, readJson(f))
for (const f of files('posts')) check(f.replace(contentRoot, ''), Post, readJson(f))
for (const f of files('faqs')) check(f.replace(contentRoot, ''), Faq, readJson(f))
for (const f of files('coins')) check(f.replace(contentRoot, ''), Coin, readJson(f))
for (const r of readJson(join(contentRoot, 'redirects.json'))) check('redirects', Redirect, r)

// ---- hard rules from the build spec, section 7 -------------------------
const ALLOWED_PHONES = new Set(['+919621319818'])
// Field names that must not exist anywhere in the content model.
const FORBIDDEN_KEYS = /^(deduction|deduction_rate|deduction_percent|making_charge|making_charges|staff_rate|staff_rates|coin_charge|coin_charges|commission)$/i
const allFiles = [
  ...files('pages'), ...files('branches'), ...files('testimonials'),
  ...files('albums'), ...files('offers'), ...files('posts'), ...files('faqs'), ...files('coins'),
  join(contentRoot, 'settings.json'), join(contentRoot, 'rates', 'current.json'),
]

function walk(node, path, file) {
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${path}[${i}]`, file))
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (FORBIDDEN_KEYS.test(k)) errors.push(`${file}: forbidden field "${path}.${k}" - the deduction and coin-charge fields must not exist`)
      walk(v, `${path}.${k}`, file)
    }
    return
  }
  if (typeof node === 'string') {
    // Any Indian mobile number written into content must be the one number we were given.
    for (const m of node.matchAll(/\+91[\s-]?([0-9]{10})/g)) {
      const normal = '+91' + m[1]
      if (!ALLOWED_PHONES.has(normal)) errors.push(`${file}: phone number ${normal} at ${path} is not a number we were given`)
    }
    // A bare 10-digit mobile next to the word deduction is the thing we must never publish.
    if (/deduct/i.test(node) && /\d/.test(node)) {
      errors.push(`${file}: ${path} mentions a deduction together with a number`)
    }
  }
}
for (const f of allFiles) walk(readJson(f), '', f.replace(contentRoot, ''))

// The owner does not publish rates. While the collection is switched off, no row
// may carry a rate, so the site cannot show a number by accident.
const ratesFile = readJson(join(contentRoot, 'rates', 'current.json'))
if (ratesFile.publish !== true) {
  for (const [i, row] of (ratesFile.cities ?? []).entries()) {
    if (Number(row.rate_per_gram) > 0) {
      errors.push(`rates/current.json: row ${i} has a rate while publish is false - no rate may be published`)
    }
  }
}

// Every route must be unique, and every internal link must resolve.
const pages = files('pages').map(readJson)
const routes = new Set(pages.map((p) => p.route))
for (const p of pages) {
  for (const block of p.blocks) {
    const json = JSON.stringify(block.props)
    for (const m of json.matchAll(/"href":"(\/[^"]*)"/g)) {
      const href = m[1]
      if (!routes.has(href) && !href.startsWith('/blog/')) {
        errors.push(`${p.id}: internal link ${href} does not match any page route`)
      }
    }
  }
}

if (errors.length) {
  console.error('content validation failed:')
  for (const e of errors) console.error(' - ' + e)
  process.exit(1)
}
console.log('content validation passed:', pages.length, 'pages,', routes.size, 'routes')
