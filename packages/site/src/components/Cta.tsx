import { Link } from 'react-router-dom'
import type { Link as LinkT } from '@mudra/content-schema'
import { t, type Lang } from '../lib/i18n'
import { useCallSheet } from './CallSheet'

type Props = {
  link: LinkT
  lang: Lang
  variant?: 'primary' | 'navy' | 'outline' | 'ghost-light' | 'wa'
  size?: 'md' | 'sm'
  track?: string
}

const KIND_TO_VARIANT: Record<string, Props['variant']> = {
  tel: 'primary',
  whatsapp: 'wa',
}

export function Cta({ link, lang, variant, size = 'md', track }: Props) {
  const { openCall } = useCallSheet()
  const v = variant ?? KIND_TO_VARIANT[link.kind] ?? 'primary'
  const cls = ['btn', 'btn--' + v, size === 'sm' ? 'btn--sm' : ''].filter(Boolean).join(' ')
  const label = t(link.label, lang)
  const dataEvent = track ?? (link.kind === 'tel' ? 'call_click' : link.kind === 'whatsapp' ? 'whatsapp_click' : undefined)

  if (link.kind === 'tel') {
    return (
      <button type="button" className={cls} data-event={dataEvent} onClick={() => openCall(link.href.replace(/^tel:/, ''))}>
        {label}
      </button>
    )
  }

  if (link.kind === 'internal') {
    return (
      <Link className={cls} to={link.href} data-event={dataEvent}>
        {label}
      </Link>
    )
  }

  const external = link.kind === 'external'
  return (
    <a
      className={cls}
      href={link.href}
      data-event={dataEvent}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
    </a>
  )
}
