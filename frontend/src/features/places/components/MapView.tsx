import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { selectFavourites } from '../../favourites/selectors'
import { DEFAULT_PLACE } from '../constants'
import { showPlace } from '../placesSlice'
import { selectFitRequest, selectSelectedPlace } from '../selectors'
import { loadLibrary } from '../services/googlePlaces'

const HEART_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9-9.6C2 7.6 4 5 6.9 5c1.9 0 3.5 1 5.1 3 1.6-2 3.2-3 5.1-3C20 5 22 7.6 21 10.9c-1.5 5-9 9.6-9 9.6Z"/></svg>'

function heartPin(): HTMLElement {
  const el = document.createElement('div')
  el.className = 'grid h-8 w-8 place-items-center rounded-full bg-rose-500 text-white shadow-lg ring-2 ring-white'
  el.innerHTML = HEART_SVG
  return el
}

export function MapView() {
  const dispatch = useAppDispatch()
  const selected = useAppSelector(selectSelectedPlace)
  const favourites = useAppSelector(selectFavourites)
  const fitRequest = useAppSelector(selectFitRequest)
  const place = selected ?? DEFAULT_PLACE
  const isFavourite = !!selected && favourites.some((f) => f.placeId === selected.placeId)

  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const selectedMarker = useRef<google.maps.marker.AdvancedMarkerElement | null>(null)
  const favouriteMarkers = useRef(new Map<string, google.maps.marker.AdvancedMarkerElement>())
  const latestFavourites = useRef(favourites)

  useEffect(() => {
    latestFavourites.current = favourites
  }, [favourites])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const { Map } = await loadLibrary('maps')
      if (cancelled || !containerRef.current) return
      setMap(
        new Map(containerRef.current, {
          center: { lat: DEFAULT_PLACE.lat, lng: DEFAULT_PLACE.lng },
          zoom: 15,
          mapId: 'DEMO_MAP_ID',
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          cameraControl: false,
          zoomControl: true,
          zoomControlOptions: { position: google.maps.ControlPosition.LEFT_CENTER },
        }),
      )
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!map) return
    map.panTo({ lat: place.lat, lng: place.lng })
    map.setZoom(15)
  }, [map, place])

  useEffect(() => {
    if (!map) return
    let cancelled = false
    void (async () => {
      const { AdvancedMarkerElement, PinElement } = await loadLibrary('marker')
      if (cancelled) return
      const pin = new PinElement({
        background: isFavourite ? '#e11d48' : '#0f766e',
        borderColor: isFavourite ? '#9f1239' : '#115e59',
        glyphColor: '#ffffff',
        scale: 1.2,
      })
      const position = { lat: place.lat, lng: place.lng }
      if (selectedMarker.current) {
        selectedMarker.current.position = position
        selectedMarker.current.title = place.name
        selectedMarker.current.content = pin.element
      } else {
        selectedMarker.current = new AdvancedMarkerElement({
          map,
          position,
          title: place.name,
          content: pin.element,
          zIndex: 10,
        })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [map, place, isFavourite])

  useEffect(() => {
    if (!map) return
    let cancelled = false
    void (async () => {
      const { AdvancedMarkerElement } = await loadLibrary('marker')
      if (cancelled) return
      const markers = favouriteMarkers.current
      const wanted = new Map(
        favourites.filter((f) => f.placeId !== selected?.placeId).map((f) => [f.placeId, f] as const),
      )
      for (const [id, marker] of markers) {
        if (!wanted.has(id)) {
          marker.map = null
          markers.delete(id)
        }
      }
      for (const [id, f] of wanted) {
        if (markers.has(id)) continue
        const marker = new AdvancedMarkerElement({
          map,
          position: { lat: f.lat, lng: f.lng },
          title: f.name,
          content: heartPin(),
          gmpClickable: true,
        })
        marker.addEventListener('gmp-click', () => dispatch(showPlace(f)))
        markers.set(id, marker)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [map, favourites, selected?.placeId, dispatch])

  useEffect(() => {
    if (!map || fitRequest === 0) return
    const all = latestFavourites.current
    if (all.length === 0) return
    if (all.length === 1) {
      map.panTo({ lat: all[0].lat, lng: all[0].lng })
      map.setZoom(15)
      return
    }
    const bounds = new google.maps.LatLngBounds()
    all.forEach((f) => bounds.extend({ lat: f.lat, lng: f.lng }))
    map.fitBounds(bounds, 96)
  }, [map, fitRequest])

  return <div ref={containerRef} className="absolute inset-0" role="region" aria-label="Map" />
}
