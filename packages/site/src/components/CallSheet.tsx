import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { settings } from '../lib/content'
import { telHref, whatsappHref } from '../lib/site'
import type { Lang } from '../lib/i18n'

type CallApi = { openCall: (phone?: string | null) => void }

const CallContext = createContext<CallApi>({ openCall: () => {} })

/** Any component inside the provider can open the sheet instead of dialling. */
export function useCallSheet() {
  return useContext(CallContext)
}

const COPY = {
  en: {
    title: 'Call us',
    sub: 'Choose how you want to reach us.',
    phone: 'Phone',
    phoneHint: 'We copy our number and open your dialer.',
    whatsapp: 'WhatsApp',
    whatsappHint: 'Opens a chat with the message ready.',
    copied: 'Number copied. Opening your dialer.',
    close: 'Close',
  },
  hi: {
    title: 'कॉल करें',
    sub: 'संपर्क कैसे करना है, चुनिए।',
    phone: 'फ़ोन',
    phoneHint: 'नंबर कॉपी हो जाएगा और डायलर खुलेगा।',
    whatsapp: 'व्हाट्सएप',
    whatsappHint: 'चैट खुलेगी, मैसेज तैयार रहेगा।',
    copied: 'नंबर कॉपी हो गया। डायलर खुल रहा है।',
    close: 'बंद करें',
  },
}

/**
 * The number is not printed on the page any more, so this sheet is the one way
 * to call: it lets the visitor pick phone or WhatsApp. Phone copies the number
 * first, because on a desktop the dialer never opens and the clipboard is the
 * only thing that gets them the number.
 */
export function CallSheetProvider({ children, lang }: { children: ReactNode; lang: Lang }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [phone, setPhone] = useState<string>(settings.phone_primary)
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  const openCall = useCallback((next?: string | null) => {
    trigger.current = (document.activeElement as HTMLElement) ?? null
    setPhone(next || settings.phone_primary)
    setCopied(false)
    setOpen(true)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    setCopied(false)
    const back = trigger.current
    if (back && typeof back.focus === 'function') back.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = before
    }
  }, [open, close])

  const dial = async () => {
    const digits = phone.replace(/[^0-9]/g, '').replace(/^91(?=\d{10}$)/, '')
    let done = false
    try {
      await navigator.clipboard.writeText(digits)
      done = true
    } catch {
      done = false
    }
    setCopied(done)
    window.location.href = telHref(phone)
  }

  const message = () => {
    window.open(whatsappHref(phone), '_blank', 'noopener')
    close()
  }

  const c = COPY[lang]

  return (
    <CallContext.Provider value={{ openCall }}>
      {children}
      {open ? (
        <div className="callsheet" onClick={close}>
          <div
            className="callsheet__panel"
            role="dialog"
            aria-label={c.title}
            tabIndex={-1}
            ref={panel}
            onClick={(event) => event.stopPropagation()}
          >
            <p className="callsheet__title">{c.title}</p>
            <p className="callsheet__sub">{c.sub}</p>
            <button type="button" className="callsheet__opt" onClick={dial} data-event="call_phone">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" />
              </svg>
              <span className="callsheet__label">
                <strong>{c.phone}</strong>
                <small>{c.phoneHint}</small>
              </span>
            </button>
            <button type="button" className="callsheet__opt" onClick={message} data-event="call_whatsapp">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.4-.2-2.7.7.7-2.6-.2-.4A8 8 0 0 1 12 4zm-3.3 4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.7.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.1-1.4-1.3-1.6-.1-.2 0-.3.1-.4l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.6-.4z" />
              </svg>
              <span className="callsheet__label">
                <strong>{c.whatsapp}</strong>
                <small>{c.whatsappHint}</small>
              </span>
            </button>
            {copied ? (
              <p className="callsheet__toast" role="status">
                {c.copied}
              </p>
            ) : null}
            <button type="button" className="callsheet__close" onClick={close}>
              {c.close}
            </button>
          </div>
        </div>
      ) : null}
    </CallContext.Provider>
  )
}
