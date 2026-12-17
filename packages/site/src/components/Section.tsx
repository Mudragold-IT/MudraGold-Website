import type { ReactNode } from 'react'

export function Section({
  children,
  tint,
  navy,
  tight,
  id,
}: {
  children: ReactNode
  tint?: boolean
  navy?: boolean
  tight?: boolean
  id?: string
}) {
  const cls = ['section', tint ? 'section--tint' : '', navy ? 'section--navy' : '', tight ? 'section--tight' : '']
    .filter(Boolean)
    .join(' ')
  return (
    <section className={cls} id={id}>
      <div className="container">{children}</div>
    </section>
  )
}

export function SectionHead({ eyebrow, heading }: { eyebrow?: string; heading?: string }) {
  if (!heading) return null
  return (
    <div className="section__head">
      {eyebrow ? <span className="section__eyebrow">{eyebrow}</span> : null}
      <h2>{heading}</h2>
    </div>
  )
}
