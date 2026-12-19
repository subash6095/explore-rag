import type { ReactNode } from 'react'

interface Props {
  title: string
  icon: string
  subtitle?: string
  actions?: ReactNode
}

export function PageHeader({ title, icon, subtitle, actions }: Props) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">
          <i className={`pi ${icon}`} aria-hidden="true" /> {title}
        </h1>
        {subtitle && <p className="text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </div>
  )
}
