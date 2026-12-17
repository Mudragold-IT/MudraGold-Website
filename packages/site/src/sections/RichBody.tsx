import type { Ctx } from './types'

export type { Ctx }

/** Renders a localized richtext string: blank-line paragraphs, "- " lines become bullets. */
export function RichBody({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim())
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split('\n').filter((l) => l.trim())
        const bullets = lines.filter((l) => l.trimStart().startsWith('- '))
        if (bullets.length && bullets.length === lines.length) {
          return (
            <ul key={i}>
              {bullets.map((l, j) => (
                <li key={j}>{l.trimStart().slice(2)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <span key={j}>
                {l}
                {j < lines.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
        )
      })}
    </>
  )
}
