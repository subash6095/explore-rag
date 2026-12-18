/** Monospace block; the code is always rendered as plain text. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <pre className="code-block" tabIndex={0} aria-label={label}>
      <code>{code}</code>
    </pre>
  )
}
