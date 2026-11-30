import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../../app/store'
import type { Place } from '../places/types'
import { favouritesApi } from './favouritesApi'
import { addFavourite, loadFavourites, removeFavourite } from './favouritesThunks'
import type { Favourite } from './types'

vi.mock('./favouritesApi')

const klcc: Place = { placeId: 'a', name: 'KLCC', address: 'Kuala Lumpur', lat: 3.15, lng: 101.71 }
const saved = (p: Place, createdAt = '2026-11-29T01:00:00Z'): Favourite => ({ ...p, createdAt })

const ids = (store: ReturnType<typeof makeStore>) => store.getState().favourites.items.map((f) => f.placeId)

describe('favourites slice', () => {
  beforeEach(() => vi.resetAllMocks())

  it('loads favourites from the API', async () => {
    vi.mocked(favouritesApi.list).mockResolvedValue([saved(klcc)])
    const store = makeStore()
    await store.dispatch(loadFavourites())
    expect(ids(store)).toEqual(['a'])
    expect(store.getState().favourites.status).toBe('succeeded')
  })

  it('reports a load failure', async () => {
    vi.mocked(favouritesApi.list).mockRejectedValue(new Error('Cannot reach the favourites service.'))
    const store = makeStore()
    await store.dispatch(loadFavourites())
    expect(store.getState().favourites.status).toBe('failed')
    expect(store.getState().favourites.error).toMatch(/Cannot reach/)
  })

  it('adds optimistically, then keeps the server copy', async () => {
    let resolve!: (f: Favourite) => void
    vi.mocked(favouritesApi.add).mockImplementation(() => new Promise((r) => (resolve = r)))
    const store = makeStore()
    const pending = store.dispatch(addFavourite(klcc))
    expect(ids(store)).toEqual(['a'])
    resolve(saved(klcc, '2026-11-29T02:00:00Z'))
    await pending
    expect(store.getState().favourites.items).toEqual([saved(klcc, '2026-11-29T02:00:00Z')])
  })

  it('rolls back an add that the server rejects', async () => {
    vi.mocked(favouritesApi.add).mockRejectedValue(new Error('Favourites service error (500)'))
    const store = makeStore()
    await store.dispatch(addFavourite(klcc))
    expect(ids(store)).toEqual([])
    expect(store.getState().favourites.error).toMatch(/500/)
  })

  it('removes optimistically', async () => {
    vi.mocked(favouritesApi.list).mockResolvedValue([saved(klcc)])
    vi.mocked(favouritesApi.remove).mockResolvedValue(undefined)
    const store = makeStore()
    await store.dispatch(loadFavourites())
    await store.dispatch(removeFavourite(saved(klcc)))
    expect(ids(store)).toEqual([])
  })

  it('puts a favourite back when the delete fails', async () => {
    vi.mocked(favouritesApi.list).mockResolvedValue([saved(klcc)])
    vi.mocked(favouritesApi.remove).mockRejectedValue(new Error('Favourites service error (500)'))
    const store = makeStore()
    await store.dispatch(loadFavourites())
    await store.dispatch(removeFavourite(saved(klcc)))
    expect(ids(store)).toEqual(['a'])
    expect(store.getState().favourites.error).toMatch(/500/)
  })
})
