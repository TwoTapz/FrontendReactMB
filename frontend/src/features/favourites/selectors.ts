import type { RootState } from '../../app/store'

export const selectFavourites = (s: RootState) => s.favourites.items
export const selectFavouritesStatus = (s: RootState) => s.favourites.status
export const selectFavouritesError = (s: RootState) => s.favourites.error
