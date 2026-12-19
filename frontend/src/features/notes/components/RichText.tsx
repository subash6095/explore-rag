import { Fragment } from 'react'

// Tiny, safe inline markup so notes can stay plain data: **bold**, *italic*, `code`, "\n" = line break.
// It builds React elements only; there is no HTML parsing and no dangerouslySetInnerHTML.
const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/

function withBreaks(text: string) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ))
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
          return <strong key={i}>{withBreaks(part.slice(2, -2))}</strong>
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
          return <code key={i}>{part.slice(1, -1)}</code>
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2)
          return <em key={i}>{withBreaks(part.slice(1, -1))}</em>
        return <Fragment key={i}>{withBreaks(part)}</Fragment>
      })}
    </>
  )
}
