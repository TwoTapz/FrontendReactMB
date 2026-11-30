import { describe, expect, it } from 'vitest'
import { timeAgo } from './timeAgo'

const now = new Date('2026-11-29T12:00:00Z').getTime()
const ago = (ms: number) => new Date(now - ms).toISOString()

describe('timeAgo', () => {
  it('says "just now" for the last few seconds', () => expect(timeAgo(ago(10_000), now)).toBe('just now'))
  it('uses minutes', () => expect(timeAgo(ago(5 * 60_000), now)).toBe('5 min ago'))
  it('uses hours', () => expect(timeAgo(ago(3 * 3_600_000), now)).toBe('3 h ago'))
  it('falls back to a date after a day', () => expect(timeAgo(ago(3 * 86_400_000), now)).not.toMatch(/ago|now/))
  it('never goes negative when the clock is slightly ahead', () => expect(timeAgo(ago(-5_000), now)).toBe('just now'))
})
