import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HighlightMatch } from './HighlightMatch'

const bolded = (text: string, query: string) => {
  const { container } = render(<HighlightMatch text={text} query={query} />)
  return Array.from(container.querySelectorAll('strong')).map((s) => s.textContent)
}

describe('HighlightMatch', () => {
  it('bolds the matching part, ignoring case', () => expect(bolded('Petronas Twin Towers', 'twin')).toEqual(['Twin']))
  it('bolds every typed word', () => expect(bolded('Petronas Twin Towers', 'pet tow')).toEqual(['Pet', 'Tow']))
  it('does not break on regex characters', () => expect(bolded('KLCC (Park)', '(par')).toEqual(['(Par']))
  it('bolds nothing for an empty query', () => expect(bolded('KLCC', '  ')).toEqual([]))
})
