import type { ReactNode } from 'react'

interface Props {
  id: string
  title: ReactNode
  children: ReactNode
}

/** A numbered notes section; `id` is the scroll target for the table of contents. */
export function NotesSection({ id, title, children }: Props) {
  return (
    <section id={id} className="notes-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="sec-title">
        {title}
      </h2>
      {children}
    </section>
  )
}
