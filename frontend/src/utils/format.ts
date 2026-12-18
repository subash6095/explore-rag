/** 0.8123 -> "81.2%" (the contract's relevance score is 0..1). */
export const formatPercent = (score: number): string => `${(score * 100).toFixed(1)}%`

export const formatDuration = (ms: number): string => `${ms} ms`

/** Reads "Embedding chunks 25 / 120..." into 21; null when the text has no "n / m". */
export function parseProgressPercent(text: string): number | null {
  const m = /(\d+)\s*\/\s*(\d+)/.exec(text)
  if (!m) return null
  const total = Number(m[2])
  return total > 0 ? Math.min(100, Math.round((Number(m[1]) / total) * 100)) : null
}
