import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../../app/store'
import { clearHistory, showFromHistory } from './placesSlice'
import { fetchSuggestions, selectPlace } from './placesThunks'
import * as service from './services/googlePlaces'
import type { Place } from './types'

vi.mock('./services/googlePlaces')

const klcc: Place = { placeId: 'a', name: 'KLCC', address: 'Kuala Lumpur', lat: 3.15, lng: 101.71 }
const sunway: Place = { placeId: 'b', name: 'Sunway', address: 'Subang Jaya', lat: 3.07, lng: 101.6 }

describe('places slice', () => {
  beforeEach(() => vi.resetAllMocks())

  it('stores suggestions from the thunk', async () => {
    const suggestion = { placeId: 'a', mainText: 'KLCC', secondaryText: 'KL', fullText: 'KLCC, KL' }
    vi.mocked(service.getSuggestions).mockResolvedValue([suggestion])
    const store = makeStore()
    await store.dispatch(fetchSuggestions('klcc'))
    expect(store.getState().places.suggestions).toEqual([suggestion])
    expect(store.getState().places.suggestionsStatus).toBe('succeeded')
  })

  it('records the error when suggestions fail', async () => {
    vi.mocked(service.getSuggestions).mockRejectedValue(new Error('quota exceeded'))
    const store = makeStore()
    await store.dispatch(fetchSuggestions('klcc'))
    expect(store.getState().places.suggestionsStatus).toBe('failed')
    expect(store.getState().places.error).toBe('quota exceeded')
  })

  it('ignores a stale suggestions response', async () => {
    let resolveFirst!: (v: never[]) => void
    vi.mocked(service.getSuggestions)
      .mockImplementationOnce(() => new Promise((r) => (resolveFirst = r)))
      .mockResolvedValueOnce([{ placeId: 'new', mainText: 'New', secondaryText: '', fullText: 'New' }])
    const store = makeStore()
    const first = store.dispatch(fetchSuggestions('k'))
    await store.dispatch(fetchSuggestions('kl'))
    resolveFirst([])
    await first
    expect(store.getState().places.suggestions[0].placeId).toBe('new')
  })

  it('adds each selected place to history, newest first, without duplicates', async () => {
    vi.mocked(service.getPlaceDetails).mockResolvedValueOnce(klcc).mockResolvedValueOnce(sunway).mockResolvedValueOnce(klcc)
    const store = makeStore()
    await store.dispatch(selectPlace('a'))
    await store.dispatch(selectPlace('b'))
    expect(store.getState().places.history.map((h) => h.placeId)).toEqual(['b', 'a'])
    await store.dispatch(selectPlace('a'))
    expect(store.getState().places.history.map((h) => h.placeId)).toEqual(['a', 'b'])
    expect(store.getState().places.selected?.placeId).toBe('a')
  })

  it('shows a past search on the map without changing history', async () => {
    vi.mocked(service.getPlaceDetails).mockResolvedValueOnce(klcc).mockResolvedValueOnce(sunway)
    const store = makeStore()
    await store.dispatch(selectPlace('a'))
    await store.dispatch(selectPlace('b'))
    store.dispatch(showFromHistory('a'))
    expect(store.getState().places.selected?.placeId).toBe('a')
    expect(store.getState().places.history).toHaveLength(2)
  })

  it('clears history', async () => {
    vi.mocked(service.getPlaceDetails).mockResolvedValue(klcc)
    const store = makeStore()
    await store.dispatch(selectPlace('a'))
    store.dispatch(clearHistory())
    expect(store.getState().places.history).toEqual([])
  })
})
