import { importLibrary, setOptions } from '@googlemaps/js-api-loader'
import { env } from '../../../shared/config/env'
import type { Place, Suggestion } from '../types'

let configured = false

export function loadLibrary<T extends 'maps' | 'places' | 'marker'>(name: T) {
  if (!configured) {
    if (!env.googleMapsApiKey) {
      return Promise.reject(new Error('Missing VITE_GOOGLE_MAPS_API_KEY. Add it to your .env file.'))
    }
    setOptions({ key: env.googleMapsApiKey, v: 'weekly' })
    configured = true
  }
  return importLibrary(name)
}

let sessionToken: google.maps.places.AutocompleteSessionToken | null = null

export async function getSuggestions(input: string): Promise<Suggestion[]> {
  const { AutocompleteSuggestion, AutocompleteSessionToken } = await loadLibrary('places')
  sessionToken ??= new AutocompleteSessionToken()
  const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input,
    sessionToken,
  })
  return suggestions.flatMap(({ placePrediction: p }) =>
    p
      ? [
          {
            placeId: p.placeId,
            mainText: p.mainText?.text ?? p.text.text,
            secondaryText: p.secondaryText?.text ?? '',
            fullText: p.text.text,
          },
        ]
      : [],
  )
}

export async function getPlaceDetails(placeId: string): Promise<Place> {
  const { Place: GooglePlace } = await loadLibrary('places')
  const place = new GooglePlace({ id: placeId })
  await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] })
  sessionToken = null
  if (!place.location) throw new Error('This place has no location.')
  return {
    placeId,
    name: place.displayName ?? '',
    address: place.formattedAddress ?? '',
    lat: place.location.lat(),
    lng: place.location.lng(),
  }
}
