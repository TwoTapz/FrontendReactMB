import { useEffect, useState } from 'react'
import { loadLibrary } from '../services/googlePlaces'

export interface GoogleMapsState {
  isLoaded: boolean
  error: string | null
}

export function useGoogleMaps(): GoogleMapsState {
  const [state, setState] = useState<GoogleMapsState>({ isLoaded: false, error: null })

  useEffect(() => {
    let cancelled = false
    Promise.all([loadLibrary('maps'), loadLibrary('places'), loadLibrary('marker')])
      .then(() => !cancelled && setState({ isLoaded: true, error: null }))
      .catch((e: unknown) =>
        !cancelled &&
        setState({ isLoaded: false, error: e instanceof Error ? e.message : 'Failed to load Google Maps' }),
      )
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
