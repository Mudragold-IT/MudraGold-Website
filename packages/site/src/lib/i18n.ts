import type { LocalizedString } from '@mudra/content-schema'

export type Lang = 'en' | 'hi'

export function t(value: LocalizedString | undefined | null, lang: Lang): string {
  if (!value) return ''
  if (lang === 'hi' && value.hi && value.hi.trim()) return value.hi
  return value.en
}

/** A string that is still a placeholder starts with a bracketed marker. */
export function isPlaceholderText(value: string): boolean {
  return /^\s*\[/.test(value)
}

export function langOfRoute(route: string): Lang {
  return route === '/hi' || route.startsWith('/hi/') ? 'hi' : 'en'
}

/** The same page in the other language. */
export function otherLangRoute(route: string, other: Lang): string {
  if (other === 'hi') return route === '/' ? '/hi' : '/hi' + route.replace(/\/$/, '')
  const stripped = route.replace(/^\/hi/, '')
  return stripped === '' ? '/' : stripped
}
