import { createSlice } from '@reduxjs/toolkit'
import type { RequestStatus } from '../places/types'
import { addFavourite, loadFavourites, removeFavourite } from './favouritesThunks'
import type { Favourite } from './types'

export interface FavouritesState {
  items: Favourite[]
  status: RequestStatus
  error: string | null
}

const initialState: FavouritesState = { items: [], status: 'idle', error: null }

const byNewest = (a: Favourite, b: Favourite) => b.createdAt.localeCompare(a.createdAt)

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    dismissError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFavourites.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadFavourites.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadFavourites.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load favourites'
      })

      .addCase(addFavourite.pending, (state, action) => {
        state.error = null
        if (!state.items.some((f) => f.placeId === action.meta.arg.placeId)) {
          state.items.unshift({ ...action.meta.arg, createdAt: new Date().toISOString() })
        }
      })
      .addCase(addFavourite.fulfilled, (state, action) => {
        state.items = [
          action.payload,
          ...state.items.filter((f) => f.placeId !== action.payload.placeId),
        ].sort(byNewest)
      })
      .addCase(addFavourite.rejected, (state, action) => {
        state.items = state.items.filter((f) => f.placeId !== action.meta.arg.placeId)
        state.error = action.payload ?? 'Could not save favourite'
      })

      .addCase(removeFavourite.pending, (state, action) => {
        state.error = null
        state.items = state.items.filter((f) => f.placeId !== action.meta.arg.placeId)
      })
      .addCase(removeFavourite.rejected, (state, action) => {
        if (!state.items.some((f) => f.placeId === action.meta.arg.placeId)) {
          state.items = [...state.items, action.meta.arg].sort(byNewest)
        }
        state.error = action.payload ?? 'Could not remove favourite'
      })
  },
})

export const { dismissError } = favouritesSlice.actions
export default favouritesSlice.reducer
