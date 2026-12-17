import { settings } from './content'

export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return ''
  const digits = e164.replace(/[^0-9]/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    return '+91 ' + digits.slice(2, 7) + ' ' + digits.slice(7)
  }
  return e164
}

export function telHref(e164: string): string {
  return 'tel:' + e164
}

export function whatsappHref(e164?: string | null): string {
  const number = (e164 ?? settings.whatsapp_number).replace(/[^0-9]/g, '')
  return 'https://wa.me/' + number
}

/** "10:00" -> "10 am", "20:00" -> "8 pm". Branch hours read as people say them. */
export function clockLabel(value: string): string {
  const [hRaw, mRaw] = value.split(':')
  const h = Number(hRaw)
  const m = Number(mRaw ?? '0')
  if (Number.isNaN(h)) return value
  const suffix = h < 12 ? 'am' : 'pm'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? hour12 + ' ' + suffix : hour12 + ':' + String(m).padStart(2, '0') + ' ' + suffix
}

export function mapsSearchHref(query: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)
}

export const SITE_ORIGIN = (import.meta as { env?: Record<string, string> }).env?.VITE_SITE_ORIGIN ?? ''

export function absoluteUrl(path: string): string {
  if (!SITE_ORIGIN) return path
  return SITE_ORIGIN.replace(/\/$/, '') + path
}
