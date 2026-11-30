import type { ComponentType } from 'react'
import { useGoogleMaps } from '../../features/places/hooks/useGoogleMaps'
import { FullScreenMessage } from '../components/FullScreenMessage'
import { Spinner } from '../components/Spinner'

export function withGoogleMapsLoaded<P extends object>(Wrapped: ComponentType<P>) {
  function WithGoogleMapsLoaded(props: P) {
    const { isLoaded, error } = useGoogleMaps()
    if (error) {
      return (
        <FullScreenMessage>
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        </FullScreenMessage>
      )
    }
    if (!isLoaded) {
      return (
        <FullScreenMessage>
          <Spinner label="Loading the map…" />
        </FullScreenMessage>
      )
    }
    return <Wrapped {...props} />
  }
  WithGoogleMapsLoaded.displayName = `withGoogleMapsLoaded(${Wrapped.displayName ?? Wrapped.name})`
  return WithGoogleMapsLoaded
}
