import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import type { Place } from '../../places/types'
import { addFavourite, loadFavourites, removeFavourite } from '../favouritesThunks'
import { selectFavourites, selectFavouritesError, selectFavouritesStatus } from '../selectors'

export function useLoadFavourites() {
  const dispatch = useAppDispatch()
  useEffect(() => {
    void dispatch(loadFavourites())
  }, [dispatch])
}

export function useFavourites() {
  const dispatch = useAppDispatch()
  const favourites = useAppSelector(selectFavourites)
  const status = useAppSelector(selectFavouritesStatus)
  const error = useAppSelector(selectFavouritesError)

  const isFavourite = useCallback(
    (placeId: string) => favourites.some((f) => f.placeId === placeId),
    [favourites],
  )

  const toggle = useCallback(
    (place: Place) => {
      const existing = favourites.find((f) => f.placeId === place.placeId)
      if (existing) void dispatch(removeFavourite(existing))
      else void dispatch(addFavourite(place))
    },
    [dispatch, favourites],
  )

  return { favourites, status, error, isFavourite, toggle }
}
