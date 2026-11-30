import { env } from '../../shared/config/env'
import type { Place } from '../places/types'
import type { Favourite } from './types'

const base = `${env.apiBaseUrl}/api/favourites`

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw new Error('Cannot reach the favourites service. Is the backend running?')
  }
  if (!res.ok) {
    const problem = (await res.json().catch(() => null)) as { detail?: string } | null
    throw new Error(problem?.detail ?? `Favourites service error (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const favouritesApi = {
  list: () => request<Favourite[]>(base),
  add: (p: Place) =>
    request<Favourite>(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ placeId: p.placeId, name: p.name, address: p.address, lat: p.lat, lng: p.lng }),
    }),
  remove: (placeId: string) => request<void>(`${base}/${encodeURIComponent(placeId)}`, { method: 'DELETE' }),
}
