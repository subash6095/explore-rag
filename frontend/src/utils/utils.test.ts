import { describe, expect, it } from 'vitest'
import { ApiError } from '../services/httpClient'
import { describeError } from './errors'
import { formatDuration, formatPercent, parseProgressPercent } from './format'
import { pluralize } from './pluralize'

describe('pluralize', () => {
  it('uses the singular only for exactly 1', () => {
    expect(pluralize(1, 'chunk')).toBe('1 chunk')
    expect(pluralize(0, 'chunk')).toBe('0 chunks')
    expect(pluralize(14, 'chunk')).toBe('14 chunks')
  })
  it('accepts an irregular plural', () => {
    expect(pluralize(2, 'index', 'indices')).toBe('2 indices')
  })
})

describe('format', () => {
  it('formats relevance as a percent', () => {
    expect(formatPercent(0.8123)).toBe('81.2%')
    expect(formatPercent(1)).toBe('100.0%')
  })
  it('formats durations', () => expect(formatDuration(2400)).toBe('2400 ms'))
  it('parses ingest progress', () => {
    expect(parseProgressPercent('Embedding chunks 25 / 120...')).toBe(21)
    expect(parseProgressPercent('Uploading and parsing PDF...')).toBeNull()
    expect(parseProgressPercent('Embedding chunks 0 / 0')).toBeNull()
  })
})

describe('describeError', () => {
  it('adds hints for 401 and 503', () => {
    expect(describeError(new ApiError(401, 'bad'))).toBe('API key missing or rejected: bad')
    expect(describeError(new ApiError(503, 'down'))).toBe('Provider unreachable: down')
    expect(describeError(new ApiError(400, 'blank'))).toBe('blank')
  })
  it('handles non-API errors', () => {
    expect(describeError(new Error('boom'))).toBe('boom')
    expect(describeError('x')).toBe('Unexpected error')
  })
})
