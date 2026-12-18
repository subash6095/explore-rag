/** pluralize(1, 'chunk') -> "1 chunk"; pluralize(14, 'chunk') -> "14 chunks". */
export function pluralize(count: number, noun: string, plural = `${noun}s`): string {
  return `${count} ${count === 1 ? noun : plural}`
}
