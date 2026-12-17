import bundle from '../generated/content.json'
import type { Album, Branch, Coin, Faq, Offer, Page, Post, Rates, Settings, Testimonial } from '@mudra/content-schema'

export type ContentBundle = {
  settings: Settings
  pages: Page[]
  branches: Branch[]
  rates: Rates
  testimonials: Testimonial[]
  albums: Album[]
  offers: Offer[]
  posts: Post[]
  faqs: Faq[]
  coins: Coin[]
  redirects: { from: string; to: string; code: 301 | 302 }[]
}

export const content = bundle as unknown as ContentBundle

export const settings = content.settings

export const pages = content.pages.filter((p) => p.status === 'published')

export function normalizeRoute(route: string): string {
  if (route === '/') return '/'
  return route.replace(/\/+$/, '')
}

export function pageByRoute(route: string): Page | undefined {
  const clean = normalizeRoute(route)
  return pages.find((p) => p.route === clean)
}

export function pageById(id: string): Page | undefined {
  return pages.find((p) => p.id === id)
}

export function publishedPosts(): Post[] {
  return content.posts
    .filter((p) => p.status === 'published')
    .sort((a, b) => (a.published_at < b.published_at ? 1 : -1))
}

export function postBySlug(slug: string): Post | undefined {
  return publishedPosts().find((p) => p.slug === slug)
}

/** Branches shown on the site: open ones first, then opening soon. */
export function liveBranches(): Branch[] {
  return content.branches
    .filter((b) => b.status !== 'closed')
    .sort((a, b) => a.order - b.order)
}

/** Build-spec rule: a quote is only rendered when it is published AND consent is on file. */
export function liveTestimonials(): Testimonial[] {
  return content.testimonials
    .filter((t) => t.published && t.consent_on_file)
    .sort((a, b) => a.order - b.order)
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Build-spec rule: an offer is live only inside its own date window. */
export function liveOffers(): Offer[] {
  const d = today()
  return content.offers.filter((o) => o.enabled && o.valid_from <= d && d <= o.valid_to)
}

export function faqsFor(route: string): Faq[] {
  return content.faqs
    .filter((f) => f.show_on.includes('all') || f.show_on.includes(route))
    .sort((a, b) => a.order - b.order)
}
