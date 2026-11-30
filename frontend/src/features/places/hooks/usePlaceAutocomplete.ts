import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { clearSuggestions } from '../placesSlice'
import { fetchSuggestions, selectPlace } from '../placesThunks'
import { selectSuggestions, selectSuggestionsStatus } from '../selectors'
import type { Suggestion } from '../types'
import { useDebouncedValue } from './useDebouncedValue'

const MIN_CHARS = 2

export function usePlaceAutocomplete() {
  const dispatch = useAppDispatch()
  const suggestions = useAppSelector(selectSuggestions)
  const status = useAppSelector(selectSuggestionsStatus)
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState({ list: suggestions, index: -1 })
  const activeIndex = highlight.list === suggestions ? highlight.index : -1
  const debounced = useDebouncedValue(query.trim())
  const pickedText = useRef<string | null>(null)

  useEffect(() => {
    if (pickedText.current !== null && debounced === pickedText.current) return
    pickedText.current = null
    if (debounced.length >= MIN_CHARS) void dispatch(fetchSuggestions(debounced))
    else dispatch(clearSuggestions())
  }, [debounced, dispatch])

  const moveTo = (index: number) => setHighlight({ list: suggestions, index })

  const pick = (s: Suggestion) => {
    pickedText.current = s.fullText.trim()
    setQuery(s.fullText)
    dispatch(clearSuggestions())
    void dispatch(selectPlace(s.placeId))
  }

  const clear = () => {
    setQuery('')
    dispatch(clearSuggestions())
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = suggestions.length
    switch (e.key) {
      case 'ArrowDown':
        if (n) {
          e.preventDefault()
          moveTo((activeIndex + 1) % n)
        }
        break
      case 'ArrowUp':
        if (n) {
          e.preventDefault()
          moveTo(activeIndex <= 0 ? n - 1 : activeIndex - 1)
        }
        break
      case 'Enter':
        if (n) {
          e.preventDefault()
          pick(suggestions[activeIndex >= 0 ? activeIndex : 0])
        }
        break
      case 'Escape':
        if (n) dispatch(clearSuggestions())
        else if (query) clear()
        break
    }
  }

  return { query, setQuery, suggestions, status, activeIndex, pick, clear, onKeyDown, minChars: MIN_CHARS }
}
