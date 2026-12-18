import type { ReactNode } from 'react'

interface Props {
  icon: string
  title: string
  children?: ReactNode
}

export function EmptyState({ icon, title, children }: Props) {
  return (
    <div className="empty-state">
      <i className={`pi ${icon}`} aria-hidden="true" />
      <p className="empty-title">{title}</p>
      {children && <div className="row center">{children}</div>}
    </div>
  )
}
