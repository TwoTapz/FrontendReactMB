export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface Suggestion {
  placeId: string
  mainText: string
  secondaryText: string
  fullText: string
}

export interface Place {
  placeId: string
  name: string
  address: string
  lat: number
  lng: number
}

export interface SearchEntry extends Place {
  searchedAt: string
}
