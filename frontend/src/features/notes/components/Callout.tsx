import { Message } from 'primereact/message'
import type { ReactNode } from 'react'

interface Props {
  kind?: 'info' | 'tip' | 'warn'
  children: ReactNode
}

const SEVERITY = { info: 'info', tip: 'success', warn: 'warn' } as const

/** Static highlighted note. PrimeReact's Message defaults to role="alert"; this is not an alert. */
export function Callout({ kind = 'info', children }: Props) {
  return (
    <Message
      severity={SEVERITY[kind]}
      className="callout"
      pt={{ root: { role: 'note' } }}
      content={<div>{children}</div>}
    />
  )
}
