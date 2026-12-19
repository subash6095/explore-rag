import { Message } from 'primereact/message'

/** Error banner; PrimeReact's Message already has role="alert". */
export function ErrorMessage({ text }: { text: string | null }) {
  if (!text) return null
  return <Message severity="error" text={text} className="w-full justify-content-start" />
}
